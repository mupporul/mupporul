import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Play,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  ChapterProgressRecord,
  ChapterSummary,
  CourseDefinition,
  McqQuestion,
  PlanetPuzzle,
  QuizContextMeta,
} from './types';

interface HomeModesProps {
  courses: CourseDefinition[];
  questions: McqQuestion[];
  puzzles: PlanetPuzzle[];
  chapters: ChapterSummary[];
  searchQuery: string;
  chapterProgress: Record<string, ChapterProgressRecord>;
  canAccessBook: boolean;
  onSelectClass: (classNum: number) => void;
  onStartMcq: (title: string, subset: McqQuestion[], context?: QuizContextMeta) => void;
  onOpenPracticeLab: () => void;
  onOpenTxtManager: () => void;
  onOpenBook?: () => void;
}

export const HomeModes: React.FC<HomeModesProps> = ({
  courses,
  questions,
  puzzles,
  chapters,
  searchQuery,
  chapterProgress,
  canAccessBook,
  onSelectClass,
  onStartMcq,
  onOpenPracticeLab,
  onOpenTxtManager,
  onOpenBook,
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const cleanNumQuery = normalizedQuery.replace(/^#/, '');

  const filteredQuestions = normalizedQuery
    ? questions.filter((q) => {
        if (
          /^\d+$/.test(cleanNumQuery) &&
          (String(q.ch) === cleanNumQuery || String(q.classNum) === cleanNumQuery)
        ) {
          return true;
        }
        return (
          q.question.toLowerCase().includes(normalizedQuery) ||
          q.groupLabel.toLowerCase().includes(normalizedQuery) ||
          q.options.some((o) => o.toLowerCase().includes(normalizedQuery)) ||
          q.explanation.toLowerCase().includes(normalizedQuery)
        );
      })
    : [];

  const liveCourses = courses.filter((c) => questions.some((q) => q.classNum === c.classNum));
  const completedChaptersCount = chapters.filter((c) => Boolean(chapterProgress[c.group])).length;
  const nextChapter = chapters.find((c) => !chapterProgress[c.group]) || chapters[0] || null;
  const overallChapterPct =
    chapters.length > 0 ? Math.round((completedChaptersCount / chapters.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-4 py-5 sm:px-6 sm:py-7">
      {normalizedQuery ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f2233] pb-3">
            <div>
              <h2 className="text-lg font-bold text-[#f5a623] font-tamil">
                தேடல் முடிவுகள்: “{searchQuery}”
              </h2>
              <p className="text-xs text-gray-400 tabular-nums mt-0.5 font-tamil">
                {filteredQuestions.length} வினாக்கள் கண்டறியப்பட்டன
              </p>
            </div>
            {filteredQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onStartMcq(`தேடல் பயிற்சி: “${searchQuery}”`, filteredQuestions)}
                className="px-4 py-2 rounded-full bg-[#f5a623] hover:bg-[#e69818] text-black font-bold text-xs cursor-pointer transition-all whitespace-nowrap font-tamil"
              >
                இந்த {filteredQuestions.length} கேள்விகளையும் பயிற்சி செய்
              </button>
            )}
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl border border-[#24273d] bg-[#141624] p-8 text-center">
              <p className="text-sm text-gray-300 font-tamil">
                பொருந்தும் கேள்விகள் இல்லை. வேறு சொல் அல்லது #1–#14 எண் கொண்டு தேடவும்.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredQuestions.slice(0, 12).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectClass(q.classNum)}
                  className="rounded-2xl border border-[#24273d] bg-[#141624] hover:border-[#f5a623]/70 hover:bg-[#181b2e] p-4 text-left cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-cyan-300 font-semibold mb-1.5 font-tamil">
                    <span>
                      வகுப்பு {q.classNum} · #{q.ch} · {q.groupLabel}
                    </span>
                    <span className="text-[#f5a623] shrink-0">வகுப்பு {q.classNum} திற →</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-100 font-tamil leading-relaxed">
                    {q.question}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Compact Course Hero + Continue Learning Card */}
          <section className="rounded-3xl bg-gradient-to-b from-[#181b2e] to-[#111322] border border-[#2b304c] p-5 sm:p-7 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/8 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-[auto_1fr] lg:items-center">
              <div className="mx-auto w-full max-w-[230px] rounded-2xl bg-gradient-to-br from-[#1f243d] to-[#121526] border-2 border-[#f5a623]/55 gold-glow px-5 py-5 text-center space-y-2">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#f5a623]" />
                </div>
                <p className="text-lg font-extrabold text-amber-200 font-tamil">மஹா ஜோதிஷ்</p>
                <p className="text-[11px] font-bold tracking-widest uppercase text-[#f5a623] font-cinzel">
                  MJQuiz Private
                </p>
              </div>

              <div className="space-y-3 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-300 font-tamil">
                  <GraduationCap className="w-4 h-4 text-[#f5a623]" />
                  <span>வழிகாட்டப்பட்ட பாடத்திட்டம் · {liveCourses.length} வகுப்புகள்</span>
                </div>

                <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#f5a623]">
                  MJQuiz{' '}
                  <span className="font-tamil text-white font-bold text-xl sm:text-2xl">
                    · உங்கள் கற்றல் பயணம்
                  </span>
                </h1>

                <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
                  வகுப்பைத் தேர்ந்தெடுத்து முதல் அத்தியாயத்திலிருந்து வரிசையாக (Guided Order) முடித்த பின்
                  அடுத்தடுத்த அத்தியாயங்கள், நவகிரகப் புதிர் மற்றும் வகுப்பு இறுதித் தேர்வை நிறைவு செய்யுங்கள்.
                </p>

                <div className="space-y-1.5 max-w-xl mx-auto lg:mx-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-300 tabular-nums font-tamil">
                    <span>
                      வகுப்புகள்: <strong className="text-cyan-300">{liveCourses.length}</strong> ·
                      முடித்த அத்தியாயங்கள்:{' '}
                      <strong className="text-[#f5a623]">
                        {completedChaptersCount} / {chapters.length}
                      </strong>
                    </span>
                    <span className="font-bold text-emerald-400">{overallChapterPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b0d17]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f5a623] to-emerald-400 transition-all duration-300"
                      style={{ width: `${overallChapterPct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                  {nextChapter && (
                    <button
                      type="button"
                      onClick={() => {
                        const pool = questions.filter((q) => q.group === nextChapter.group);
                        onStartMcq(`அத்தியாயம் ${nextChapter.ch}: ${nextChapter.title}`, pool, {
                          classNum: nextChapter.classNum,
                          group: nextChapter.group,
                          returnToClass: nextChapter.classNum,
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f5a623] hover:bg-[#e69818] text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/20 cursor-pointer transition-all whitespace-nowrap font-tamil"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>
                        {completedChaptersCount === 0
                          ? `தொடங்கு: வகுப்பு ${nextChapter.classNum} · அத்தி. ${nextChapter.ch}`
                          : `தொடரவும்: வகுப்பு ${nextChapter.classNum} · அத்தி. ${nextChapter.ch}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenPracticeLab}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#181a27] hover:bg-[#222538] text-gray-100 border border-[#2e3146] hover:border-[#f5a623]/60 font-semibold text-xs cursor-pointer transition-all whitespace-nowrap font-tamil"
                  >
                    <span>விரைவுப் பயிற்சி ({questions.length} · {puzzles.length} புதிர்கள்)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenTxtManager}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#181a27] hover:bg-[#222538] text-gray-100 border border-[#2e3146] hover:border-cyan-400/60 font-semibold text-xs cursor-pointer transition-all whitespace-nowrap font-tamil"
                  >
                    <Upload className="w-3.5 h-3.5 text-cyan-400" />
                    <span>.txt ஏற்று</span>
                  </button>

                  {canAccessBook && onOpenBook && (
                    <button
                      type="button"
                      onClick={onOpenBook}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#181a27] hover:bg-[#222538] text-gray-100 border border-[#2e3146] hover:border-[#f5a623]/60 font-semibold text-xs cursor-pointer transition-all whitespace-nowrap font-tamil"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#f5a623]" />
                      <span>கதைப் புத்தகம் (AVR Book)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Active Classes Only */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1f2233] pb-2">
              <h2 className="text-base sm:text-lg font-bold text-[#f5a623] font-tamil">
                பாடத்திட்ட வகுப்புகள் ({liveCourses.length})
              </h2>
              <span className="text-xs text-gray-400 font-tamil">
                வகுப்பைத் திறந்து வரிசைப்படி (Guided Order) அத்தியாயங்களை முடிக்கவும்
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {liveCourses.map((course) => {
                const clsChapters = chapters.filter((c) => c.classNum === course.classNum);
                const clsQuestions = questions.filter((q) => q.classNum === course.classNum);
                const clsPuzzles = puzzles.filter((p) => p.classNum === course.classNum);

                const doneInClass = clsChapters.filter((c) =>
                  Boolean(chapterProgress[c.group])
                ).length;
                const pct =
                  clsChapters.length > 0
                    ? Math.round((doneInClass / clsChapters.length) * 100)
                    : 0;
                const isCompleted = clsChapters.length > 0 && doneInClass === clsChapters.length;

                return (
                  <button
                    key={course.classNum}
                    type="button"
                    onClick={() => onSelectClass(course.classNum)}
                    className={`cursor-pointer rounded-2xl border p-5 text-left flex flex-col justify-between gap-3.5 transition-all ${
                      isCompleted
                        ? 'border-emerald-500/45 bg-[#121c19] hover:border-emerald-400'
                        : 'border-[#f5a623]/45 bg-gradient-to-br from-amber-500/8 to-[#141624] hover:border-[#f5a623] hover:bg-[#191d32]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`h-7 min-w-7 px-2.5 rounded-full border font-bold text-xs inline-flex items-center justify-center tabular-nums ${
                          isCompleted
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                        }`}
                      >
                        #{course.classNum}
                      </span>

                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 whitespace-nowrap shrink-0 font-tamil">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>முடிந்தது</span>
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#f5a623] tabular-nums whitespace-nowrap shrink-0 font-tamil">
                          {clsChapters.length} அத்தி. · {clsQuestions.length} வினாக்கள்
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-white font-tamil leading-snug">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs text-gray-300 font-tamil leading-relaxed">
                        {course.subtitle}
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-gray-400 tabular-nums font-tamil">
                        <span>
                          முன்னேற்றம்: {doneInClass}/{clsChapters.length} அத்தியாயங்கள் ·{' '}
                          {clsPuzzles.length} புதிர்கள்
                        </span>
                        <span className="font-bold text-gray-200">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0b0d17]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCompleted ? 'bg-emerald-400' : 'bg-[#f5a623]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1 text-xs font-bold text-[#f5a623] font-tamil pt-0.5">
                        <span>வகுப்பு {course.classNum}-க்குள் செல்</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
