import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Home,
  Printer,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { MJ_PLANET_BY_ID } from './planets';
import { McqHistoryItem, PlanetHistoryItem } from './types';

export interface NextCourseAction {
  label: string;
  onClick: () => void;
}

interface McqResultsProps {
  mode: 'mcq';
  title: string;
  score: number;
  history: McqHistoryItem[];
  elapsedSeconds: number;
  nextAction?: NextCourseAction;
  backToClassLabel?: string;
  onBackToClass?: () => void;
  onRetryMissed: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

interface PlanetResultsProps {
  mode: 'planet';
  title: string;
  score: number;
  history: PlanetHistoryItem[];
  nextAction?: NextCourseAction;
  backToClassLabel?: string;
  onBackToClass?: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

type ResultsSummaryProps = McqResultsProps | PlanetResultsProps;

export const ResultsSummary: React.FC<ResultsSummaryProps> = (props) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  const total = props.history.length || 1;
  const percentage = Math.round((props.score / total) * 100);

  const missedMcqCount =
    props.mode === 'mcq' ? props.history.filter((h) => !h.isCorrect).length : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:py-8">
      <div className="rounded-3xl bg-gradient-to-b from-[#181b2e] to-[#111322] border border-[#2b304c] p-6 sm:p-8 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex p-3 rounded-2xl bg-amber-500/20 text-[#f5a623] border border-amber-500/40 shadow-lg">
          <Trophy className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-100 font-tamil">
            {props.mode === 'planet'
              ? 'நவகிரகப் பெயர் புதிர் நிறைவு!'
              : 'பயிற்சி நிறைவு!'}
          </h2>
          <p className="text-xs text-gray-400 font-tamil">{props.title}</p>
        </div>

