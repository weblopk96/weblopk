import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { LinkPreview, containsRestrictedLink, isRestrictedLink } from '../components/LinkPreview';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  MessageSquareCode,
  Send,
  Trash2,
  User,
  Phone,
  Mail,
  X,
} from 'lucide-react';
import { db, sanitizeHttpUrl } from '../lib/firebase';
import { PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';

interface ChatPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface ChatMessage {
  id?: string;
  sender: 'visitor' | 'developer';
  text: string;
  imageUrl?: string;
  createdAt?: unknown;
}

const URL_SPLIT_RE = /(https?:\/\/[^\s]+)/gi;
const URL_EXACT_RE = /^https?:\/\/[^\s]+$/i;

// Helper to format text with clickable blue links (blocking restricted domains)
const renderMessageTextWithLinks = (text: string, isVisitorBubble: boolean) => {
  if (!text) return null;
  const parts = text.split(URL_SPLIT_RE);

  return parts.map((part, i) => {
    if (URL_EXACT_RE.test(part)) {
      if (isRestrictedLink(part)) {
        return (
          <span
            key={i}
            className="inline-block rounded bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-800"
          >
            [Restricted Link Blocked]
          </span>
        );
      }
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline font-medium break-all inline-flex items-center gap-0.5 ${
            isVisitorBubble
              ? 'text-sky-200 hover:text-white'
              : 'text-blue-600 hover:text-blue-800'
          }`}
        >
          <span>{part}</span>
          <ExternalLink size={12} className="inline shrink-0" />
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

function clearStoredSession() {
  localStorage.removeItem('weblopk_active_chat_id');
  localStorage.removeItem('weblopk_visitor_name');
  localStorage.removeItem('weblopk_visitor_email');
  localStorage.removeItem('weblopk_visitor_phone');
}

export const ChatPage: React.FC<ChatPageProps> = ({ onNavigate }) => {
  const hero = PAGE_HERO_IMAGES['/contact'];

  // Registration gate state
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [regError, setRegError] = useState('');
  const [sessionNotice, setSessionNotice] = useState('');

  // Chat session & messages state
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingBusy, setSendingBusy] = useState(false);
  const [chatError, setChatError] = useState('');

  // End session in-UI confirmation & loading state (avoids iframe-blocked window.confirm)
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [endingSession, setEndingSession] = useState(false);

  // Rate limiting (1 message per 60 seconds)
  const [lastSentTimestamp, setLastSentTimestamp] = useState<number>(0);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  // ImgBB image upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [imgUploadError, setImgUploadError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const devReplyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetLocalSessionState = useCallback((noticeMessage = '') => {
    if (devReplyTimeoutRef.current) {
      clearTimeout(devReplyTimeoutRef.current);
      devReplyTimeoutRef.current = null;
    }
    clearStoredSession();
    setMessages([]);
    setChatId(null);
    setIsRegistered(false);
    setConfirmingEnd(false);
    setEndingSession(false);
    setMessageInput('');
    setChatError('');
    setImgUploadError('');
    setLastSentTimestamp(0);
    setCooldownSeconds(0);
    setVisitorName('');
    setVisitorEmail('');
    setVisitorPhone('');
    if (noticeMessage) {
      setSessionNotice(noticeMessage);
    }
  }, []);

  // Verify saved localStorage chat session actually still exists in Firestore
  useEffect(() => {
    let cancelled = false;
    const savedChatId = localStorage.getItem('weblopk_active_chat_id');
    const savedName = localStorage.getItem('weblopk_visitor_name');
    if (!savedChatId || !savedName) return;

    getDoc(doc(db, 'chats', savedChatId))
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          setChatId(savedChatId);
          setVisitorName(savedName);
          setVisitorEmail(localStorage.getItem('weblopk_visitor_email') || '');
          setVisitorPhone(localStorage.getItem('weblopk_visitor_phone') || '');
          setIsRegistered(true);
        } else {
          clearStoredSession();
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearStoredSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup pending reply timeout on unmount
  useEffect(() => {
    return () => {
      if (devReplyTimeoutRef.current) {
        clearTimeout(devReplyTimeoutRef.current);
      }
    };
  }, []);

  // Cooldown interval timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  // Listen to parent session doc — if deleted by admin or user, clear frontend immediately
  useEffect(() => {
    if (!chatId) return;
    const sessionRef = doc(db, 'chats', chatId);
    const unsubscribe = onSnapshot(
      sessionRef,
      (docSnap) => {
        if (!docSnap.exists() && !endingSession) {
          resetLocalSessionState(
            'Your chat session has ended and all messages were removed from the backend.'
          );
        }
      },
      (error) => {
        console.error('Chat session watch error:', error);
      }
    );
    return () => unsubscribe();
  }, [chatId, endingSession, resetLocalSessionState]);

  // Subscribe to Firestore messages when chatId is active
  useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: ChatMessage[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, 'id'>),
        }));
        setMessages(loaded);
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      },
      (error) => {
        console.error('Chat snapshot error:', error);
      }
    );
    return () => unsubscribe();
  }, [chatId]);

  const handleRegisterVisitor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = visitorName.trim();
    if (!cleanName) {
      setRegError('Please enter your name to start consulting with our developer.');
      return;
    }
    setRegError('');
    setSessionNotice('');

    try {
      // Always create a brand new separate session in Firestore for each user
      const newChatRef = doc(collection(db, 'chats'));
      const newChatId = newChatRef.id;

      await setDoc(newChatRef, {
        visitorName: cleanName,
        visitorEmail: visitorEmail.trim() || '',
        visitorPhone: visitorPhone.trim() || '',
        lastMessage: 'Started live architecture chat session.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Send initial welcome message from developer
      await addDoc(collection(db, 'chats', newChatId, 'messages'), {
        sender: 'developer',
        text: `Hello ${cleanName}! I'm the senior technical lead at weblopk. How can I help you architect your project today? Feel free to ask questions or share links/images.`,
        createdAt: serverTimestamp(),
      });

      localStorage.setItem('weblopk_active_chat_id', newChatId);
      localStorage.setItem('weblopk_visitor_name', cleanName);
      localStorage.setItem('weblopk_visitor_email', visitorEmail.trim());
      localStorage.setItem('weblopk_visitor_phone', visitorPhone.trim());

      setChatId(newChatId);
      setIsRegistered(true);
    } catch (err) {
      console.error('Failed to initialize chat session:', err);
      setRegError('Unable to initialize secure chat session. Please check your connection.');
    }
  };

  const handleEndSession = async () => {
    if (!chatId || endingSession) {
      resetLocalSessionState('Session ended.');
      return;
    }

    setEndingSession(true);
    setChatError('');

    if (devReplyTimeoutRef.current) {
      clearTimeout(devReplyTimeoutRef.current);
      devReplyTimeoutRef.current = null;
    }

    try {
      const targetChatId = chatId;

      // Delete all messages inside the subcollection in batches
      while (true) {
        const msgSnapshot = await getDocs(
          query(collection(db, 'chats', targetChatId, 'messages'), limit(400))
        );
        if (msgSnapshot.empty) break;
        const batch = writeBatch(db);
        msgSnapshot.docs.forEach((m) => batch.delete(m.ref));
        await batch.commit();
      }

      // Delete the parent chat session document
      await deleteDoc(doc(db, 'chats', targetChatId));

      resetLocalSessionState(
        'Session ended. All messages and session data have been permanently deleted from both the frontend and backend.'
      );
    } catch (err) {
      console.error('Failed to delete chat session on end:', err);
      setEndingSession(false);
      setConfirmingEnd(false);
      setChatError('Could not delete session from backend. Please try again.');
    }
  };

  const handleSendMessage = async (textToSend: string, imageUrl?: string) => {
    if (!chatId || sendingBusy || endingSession) return;
    const cleanText = textToSend.trim();
    if (!cleanText && !imageUrl) return;

    // Block porn and gambling links before writing to Firestore
    if (cleanText && containsRestrictedLink(cleanText)) {
      setChatError(
        'Blocked: Adult content or gambling website links are strictly prohibited in live chat.'
      );
      return;
    }

    // Rate limit check: 1 message per 60 seconds
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - lastSentTimestamp) / 1000);
    if (lastSentTimestamp > 0 && elapsedSeconds < 60) {
      const remaining = 60 - elapsedSeconds;
      setCooldownSeconds(remaining);
      setChatError(`Rate limit: Please wait ${remaining}s before sending another message.`);
      return;
    }

    setSendingBusy(true);
    setChatError('');

    const targetChatId = chatId;

    try {
      const msgPayload: Record<string, unknown> = {
        sender: 'visitor',
        createdAt: serverTimestamp(),
      };
      if (cleanText) msgPayload.text = cleanText;
      if (imageUrl) msgPayload.imageUrl = imageUrl;

      await addDoc(collection(db, 'chats', targetChatId, 'messages'), msgPayload);
      await updateDoc(doc(db, 'chats', targetChatId), {
        lastMessage: cleanText || '[Image attachment]',
        updatedAt: serverTimestamp(),
      });

      if (devReplyTimeoutRef.current) {
        clearTimeout(devReplyTimeoutRef.current);
      }

      devReplyTimeoutRef.current = setTimeout(async () => {
        try {
          const sessionStillActive = await getDoc(doc(db, 'chats', targetChatId));
          if (!sessionStillActive.exists()) return;

          const devReplies = [
            "That's a solid architectural question. Our engineering team can definitely build that custom requirement.",
            "I've noted those specifications down. We can implement edge caching and strict security controls for this.",
            'Thanks for sharing! Would you like to schedule a quick video review or shall we draft a formal sprint timeline?',
            'Received your note. Feel free to upload any wireframes or reference links as we refine the scope.',
          ];
          const randomReply = devReplies[Math.floor(Math.random() * devReplies.length)];
          await addDoc(collection(db, 'chats', targetChatId, 'messages'), {
            sender: 'developer',
            text: randomReply,
            createdAt: serverTimestamp(),
          });
        } catch {
          // ignore if session already ended
        }
      }, 3000);

      setMessageInput('');
      setLastSentTimestamp(Date.now());
      setCooldownSeconds(60);
    } catch (err) {
      console.error('Error sending message:', err);
      setChatError('Failed to send message. Please try again.');
    } finally {
      setSendingBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !chatId) return;

    setUploadingImg(true);
    setImgUploadError('');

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
        await handleSendMessage('', imgUrl);
      } else {
        throw new Error(data?.error?.message || 'ImgBB upload failed');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      setImgUploadError('Failed to upload image. Please try another file.');
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div>
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Direct Developer Desk · Live Consultation"
        kickerClassName="text-sky-300"
        title="Live Architecture Chat."
        subtitle="Connect instantly with a senior weblopk engineer. Discuss specifications, ask technical questions, and share reference links or images in real time."
      />

      <div className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6 md:px-10 md:py-16">
        {!isRegistered ? (
          /* Registration Gate */
          <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:p-10 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <MessageSquareCode size={22} aria-hidden="true" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Start Live Chat with Developer
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Please enter your details to open a separate, private direct consultation session. Name is required; email and phone are optional.
            </p>

            {sessionNotice && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                <span>{sessionNotice}</span>
              </div>
            )}

            {regError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>{regError}</span>
              </div>
            )}

            <form onSubmit={handleRegisterVisitor} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1.5">
                  Your Name *
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Alex Vance"
                    className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1.5">
                  Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1.5">
                  Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <LiquidButton type="submit" variant="solid">
                  Connect to Developer Desk
                </LiquidButton>
              </div>
            </form>
          </div>
        ) : (
          /* Live Chat Window */
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md flex flex-col h-[680px] max-h-[82vh]">
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0F172A] px-4 sm:px-6 py-4 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs">
                    W
                  </div>
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-[#0F172A]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold truncate">weblopk Senior Technical Lead</h3>
                  <p className="text-[11px] text-emerald-400 font-medium truncate">
                    Online · Separate Session for {visitorName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!confirmingEnd ? (
                  <button
                    type="button"
                    disabled={endingSession}
                    onClick={() => setConfirmingEnd(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>End Session</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/90 px-2.5 py-1">
                    <span className="text-[11px] font-medium text-rose-100 hidden sm:inline">
                      Delete all messages?
                    </span>
                    <button
                      type="button"
                      disabled={endingSession}
                      onClick={() => void handleEndSession()}
                      className="inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {endingSession ? (
                        <>
                          <Loader2 size={12} className="animate-spin" />
                          <span>Deleting...</span>
                        </>
                      ) : (
                        <span>Confirm End</span>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={endingSession}
                      onClick={() => setConfirmingEnd(false)}
                      className="inline-flex items-center rounded bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                      aria-label="Cancel end session"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F8FAFC]">
              {messages.map((msg, index) => {
                const isVisitor = msg.sender === 'visitor';
                const urls = (msg.text || '').match(URL_SPLIT_RE) || [];
                return (
                  <div
                    key={msg.id || index}
                    className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                        isVisitor
                          ? 'bg-blue-600 text-white rounded-br-xs'
                          : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                      }`}
                    >
                      {msg.text && (
                        <p
                          className={`leading-relaxed break-words ${
                            isVisitor ? 'text-white' : 'text-slate-800'
                          }`}
                        >
                          {renderMessageTextWithLinks(msg.text, isVisitor)}
                        </p>
                      )}

                      {urls.map((u, uIdx) => (
                        <LinkPreview key={uIdx} url={u} />
                      ))}

                      {msg.imageUrl && (
                        <div className="mt-2 overflow-hidden rounded-lg border border-white/20">
                          <img
                            src={msg.imageUrl}
                            alt="Attachment"
                            className="max-h-64 w-auto object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Error / Cooldown Notification */}
            {(chatError || cooldownSeconds > 0) && (
              <div className="border-t border-amber-200 bg-amber-50 px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between">
                <span>
                  {chatError ||
                    `Rate limit active: Please wait ${cooldownSeconds}s before sending another message.`}
                </span>
                {cooldownSeconds > 0 && (
                  <span className="font-mono font-bold text-amber-950">{cooldownSeconds}s</span>
                )}
              </div>
            )}

            {imgUploadError && (
              <div className="border-t border-rose-200 bg-rose-50 px-6 py-2 text-xs text-rose-800">
                {imgUploadError}
              </div>
            )}

            {/* Input Footer */}
            <div className="border-t border-slate-200 bg-white p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendMessage(messageInput);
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
                  disabled={uploadingImg || sendingBusy || endingSession}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                  title="Upload image from device (ImgBB)"
                >
                  {uploadingImg ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <ImagePlus size={18} />
                  )}
                </button>

                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={
                    cooldownSeconds > 0
                      ? `Wait ${cooldownSeconds}s to send message...`
                      : 'Type a message or paste project link...'
                  }
                  disabled={sendingBusy || cooldownSeconds > 0 || endingSession}
                  className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none disabled:opacity-60"
                />

                <button
                  type="submit"
                  disabled={
                    sendingBusy || cooldownSeconds > 0 || endingSession || !messageInput.trim()
                  }
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {sendingBusy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </form>
              <p className="mt-2 text-[11px] text-slate-400 text-center">
                Anti-spam protection: 1 message per 1 minute limit. Porn &amp; gambling links are blocked. All valid links load rich previews.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
