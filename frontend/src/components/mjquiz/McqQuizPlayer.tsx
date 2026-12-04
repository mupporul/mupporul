import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Lock,
  XCircle,
} from 'lucide-react';
import { McqHistoryItem, McqQuestion } from './types';
import { fireCelebration } from './confetti';

interface McqQuizPlayerProps {
  title: string;
  questions: McqQuestion[];
  examMode: boolean;
  bookmarkedIds: string[];
  canAccessBook: boolean;
  onToggleBookmark: (id: string) => void;
  onComplete: (score: number, history: McqHistoryItem[], elapsedSeconds: number) => void;
  onExit: () => void;
  onOpenBook?: () => void;
}

export const McqQuizPlayer: React.FC<McqQuizPlayerProps> = ({
  title,
  questions,
  examMode,
  bookmarkedIds,
  canAccessBook,
  onToggleBookmark,
  onComplete,
  onExit,
  onOpenBook,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [history, setHistory] = useState<McqHistoryItem[]>([]);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isBookmarked = currentQuestion ? bookmarkedIds.includes(currentQuestion.id) : false;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleLock = () => {
    if (isLocked || selectedIndex === null || !currentQuestion) return;
    const isCorrect = selectedIndex === currentQuestion.answerIndex;
    const nextScore = isCorrect ? score + 1 : score;
    const nextHistory: McqHistoryItem[] = [
      ...history,
      {
        id: currentQuestion.id,
        ch: currentQuestion.ch,
        groupLabel: currentQuestion.groupLabel,
        question: currentQuestion.question,
        options: currentQuestion.options,
        selectedIndex,
        correctIndex: currentQuestion.answerIndex,
        isCorrect,
        explanation: currentQuestion.explanation,
      },
    ];

    setHistory(nextHistory);

    if (examMode) {
      if (isCorrect) setScore(nextScore);
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
        setSelectedIndex(null);
      } else {
        fireCelebration('grand');
        onComplete(nextScore, nextHistory, elapsedSeconds);
      }
      return;
    }

    setIsLocked(true);
    if (isCorrect) {
      setScore(nextScore);
      setStreak((prev) => prev + 1);
      fireCelebration('medium');
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIndex(null);
      setIsLocked(false);
    } else {
      fireCelebration('grand');
      onComplete(score, history, elapsedSeconds);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion) return;
      if (['1', '2', '3', '4'].includes(e.key) && !isLocked) {
        const idx = Number(e.key) - 1;
        if (idx < currentQuestion.options.length) {
          setSelectedIndex(idx);
        }
      } else if (e.key === 'Enter') {
        if (!isLocked && selectedIndex !== null) {
          e.preventDefault();
          handleLock();
        } else if (isLocked) {
          e.preventDefault();
          handleNext();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, isLocked, selectedIndex, currentIndex, score, history, elapsedSeconds]);

  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const isCorrectSelection = isLocked && selectedIndex === currentQuestion.answerIndex;
  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');

  const handleCopyForWhatsApp = async () => {
    if (!currentQuestion) return;
    const labels = ['A', 'B', 'C', 'D'];
    const lines = [
      `*${title} · #${currentQuestion.ch}*`,
      `*கேள்வி:* ${currentQuestion.question}`,
      ...currentQuestion.options.map((opt, idx) => `${labels[idx] ?? idx + 1}) ${opt}`),
    ];
    if (isLocked && !examMode) {
      lines.push(
        `✅ *சரியான விடை:* ${labels[currentQuestion.answerIndex] ?? ''}) ${currentQuestion.options[currentQuestion.answerIndex]}`
      );
      if (currentQuestion.explanation) {
        lines.push(`💡 *விளக்கம்:* ${currentQuestion.explanation}`);
      }
    } else {
      lines.push('🤔 உங்கள் விடையை குரூப்பில் பகிருங்கள்!');
    }
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      if (document.execCommand('copy')) {
        setCopiedWhatsApp(true);
        window.setTimeout(() => setCopiedWhatsApp(false), 2000);
      }
      document.body.removeChild(ta);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5 px-3 sm:px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#212437] text-xs">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-gray-300 hover:text-[#f5a623] font-semibold transition-colors font-tamil"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>முகப்பு</span>
        </button>

        <div className="flex items-center gap-2.5 tabular-nums font-tamil">
          <span className="px-2.5 py-1 rounded-full bg-[#1b1e30] border border-[#2b304c] text-amber-300 font-bold text-[11px]">
            கேள்வி {currentIndex + 1} / {questions.length}
          </span>
          <span className="inline-flex items-center gap-1 text-gray-400 text-[11px]">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {mins}:{secs}
            </span>
          </span>
          {!examMode && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 font-bold text-[11px]">
              மதிப்பெண்: {score}
            </span>
          )}
          {!examMode && streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-[#f5a623] font-bold text-[11px]">
              <Flame className="w-3.5 h-3.5" />
              <span>{streak}</span>
            </span>
          )}
        </div>
      </div>

      <div className="w-full h-1.5 rounded-full bg-[#171a2a] overflow-hidden">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            examMode
              ? 'bg-gradient-to-r from-cyan-500 to-cyan-400'
              : 'bg-gradient-to-r from-amber-500 to-amber-400'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-3xl bg-[#141624] border border-[#272b44] p-4 sm:p-5 shadow-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#f5a623] font-tamil">
            {title} · #{currentQuestion.ch}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyForWhatsApp}
              className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer px-2.5 py-1 rounded-full border bg-[#181a27] border-[#2e3146] text-emerald-300 hover:border-emerald-400 transition-all font-tamil"
              title="WhatsApp-க்கு நகலெடுக்கவும்"
            >
              {copiedWhatsApp ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>நகலெடுக்கப்பட்டது!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>WhatsApp நகலெடு</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(currentQuestion.id)}
              className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer px-2.5 py-1 rounded-full border transition-all font-tamil ${
                isBookmarked
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                  : 'bg-[#181a27] border-[#2e3146] text-gray-400 hover:text-cyan-300'
              }`}
              title="கேள்வியைக் குறித்து வை"
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-cyan-400 text-cyan-400' : ''}`} />
              <span>{isBookmarked ? 'குறித்தது' : 'குறித்து வை'}</span>
            </button>
          </div>
        </div>

        <h2 className="text-base sm:text-lg font-extrabold text-gray-100 font-tamil leading-relaxed">
          {currentQuestion.question}
        </h2>

        <p className="text-[11px] text-gray-400 font-tamil">
          {examMode
            ? 'தேர்வு முறை: விடையைத் தேர்ந்தெடுத்து அடுத்த கேள்விக்குச் செல்லுங்கள் (நிறைவில் மதிப்பெண்).'
            : 'விசைப்பலகை: 1–4 தேர்ந்தெடுக்கவும், Enter உறுதிசெய்யவும்.'}
        </p>
      </div>

      <div className="space-y-2.5">
        {currentQuestion.options.map((opt, idx) => {
          const isSelected = selectedIndex === idx;
          const isAnswer = idx === currentQuestion.answerIndex;

          let classes =
            'bg-[#181a29] border-[#292d44] text-gray-200 hover:border-amber-400/60 hover:bg-[#1f2236]';

          if (!examMode && isLocked) {
            if (isAnswer) {
              classes =
                'bg-emerald-950/80 border-emerald-500 text-emerald-100 ring-1 ring-emerald-500/40 font-bold';
            } else if (isSelected && !isAnswer) {
              classes = 'bg-red-950/80 border-red-500 text-red-200 ring-1 ring-red-500/40';
            } else {
              classes = 'bg-[#111320] border-[#202334] text-gray-500 opacity-60';
            }
          } else if (isSelected) {
            classes =
              'bg-gradient-to-r from-amber-500/25 to-amber-600/15 border-[#f5a623] text-white shadow-md shadow-amber-500/15 font-bold';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => !isLocked && setSelectedIndex(idx)}
              disabled={isLocked}
              className={`w-full py-3.5 px-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default font-tamil text-sm sm:text-base ${classes}`}
            >
              <span className={!examMode && isLocked && isSelected && !isAnswer ? 'line-through' : ''}>
                {opt}
              </span>

              {!examMode && isLocked && isAnswer && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>சரி</span>
                </span>
              )}
              {!examMode && isLocked && isSelected && !isAnswer && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-400 shrink-0">
                  <XCircle className="w-4 h-4" />
                  <span>தவறு</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div>
        {!isLocked ? (
          <button
            type="button"
            onClick={handleLock}
            disabled={selectedIndex === null}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-gray-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center justify-center gap-2 font-tamil"
          >
            <Lock className="w-4 h-4" />
            <span>
              {examMode
                ? currentIndex + 1 < questions.length
                  ? 'பதிவு செய்து அடுத்த கேள்விக்குச் செல்'
                  : 'தேர்வை நிறைவு செய்'
                : 'விடையை உறுதி செய் (Lock Answer)'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-900/30 cursor-pointer transition-all flex items-center justify-center gap-2 font-tamil"
          >
            <span>
              {currentIndex + 1 < questions.length
                ? 'அடுத்த கேள்வி (Next Question)'
                : 'முழு மதிப்பெண் அட்டை (Final Score)'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {!examMode && isLocked && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border text-xs sm:text-sm space-y-3 shadow-xl ${
            isCorrectSelection
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'
              : 'bg-[#181a2b] border-amber-500/40 text-amber-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 flex-wrap">
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base font-tamil">
              {isCorrectSelection ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300">சரியான விடை! அருமை!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-amber-400" />
                  <span className="text-amber-300">
                    சரியான விடை: {currentQuestion.options[currentQuestion.answerIndex]}
                  </span>
                </>
              )}
            </div>

            {canAccessBook && onOpenBook && (
              <button
                type="button"
                onClick={onOpenBook}
                className="text-xs text-[#f5a623] hover:underline flex items-center gap-1 font-bold cursor-pointer font-tamil"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>பாடநூல் #{currentQuestion.ch}</span>
              </button>
            )}
          </div>

          <div className="bg-[#0f111e] p-3.5 rounded-xl border border-white/5 text-gray-200 font-tamil leading-relaxed">
            {currentQuestion.explanation}
          </div>
        </div>
      )}
    </div>
  );
};
