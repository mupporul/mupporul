import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  List,
  Lock,
  RefreshCw,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { LoadingSpinner } from '../LoadingSpinner';
import { MjBookPage, MjBookTheme, MjChapterMeta, MjVolumeId } from './types';
import { BookCover } from './BookCover';
import { BookViewer, FlipTransition } from './BookViewer';
import { DeskControls } from './DeskControls';
import { TocDrawer } from './TocDrawer';

const STORAGE_KEYS = {
  lastPage: 'mjclass_admin_last_page',
  bookmarks: 'mjclass_admin_bookmarks',
  theme: 'mjclass_admin_theme',
  fontScale: 'mjclass_admin_font_scale',
} as const;

export const MjClassTab: React.FC = () => {
  const { currentUser, hasAdminSessionToken, verifyAdminPassword, openMjQuiz } = useApp();

  const [chapters, setChapters] = useState<MjChapterMeta[]>([]);
  const [pages, setPages] = useState<MjBookPage[]>([]);
  const [isFetchingBook, setIsFetchingBook] = useState<boolean>(false);
  const [bookError, setBookError] = useState<string | null>(null);

  // Admin inline unlock state (shown only after page refresh when memory Bearer token is empty)
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const [theme, setTheme] = useState<MjBookTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'midnight' ? 'midnight' : 'parchment';
    } catch {
      return 'parchment';
    }
  });

  const [fontScale, setFontScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEYS.fontScale));
      return saved >= 0.85 && saved <= 1.25 ? saved : 1;
    } catch {
      return 1;
    }
  });

  const [lastReadPage, setLastReadPage] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEYS.lastPage));
      return Number.isInteger(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.bookmarks);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [isBookOpen, setIsBookOpen] = useState<boolean>(false);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [flipping, setFlipping] = useState<FlipTransition | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'chapters' | 'bookmarks'>('chapters');

  const rootRef = useRef<HTMLDivElement | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const loadBook = useCallback(async (forceRefresh = false) => {
    setIsFetchingBook(true);
    setBookError(null);
    try {
      const payload = await api.getMjClassBook(forceRefresh);
      setChapters(Array.isArray(payload.chapters) ? payload.chapters : []);
      setPages(Array.isArray(payload.pages) ? payload.pages : []);
    } catch (err: any) {
      if (err?.status === 401) {
        api.setAuthToken(null);
      }
      setBookError(err?.message || 'Unable to load private MJClass content.');
    } finally {
      setIsFetchingBook(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser.role === 'admin' && hasAdminSessionToken && pages.length === 0 && !isFetchingBook) {
      loadBook();
    }
  }, [currentUser.role, hasAdminSessionToken, pages.length, isFetchingBook, loadBook]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.style.setProperty('--mj-font-scale', String(fontScale));
    }
    try {
      localStorage.setItem(STORAGE_KEYS.fontScale, String(fontScale));
    } catch {}
  }, [fontScale]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const normalizeIndex = useCallback(
    (idx: number) => {
      if (pages.length === 0) return 0;
      const clamped = Math.max(0, Math.min(pages.length - 1, idx));
      if (isDesktop) {
        return clamped % 2 === 0 ? clamped : clamped - 1;
      }
      return clamped;
    },
    [isDesktop, pages.length]
  );

  const flipToPage = useCallback(
    (rawTargetIndex: number, immediate = false) => {
      if (pages.length === 0) return;
      const toIndex = normalizeIndex(rawTargetIndex);
      const fromIndex = normalizeIndex(pageIndex);

      setLastReadPage(toIndex);
      try {
        localStorage.setItem(STORAGE_KEYS.lastPage, String(toIndex));
      } catch {}

      if (!isBookOpen || immediate || toIndex === fromIndex) {
        if (flipTimerRef.current !== null) {
          window.clearTimeout(flipTimerRef.current);
          flipTimerRef.current = null;
        }
        setFlipping(null);
        setPageIndex(toIndex);
        setIsBookOpen(true);
        return;
      }

      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }

      const direction: 'next' | 'prev' = toIndex > fromIndex ? 'next' : 'prev';
      setFlipping({ direction, fromIndex, toIndex });

      const duration = isDesktop ? 540 : 440;
      flipTimerRef.current = window.setTimeout(() => {
        setPageIndex(toIndex);
        setFlipping(null);
        flipTimerRef.current = null;
      }, duration);
    },
    [isBookOpen, isDesktop, normalizeIndex, pageIndex, pages.length]
  );

  const handleFlipNext = useCallback(() => {
    if (flipping || pages.length === 0) return;
    const step = isDesktop ? 2 : 1;
    const currentBase = normalizeIndex(pageIndex);
    if (currentBase + step >= pages.length) return;
    flipToPage(currentBase + step);
  }, [flipToPage, flipping, isDesktop, normalizeIndex, pageIndex, pages.length]);

  const handleFlipPrev = useCallback(() => {
    if (flipping || pages.length === 0) return;
    const step = isDesktop ? 2 : 1;
    const currentBase = normalizeIndex(pageIndex);
    if (currentBase - step < 0) return;
    flipToPage(currentBase - step);
  }, [flipToPage, flipping, isDesktop, normalizeIndex, pageIndex, pages.length]);

  useEffect(() => {
    if (!isBookOpen || drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleFlipNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleFlipPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, handleFlipNext, handleFlipPrev, isBookOpen]);

  const handleOpenBook = (startIdx = 0) => {
    const safeStart = startIdx >= 0 && startIdx < pages.length ? startIdx : 0;
    const normalized = normalizeIndex(safeStart);
    setPageIndex(normalized);
    setIsBookOpen(true);
    setLastReadPage(normalized);
    try {
      localStorage.setItem(STORAGE_KEYS.lastPage, String(normalized));
    } catch {}
  };

  const handleJumpVolume = (vol: MjVolumeId) => {
    const targetIdx = pages.findIndex((p) => p.volume === vol);
    if (targetIdx === -1) return;
    if (!isBookOpen) {
      handleOpenBook(targetIdx);
    } else {
      flipToPage(targetIdx);
    }
  };

  const handleJumpToId = (targetId: string) => {
    const idx = pages.findIndex((p) => p.id === targetId);
    if (idx !== -1) {
      flipToPage(idx);
    }
  };

  const handleToggleBookmark = (pageId: string) => {
    setBookmarks((prev) =>
      prev.includes(pageId) ? prev.filter((id) => id !== pageId) : [...prev, pageId]
    );
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!adminPassword.trim()) {
      setUnlockError('Please enter your administrator password.');
      return;
    }

    setIsUnlocking(true);
    try {
      const res = await verifyAdminPassword(adminPassword);
      if (res.success) {
        setAdminPassword('');
        await loadBook(true);
      } else {
        setUnlockError(res.message || 'Verification failed.');
      }
    } catch (err: any) {
      setUnlockError(err?.message || 'Verification failed.');
    } finally {
      setIsUnlocking(false);
    }
  };

  if (currentUser.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-[#0d0f18]">
        <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-[#151828] p-6 text-center space-y-2">
          <Lock className="w-8 h-8 text-red-400 mx-auto" />
          <h2 className="text-base font-bold text-gray-100">Admin Access Only</h2>
          <p className="text-xs text-gray-400">
            MJClass is strictly restricted to administrator accounts.
          </p>
        </div>
      </div>
    );
  }

  if (!hasAdminSessionToken || (!isFetchingBook && pages.length === 0 && bookError && !api.hasAuthToken())) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#0d0f18] overflow-y-auto">
        <div className="w-full max-w-md rounded-3xl border border-amber-500/30 bg-[#121524] p-6 sm:p-7 shadow-2xl space-y-5">
          <div className="flex items-center gap-3 border-b border-[#22263d] pb-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-100">Unlock MJClass (Admin)</h2>
              <p className="text-xs text-gray-400">
                Verify your admin password to decrypt and load the Mahajothish class book.
              </p>
            </div>
          </div>

          {(unlockError || bookError) && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{unlockError || bookError}</span>
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div>
              <label htmlFor="mjclass-admin-password" className="block text-xs font-semibold text-gray-300 mb-1.5">
                Administrator Password ({currentUser.username})
              </label>
              <div className="relative">
                <input
                  id="mjclass-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className="w-full bg-[#181b2c] border border-[#2a304a] rounded-xl px-3.5 py-2.5 pr-10 text-sm font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isUnlocking}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isUnlocking ? 'Verifying Admin Session...' : 'Verify & Open MJClass Book'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isFetchingBook && pages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-[#0d0f18]">
        <LoadingSpinner
          size="lg"
          text="Loading MJClass..."
          subtext="மஹா ஜோதிஷ் · Verifying Private Admin Book"
        />
      </div>
    );
  }

  if (bookError && pages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-[#0d0f18]">
        <div className="max-w-md w-full rounded-2xl border border-amber-500/30 bg-[#141726] p-6 text-center space-y-4">
          <AlertCircle className="w-9 h-9 text-amber-400 mx-auto" />
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-gray-100">Unable to Load MJClass</h2>
            <p className="text-xs text-gray-300 leading-relaxed">{bookError}</p>
          </div>
          <button
            type="button"
            onClick={() => loadBook(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const safeLastRead = lastReadPage >= 0 && lastReadPage < pages.length ? lastReadPage : 0;
  const normalizedIdx = normalizeIndex(pageIndex);
  const activePage = pages[normalizedIdx] || pages[0];

  return (
    <div
      ref={rootRef}
      className={`mjclass-root flex-1 min-h-0 flex flex-col overflow-hidden ${
        theme === 'midnight' ? 'mjclass-midnight' : ''
      }`}
    >
      {/* Compact Book Toolbar */}
      <div className="shrink-0 w-full border-b border-amber-500/20 bg-[#1a130e]/95 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setFlipping(null);
              setIsBookOpen(false);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 font-semibold cursor-pointer hover:bg-amber-500/25 shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>MJClass</span>
          </button>

          <span className="hidden sm:inline text-[11px] text-amber-200/75 truncate">
            கிரஹங்களே கோவில்களாய் · Admin Only
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleJumpVolume('class1')}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
              isBookOpen && activePage?.volume === 'class1'
                ? 'bg-amber-400 text-[#1d1208] border-amber-300 font-bold'
                : 'border-amber-400/25 text-amber-100/85 hover:bg-amber-500/15'
            }`}
          >
            வகுப்பு 1
          </button>
          <button
            type="button"
            onClick={() => handleJumpVolume('class2')}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
              isBookOpen && activePage?.volume === 'class2'
                ? 'bg-amber-400 text-[#1d1208] border-amber-300 font-bold'
                : 'border-amber-400/25 text-amber-100/85 hover:bg-amber-500/15'
            }`}
          >
            வகுப்பு 2
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerTab('chapters');
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-400/30 hover:bg-amber-500/15 text-[11px] font-medium cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">பொருளடக்கம்</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerTab('bookmarks');
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-400/30 hover:bg-amber-500/15 text-[11px] font-medium tabular-nums cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-300" />
            <span>{bookmarks.length}</span>
          </button>
        </div>
      </div>

      {/* Main Book Area */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {!isBookOpen ? (
          <BookCover
            lastReadPage={safeLastRead}
            totalPages={pages.length}
            theme={theme}
            onOpenBook={handleOpenBook}
            onSelectVolume={handleJumpVolume}
          />
        ) : (
          <>
            <BookViewer
              pages={pages}
              pageIndex={normalizedIdx}
              isDesktop={isDesktop}
              theme={theme}
              flipping={flipping}
              bookmarks={bookmarks}
              onFlipNext={handleFlipNext}
              onFlipPrev={handleFlipPrev}
              onToggleBookmark={handleToggleBookmark}
              onJumpToId={handleJumpToId}
              onOpenMjQuiz={openMjQuiz}
            />
            <DeskControls
              pages={pages}
              pageIndex={normalizedIdx}
              isDesktop={isDesktop}
              theme={theme}
              fontScale={fontScale}
              onPrev={handleFlipPrev}
              onNext={handleFlipNext}
              onScrubPage={(idx) => flipToPage(idx, true)}
              onToggleTheme={() => setTheme((t) => (t === 'parchment' ? 'midnight' : 'parchment'))}
              onChangeFontScale={(delta) =>
                setFontScale((prev) =>
                  Math.round(Math.max(0.85, Math.min(1.25, prev + delta)) * 100) / 100
                )
              }
              onCloseCover={() => {
                setFlipping(null);
                setIsBookOpen(false);
              }}
            />
          </>
        )}
      </div>

      <TocDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        theme={theme}
        chapters={chapters}
        pages={pages}
        bookmarks={bookmarks}
        currentPageIndex={normalizedIdx}
        onChangeTab={setDrawerTab}
        onSelectPage={(idx) => {
          if (!isBookOpen) handleOpenBook(idx);
          else flipToPage(idx);
        }}
        onToggleBookmark={handleToggleBookmark}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};
