import React, { useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  ExternalLink,
  ImagePlus,
  Loader2,
  Send,
  User,
  Phone,
  Mail,
  Trash2,
  Globe,
} from 'lucide-react';
import { db, sanitizeHttpUrl } from '../lib/firebase';
import { LinkPreview } from './LinkPreview';

interface AdminChatCenterProps {
  adminName: string;
}

interface ChatMessage {
  id?: string;
  sender: 'visitor' | 'developer';
  text: string;
  imageUrl?: string;
  createdAt?: unknown;
}

interface ChatSessionData {
  id: string;
  visitorName: string;
  visitorEmail?: string;
  visitorPhone?: string;
  lastMessage?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const AdminChatCenter: React.FC<AdminChatCenterProps> = ({ adminName }) => {
  const [sessions, setSessions] = useState<ChatSessionData[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyInput, setReplyInput] = useState('');
  const [sendingBusy, setSendingBusy] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load chat sessions from Firestore
  useEffect(() => {
    const q = query(collection(db, 'chats'), orderBy('updatedAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loaded: ChatSessionData[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatSessionData, 'id'>),
      }));
      setSessions(loaded);
      if (loaded.length > 0 && !activeSessionId) {
        setActiveSessionId(loaded[0].id);
      } else if (loaded.length === 0) {
        setActiveSessionId(null);
      }
    });
    return () => unsubscribe();
  }, [activeSessionId]);

  // Load messages for active session
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(db, 'chats', activeSessionId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loaded: ChatMessage[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatMessage, 'id'>),
      }));
      setMessages(loaded);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    return () => unsubscribe();
  }, [activeSessionId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  const handleSendReply = async (textToSend: string, imageUrl?: string) => {
    if (!activeSessionId || sendingBusy) return;
    const cleanText = textToSend.trim();
    if (!cleanText && !imageUrl) return;

    setSendingBusy(true);
    try {
      const msgPayload: Record<string, unknown> = {
        sender: 'developer',
        createdAt: serverTimestamp(),
      };
      if (cleanText) msgPayload.text = cleanText;
      if (imageUrl) msgPayload.imageUrl = imageUrl;

      await addDoc(collection(db, 'chats', activeSessionId, 'messages'), msgPayload);
      await updateDoc(doc(db, 'chats', activeSessionId), {
        lastMessage: `[Developer] ${cleanText || '[Image]'}`,
        updatedAt: serverTimestamp(),
      });

      setReplyInput('');
    } catch (err) {
      console.error('Failed to send admin reply:', err);
    } finally {
      setSendingBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSessionId) return;

    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=093c103018cebc48fad368d6f51ad614`,
        {
          method: 'POST',
          body: formData,
        }
      );
      const data = await response.json();
      if (data && data.success && data.data?.url) {
        const imgUrl = sanitizeHttpUrl(data.data.url) || '';
        await handleSendReply('', imgUrl);
      }
    } catch (err) {
      console.error('Image upload error:', err);
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // End session and delete all session messages and session doc from backend
  const handleEndSessionAsAdmin = async (sessionId: string) => {
    if (!confirm('End session and permanently delete all chat messages and session history from the backend?')) {
      return;
    }

    try {
      // 1. Delete all messages inside subcollection
      const msgSnapshot = await getDocs(collection(db, 'chats', sessionId, 'messages'));
      const deletePromises = msgSnapshot.docs.map((mDoc) => deleteDoc(mDoc.ref));
      await Promise.all(deletePromises);

      // 2. Delete main session document
      await deleteDoc(doc(db, 'chats', sessionId));

      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to delete chat session:', err);
    }
  };

  // Helper to extract URLs for LinkPreview
  const extractUrls = (text: string): string[] => {
    if (!text) return [];
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex) || [];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-200">
      {/* Sidebar: Separate User Sessions */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex-1 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Live Consultations ({sessions.length})
            </h3>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {adminName} (Active)
            </span>
          </div>

          <div className="mt-4 space-y-3 overflow-y-auto max-h-[520px] pr-1">
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No active chat sessions right now.</p>
            ) : (
              sessions.map((session) => {
                const isSelected = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    className={`rounded-2xl p-4 transition-all border relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      onClick={() => setActiveSessionId(session.id)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">{session.visitorName}</span>
                        <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Separate Session
                        </span>
                      </div>
                      {session.visitorEmail && (
                        <p className="text-[11px] text-slate-500 truncate mt-1">{session.visitorEmail}</p>
                      )}
                      <p className="mt-2 text-xs text-slate-600 truncate italic">
                        {session.lastMessage || 'Consultation started'}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">ID: {session.id.slice(0, 6)}...</span>
                      <button
                        type="button"
                        onClick={() => void handleEndSessionAsAdmin(session.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer border border-rose-200"
                        title="Delete session and all chats from backend"
                      >
                        <Trash2 size={12} />
                        <span>End Session</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Conversation Window */}
      <div className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs h-[680px]">
        {!activeSession ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
            Select a separate user session from the sidebar to chat or review link previews.
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Chat Session with {activeSession.visitorName}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeSession.visitorEmail || 'No email'} {activeSession.visitorPhone ? `· ${activeSession.visitorPhone}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  Developer: {adminName}
                </span>
                <button
                  type="button"
                  onClick={() => void handleEndSessionAsAdmin(activeSession.id)}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer shadow-xs"
                >
                  End Session & Delete Chats
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F8FAFC]">
              {messages.map((m, idx) => {
                const isDev = m.sender === 'developer';
                const urls = extractUrls(m.text || '');
                return (
                  <div key={m.id || idx} className={`flex ${isDev ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                        isDev
                          ? 'bg-[#0F172A] text-white rounded-br-xs'
                          : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                      }`}
                    >
                      <p className="text-[10px] font-bold mb-1 opacity-75">
                        {isDev ? adminName : activeSession.visitorName}
                      </p>
                      {m.text && <p className="leading-relaxed break-words">{m.text}</p>}

                      {/* Link Preview Cards */}
                      {urls.map((u, uIdx) => (
                        <LinkPreview key={uIdx} url={u} />
                      ))}

                      {m.imageUrl && (
                        <div className="mt-2 overflow-hidden rounded-lg border border-white/20">
                          <img src={m.imageUrl} alt="Attachment" className="max-h-56 w-auto object-cover rounded" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="border-t border-slate-200 bg-white p-4 rounded-b-2xl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendReply(replyInput);
                }}
                className="flex items-center gap-3"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImg || sendingBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                  title="Upload image from device (ImgBB)"
                >
                  {uploadingImg ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
                </button>

                <input
                  type="text"
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  placeholder="Type reply as developer (links auto-generate previews & adult/gambling filter active)..."
                  disabled={sendingBusy}
                  className="flex-1 rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={sendingBusy || !replyInput.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {sendingBusy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </form>
              <p className="mt-2 text-[11px] text-slate-400 text-center">
                Security: Porn and gambling links are automatically blocked. Rich previews load for all valid shared links.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
