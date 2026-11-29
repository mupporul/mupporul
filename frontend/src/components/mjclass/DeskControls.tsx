import React from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun, BookX, Minus, Plus } from 'lucide-react';
import { MjBookPage, MjBookTheme } from './types';

interface DeskControlsProps {
  pages: MjBookPage[];
  pageIndex: number;
  isDesktop: boolean;
  theme: MjBookTheme;
  fontScale: number;
  onPrev: () => void;
  onNext: () => void;
  onScrubPage: (index: number) => void;
  onToggleTheme: () => void;
  onChangeFontScale: (delta: number) => void;
  onCloseCover: () => void;
}

export const DeskControls: React.FC<DeskControlsProps> = ({
  pages,
  pageIndex,
  isDesktop,
  theme,
  fontScale,
  onPrev,
  onNext,
  onScrubPage,
  onToggleTheme,
  onChangeFontScale,
  onCloseCover,
}) => {
  const totalPages = pages.length;
  const baseIndex = isDesktop ? (pageIndex % 2 === 0 ? pageIndex : pageIndex - 1) : pageIndex;
  const hasPrev = baseIndex > 0;
  const hasNext = isDesktop ? baseIndex + 2 < totalPages : baseIndex + 1 < totalPages;
  const isMidnight = theme === 'midnight';

  const pageLabel = isDesktop
    ? `பக்கம் ${baseIndex + 1}–${Math.min(baseIndex + 2, totalPages)} / ${totalPages}`
    : `பக்கம் ${baseIndex + 1} / ${totalPages}`;

  const maxStep = isDesktop ? Math.max(0, totalPages - 2) : totalPages - 1;
  const stepSize = isDesktop ? 2 : 1;

  return (
    <div
      className={`w-full border-t border-amber-500/20 px-3 sm:px-6 py-2 shrink-0 ${
        isMidnight ? 'bg-[#0c101b]/95' : 'bg-[#1a130e]/95'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 text-xs text-amber-100/90">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/30 hover:bg-amber-500/15 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">முன்</span>
          </button>

          <span className="font-semibold tabular-nums text-amber-200 px-1.5 whitespace-nowrap">
            {pageLabel}
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            aria-label="Next page"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/30 hover:bg-amber-500/15 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline">அடுத்து</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-3 flex-1 max-w-md">
          <input
            type="range"
            min={0}
            max={maxStep}
            step={stepSize}
            value={baseIndex}
            onChange={(e) => onScrubPage(Number(e.target.value))}
            aria-label="Jump to page"
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-amber-400/25 overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeFontScale(-0.08)}
              disabled={fontScale <= 0.85}
              aria-label="Decrease reading font size"
              className="px-2 py-1.5 hover:bg-amber-500/15 disabled:opacity-35 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-medium tabular-nums text-amber-200/90 border-x border-amber-400/20">
              A
            </span>
            <button
              type="button"
              onClick={() => onChangeFontScale(0.08)}
              disabled={fontScale >= 1.25}
              aria-label="Increase reading font size"
              className="px-2 py-1.5 hover:bg-amber-500/15 disabled:opacity-35 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'parchment' ? 'Switch to Midnight mode' : 'Switch to Parchment mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-400/25 hover:bg-amber-500/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            {theme === 'parchment' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">இரவு</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">ஓலை</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCloseCover}
            aria-label="Close book to cover"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/25 hover:bg-amber-500/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookX className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">மூடு</span>
          </button>
        </div>
      </div>
    </div>
  );
};
