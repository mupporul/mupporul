import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { BannerHeader } from './BannerHeader';
import { ClassWorkspace } from './ClassWorkspace';
import { HomeModes } from './HomeModes';
import { McqQuizPlayer } from './McqQuizPlayer';
import { PlanetGridPlayer } from './PlanetGridPlayer';
import { PracticeLabView } from './PracticeLabView';
import { NextCourseAction, ResultsSummary } from './ResultsSummary';
import { TxtFileManagerModal } from './TxtFileManagerModal';
import {
  ActiveView,
  ChapterProgressRecord,
  ChapterSummary,
  CourseDefinition,
  McqHistoryItem,
  McqQuestion,
  PlanetHistoryItem,
  PlanetPuzzle,
  QuizContextMeta,
  QuizDataStats,
} from './types';
import {
  parseCoursesTxt,
  parsePlanetPuzzlesTxt,
  parseQuestionsWithAnswers,
} from './txtQuizParser';

const BOOKMARK_STORAGE_KEY = 'mjquiz_bookmarks_v1';
const PROGRESS_STORAGE_KEY = 'mjquiz_chapter_progress_v1';

export const MjQuizWorkspace: React.FC = () => {
  const { currentUser, hasSessionToken, verifySessionPassword, setActiveTab } = useApp();
  const canAccessBook = currentUser.role === 'admin';
  const canAccessMjQuiz = currentUser.role === 'contributor' || currentUser.role === 'admin';

  const [questionsText, setQuestionsText] = useState('');
  const [answersText, setAnswersText] = useState('');
  const [puzzlesText, setPuzzlesText] = useState('');
  const [coursesText, setCoursesText] = useState('');

  const [courses, setCourses] = useState<CourseDefinition[]>([]);
  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [puzzles, setPuzzles] = useState<PlanetPuzzle[]>([]);
  const [stats, setStats] = useState<QuizDataStats>({
    totalQuestions: 0,
    matchedAnswers: 0,
    unmatchedQuestions: 0,
    totalPuzzles: 0,
    liveClassesCount: 0,
    totalCoursesCount: 0,
    sourceMode: 'server-txt',
    sourceLabel: 'Private Server (.txt Bank)',
    loadedAt: '',
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Inline password verification prompt when page reload cleared JS-memory Bearer token
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [examMode, setExamMode] = useState(false);
  const [view, setView] = useState<ActiveView>({ type: 'home' });
  const [isTxtModalOpen, setIsTxtModalOpen] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [chapterProgress, setChapterProgress] = useState<Record<string, ChapterProgressRecord>>(
    () => {
      try {
        const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
        return saved ? (JSON.parse(saved) as Record<string, ChapterProgressRecord>) : {};
      } catch {
        return {};
      }
    }
  );

  const buildFromTexts = useCallback(
    (
      qTxt: string,
      aTxt: string,
      pTxt: string,
      cTxt: string,
      sourceMode: 'server-txt' | 'custom-txt',
      sourceLabel: string
    ) => {
      const parsedMcq = parseQuestionsWithAnswers(qTxt, aTxt);
      const parsedPuzzles = parsePlanetPuzzlesTxt(pTxt);
      let parsedCourses = parseCoursesTxt(cTxt);

      const uniqueClasses = Array.from(new Set(parsedMcq.questions.map((q) => q.classNum))).sort(
        (a, b) => a - b
      );
      if (parsedCourses.length === 0) {
        parsedCourses = uniqueClasses.map((clsNum) => ({
          classNum: clsNum,
          title: `வகுப்பு ${clsNum}`,
          subtitle: 'பாடத்திட்டப் பயிற்சிகள்',
        }));
      }

      setQuestionsText(qTxt);
      setAnswersText(aTxt);
      setPuzzlesText(pTxt);
      setCoursesText(cTxt);
      setCourses(parsedCourses);
      setQuestions(parsedMcq.questions);
      setPuzzles(parsedPuzzles);
      setStats({
        totalQuestions: parsedMcq.questions.length,
        matchedAnswers: parsedMcq.matchedAnswers,
        unmatchedQuestions: parsedMcq.unmatchedQuestions,
        totalPuzzles: parsedPuzzles.length,
        liveClassesCount: uniqueClasses.length,
        totalCoursesCount: parsedCourses.length,
        sourceMode,
        sourceLabel,
        loadedAt: new Date().toLocaleTimeString(),
      });
    },
    []
  );

  const loadPrivateQuizSources = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const payload = await api.getMjQuizSources(forceRefresh);
        buildFromTexts(
          payload.questionsText,
          payload.answersText,
          payload.puzzlesText,
          payload.coursesText,
          'server-txt',
          payload.sourceLabel
        );
      } catch (err: any) {
        if (err?.status === 401) {
          api.setAuthToken(null);
        }
        setLoadError(
          err instanceof Error
            ? err.message
            : 'வினா–விடை உரைக் கோப்புகளை ஏற்றுவதில் பிழை ஏற்பட்டது.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [buildFromTexts]
  );

  useEffect(() => {
    if (canAccessMjQuiz && hasSessionToken && questions.length === 0 && !isLoading) {
      void loadPrivateQuizSources();
    }
  }, [canAccessMjQuiz, hasSessionToken, questions.length, isLoading, loadPrivateQuizSources]);

  const chapters = useMemo<ChapterSummary[]>(() => {
    const map = new Map<string, ChapterSummary>();
    for (const q of questions) {
      if (!q.group.startsWith('ch')) continue;
      const existing = map.get(q.group);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(q.group, {
          ch: q.ch,
          classNum: q.classNum,
          group: q.group,
          title: q.groupLabel,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.ch - b.ch);
  }, [questions]);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const recordGroupProgress = useCallback(
    (subset: McqQuestion[], score: number, explicitGroup?: string) => {
      if (subset.length === 0) return;
      const groupKey =
        explicitGroup ||
        (subset.every((q) => q.group === subset[0].group) ? subset[0].group : '');
      if (!groupKey) return;

      const pct = Math.round((score / subset.length) * 100);
      setChapterProgress((prev) => {
        const existing = prev[groupKey];
        const next: Record<string, ChapterProgressRecord> = {
          ...prev,
          [groupKey]: {
            bestPercent: existing ? Math.max(existing.bestPercent, pct) : pct,
            attempts: (existing?.attempts ?? 0) + 1,
            lastScore: score,
            total: subset.length,
          },
        };
        try {
          localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const startMcq = (title: string, subset: McqQuestion[], context?: QuizContextMeta) => {
    if (subset.length === 0) return;
    setView({ type: 'mcq', title, questions: subset, examMode, context });
  };

  const startQuick10 = () => {
    if (questions.length === 0) return;
    const shuffled = [...questions].sort(() => Math.random() - 0.5).slice(0, 10);
    startMcq('விரைவுத் தேர்வு (சீரற்ற 10 வினாக்கள்)', shuffled);
  };

  const startPlanetGame = (
    title: string,
    subset: PlanetPuzzle[],
    context?: QuizContextMeta
  ) => {
    if (subset.length === 0) return;
    setView({ type: 'planet', title, puzzles: subset, context });
  };

  const startBookmarkedQuiz = () => {
    const saved = questions.filter((q) => bookmarkedIds.includes(q.id));
    if (saved.length > 0) {
      startMcq(`குறித்து வைத்த கேள்விகள் (${saved.length})`, saved);
    } else {
      setView({ type: 'practice-lab' });
    }
  };

  const computeNextActionForMcq = (context?: QuizContextMeta): NextCourseAction | undefined => {
    if (!context?.classNum || !context.group) return undefined;
    const clsChapters = chapters.filter((c) => c.classNum === context.classNum);
    const currentCourse = courses.find((c) => c.classNum === context.classNum);

    if (context.group.startsWith('ch')) {
      const idx = clsChapters.findIndex((c) => c.group === context.group);
      if (idx !== -1 && idx + 1 < clsChapters.length) {
        const nextCh = clsChapters[idx + 1];
        const nextPool = questions.filter((q) => q.group === nextCh.group);
        return {
          label: `அடுத்த அத்தியாயம் (#${nextCh.ch})`,
          onClick: () =>
            startMcq(`அத்தியாயம் ${nextCh.ch}: ${nextCh.title}`, nextPool, {
              classNum: context.classNum,
              group: nextCh.group,
              returnToClass: context.classNum,
            }),
        };
      }
      if (currentCourse?.examGroup) {
        const examPool = questions.filter((q) => q.group === currentCourse.examGroup);
        if (examPool.length > 0) {
          return {
            label: `வகுப்பு ${context.classNum} இறுதித் தேர்வுக்குச் செல்`,
            onClick: () =>
              startMcq(
                currentCourse.examTitle || `வகுப்பு ${context.classNum} இறுதித் தேர்வு`,
                examPool,
                {
                  classNum: context.classNum,
                  group: currentCourse.examGroup,
                  returnToClass: context.classNum,
                }
              ),
          };
        }
      }
    }

    const nextClassCourse = courses.find(
      (c) =>
        c.classNum > context.classNum! && questions.some((q) => q.classNum === c.classNum)
    );
    if (nextClassCourse) {
      return {
        label: `வகுப்பு ${nextClassCourse.classNum}-க்குச் செல்`,
        onClick: () => setView({ type: 'class', classNum: nextClassCourse.classNum }),
      };
    }

    return undefined;
  };

  const handleOpenBook = canAccessBook ? () => setActiveTab('storybook') : undefined;

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!unlockPassword.trim()) {
      setUnlockError('Please enter your Mupporul password.');
      return;
    }

    setIsUnlocking(true);
    try {
      const res = await verifySessionPassword(unlockPassword);
      if (res.success) {
        setUnlockPassword('');
        await loadPrivateQuizSources(true);
      } else {
        setUnlockError(res.message || 'Verification failed.');
      }
    } catch (err: any) {
      setUnlockError(err?.message || 'Verification failed.');
    } finally {
      setIsUnlocking(false);
    }
  };

  if (!canAccessMjQuiz) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#0d0f18]">
        <div className="w-full max-w-md rounded-3xl border border-[#272b44] bg-[#121524] p-6 text-center space-y-2">
          <h2 className="text-base font-bold text-gray-100">Access Restricted</h2>
          <p className="text-xs text-gray-400">
            MJQuiz (பாடத்திட்டம்) is available only for Contributor and Admin accounts.
          </p>
        </div>
      </div>
    );
  }

  if (!hasSessionToken || (!isLoading && questions.length === 0 && loadError && !api.hasAuthToken())) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#0d0f18] overflow-y-auto">
        <div className="w-full max-w-md rounded-3xl border border-amber-500/30 bg-[#121524] p-6 sm:p-7 shadow-2xl space-y-5">
          <div className="flex items-center gap-3 border-b border-[#22263d] pb-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-100">Unlock MJQuiz</h2>
              <p className="text-xs text-gray-400">
                Verify your password to securely load private MJQuiz lessons and exercises.
              </p>
            </div>
          </div>

          {(unlockError || loadError) && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{unlockError || loadError}</span>
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div>
              <label htmlFor="mjquiz-session-password" className="block text-xs font-semibold text-gray-300 mb-1.5">
                Password ({currentUser.username})
              </label>
              <div className="relative">
                <input
                  id="mjquiz-session-password"
                  type={showPassword ? 'text' : 'password'}
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  placeholder="Enter your password"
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
              {isUnlocking ? 'Verifying Session...' : 'Verify & Open MJQuiz'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeCourseForWorkspace =
    view.type === 'class' ? courses.find((c) => c.classNum === view.classNum) : undefined;

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#0d0f18] overflow-hidden">
      <div className="shrink-0 w-full z-20">
        <BannerHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showSearchRow={view.type === 'home' && questions.length > 0}
          bookmarkCount={bookmarkedIds.length}
          canAccessBook={canAccessBook}
          onGoHome={() => setView({ type: 'home' })}
          onStartQuick10={startQuick10}
          onSelectBookmarks={startBookmarkedQuiz}
          onOpenTxtManager={() => setIsTxtModalOpen(true)}
          onOpenBook={handleOpenBook}
          isCustomTxt={stats.sourceMode === 'custom-txt'}
        />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 px-4 text-center space-y-3">
            <Loader2 className="w-9 h-9 text-[#f5a623] animate-spin" />
            <p className="text-sm font-bold text-gray-200 font-tamil">
              MJQuiz பாடத்திட்ட வினா–விடை கோப்புகள் ஏற்றப்படுகின்றன...
            </p>
          </div>
        ) : loadError && questions.length === 0 ? (
          <div className="mx-auto max-w-md my-12 rounded-3xl border border-red-500/40 bg-[#141624] p-6 text-center space-y-4">
            <p className="text-sm font-semibold text-red-300 font-tamil">{loadError}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void loadPrivateQuizSources(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f5a623] text-black text-xs font-bold cursor-pointer font-tamil"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>மீண்டும் முயற்சி</span>
              </button>
              <button
                type="button"
                onClick={() => setIsTxtModalOpen(true)}
                className="px-4 py-2 rounded-full border border-[#2e3146] text-xs font-semibold text-gray-200 cursor-pointer font-tamil"
              >
                .txt பதிவேற்று
              </button>
            </div>
          </div>
        ) : view.type === 'home' ? (
          <HomeModes
            courses={courses}
            questions={questions}
            puzzles={puzzles}
            chapters={chapters}
            searchQuery={searchQuery}
            chapterProgress={chapterProgress}
            canAccessBook={canAccessBook}
            onSelectClass={(classNum) => setView({ type: 'class', classNum })}
            onStartMcq={startMcq}
            onOpenPracticeLab={() => setView({ type: 'practice-lab' })}
            onOpenTxtManager={() => setIsTxtModalOpen(true)}
            onOpenBook={handleOpenBook}
          />
        ) : view.type === 'class' && activeCourseForWorkspace ? (
          <ClassWorkspace
            course={activeCourseForWorkspace}
            chapters={chapters.filter((c) => c.classNum === view.classNum)}
            classQuestions={questions.filter(
              (q) => q.classNum === view.classNum && q.group.startsWith('ch')
            )}
            examQuestions={questions.filter(
              (q) =>
                q.classNum === view.classNum &&
                (activeCourseForWorkspace.examGroup
                  ? q.group === activeCourseForWorkspace.examGroup
                  : !q.group.startsWith('ch'))
            )}
            classPuzzles={puzzles.filter((p) => p.classNum === view.classNum)}
            chapterProgress={chapterProgress}
            examMode={examMode}
            canAccessBook={canAccessBook}
            onToggleExamMode={setExamMode}
            onBackHome={() => setView({ type: 'home' })}
            onStartMcq={startMcq}
            onStartPlanetGame={startPlanetGame}
            onOpenBook={handleOpenBook}
          />
        ) : view.type === 'practice-lab' ? (
          <PracticeLabView
            questions={questions}
            puzzles={puzzles}
            bookmarkedIds={bookmarkedIds}
            examMode={examMode}
            stats={stats}
            onToggleExamMode={setExamMode}
            onStartMcq={startMcq}
            onStartPlanetGame={startPlanetGame}
            onOpenTxtManager={() => setIsTxtModalOpen(true)}
            onBackHome={() => setView({ type: 'home' })}
          />
        ) : view.type === 'mcq' ? (
          <McqQuizPlayer
            key={`${view.title}_${view.questions.length}_${view.examMode}`}
            title={view.title}
            questions={view.questions}
            examMode={view.examMode}
            bookmarkedIds={bookmarkedIds}
            canAccessBook={canAccessBook}
            onToggleBookmark={toggleBookmark}
            onOpenBook={handleOpenBook}
            onExit={() =>
              view.context?.returnToClass
                ? setView({ type: 'class', classNum: view.context.returnToClass })
                : setView({ type: 'home' })
            }
            onComplete={(score: number, history: McqHistoryItem[], elapsedSeconds: number) => {
              recordGroupProgress(view.questions, score, view.context?.group);
              setView({
                type: 'mcq-results',
                title: view.title,
                score,
                history,
                originalQuestions: view.questions,
                elapsedSeconds,
                examMode: view.examMode,
                context: view.context,
              });
            }}
          />
        ) : view.type === 'planet' ? (
          <PlanetGridPlayer
            key={`${view.title}_${view.puzzles.length}`}
            title={view.title}
            puzzles={view.puzzles}
            canAccessBook={canAccessBook}
            onOpenBook={handleOpenBook}
            onExit={() =>
              view.context?.returnToClass
                ? setView({ type: 'class', classNum: view.context.returnToClass })
                : setView({ type: 'home' })
            }
            onComplete={(score: number, history: PlanetHistoryItem[]) => {
              setView({
                type: 'planet-results',
                title: view.title,
                score,
                history,
                originalPuzzles: view.puzzles,
                context: view.context,
              });
            }}
          />
        ) : view.type === 'mcq-results' ? (
          <ResultsSummary
            mode="mcq"
            title={view.title}
            score={view.score}
            history={view.history}
            elapsedSeconds={view.elapsedSeconds}
            nextAction={computeNextActionForMcq(view.context)}
            backToClassLabel={
              view.context?.returnToClass
                ? `வகுப்பு ${view.context.returnToClass}`
                : undefined
            }
            onBackToClass={
              view.context?.returnToClass
                ? () => setView({ type: 'class', classNum: view.context!.returnToClass! })
                : undefined
            }
            onGoHome={() => setView({ type: 'home' })}
            onPlayAgain={() =>
              startMcq(view.title, view.originalQuestions, view.context)
            }
            onRetryMissed={() => {
              const missedIds = new Set(
                view.history.filter((h) => !h.isCorrect).map((h) => h.id)
              );
              const subset = view.originalQuestions.filter((q) => missedIds.has(q.id));
              if (subset.length > 0) {
                startMcq(`${view.title} (தவறியவை மறுபயிற்சி)`, subset, view.context);
              }
            }}
          />
        ) : view.type === 'planet-results' ? (
          <ResultsSummary
            mode="planet"
            title={view.title}
            score={view.score}
            history={view.history}
            backToClassLabel={
              view.context?.returnToClass
                ? `வகுப்பு ${view.context.returnToClass}`
                : undefined
            }
            onBackToClass={
              view.context?.returnToClass
                ? () => setView({ type: 'class', classNum: view.context!.returnToClass! })
                : undefined
            }
            onGoHome={() => setView({ type: 'home' })}
            onPlayAgain={() =>
              startPlanetGame(view.title, view.originalPuzzles, view.context)
            }
          />
        ) : null}
      </div>

      {isTxtModalOpen && (
        <TxtFileManagerModal
          isOpen={isTxtModalOpen}
          questionsText={questionsText}
          answersText={answersText}
          stats={stats}
          onClose={() => setIsTxtModalOpen(false)}
          onApplyCustomTxt={(newQ, newA, label) => {
            buildFromTexts(newQ, newA, puzzlesText, coursesText, 'custom-txt', label);
            setView({ type: 'home' });
          }}
          onRestoreServerTxt={() => loadPrivateQuizSources(true)}
        />
      )}
    </div>
  );
};
