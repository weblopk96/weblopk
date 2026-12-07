import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Globe,
  HelpCircle,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ADMIN_CREDENTIALS_DOC_ID,
  ADMIN_EMAIL,
  OperationType,
  auth,
  constantTimeEqual,
  db,
  derivePasswordHashHex,
  generateSaltHex,
  googleProvider,
  handleFirestoreError,
  sanitizeHttpUrl,
} from '../lib/firebase';
import {
  CUSTOM_COLOR_PALETTES,
  CustomDiscipline,
  DISCIPLINE_COLORS,
  DisciplineColorKey,
  DisciplineId,
  PAGE_HERO_IMAGES,
  PageRoute,
  ProjectExtraLink,
  PublishedProject,
  SERVICES,
  resolveDisciplineDisplay,
  resolveProjectExtraLinks,
  toDisciplineSlug,
} from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { ResilientImage } from '../components/ResilientImage';
import { ProjectLinkGlyph } from '../components/ProjectCard';

import {
  setCachedDisciplines,
  setCachedProjects,
} from '../lib/preloadedData';

interface AdminPageProps {
  onNavigate: (route: PageRoute, discipline?: DisciplineId) => void;
}

interface StoredCredentials {
  username: string;
  passwordHash: string;
  salt: string;
  ownerUid: string;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const hero = PAGE_HERO_IMAGES['/admin'];

