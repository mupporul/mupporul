import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  Clock,
  FileText,
  Grid3X3,
  Shuffle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { McqQuestion, PlanetPuzzle, QuizDataStats } from './types';

interface PracticeLabViewProps {
  questions: McqQuestion[];
  puzzles: PlanetPuzzle[];
  bookmarkedIds: string[];
  examMode: boolean;
  stats: QuizDataStats;
  onToggleExamMode: (examMode: boolean) => void;
  onStartMcq: (title: string, subset: McqQuestion[]) => void;
  onStartPlanetGame: (title: string, subset: PlanetPuzzle[]) => void;
  onOpenTxtManager: () => void;
  onBackHome: () => void;
}

export const PracticeLabView: React.FC<PracticeLabViewProps> = ({
  questions,
  puzzles,
  bookmarkedIds,
  examMode,
  stats,
  onToggleExamMode,
  onStartMcq,
  onStartPlanetGame,
  onOpenTxtManager,
  onBackHome,
}) => {
  const bookmarkedQuestions = questions.filter((q) => bookmarkedIds.includes(q.id));

  const startShuffled = (title: string, pool: McqQuestion[], limit?: number) => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    onStartMcq(title, limit ? shuffled.slice(0, limit) : shuffled);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f2233] pb-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-semibold text-gray-300 hover:text-[#f5a623] transition-colors font-tamil"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>வகுப்புகள் முகப்பு</span>
        </button>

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
      </div>

      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#f5a623] font-tamil">
          விரைவுப் பயிற்சி & சிறப்புக் கருவிகள்
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 font-tamil">
          அனைத்து வகுப்புகளிலிருந்தும் கலப்புத் தேர்வு, நவகிரக 3×3 புதிர் மற்றும் .txt வினா–விடை கோப்பு மேலாண்மை.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            startShuffled(
              `விரைவுத் தேர்வு (சீரற்ற ${Math.min(10, questions.length)} வினாக்கள்)`,
              questions,
              10
            )
          }
          disabled={questions.length === 0}
          className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-[#272b44] bg-[#141624] p-5 text-left hover:border-[#f5a623]/70 hover:bg-[#181b2e] disabled:opacity-40 transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Sparkles className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>விரைவுப் பயிற்சி (10 கேள்விகள்)</span>
            </span>
            <span className="text-xs font-bold text-cyan-300 tabular-nums whitespace-nowrap shrink-0">
              {Math.min(10, questions.length)} வினாக்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
            அனைத்து வகுப்புகளிலிருந்தும் 10 சீரற்ற வினாக்களை எடுத்து விரைவுப் பயிற்சி செய்யுங்கள்.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            <span>தொடங்கு</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            onStartPlanetGame('அனைத்து நவகிரகப் பெயர் புதிர்கள் (3×3)', puzzles)
          }
          disabled={puzzles.length === 0}
          className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-[#f5a623]/45 bg-gradient-to-br from-amber-500/10 to-[#141624] p-5 text-left hover:border-[#f5a623] hover:bg-[#191d32] disabled:opacity-40 transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Grid3X3 className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>நவகிரகப் பெயர் புதிர் (3×3)</span>
            </span>
            <span className="text-xs font-bold text-cyan-300 tabular-nums whitespace-nowrap shrink-0">
              {puzzles.length} புதிர்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
            பெயர் மற்றும் துணைச்சொற்களைப் பார்த்து Mupporul 3×3 கிரகக் கட்டத்தில் பொருத்துங்கள்.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            <span>விளையாடு</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            startShuffled(`மெகா கலப்புத் தேர்வு (${questions.length} வினாக்கள்)`, questions)
          }
          disabled={questions.length === 0}
          className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-[#272b44] bg-[#141624] p-5 text-left hover:border-[#f5a623]/70 hover:bg-[#181b2e] disabled:opacity-40 transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Shuffle className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>சீரற்ற மெகா தேர்வு</span>
            </span>
            <span className="text-xs font-bold text-gray-300 tabular-nums whitespace-nowrap shrink-0">
              {questions.length} வினாக்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
            அனைத்து வகுப்புகளின் வினாக்களையும் கலவையான வரிசையில் முழுமையாகப் பயிற்சி செய்யலாம்.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            <span>கலப்புத் தேர்வு தொடங்கு</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStartMcq(`முழுப் பயிற்சி (${questions.length})`, questions)}
          disabled={questions.length === 0}
          className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-[#272b44] bg-[#141624] p-5 text-left hover:border-[#f5a623]/70 hover:bg-[#181b2e] disabled:opacity-40 transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <Trophy className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>வரிசையான முழு வங்கி</span>
            </span>
            <span className="text-xs font-bold text-gray-300 tabular-nums whitespace-nowrap shrink-0">
              {questions.length} வினாக்கள்
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
            கேள்வி 1 முதல் {questions.length} வரை இடைவிடாமல் வரிசையாகப் பயிற்சி செய்யுங்கள்.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            <span>தொடங்கு</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>

        {bookmarkedQuestions.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onStartMcq(`குறித்த கேள்விகள் (${bookmarkedQuestions.length})`, bookmarkedQuestions)
            }
            className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-cyan-500/40 bg-cyan-950/20 p-5 text-left hover:border-cyan-400 transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
                <Bookmark className="h-5 w-5 text-cyan-400 shrink-0" />
                <span>குறித்த கேள்விகள்</span>
              </span>
              <span className="text-xs font-bold text-cyan-300 tabular-nums whitespace-nowrap shrink-0">
                {bookmarkedQuestions.length} சேமித்தது
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
              பயிற்சியின் போது நீங்கள் நட்சத்திரமிட்ட கேள்விகளை மட்டும் தனியாகப் பயிற்சி செய்யுங்கள்.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 font-tamil">
              <span>சேமித்தவற்றைத் தொடங்கு</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenTxtManager}
          className="flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-[#272b44] bg-[#141624] p-5 text-left hover:border-[#f5a623]/70 hover:bg-[#181b2e] transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white font-tamil">
              <FileText className="h-5 w-5 text-[#f5a623] shrink-0" />
              <span>உரைக் கோப்பு (.txt) மேலாளர்</span>
            </span>
            <span className="text-xs font-bold text-emerald-400 whitespace-nowrap shrink-0">
              {stats.sourceMode === 'custom-txt' ? 'தனிப்பயன் .txt' : 'இயல்புநிலை .txt'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 font-tamil leading-relaxed">
            புதிய வகுப்பு அல்லது கேள்வி–விடை <code>.txt</code> கோப்புகளைப் பதிவேற்றி உடனடியாகப் படியுங்கள்.
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#f5a623] font-tamil">
            <span>.txt கோப்பைத் திற</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </div>
  );
};