        <div className="inline-flex items-center gap-4 px-6 py-3 rounded-2xl bg-[#0f111d] border border-amber-500/30 tabular-nums">
          <div>
            <div className="text-xs text-gray-400 font-tamil">மதிப்பெண்</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#f5a623]">
              {props.score} / {total}
            </div>
          </div>
          <div className="h-9 w-px bg-gray-700" />
          <div className="text-left">
            <div className="text-xs text-gray-400 font-tamil">துல்லியம்</div>
            <div className="text-lg sm:text-xl font-bold text-gray-200">{percentage}%</div>
          </div>
          {props.mode === 'mcq' && (
            <>
              <div className="h-9 w-px bg-gray-700" />
              <div className="text-left">
                <div className="text-xs text-gray-400 font-tamil">நேரம்</div>
                <div className="inline-flex items-center gap-1 text-sm font-bold text-cyan-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {Math.floor(props.elapsedSeconds / 60)}:
                    {String(props.elapsedSeconds % 60).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        <p className="text-xs sm:text-sm text-amber-300 font-tamil max-w-md mx-auto leading-relaxed">
          {percentage >= 90
            ? 'அற்புதம்! அனைத்துக் கருத்துகளையும் துல்லியமாக அறிந்துள்ளீர்கள்!'
            : percentage >= 60
            ? 'நன்று! விடுபட்ட கருத்துகளைக் கீழே உள்ள விளக்கத்தோடு சரிபார்த்து அடுத்த பாடத்திற்குச் செல்லலாம்.'
            : 'நல்ல முயற்சி! கீழே உள்ள ஆசிரியர் விளக்கங்களைப் பார்த்து மீண்டும் பயிற்சி செய்யுங்கள்.'}
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          {props.nextAction && (
            <button
              type="button"
              onClick={props.nextAction.onClick}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 cursor-pointer transition-all font-tamil"
            >
              <span>{props.nextAction.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {props.mode === 'mcq' && missedMcqCount > 0 && (
            <button
              type="button"
              onClick={props.onRetryMissed}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs shadow-md cursor-pointer transition-all font-tamil"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>தவறிய {missedMcqCount} கேள்விகள்</span>
            </button>
          )}

          <button
            type="button"
            onClick={props.onPlayAgain}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f5a623] hover:bg-[#e69818] text-black font-bold text-xs shadow-lg shadow-amber-500/20 cursor-pointer transition-all font-tamil"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>மீண்டும் செய்</span>
          </button>

          {props.onBackToClass && props.backToClassLabel && (
            <button
              type="button"
              onClick={props.onBackToClass}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1e2236] hover:bg-[#282d46] text-gray-200 font-semibold text-xs border border-[#343956] cursor-pointer transition-all font-tamil"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{props.backToClassLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1e2236] hover:bg-[#282d46] text-gray-200 font-semibold text-xs border border-[#343956] cursor-pointer transition-all font-tamil"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>அச்சிடு</span>
          </button>

          <button
            type="button"
            onClick={props.onGoHome}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1e2236] hover:bg-[#282d46] text-gray-200 font-semibold text-xs border border-[#343956] cursor-pointer transition-all font-tamil"
          >
            <Home className="w-3.5 h-3.5" />
            <span>முகப்பு</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h3 className="text-sm font-bold text-gray-200 font-tamil tabular-nums">
          விடைப் பட்டியல் ({props.history.length})
        </h3>
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#141624] border border-[#272b44]">
          {(
            [
              ['all', 'அனைத்தும்'],
              ['correct', 'சரியானவை'],
              ['wrong', 'தவறியவை'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all font-tamil ${
                filter === key
                  ? 'bg-[#f5a623] text-black'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {props.mode === 'mcq'
          ? props.history
              .filter((item) =>
                filter === 'all' ? true : filter === 'correct' ? item.isCorrect : !item.isCorrect
              )
              .map((item, idx) => (
                <div
                  key={`${item.id}_${idx}`}
                  className={`p-4 rounded-2xl border ${
                    item.isCorrect
                      ? 'bg-[#121c19] border-emerald-500/40'
                      : 'bg-[#1c1214] border-red-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 min-w-0">
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                      )}
                      <p className="text-sm font-bold text-gray-100 font-tamil leading-relaxed">
                        {item.question}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold shrink-0 text-gray-300 font-tamil">
                      {item.isCorrect ? 'சரி (+1)' : 'தவறு (0)'}
                    </span>
                  </div>

                  <div className="mt-2.5 text-xs space-y-1 text-gray-300 font-tamil">
                    <div>
                      <span className="text-gray-400">உங்கள் விடை: </span>
                      <span className={item.isCorrect ? 'text-emerald-300 font-semibold' : 'text-red-300'}>
                        {item.options[item.selectedIndex]}
                      </span>
                    </div>
                    {!item.isCorrect && (
                      <div>
                        <span className="text-gray-400">சரியான விடை: </span>
                        <span className="text-emerald-300 font-semibold">
                          {item.options[item.correctIndex]}
                        </span>
                      </div>
                    )}
                    <p className="text-gray-400 pt-1">{item.explanation}</p>
                  </div>
                </div>
              ))
          : props.history
              .filter((item) =>
                filter === 'all' ? true : filter === 'correct' ? item.isPerfect : !item.isPerfect
              )
              .map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border ${
                    item.isPerfect
                      ? 'bg-[#121c19] border-emerald-500/40'
                      : item.isPartial
                      ? 'bg-[#1c1a12] border-amber-500/40'
                      : 'bg-[#1c1214] border-red-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {item.isPerfect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : item.isPartial ? (
                        <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <h4 className="text-sm font-bold text-gray-100 font-tamil">{item.title}</h4>
                    </div>
                    <span className="text-[11px] font-bold text-gray-300 font-tamil">
                      {item.isPerfect ? '+1 சரி' : item.isPartial ? '+0.5 பகுதி' : '0 தவறு'}
                    </span>
                  </div>

                  <div className="mt-2.5 text-xs space-y-1 text-gray-300 font-tamil">
                    <div>
                      <span className="text-gray-400">சரியான கிரகங்கள்: </span>
                      <span className="text-[#f5a623] font-semibold">
                        {item.correctPlanets.map((id) => MJ_PLANET_BY_ID.get(id)?.ta || id).join(', ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">உங்கள் தேர்வு: </span>
                      <span className="text-gray-200">
                        {item.userSelection.map((id) => MJ_PLANET_BY_ID.get(id)?.ta || id).join(', ')}
                      </span>
                    </div>
                    <p className="text-gray-400 pt-1">{item.meaning}</p>
                  </div>
                </div>
              ))}
      </div>
    </div>
  );
};
