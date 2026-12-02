import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  List,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { LoadingSpinner } from '../LoadingSpinner';
import { FlipBook } from './FlipBook';
import { clearStorybookAssetCache } from './ProtectedStoryImage';
import { StoryPage, StorybookPayload } from './types';

function buildBookPages(payload: StorybookPayload): StoryPage[] {
  const { manifest, classes } = payload;

  const pages: StoryPage[] = [
    {
      id: 'front-cover',
      kind: 'cover',
      chapterId: 'cover',
      kicker: manifest.kicker,
      title: manifest.title,
      subtitle: manifest.subtitle,
      illustration: {
        src: manifest.coverImage,
        alt: 'குரு ஏ.வி.ஆர். சதீஷ் குமார் மாணவர்களுடன் குருகுல முற்றத்தில் அமர்ந்திருக்கும் அட்டைப் படம்',
      },
    },
    {
      id: 'table-of-contents',
      kind: 'toc',
      chapterId: 'toc',
      kicker: `புத்தகப் பொருளடக்கம் · வகுப்புகள் 1–${classes.length}`,
      title: 'நீங்கள் படிக்க விரும்பும் வகுப்பைத் தேர்ந்தெடுக்கவும்',
      subtitle: 'வகுப்பு வாரியான நேரடி வழிசெலுத்தல் · ஒரு கிளிக்கில் செல்லுங்கள்',
    },
    {
      id: 'meet-the-class',
      kind: 'cast',
      chapterId: 'intro',
      kicker: 'கதாபாத்திர அறிமுகம்',
      title: 'குரு சதீஷ் குமாரும் வகுப்பு நண்பர்களும்',
      subtitle: `நம்மோடு ${manifest.plannedTotalClasses ?? 15} வகுப்புகளிலும் பயணிக்கப் போகும் நண்பர்கள்`,
    },
  ];

  for (const cls of classes) {
    if (Array.isArray(cls?.pages)) {
      pages.push(...cls.pages);
    }
  }

  pages.push({
    id: 'back-cover',
    kind: 'backcover',
    chapterId: 'backcover',
    kicker: manifest.backCover?.kicker ?? 'தொடர்ந்து படிப்போம்!',
    title: manifest.backCover?.title ?? 'அடுத்த வகுப்பில் மீண்டும் சந்திப்போம்!',
    subtitle: manifest.backCover?.subtitle,
    narrative: manifest.backCover?.narrative,
  });

  return pages.map((page, index) => ({
    ...page,
    pageNumberLabel: index === 0 ? 'அட்டை' : `${index}`,
  }));
}