  // Firebase Auth gate (Google Sign-In verified for weblopk96@gmail.com)
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isUnauthorizedDomain, setIsUnauthorizedDomain] = useState(false);
  const [showDomainHelp, setShowDomainHelp] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Firestore stored admin username + salted PBKDF2 password hash
  const [credLoading, setCredLoading] = useState(false);
  const [storedCreds, setStoredCreds] = useState<StoredCredentials | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Login / First-time default credential setup form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Projects & Custom Disciplines CRUD state
  const [projects, setProjects] = useState<PublishedProject[]>([]);
  const [customDisciplines, setCustomDisciplines] = useState<CustomDiscipline[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Project form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discipline, setDiscipline] = useState<string>('websites');
  const [projectUrl, setProjectUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [extraLinks, setExtraLinks] = useState<ProjectExtraLink[]>([]);
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Device image upload (ImgBB) state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const [imageUploadNotice, setImageUploadNotice] = useState('');

  // Inline custom discipline creator state
  const [showCustomDiscForm, setShowCustomDiscForm] = useState(false);
  const [customDiscName, setCustomDiscName] = useState('');
  const [customDiscColor, setCustomDiscColor] = useState<DisciplineColorKey>('cyan');
  const [customDiscBusy, setCustomDiscBusy] = useState(false);
  const [customDiscError, setCustomDiscError] = useState('');

  // Rotate admin credentials inside dashboard
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [credUpdateBusy, setCredUpdateBusy] = useState(false);
  const [credUpdateMsg, setCredUpdateMsg] = useState('');
  const [credUpdateError, setCredUpdateError] = useState('');

  // Fatal Firestore boundary state
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const reportFirestoreError = useCallback(
    (error: unknown, operationType: OperationType, path: string | null) => {
      try {
        handleFirestoreError(error, operationType, path);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    []
  );

  const isVerifiedStudioAdmin =
    Boolean(firebaseUser) &&
    firebaseUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    Boolean(firebaseUser?.emailVerified);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setStoredCreds(null);
        setIsUnlocked(false);
      }
    });
    return () => unsub();
  }, []);

  // Load singleton admin credentials doc once Google admin identity is verified
  useEffect(() => {
    if (!authReady || !isVerifiedStudioAdmin) return;
    let active = true;

    const loadCredentials = async () => {
      setCredLoading(true);
      setAuthError('');
      const credPath = `admin_credentials/${ADMIN_CREDENTIALS_DOC_ID}`;
      try {
        const snap = await getDoc(doc(db, 'admin_credentials', ADMIN_CREDENTIALS_DOC_ID));
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data() as StoredCredentials;
          setStoredCreds(data);
          setNewUsername(data.username);
        } else {
          setStoredCreds(null);
        }
      } catch (error) {
        if (active) reportFirestoreError(error, OperationType.GET, credPath);
      } finally {
        if (active) setCredLoading(false);
      }
    };

    void loadCredentials();
    return () => {
      active = false;
    };
  }, [authReady, isVerifiedStudioAdmin, reportFirestoreError]);

  const fetchProjects = useCallback(async () => {
    setProjectsLoading(true);
    try {
      const projectsQuery = query(
        collection(db, 'projects'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const disciplinesQuery = query(
        collection(db, 'disciplines'),
        orderBy('createdAt', 'asc'),
        limit(50)
      );
      const [projSnap, discSnap] = await Promise.all([
        getDocs(projectsQuery),
        getDocs(disciplinesQuery),
      ]);
      const loadedProjects = projSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PublishedProject, 'id'>),
      }));
      const loadedDisciplines = discSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CustomDiscipline, 'id'>),
      }));
      setProjects(loadedProjects);
      setCustomDisciplines(loadedDisciplines);
      setCachedProjects(loadedProjects);
      setCachedDisciplines(loadedDisciplines);
    } catch (error) {
      reportFirestoreError(error, OperationType.LIST, 'projects');
    } finally {
      setProjectsLoading(false);
    }
  }, [reportFirestoreError]);

  useEffect(() => {
    if (isUnlocked && isVerifiedStudioAdmin) {
      void fetchProjects();
    }
  }, [isUnlocked, isVerifiedStudioAdmin, fetchProjects]);

  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';

  const handleCopyDomain = async () => {
    if (!currentHostname) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentHostname);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = currentHostname;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    setIsUnauthorizedDomain(false);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setAuthError(
          `Signed in as ${res.user.email}. Please sign in with ${ADMIN_EMAIL} to access the admin console.`
        );
      }
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr?.code || '';
      const message =
        firebaseErr?.message || (err instanceof Error ? err.message : 'Unable to complete Google verification.');
      if (code === 'auth/unauthorized-domain' || message.toLowerCase().includes('unauthorized-domain')) {
        setIsUnauthorizedDomain(true);
      }
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutAll = async () => {
    setIsUnlocked(false);
    setLoginUsername('');
    setLoginPassword('');
    await signOut(auth).catch(() => undefined);
  };

  const handleAdminCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firebaseUser || !isVerifiedStudioAdmin || loginBusy) return;

    const cleanUser = loginUsername.trim();
    const cleanPass = loginPassword;
    setLoginError('');

    if (!/^[a-zA-Z0-9_.\-@]{3,64}$/.test(cleanUser)) {
      setLoginError(
        'Username must be 3–64 characters using letters, numbers, or . _ - @.'
      );
      return;
    }
    if (cleanPass.length < 6 || cleanPass.length > 128) {
      setLoginError('Password must be between 6 and 128 characters.');
      return;
    }

    setLoginBusy(true);
    const credPath = `admin_credentials/${ADMIN_CREDENTIALS_DOC_ID}`;

    try {
      if (!storedCreds) {
        // First-time login: set & persist default credentials to Firestore
        const salt = generateSaltHex(16);
        const passwordHash = await derivePasswordHashHex(cleanPass, salt);
        const payload = {
          username: cleanUser,
          passwordHash,
          salt,
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        try {
          await setDoc(doc(db, 'admin_credentials', ADMIN_CREDENTIALS_DOC_ID), payload);
        } catch (error) {
          reportFirestoreError(error, OperationType.CREATE, credPath);
          return;
        }

        setStoredCreds({
          username: cleanUser,
          passwordHash,
          salt,
          ownerUid: firebaseUser.uid,
        });
        setNewUsername(cleanUser);
        setLoginPassword('');
        setIsUnlocked(true);
      } else {
        // Subsequent login: verify entered username & password against Firestore PBKDF2 hash
        const derivedHash = await derivePasswordHashHex(cleanPass, storedCreds.salt);
        const matchesUser = constantTimeEqual(cleanUser, storedCreds.username);
        const matchesPass = constantTimeEqual(derivedHash, storedCreds.passwordHash);

        if (!matchesUser || !matchesPass) {
          setLoginError('Invalid admin username or password.');
          return;
        }

        setLoginPassword('');
        setIsUnlocked(true);
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setDiscipline('websites');
    setProjectUrl('');
    setImageUrl('');
    setExtraLinks([]);
    setFormError('');
    setImageUploadError('');
    setImageUploadNotice('');
  };

  const handleAddExtraLink = () => {
    if (extraLinks.length >= 20) {
      setFormError('Maximum 20 additional links can be added per project.');
      return;
    }
    setExtraLinks((prev) => [...prev, { label: '', url: '' }]);
  };

  const handleUpdateExtraLink = (index: number, field: 'label' | 'url', value: string) => {
    setExtraLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveExtraLink = (index: number) => {
    setExtraLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;

    setImageUploadError('');
    setImageUploadNotice('');

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setImageUploadError('Please choose a PNG, JPEG, WebP, or GIF image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageUploadError('Image file must be 10 MB or smaller.');
      return;
    }

    setUploadingImage(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Could not read selected image file.'));
          }
        };
        reader.onerror = () => reject(new Error('Could not read selected image file.'));
        reader.readAsDataURL(file);
      });

      const idToken = await firebaseUser.getIdToken();
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          imageBase64: dataUrl,
          filename: file.name,
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        imageUrl?: string;
        error?: string;
      } | null;

      if (!response.ok || !result?.imageUrl) {
        setImageUploadError(
          result?.error || 'Could not upload image to ImgBB. You can paste a URL instead.'
        );
        return;
      }

      setImageUrl(result.imageUrl);
      setImageUploadNotice('Image uploaded to ImgBB and attached.');
    } catch (err) {
      setImageUploadError(
        err instanceof Error ? err.message : 'Unexpected error uploading image.'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateCustomDiscipline = async () => {
    if (!firebaseUser || !isUnlocked || customDiscBusy) return;
    setCustomDiscError('');

    const cleanLabel = customDiscName.trim();
    if (
      cleanLabel.length < 2 ||
      cleanLabel.length > 48 ||
      !/^[a-zA-Z0-9][a-zA-Z0-9 &+./_\-]*$/.test(cleanLabel)
    ) {
      setCustomDiscError(
        'Enter 2–48 characters starting with a letter or number (letters, spaces, &, +, ., /, _, -).'
      );
      return;
    }

    const slug = toDisciplineSlug(cleanLabel);
    if (!slug || !/^[a-z0-9][a-z0-9\-]*$/.test(slug) || slug.length < 2 || slug.length > 48) {
      setCustomDiscError('Include at least two letters or numbers for the discipline name.');
      return;
    }

    const existsInBuiltIn = SERVICES.some((s) => s.id === slug);
    const existsInCustom = customDisciplines.some((d) => d.id === slug);
    if (existsInBuiltIn || existsInCustom) {
      setCustomDiscError('A discipline with this name already exists.');
      return;
    }

    setCustomDiscBusy(true);
    try {
      try {
        await setDoc(doc(db, 'disciplines', slug), {
          label: cleanLabel,
          colorKey: customDiscColor,
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        reportFirestoreError(error, OperationType.CREATE, `disciplines/${slug}`);
        return;
      }

      setDiscipline(slug);
      setCustomDiscName('');
      setShowCustomDiscForm(false);
      await fetchProjects();
    } finally {
      setCustomDiscBusy(false);
    }
  };

  const handleDeleteCustomDiscipline = async (discId: string) => {
    if (!firebaseUser || !isUnlocked) return;
    try {
      await deleteDoc(doc(db, 'disciplines', discId));
    } catch (error) {
      reportFirestoreError(error, OperationType.DELETE, `disciplines/${discId}`);
      return;
    }
    if (discipline === discId) {
      setDiscipline('websites');
    }
    await fetchProjects();
  };

  const handleProjectSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firebaseUser || !isUnlocked || formBusy) return;

    setFormError('');
    setFormSuccess('');

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const safeProjectUrl = sanitizeHttpUrl(projectUrl);
    const safeImageUrl = sanitizeHttpUrl(imageUrl);

    if (!/^[a-z0-9][a-z0-9\-]{1,47}$/.test(discipline)) {
      setFormError('Select or add a valid engineering discipline.');
      return;
    }
    if (cleanTitle.length < 2 || cleanTitle.length > 120) {
      setFormError('Project title must be between 2 and 120 characters.');
      return;
    }
    if (cleanDesc.length < 10 || cleanDesc.length > 2000) {
      setFormError('Description must be between 10 and 2000 characters.');
      return;
    }
    if (!safeProjectUrl) {
      setFormError('Enter a valid primary Project URL starting with https:// or http://.');
      return;
    }
    if (!safeImageUrl) {
      setFormError('Enter a valid Image URL starting with https:// or http://.');
      return;
    }

    const sanitizedExtraLinks: ProjectExtraLink[] = [];
    for (let i = 0; i < extraLinks.length; i += 1) {
      const rawLabel = extraLinks[i].label.trim();
      const rawUrl = extraLinks[i].url.trim();
      if (!rawLabel && !rawUrl) continue;

      if (rawLabel.length < 1 || rawLabel.length > 60) {
        setFormError(`Additional link #${i + 1} needs a label between 1 and 60 characters.`);
        return;
      }
      const safeExtraUrl = sanitizeHttpUrl(rawUrl);
      if (!safeExtraUrl) {
        setFormError(
          `Additional link #${i + 1} ("${rawLabel}") needs a valid URL starting with https:// or http://.`
        );
        return;
      }
      sanitizedExtraLinks.push({ label: rawLabel, url: safeExtraUrl });
    }

    if (sanitizedExtraLinks.length > 20) {
      setFormError('A maximum of 20 additional links can be saved per project.');
      return;
    }

    const firstExtra = sanitizedExtraLinks[0];

    setFormBusy(true);
    try {
      if (editingId) {
        const updatePayload = {
          title: cleanTitle,
          description: cleanDesc,
          projectUrl: safeProjectUrl,
          imageUrl: safeImageUrl,
          otherLinkLabel: firstExtra?.label || '',
          otherLinkUrl: firstExtra?.url || '',
          extraLinks: sanitizedExtraLinks,
          discipline,
          updatedAt: serverTimestamp(),
        };
        try {
          await updateDoc(doc(db, 'projects', editingId), updatePayload);
        } catch (error) {
          reportFirestoreError(error, OperationType.UPDATE, `projects/${editingId}`);
          return;
        }
        setFormSuccess(`Updated "${cleanTitle}" on the Work page.`);
      } else {
        const createPayload = {
          title: cleanTitle,
          description: cleanDesc,
          projectUrl: safeProjectUrl,
          imageUrl: safeImageUrl,
          otherLinkLabel: firstExtra?.label || '',
          otherLinkUrl: firstExtra?.url || '',
          extraLinks: sanitizedExtraLinks,
          discipline,
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
          await addDoc(collection(db, 'projects'), createPayload);
        } catch (error) {
          reportFirestoreError(error, OperationType.CREATE, 'projects');
          return;
        }
        setFormSuccess(`Published "${cleanTitle}" — it is now live on the Work page.`);
      }

      resetProjectForm();
      await fetchProjects();
    } finally {
      setFormBusy(false);
    }
  };

  const handleEditProject = (proj: PublishedProject) => {
    setEditingId(proj.id);
    setTitle(proj.title);
    setDescription(proj.description);
    setDiscipline(proj.discipline);
    setProjectUrl(proj.projectUrl);
    setImageUrl(proj.imageUrl);
    setExtraLinks(resolveProjectExtraLinks(proj));
    setFormError('');
    setFormSuccess('');
    setImageUploadError('');
    setImageUploadNotice('');
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      reportFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      return;
    }
    setConfirmDeleteId(null);
    if (editingId === id) resetProjectForm();
    await fetchProjects();
  };

  const handleUpdateCredentials = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firebaseUser || !isUnlocked || credUpdateBusy) return;

    setCredUpdateError('');
    setCredUpdateMsg('');
    const cleanUser = newUsername.trim();
    const cleanPass = newPassword;

    if (!/^[a-zA-Z0-9_.\-@]{3,64}$/.test(cleanUser)) {
      setCredUpdateError('Username must be 3–64 valid characters.');
      return;
    }
    if (cleanPass.length < 6 || cleanPass.length > 128) {
      setCredUpdateError('New password must be 6–128 characters.');
      return;
    }

    setCredUpdateBusy(true);
    const credPath = `admin_credentials/${ADMIN_CREDENTIALS_DOC_ID}`;
    try {
      const salt = generateSaltHex(16);
      const passwordHash = await derivePasswordHashHex(cleanPass, salt);
      try {
        await updateDoc(doc(db, 'admin_credentials', ADMIN_CREDENTIALS_DOC_ID), {
          username: cleanUser,
          passwordHash,
          salt,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        reportFirestoreError(error, OperationType.UPDATE, credPath);
        return;
      }
      setStoredCreds((prev) =>
        prev
          ? { ...prev, username: cleanUser, passwordHash, salt }
          : { username: cleanUser, passwordHash, salt, ownerUid: firebaseUser.uid }
      );
      setNewPassword('');
      setCredUpdateMsg('Admin username and password updated in Firestore.');
    } finally {
      setCredUpdateBusy(false);
    }
  };

  const previewSafeImage = sanitizeHttpUrl(imageUrl);

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Private Console · Direct Link Only"
        kickerClassName="text-sky-300"
        minHeightClass="min-h-[340px] md:min-h-[400px]"
        title="weblopk Admin Dashboard."
        subtitle="Manage your studio portfolio projects displayed on the Work page and maintain your Firestore-backed admin access credentials."
      />

      <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-16">
        {!authReady ? (
          <div className="flex items-center justify-center py-20 text-slate-600 gap-3">
            <Loader2 size={20} className="animate-spin text-blue-600" aria-hidden="true" />
            <span className="text-sm font-medium">Checking studio session...</span>
          </div>
        ) : !isVerifiedStudioAdmin ? (
          /* Gate 1: Studio Admin Google Verification */
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 md:p-10 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Studio Admin Verification
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Verify your authorized studio Google account ({ADMIN_EMAIL}) to access admin
              credentials and publish projects to Firestore.
            </p>

            {authError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span className="break-all">{authError}</span>
              </div>
            )}

            {(isUnauthorizedDomain || showDomainHelp) && (
              <div className="mt-5 overflow-hidden rounded-xl border border-amber-300 bg-amber-50/90 p-5 text-amber-950 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-200/80 text-amber-900">
                    <Globe size={18} aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-amber-950">
                      Firebase Domain Whitelist Required
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                      Firebase Authentication blocks Google popup sign-in unless this preview host is registered in your project&apos;s <strong>Authorized domains</strong> list.
                    </p>

                    {/* Current domain pill with 1-click copy */}
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-amber-300/80 bg-white/95 px-3 py-2 font-mono text-xs">
                      <span className="truncate text-slate-800 font-semibold select-all">
                        {currentHostname || 'ais-dev-...run.app'}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyDomain}
                        className="inline-flex items-center gap-1.5 shrink-0 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 transition-colors cursor-pointer"
                      >
                        {copiedDomain ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            <span>Copy Domain</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* 3 Step instructions */}
                    <div className="mt-3.5 space-y-2 text-xs text-amber-950/90">
                      <div className="flex items-start gap-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[10px] font-bold text-amber-900">1</span>
                        <span>Click <strong>Open Firebase Auth Settings</strong> below.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[10px] font-bold text-amber-900">2</span>
                        <span>Under <strong>Authorized domains</strong>, click <strong>Add domain</strong> and paste your copied domain.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[10px] font-bold text-amber-900">3</span>
                        <span>Return here and click <strong>Verify Studio Account</strong> again.</span>
                      </div>
                    </div>

                    {/* Direct Action Link */}
                    <div className="mt-4 pt-3 border-t border-amber-200/80 flex flex-wrap items-center gap-2">
                      <a
                        href="https://console.firebase.google.com/project/gen-lang-client-0163627911/authentication/settings"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        <span>Open Firebase Auth Settings</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <LiquidButton
                type="button"
                variant="solid"
                disabled={authBusy}
                onClick={handleGoogleSignIn}
              >
                {authBusy ? 'Verifying...' : 'Verify Studio Account'}
              </LiquidButton>

              {firebaseUser && (
                <button
                  type="button"
                  onClick={handleSignOutAll}
                  className="rounded-full border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-slate-500 cursor-pointer"
                >
                  Sign Out ({firebaseUser.email})
                </button>
              )}

              {!isUnauthorizedDomain && (
                <button
                  type="button"
                  onClick={() => setShowDomainHelp((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors ml-auto cursor-pointer"
                >
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>{showDomainHelp ? 'Hide domain guide' : 'Domain setup help'}</span>
                </button>
              )}
            </div>
          </div>
        ) : credLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-600 gap-3">
            <Loader2 size={20} className="animate-spin text-blue-600" aria-hidden="true" />
            <span className="text-sm font-medium">Loading Firestore admin settings...</span>
          </div>
        ) : !isUnlocked ? (
          /* Gate 2: Username & Password Login (First-Time Login Sets Default Credentials) */
          <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-violet-600" />
            <div className="p-8 md:p-10">
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Lock size={19} aria-hidden="true" />
                </div>
                <button
                  type="button"
                  onClick={handleSignOutAll}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-700 cursor-pointer"
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>

              <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                {storedCreds ? 'Admin Login' : 'First-Time Admin Login'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {storedCreds
                  ? 'Enter your saved admin username and password stored in Firestore to unlock the dashboard.'
                  : 'No admin credentials exist yet. The username and password you enter on this first login will be saved securely in Firestore as your default login credentials.'}
              </p>

              <form onSubmit={handleAdminCredentialSubmit} className="mt-6 space-y-5" noValidate>
                <div>
                  <label htmlFor="admin-user" className="block text-xs font-semibold text-[#0F172A]">
                    Admin Username *
                  </label>
                  <input
                    id="admin-user"
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => {
                      setLoginUsername(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="weblopk_admin"
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#0F172A]">
                    Admin Password *
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="admin-pass"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] pl-3.5 pr-10 py-2.5 text-sm text-[#0F172A] focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((p) => !p)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0F172A] cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{loginError}</span>
                  </p>
                )}

                <LiquidButton
                  type="submit"
                  variant="solid"
                  disabled={loginBusy}
                  className="w-full"
                >
                  {loginBusy
                    ? 'Saving & Verifying...'
                    : storedCreds
                      ? 'Login to Admin Dashboard'
                      : 'Set Default Credentials & Enter'}
                </LiquidButton>
              </form>
            </div>
          </div>
        ) : (
          /* Unlocked Admin Dashboard */
          <div className="space-y-12">
            {/* Top Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Signed in as <span className="font-mono text-blue-700">{storedCreds?.username}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Firestore Verified ({firebaseUser?.email})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/work')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  <span>View Work Page</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleSignOutAll}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span>Lock &amp; Sign Out</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Add / Edit Project Form */}
              <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-amber-500" />
                <div className="p-6 md:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <FolderPlus size={20} className="text-blue-700" aria-hidden="true" />
                      <h2 className="font-display text-xl font-bold text-[#0F172A]">
                        {editingId ? 'Edit Published Project' : 'Add Project to Work Showcase'}
                      </h2>
                    </div>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetProjectForm}
                        className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] underline cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleProjectSubmit} className="mt-6 space-y-5" noValidate>
                    <div>
                      <label htmlFor="proj-title-in" className="block text-xs font-semibold text-[#0F172A]">
                        Project Title *
                      </label>
                      <input
                        id="proj-title-in"
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Nexus Logistics Web Platform"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="block text-xs font-semibold text-[#0F172A]">
                          Engineering Discipline *
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomDiscForm((prev) => !prev);
                            setCustomDiscError('');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                        >
                          <Plus size={13} aria-hidden="true" />
                          <span>
                            {showCustomDiscForm ? 'Close Custom Form' : 'Add Custom Discipline'}
                          </span>
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {SERVICES.map((svc) => {
                          const active = discipline === svc.id;
                          const pal = DISCIPLINE_COLORS[svc.id];
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => setDiscipline(svc.id)}
                              className={`px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? pal.activeBgClass
                                  : `bg-[#F8FAFC] text-slate-700 border-slate-200 ${pal.hoverBorderClass}`
                              }`}
                            >
                              {svc.shortTitle}
                            </button>
                          );
                        })}

                        {customDisciplines.map((custom) => {
                          const active = discipline === custom.id;
                          const pal =
                            CUSTOM_COLOR_PALETTES[custom.colorKey] || CUSTOM_COLOR_PALETTES.blue;
                          return (
                            <div
                              key={custom.id}
                              className={`inline-flex items-center rounded-full border text-xs font-semibold transition-colors ${
                                active
                                  ? pal.activeBgClass
                                  : `bg-[#F8FAFC] text-slate-700 border-slate-200 ${pal.hoverBorderClass}`
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setDiscipline(custom.id)}
                                className="pl-3.5 pr-2 py-2 cursor-pointer"
                              >
                                {custom.label}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomDiscipline(custom.id)}
                                aria-label={`Remove custom discipline ${custom.label}`}
                                className={`pr-2.5 pl-1 py-2 rounded-r-full transition-opacity cursor-pointer ${
                                  active
                                    ? 'text-white/80 hover:text-white'
                                    : 'text-slate-400 hover:text-rose-700'
                                }`}
                              >
                                <X size={12} aria-hidden="true" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {showCustomDiscForm && (
                        <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                            <div className="sm:col-span-6">
                              <label
                                htmlFor="custom-disc-name"
                                className="block text-[11px] font-semibold text-[#0F172A]"
                              >
                                Custom Discipline Name
                              </label>
                              <input
                                id="custom-disc-name"
                                type="text"
                                value={customDiscName}
                                onChange={(e) => {
                                  setCustomDiscName(e.target.value);
                                  if (customDiscError) setCustomDiscError('');
                                }}
                                placeholder="e.g. Cloud DevOps / AI Tools"
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-blue-600 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-6">
                              <span className="block text-[11px] font-semibold text-[#0F172A]">
                                Accent Color
                              </span>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {(
                                  Object.keys(CUSTOM_COLOR_PALETTES) as DisciplineColorKey[]
                                ).map((key) => {
                                  const pal = CUSTOM_COLOR_PALETTES[key];
                                  const selected = customDiscColor === key;
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      onClick={() => setCustomDiscColor(key)}
                                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                        selected
                                          ? 'border-slate-900 bg-white text-[#0F172A] shadow-xs'
                                          : 'border-slate-200 bg-white/70 text-slate-600'
                                      }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: pal.accentHex }}
                                      />
                                      <span>{pal.label}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {customDiscError && (
                            <p className="text-xs font-medium text-rose-700">{customDiscError}</p>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={customDiscBusy}
                              onClick={handleCreateCustomDiscipline}
                              className="rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                            >
                              {customDiscBusy ? 'Saving...' : 'Save Discipline'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowCustomDiscForm(false);
                                setCustomDiscError('');
                              }}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="proj-desc-in" className="block text-xs font-semibold text-[#0F172A]">
                        Project Description *
                      </label>
                      <textarea
                        id="proj-desc-in"
                        rows={4}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Summarize what you built, architecture highlights, and client outcomes..."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="proj-url-in" className="block text-xs font-semibold text-[#0F172A]">
                        Project Link (URL) *
                      </label>
                      <input
                        id="proj-url-in"
                        type="url"
                        required
                        value={projectUrl}
                        onChange={(e) => setProjectUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    {/* Device Upload (ImgBB) + Image URL */}
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#0F172A]">
                            Project Cover Image *
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Upload directly from your device to ImgBB or paste an HTTPS image link.
                          </p>
                        </div>

                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            onChange={handleImageFileChange}
                            className="sr-only"
                          />
                          <button
                            type="button"
                            disabled={uploadingImage}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-blue-600 hover:text-blue-700 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {uploadingImage ? (
                              <>
                                <Loader2 size={14} className="animate-spin text-blue-600" aria-hidden="true" />
                                <span>Uploading to ImgBB...</span>
                              </>
                            ) : (
                              <>
                                <Upload size={14} className="text-blue-700" aria-hidden="true" />
                                <span>Upload Image from Device</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {imageUploadError && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
                          <AlertCircle size={13} aria-hidden="true" />
                          <span>{imageUploadError}</span>
                        </p>
                      )}
                      {imageUploadNotice && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 size={13} aria-hidden="true" />
                          <span>{imageUploadNotice}</span>
                        </p>
                      )}

                      <div>
                        <label
                          htmlFor="proj-img-in"
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600"
                        >
                          <ImagePlus size={12} aria-hidden="true" />
                          <span>Image URL (auto-filled on upload, or paste manually)</span>
                        </label>
                        <input
                          id="proj-img-in"
                          type="url"
                          required
                          value={imageUrl}
                          onChange={(e) => {
                            setImageUrl(e.target.value);
                            if (imageUploadNotice) setImageUploadNotice('');
                          }}
                          placeholder="https://i.ibb.co/..."
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    {previewSafeImage && (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <p className="px-3.5 py-2 text-[11px] font-semibold text-slate-500 border-b border-slate-200">
                          Image Preview
                        </p>
                        <ResilientImage
                          src={previewSafeImage}
                          alt="Project cover preview"
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    )}

                    {/* Unlimited Extra Project Links */}
                    <div className="border-t border-slate-100 pt-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#0F172A]">
                            Additional Project Links (Optional)
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Add GitHub repos, Play Store links, demos, documentation, or any extra links.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddExtraLink}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                        >
                          <Plus size={13} aria-hidden="true" />
                          <span>Add Link</span>
                        </button>
                      </div>

                      {extraLinks.length > 0 && (
                        <div className="space-y-3">
                          {extraLinks.map((item, idx) => (
                            <div
                              key={idx}
                              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:grid-cols-12 sm:items-end"
                            >
                              <div className="sm:col-span-5">
                                <label
                                  htmlFor={`extra-label-${idx}`}
                                  className="block text-[11px] font-semibold text-[#0F172A]"
                                >
                                  Link #{idx + 1} Label
                                </label>
                                <input
                                  id={`extra-label-${idx}`}
                                  type="text"
                                  value={item.label}
                                  onChange={(e) =>
                                    handleUpdateExtraLink(idx, 'label', e.target.value)
                                  }
                                  placeholder="e.g. GitHub Repo / Play Store"
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-blue-600 focus:outline-none"
                                />
                              </div>

                              <div className="sm:col-span-6">
                                <label
                                  htmlFor={`extra-url-${idx}`}
                                  className="block text-[11px] font-semibold text-[#0F172A]"
                                >
                                  Link URL
                                </label>
                                <input
                                  id={`extra-url-${idx}`}
                                  type="url"
                                  value={item.url}
                                  onChange={(e) =>
                                    handleUpdateExtraLink(idx, 'url', e.target.value)
                                  }
                                  placeholder="https://..."
                                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-blue-600 focus:outline-none"
                                />
                              </div>

                              <div className="sm:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExtraLink(idx)}
                                  aria-label={`Remove link ${idx + 1}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {formError && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{formError}</span>
                      </p>
                    )}

                    {formSuccess && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>{formSuccess}</span>
                      </p>
                    )}

                    <LiquidButton
                      type="submit"
                      variant="solid"
                      disabled={formBusy}
                      className="w-full sm:w-auto"
                    >
                      {formBusy
                        ? 'Saving to Firestore...'
                        : editingId
                          ? 'Update Project'
                          : 'Publish Project to Work'}
                    </LiquidButton>
                  </form>
                </div>
              </div>

              {/* Right Column: Update Admin Login Credentials */}
              <div className="lg:col-span-5 space-y-6">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 to-rose-600" />
                  <div className="p-6 md:p-8">
                    <div className="flex items-center gap-2.5">
                      <KeyRound size={18} className="text-violet-700" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-[#0F172A]">
                        Admin Login Credentials
                      </h2>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Update your default admin username and password stored in Firestore.
                    </p>

                    <form onSubmit={handleUpdateCredentials} className="mt-5 space-y-4" noValidate>
                      <div>
                        <label htmlFor="upd-user" className="block text-xs font-semibold text-[#0F172A]">
                          Username
                        </label>
                        <input
                          id="upd-user"
                          type="text"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:border-violet-600 focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="upd-pass" className="block text-xs font-semibold text-[#0F172A]">
                          New Password
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="upd-pass"
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] pl-3.5 pr-10 py-2 text-sm text-[#0F172A] focus:border-violet-600 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((p) => !p)}
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0F172A] cursor-pointer"
                          >
                            {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </div>

                      {credUpdateError && (
                        <p className="text-xs font-medium text-rose-700">{credUpdateError}</p>
                      )}
                      {credUpdateMsg && (
                        <p className="text-xs font-medium text-emerald-700">{credUpdateMsg}</p>
                      )}

                      <button
                        type="submit"
                        disabled={credUpdateBusy}
                        className="rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer"
                      >
                        {credUpdateBusy ? 'Updating...' : 'Save New Credentials'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>

            {/* Published Projects Management List */}
            <div className="border-t border-slate-200 pt-10">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                  Published Work Projects ({projects.length})
                </h2>
              </div>

              {projectsLoading ? (
                <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span>Loading projects...</span>
                </div>
              ) : projects.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
                  No projects published yet. Add your first project using the form above to display
                  it on the Work page.
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projects.map((proj) => {
                    const { label: discLabel, palette: pal } = resolveDisciplineDisplay(
                      proj.discipline,
                      customDisciplines
                    );
                    const safeImg = sanitizeHttpUrl(proj.imageUrl);
                    const safeUrl = sanitizeHttpUrl(proj.projectUrl);
                    const projExtras = resolveProjectExtraLinks(proj)
                      .map((l) => ({ label: l.label, url: sanitizeHttpUrl(l.url) }))
                      .filter((l): l is { label: string; url: string } => Boolean(l.url));

                    return (
                      <article
                        key={proj.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col justify-between shadow-xs"
                      >
                        <div>
                          <div className={`h-1 w-full bg-gradient-to-r ${pal.gradientBarClass}`} />
                          {safeImg && (
                            <ResilientImage
                              src={safeImg}
                              alt={proj.title}
                              className="h-44 w-full object-cover"
                            />
                          )}
                          <div className="p-5">
                            <span className={`font-mono text-[11px] font-semibold uppercase ${pal.textClass}`}>
                              {discLabel}
                            </span>
                            <h3 className="mt-1 font-display text-lg font-bold text-[#0F172A]">
                              {proj.title}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                              {proj.description}
                            </p>

                            <div className="mt-4 flex items-center justify-between gap-2">
                              {safeUrl && (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 transition-colors"
                                >
                                  <span>Visit Project</span>
                                  <ExternalLink size={11} aria-hidden="true" />
                                </a>
                              )}
                              {projExtras.length > 0 && (
                                <div className="flex items-center gap-1.5">
                                  {projExtras.slice(0, 4).map((extra, idx) => (
                                    <a
                                      key={`${extra.url}-${idx}`}
                                      href={extra.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={extra.label}
                                      aria-label={extra.label}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
                                    >
                                      <ProjectLinkGlyph label={extra.label} url={extra.url} size={12} />
                                    </a>
                                  ))}
                                  {projExtras.length > 4 && (
                                    <span className="text-[10px] font-bold text-slate-500">
                                      +{projExtras.length - 4}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-3 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditProject(proj)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                          >
                            <Pencil size={13} aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          {confirmDeleteId === proj.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id)}
                                className="rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[11px] font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(proj.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
