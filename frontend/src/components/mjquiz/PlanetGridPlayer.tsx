import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Lock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MJ_PLANETS, MJ_PLANET_BY_ID } from './planets';
import { PlanetHistoryItem, PlanetPuzzle } from './types';
import { fireCelebration } from './confetti';

interface PlanetGridPlayerProps {
  title: string;
  puzzles: PlanetPuzzle[];
  canAccessBook: boolean;
  onComplete: (score: number, history: PlanetHistoryItem[]) => void;
  onExit: () => void;
  onOpenBook?: () => void;
}

export const PlanetGridPlayer: React.FC<PlanetGridPlayerProps> = ({
  title,
  puzzles,
  canAccessBook,
  onComplete,
  onExit,
  onOpenBook,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedPlanets, setSelectedPlanets] = useState<string[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<PlanetHistoryItem[]>([]);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const currentPuzzle = puzzles[currentIndex];
  if (!currentPuzzle) return null;

  const targetPlanets = currentPuzzle.planets;
  const progressPct = Math.round(((currentIndex + 1) / puzzles.length) * 100);

  const togglePlanet = (planetId: string) => {
    if (isLocked) return;
    setSelectedPlanets((prev) =>
      prev.includes(planetId) ? prev.filter((id) => id !== planetId) : [...prev, planetId]
    );
  };

  const handleLock = () => {
    if (isLocked || selectedPlanets.length === 0) return;
    setIsLocked(true);

    const correctSet = new Set(targetPlanets);
    const userSet = new Set(selectedPlanets);

    const correctlySelected = selectedPlanets.filter((p) => correctSet.has(p));
    const falselySelected = selectedPlanets.filter((p) => !correctSet.has(p));
    const missed = targetPlanets.filter((p) => !userSet.has(p));

    const isPerfect = falselySelected.length === 0 && missed.length === 0;
    const isPartial =
      correctlySelected.length > 0 && falselySelected.length === 0 && missed.length > 0;

    if (isPerfect) {
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);
      fireCelebration('medium');
    } else if (isPartial) {
      setScore((prev) => prev + 0.5);
      setStreak(0);
      fireCelebration('small');
    } else {
      setStreak(0);
    }

    setHistory((prev) => [
      ...prev,
      {
        id: currentPuzzle.id,
        ch: currentPuzzle.ch,
        title: currentPuzzle.title,
        subtitle: currentPuzzle.subtitle,
        userSelection: [...selectedPlanets],
        correctPlanets: [...targetPlanets],
        isPerfect,
        isPartial,
        meaning: currentPuzzle.meaning,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < puzzles.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedPlanets([]);
      setIsLocked(false);
    } else {
      fireCelebration('grand');
      onComplete(score, history);
    }
  };

  const correctSet = new Set(targetPlanets);
  const userSet = new Set(selectedPlanets);
  const isPerfect =
    isLocked &&
    selectedPlanets.every((p) => correctSet.has(p)) &&
    targetPlanets.every((p) => userSet.has(p));

  const handleCopyForWhatsApp = async () => {
    const planetLabels = targetPlanets
      .map((id) => {
        const p = MJ_PLANET_BY_ID.get(id);
        return p ? `${p.ta} (${p.en})` : id;
      })
      .join(' · ');

    const lines = [
      `*${title} · அத்தியாயம் ${currentPuzzle.ch}*`,
      `*பெயர் / புதிர்:* ${currentPuzzle.title}`,
      `*பொருள் குறிப்பு:* ${currentPuzzle.subtitle}`,
      'நவகிரகங்களில் தொடர்புடைய கிரகங்கள் எவை?',
    ];
    if (isLocked) {
      lines.push(`✅ *சரியான கிரகங்கள்:* ${planetLabels}`);
      lines.push(`💡 *விளக்கம்:* ${currentPuzzle.meaning}`);
    } else {
      lines.push('🤔 உங்கள் விடையை குரூப்பில் சொல்லுங்கள்!');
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
            புதிர் {currentIndex + 1} / {puzzles.length}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 font-bold text-[11px]">
            மதிப்பெண்: {score}
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-[#f5a623] font-bold text-[11px]">
              <Flame className="w-3.5 h-3.5" />
              <span>{streak}</span>
            </span>
          )}
        </div>
      </div>

      <div className="w-full h-1.5 rounded-full bg-[#171a2a] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 rounded-full"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-3xl bg-[#141624] border border-[#272b44] shadow-xl p-4 sm:p-5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[#f5a623] font-tamil">
            {title} · அத்தியாயம் {currentPuzzle.ch}
          </div>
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
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-gray-100 font-tamil">
          {currentPuzzle.title}
        </h2>
        <p className="text-xs text-gray-400 font-tamil">
          பொருள் குறிப்பு: <strong className="text-amber-300">{currentPuzzle.subtitle}</strong> — கீழே உள்ள 3×3 நவகிரகக் கட்டத்தில் தொடர்புடைய கிரகங்களைத் தேர்ந்தெடுக்கவும்.
        </p>
      </div>

      <div className="rounded-3xl bg-[#121422] border border-[#24273d] p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between text-xs text-gray-300 pb-1 font-tamil">
          <span className="font-semibold text-gray-200">நவகிரகங்கள் (Navagrahas):</span>
          <span className="text-[11px] text-[#f5a623] tabular-nums">
            {selectedPlanets.length === 0
              ? 'கிரகங்களைத் தேர்ந்தெடுக்கவும்'
              : `${selectedPlanets.length} தேர்ந்தெடுக்கப்பட்டது`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {MJ_PLANETS.map((planet) => {
            const isSelected = selectedPlanets.includes(planet.id);
            const isTarget = targetPlanets.includes(planet.id);

            let buttonClasses =
              'bg-[#181a29] border-[#292d44] text-gray-200 hover:border-amber-400/60 hover:bg-[#1f2236]';

            if (isLocked) {
              if (isSelected && isTarget) {
                buttonClasses =
                  'bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/40 font-bold';
              } else if (isSelected && !isTarget) {
                buttonClasses =
                  'bg-red-950/80 border-red-500 text-red-200 ring-2 ring-red-500/40 line-through';
              } else if (!isSelected && isTarget) {
                buttonClasses =
                  'bg-amber-950/40 border-amber-500/80 text-amber-300 border-dashed font-bold';
              } else {
                buttonClasses = 'bg-[#111320] border-[#202334] text-gray-600 opacity-60';
              }
            } else if (isSelected) {
              buttonClasses =
                'bg-gradient-to-r from-amber-500 to-amber-600 text-gray-950 font-bold border-amber-300 shadow-md shadow-amber-500/25 scale-[1.02]';
            }

            return (
              <button
                key={planet.id}
                type="button"
                onClick={() => togglePlanet(planet.id)}
                disabled={isLocked}
                className={`py-3 sm:py-3.5 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center min-h-[60px] sm:min-h-[68px] cursor-pointer select-none active:scale-95 ${buttonClasses}`}
              >
                <span className="text-base sm:text-lg font-tamil font-extrabold leading-tight">
                  {planet.ta}
                </span>
                <span
                  className={`text-[10px] mt-0.5 truncate max-w-full ${
                    isSelected && !isLocked ? 'text-black/80 font-semibold' : 'text-gray-400'
                  }`}
                >
                  {planet.en}
                </span>

                {isLocked && (
                  <div className="mt-1">
                    {isSelected && isTarget && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> சரி
                      </span>
                    )}
                    {isSelected && !isTarget && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-400">
                        <XCircle className="w-3 h-3" /> தவறு
                      </span>
                    )}
                    {!isSelected && isTarget && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-400">
                        விடுபட்டது
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          {!isLocked ? (
            <button
              type="button"
              onClick={handleLock}
              disabled={selectedPlanets.length === 0}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-gray-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center justify-center gap-2 font-tamil"
            >
              <Lock className="w-4 h-4" />
              <span>விடையை உறுதி செய் (Lock Answer)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-900/30 cursor-pointer transition-all flex items-center justify-center gap-2 font-tamil"
            >
              <span>
                {currentIndex + 1 < puzzles.length
                  ? 'அடுத்த புதிர் (Next Puzzle)'
                  : 'முழு மதிப்பெண் அட்டை (Final Score)'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {isLocked && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border text-xs sm:text-sm space-y-3 shadow-xl ${
            isPerfect
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'
              : 'bg-[#181a2b] border-amber-500/40 text-amber-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 flex-wrap">
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base font-tamil">
              {isPerfect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300">சரியான கிரகப் பொருத்தம்!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="text-amber-300">பெயர் கிரக விளக்கம்</span>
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
                <span>பாடநூல் #{currentPuzzle.ch}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs font-tamil">
            <span className="text-gray-300 font-medium">சரியான கிரகங்கள்:</span>
            <span className="font-bold text-[#f5a623]">
              {targetPlanets
                .map((id) => {
                  const p = MJ_PLANET_BY_ID.get(id);
                  return p ? `${p.ta} (${p.en})` : id;
                })
                .join(' · ')}
            </span>
          </div>

          <p className="bg-[#0f111e] p-3.5 rounded-xl border border-white/5 text-gray-200 font-tamil leading-relaxed">
            {currentPuzzle.meaning}
          </p>
        </div>
      )}
    </div>
  );
};