export const AvrStorybookTab: React.FC = () => {
  const { currentUser, hasAdminSessionToken, verifyAdminPassword } = useApp();

  const [bookData, setBookData] = useState<StorybookPayload | null>(null);
  const [isFetchingBook, setIsFetchingBook] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);

  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const deskRef = useRef<HTMLDivElement | null>(null);

  const loadBook = useCallback(async (forceRefresh = false) => {
    setIsFetchingBook(true);
    setBookError(null);
    if (forceRefresh) {
      clearStorybookAssetCache();
    }
    try {
      const payload = await api.getStorybook(forceRefresh);
      setBookData(payload as StorybookPayload);
    } catch (err: any) {
      if (err?.status === 401) {
        api.setAuthToken(null);
      }
      const rawMsg = err?.message || 'Unable to load private AVR Storybook.';
      const friendlyMsg =
        err?.status === 404
          ? 'Backend endpoint /api/storybook/book returned 404. Please deploy the latest backend commit on Render (mupporul-backend → Save, rebuild, and deploy).'
          : rawMsg;
      setBookError(friendlyMsg);
    } finally {
      setIsFetchingBook(false);
    }
  }, []);

  useEffect(() => {
    if (
      currentUser.role === 'admin' &&
      hasAdminSessionToken &&
      !bookData &&
      !isFetchingBook &&
      !bookError
    ) {
      loadBook(false);
    }
  }, [currentUser.role, hasAdminSessionToken, bookData, isFetchingBook, bookError, loadBook]);

  const allPages = useMemo(() => (bookData ? buildBookPages(bookData) : []), [bookData]);

  const handleJumpById = (pageId: string) => {
    const idx = allPages.findIndex((p) => p.id === pageId);
    if (idx >= 0) setCurrentPageIndex(idx);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!adminPassword.trim()) {
      setUnlockError('Please enter your admin password.');
      return;
    }
    setIsUnlocking(true);
    try {
      const res = await verifyAdminPassword(adminPassword);
      if (res.success) {
        setAdminPassword('');
        await loadBook(false);
      } else {
        setUnlockError(res.message || 'Verification failed.');
      }
    } catch (err: any) {
      setUnlockError(err?.message || 'Verification failed.');
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleToggleFullscreen = async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement && deskRef.current?.requestFullscreen) {
        await deskRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  if (currentUser.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#2a2e42] bg-[#121524] p-6 text-center space-y-3">
          <Lock className="w-9 h-9 text-amber-400 mx-auto" />
          <h2 className="text-base font-bold text-gray-100">Admin Access Only</h2>
          <p className="text-xs text-gray-400">
            This private storybook is strictly restricted to administrator accounts.
          </p>
        </div>
      </div>
    );
  }

  if (!hasAdminSessionToken) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#2e3248] bg-[#121524] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-100">Unlock AVR Book (Admin)</h2>
              <p className="text-xs text-gray-400">
                Verify your admin password to stream the private 15-class storybook.
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlockSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="avr-book-admin-password"
                className="block text-xs font-semibold text-gray-300 mb-1.5"
              >
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="avr-book-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl bg-[#0b0d17] border border-[#2d3145] px-3.5 py-2.5 pr-10 text-sm text-gray-100 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {unlockError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-2.5 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{unlockError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isUnlocking}
              className="w-full py-2.5 rounded-xl bg-[#f5a623] hover:bg-[#e69818] disabled:opacity-50 text-black font-bold text-sm transition-colors cursor-pointer"
            >
              {isUnlocking ? 'Verifying Admin Session...' : 'Verify & Open Storybook'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isFetchingBook && !bookData) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <LoadingSpinner
          size="lg"
          text="Loading AVR Storybook..."
          subtext="Streaming private Guru AVR Sathish Kumar classes"
        />
      </div>
    );
  }

  if (bookError && !bookData) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-[#141728] p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h2 className="text-base font-bold text-gray-100">Unable to Load Private Storybook</h2>
          <p className="text-xs text-gray-400 leading-relaxed">{bookError}</p>
          <button
            type="button"
            onClick={() => loadBook(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (!bookData) return null;

  return (
    <div ref={deskRef} className="storybook-desk-bg flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Compact Desk Action Strip */}
      <div className="w-full bg-[#1C1410]/90 border-b border-[#3B2C22] px-3 sm:px-6 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs sm:text-sm font-tamil-title font-bold text-[#F9E7C4] truncate">
            {bookData.manifest.title}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#C8B294] tabular-nums">
            · {bookData.classes.length}/{bookData.manifest.plannedTotalClasses ?? 15} வகுப்புகள்
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleJumpById('table-of-contents')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2E2119] hover:bg-[#3E2D22] text-xs font-semibold text-amber-100 border border-[#543D2D] cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">பொருளடக்கம்</span>
          </button>

          <button
            type="button"
            onClick={() => loadBook(true)}
            disabled={isFetchingBook}
            title="புதிய வகுப்புகளைப் புதுப்பிக்க"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2E2119] hover:bg-[#3E2D22] text-xs font-semibold text-amber-100 border border-[#543D2D] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${isFetchingBook ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Sync</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'சாதாரண அளவு' : 'முழுத்திரை'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-[#1E1510] text-xs font-bold cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Full'}</span>
          </button>
        </div>
      </div>

      <FlipBook
        pages={allPages}
        manifest={bookData.manifest}
        classes={bookData.classes}
        currentPageIndex={currentPageIndex}
        onChangePageIndex={setCurrentPageIndex}
      />
    </div>
  );
};
