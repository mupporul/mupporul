import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Grid3X3,
  Layers,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  ChapterProgressRecord,
  ChapterSummary,
  CourseDefinition,
  McqQuestion,
  PlanetPuzzle,
  QuizContextMeta,
} from './types';

interface ClassWorkspaceProps {
  course: CourseDefinition;
  chapters: ChapterSummary[];
  classQuestions: McqQuestion[];
  examQuestions: McqQuestion[];
  classPuzzles: PlanetPuzzle[];
  chapterProgress: Record<string, ChapterProgressRecord>;
  examMode: boolean;
  canAccessBook: boolean;
  onToggleExamMode: (examMode: boolean) => void;
  onBackHome: () => void;
  onStartMcq: (title: string, subset: McqQuestion[], context?: QuizContextMeta) => void;
  onStartPlanetGame: (title: string, subset: PlanetPuzzle[], context?: QuizContextMeta) => void;
  onOpenBook?: () => void;
}

export const ClassWorkspace: React.FC<ClassWorkspaceProps> = ({
  course,
  chapters,
  classQuestions,
  examQuestions,
  classPuzzles,
  chapterProgress,
  examMode,
  canAccessBook,
  onToggleExamMode,
  onBackHome,
  onStartMcq,
  onStartPlanetGame,
  onOpenBook,
}) => {
  const completedChapters = chapters.filter((c) => Boolean(chapterProgress[c.group])).length;
  const allChaptersCompleted = chapters.length > 0 && completedChapters === chapters.length;
  const currentUnlockedChapter =
    chapters.find((c) => !chapterProgress[c.group]) || chapters[0] || null;
  const examProg = course.examGroup ? chapterProgress[course.examGroup] : undefined;
  const classProgressPct =
    chapters.length > 0 ? Math.round((completedChapters / chapters.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f2233] pb-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-semibold text-gray-300 hover:text-[#f5a623] transition-colors font-tamil"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>அனைத்து வகுப்புகள்</span>
        </button>

        {canAccessBook && onOpenBook && (
          <button
            type="button"
            onClick={onOpenBook}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#f5a623] hover:underline cursor-pointer font-tamil"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>வகுப்பு {course.classNum} கதைப் புத்தகம் (AVR Book)</span>
          </button>
        )}
      </div>

      {/* Class Hero Header */}
      <section className="rounded-3xl bg-gradient-to-b from-[#181b2e] to-[#111322] border border-[#2b304c] p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 tabular-nums font-tamil">
              <span>வகுப்பு {course.classNum}</span>
              <span aria-hidden="true" className="text-gray-600">·</span>
              <span>வரிசைக் கற்றல் (Guided Order)</span>
              <span aria-hidden="true" className="text-gray-600">·</span>
              <span>{classQuestions.length + examQuestions.length} வினாக்கள்</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white font-tamil leading-snug">
              {course.title}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
              {course.subtitle}
            </p>
          </div>

          <div className="rounded-2xl bg-[#0d101b] border border-[#272b44] px-4 py-3 text-center min-w-[120px] tabular-nums">
            <div className="text-[11px] text-gray-400 font-tamil">முன்னேற்றம்</div>
            <div className="text-xl font-extrabold text-[#f5a623]">{classProgressPct}%</div>
            <div className="text-[11px] text-emerald-400 font-tamil">
              {completedChapters} / {chapters.length} முடிந்தது
            </div>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b0d17]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#f5a623] to-emerald-400 transition-all duration-300"
            style={{ width: `${classProgressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0b0d17] border border-[#272b44]">
            <button
              type="button"
              onClick={() => onToggleExamMode(false)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all whitespace-nowrap font-tamil ${
                !examMode ? 'bg-[#f5a623] text-black' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              பயிற்சி முறை
            </button>
            <button
              type="button"
              onClick={() => onToggleExamMode(true)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all whitespace-nowrap font-tamil ${
                examMode ? 'bg-cyan-400 text-black' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>தேர்வு Timer</span>
            </button>
          </div>

          {currentUnlockedChapter && (
            <button
              type="button"
              onClick={() => {
                const pool = classQuestions.filter(
                  (q) => q.group === currentUnlockedChapter.group
                );
                onStartMcq(
                  `அத்தியாயம் ${currentUnlockedChapter.ch}: ${currentUnlockedChapter.title}`,
                  pool,
                  {
                    classNum: course.classNum,
                    group: currentUnlockedChapter.group,
                    returnToClass: course.classNum,
                  }
                );
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f5a623] hover:bg-[#e69818] text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/20 cursor-pointer transition-all whitespace-nowrap font-tamil"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {completedChapters === 0
                  ? `தொடங்கு: அத்தியாயம் ${currentUnlockedChapter.ch}`
                  : allChaptersCompleted
                  ? `மறுபயிற்சி: அத்தியாயம் ${currentUnlockedChapter.ch}`
                  : `தொடரவும்: அத்தியாயம் ${currentUnlockedChapter.ch}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Step 1: Guided Order Chapters List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1f2233] pb-2">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-[#f5a623] font-tamil">
            <Layers className="w-4 h-4" />
            <span>படி 1 — அத்தியாயங்கள் (ஒன்றன் பின் ஒன்றாக வரிசைப்படி திறக்கும்)</span>
          </h2>
          <span className="text-xs text-gray-400 tabular-nums font-tamil">
            {completedChapters} / {chapters.length} முடிந்தது
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {chapters.map((chapter, idx) => {
            const prog = chapterProgress[chapter.group];
            const prevChapter = idx > 0 ? chapters[idx - 1] : null;
            const isUnlocked = idx === 0 || (prevChapter !== null && Boolean(chapterProgress[prevChapter.group]));
            const isCurrentNext = isUnlocked && !prog;
            const pool = classQuestions.filter((q) => q.group === chapter.group);

            if (!isUnlocked && prevChapter) {
              return (
                <div
                  key={chapter.group}
                  aria-disabled="true"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#1f2336] bg-[#10131e]/80 px-4 py-3.5 opacity-65 select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0 h-8 min-w-8 px-2 rounded-full bg-[#1a1e30] border border-[#2b3048] text-gray-400 font-bold text-xs flex items-center justify-center tabular-nums">
                      #{chapter.ch}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400 font-tamil">
                        <Lock className="w-3 h-3 text-gray-500 shrink-0" />
                        <span className="truncate">
                          அத்தியாயம் #{prevChapter.ch} முடித்தவுடன் திறக்கும்
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs sm:text-sm font-semibold text-gray-400 font-tamil">
                        {chapter.title}
                      </div>
                    </div>
                  </div>
                  <Lock className="h-4 w-4 shrink-0 text-gray-500" />
                </div>
              );
            }

            return (
              <button
                key={chapter.group}
                type="button"
                onClick={() =>
                  onStartMcq(`அத்தியாயம் ${chapter.ch}: ${chapter.title}`, pool, {
                    classNum: course.classNum,
                    group: chapter.group,
                    returnToClass: course.classNum,
                  })
                }
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  isCurrentNext
                    ? 'border-[#f5a623] bg-gradient-to-r from-amber-500/15 to-[#141624] shadow-md shadow-amber-500/10'
                    : 'border-emerald-500/40 bg-[#121c19] hover:border-emerald-400'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 h-8 min-w-8 px-2 rounded-full border font-bold text-xs flex items-center justify-center tabular-nums ${
                      prog
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                        : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                    }`}
                  >
                    #{chapter.ch}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums font-tamil">
                      <span className="text-gray-400">{chapter.count} வினாக்கள்</span>
                      {prog ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{prog.bestPercent}%</span>
                        </span>
                      ) : (
                        <span className="text-[#f5a623] font-bold whitespace-nowrap">
                          · தற்போதைய பாடம்
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-xs sm:text-sm font-semibold text-gray-100 font-tamil">
                      {chapter.title}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 & Step 3 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            onStartPlanetGame(
              `வகுப்பு ${course.classNum} — நவகிரகப் பெயர் புதிர்`,
              classPuzzles,
              { classNum: course.classNum, returnToClass: course.classNum }
            )
          }
          disabled={!allChaptersCompleted || classPuzzles.length === 0}
          className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 text-left transition-all ${
            allChaptersCompleted && classPuzzles.length > 0
              ? 'cursor-pointer border-[#272b44] bg-[#141624] hover:border-[#f5a623]/70 hover:bg-[#181b2e]'
              : 'cursor-not-allowed border-[#1f2336] bg-[#10131e]/80 opacity-65'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Grid3X3 className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>படி 2 — நவகிரகப் பெயர் புதிர்</span>
            </span>
            <span className="text-xs font-bold text-cyan-300 tabular-nums whitespace-nowrap shrink-0">
              {classPuzzles.length} புதிர்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-tamil">
            {allChaptersCompleted
              ? `வகுப்பு ${course.classNum} பாடங்களுக்குரிய 3×3 நவகிரகக் கட்டப் பெயர் டிகோடிங் பயிற்சி.`
              : `அனைத்து ${chapters.length} அத்தியாயங்களும் முடிந்தவுடன் திறக்கும்.`}
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            {allChaptersCompleted ? (
              <>
                <span>புதிர்களைத் தொடங்கு</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-gray-400">பூட்டப்பட்டுள்ளது</span>
              </>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            const targetPool = examQuestions.length > 0 ? examQuestions : classQuestions;
            const label =
              course.examTitle || `வகுப்பு ${course.classNum} முழுத் தேர்வு`;
            onStartMcq(label, targetPool, {
              classNum: course.classNum,
              group: course.examGroup || `class_${course.classNum}_all`,
              returnToClass: course.classNum,
            });
          }}
          disabled={
            !allChaptersCompleted || (examQuestions.length === 0 && classQuestions.length === 0)
          }
          className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 text-left transition-all ${
            allChaptersCompleted
              ? 'cursor-pointer border-[#f5a623]/45 bg-gradient-to-br from-amber-500/10 to-[#141624] hover:border-[#f5a623] hover:bg-[#181b2e]'
              : 'cursor-not-allowed border-[#1f2336] bg-[#10131e]/80 opacity-65'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Award className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>படி 3 — வகுப்பு {course.classNum} இறுதித் தேர்வு</span>
            </span>
            <span className="text-xs font-bold text-[#f5a623] tabular-nums whitespace-nowrap shrink-0">
              {(examQuestions.length > 0 ? examQuestions : classQuestions).length} வினாக்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-tamil">
            {!allChaptersCompleted
              ? `அனைத்து ${chapters.length} அத்தியாயங்களும் முடிந்தவுடன் இறுதித் தேர்வு திறக்கும்.`
              : examProg
              ? `கடந்த மதிப்பெண்: ${examProg.lastScore}/${examProg.total} (சிறந்தது ${examProg.bestPercent}%) — மீண்டும் எழுதலாம்.`
              : `வகுப்பு ${course.classNum} அனைத்துப் பாடங்களின் தொகுப்பு இறுதித் தேர்வு.`}
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            {allChaptersCompleted ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>இறுதித் தேர்வை எழுது</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-gray-400">பூட்டப்பட்டுள்ளது</span>
              </>
            )}
          </span>
        </button>
      </section>
    </div>
  );
};
