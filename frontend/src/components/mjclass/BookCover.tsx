import React, { useState } from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import { MjBookTheme, MjVolumeId } from './types';

interface BookCoverProps {
  lastReadPage: number;
  totalPages: number;
  theme: MjBookTheme;
  onOpenBook: (startPageIndex?: number) => void;
  onSelectVolume: (vol: MjVolumeId) => void;
}

export const BookCover: React.FC<BookCoverProps> = ({
  lastReadPage,
  totalPages,
  theme,
  onOpenBook,
  onSelectVolume,
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const isMidnight = theme === 'midnight';

  const triggerOpen = (action: () => void) => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      action();
    }, 360);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-8 book-perspective overflow-y-auto">
      <div className="relative w-full max-w-[440px]">
        {/* Layered Stacked Paper Edges behind Hardcover */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-2.5 -right-2.5 left-4 rounded-r-xl border shadow-xl ${
            isMidnight ? 'bg-[#232b42] border-[#343f5e]' : 'bg-[#e9dcc0] border-[#cbb78e]'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-y-1.5 -right-1.5 left-3 rounded-r-xl border ${
            isMidnight ? 'bg-[#1b2236] border-[#2e3854]' : 'bg-[#f4ead3] border-[#d6c59f]'
          }`}
        />

        {/* Hardcover Front Board */}
        <div
          onClick={() => triggerOpen(() => onOpenBook(lastReadPage > 0 ? lastReadPage : 0))}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpen(() => onOpenBook(lastReadPage > 0 ? lastReadPage : 0));
            }
          }}
          aria-label="Open Mahajothish Interactive Book"
          className={`relative rounded-r-2xl rounded-l-md border-2 border-[#c8963a] text-[#fbf3e1] p-6 sm:p-8 shadow-[0_24px_55px_rgba(0,0,0,0.55)] cursor-pointer select-none transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-amber-400 ${
            isMidnight
              ? 'bg-gradient-to-br from-[#1d263f] via-[#12182b] to-[#090d18]'
              : 'bg-gradient-to-br from-[#5e1425] via-[#3e0c18] to-[#142238]'
          } ${isOpening ? 'animate-cover-open' : ''}`}
        >
          {/* Left Spine Binding Crease */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/50 via-black/15 to-transparent rounded-l-md border-r border-amber-400/25"
          />

          {/* Gold Inner Frame */}
          <div className="border border-amber-400/40 rounded-xl px-4 py-6 sm:px-6 sm:py-7 flex flex-col items-center text-center">
            <p className="text-xs font-medium tracking-wider text-amber-200/85 mb-3">
              மஹா ஜோதிஷ் · வகுப்புகள் 1 &amp; 2
            </p>

            {/* Sacred Navagraha Mandala SVG Crest */}
            <svg
              viewBox="0 0 180 180"
              className="w-24 h-24 sm:w-28 sm:h-28 mb-4 drop-shadow-[0_4px_12px_rgba(200,150,58,0.28)]"
              aria-hidden="true"
            >
              <circle cx="90" cy="90" r="82" fill="none" stroke="#d4a243" strokeWidth="1.5" strokeOpacity="0.7" />
              <circle cx="90" cy="90" r="70" fill="none" stroke="#d4a243" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.65" />
              <circle cx="90" cy="90" r="48" fill="rgba(212,162,67,0.08)" stroke="#f0c878" strokeWidth="1.2" />
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const x1 = 90 + Math.cos(angle) * 48;
                const y1 = 90 + Math.sin(angle) * 48;
                const x2 = 90 + Math.cos(angle) * 82;
                const y2 = 90 + Math.sin(angle) * 82;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#d4a243"
                    strokeWidth="1"
                    strokeOpacity="0.55"
                  />
                );
              })}
              <polygon
                points="90,50 100,76 128,76 105,93 114,120 90,104 66,120 75,93 52,76 80,76"
                fill="none"
                stroke="#f5d58c"
                strokeWidth="1.3"
                strokeOpacity="0.85"
              />
              <text
                x="90"
                y="95"
                textAnchor="middle"
                fill="#ffe5a3"
                fontSize="22"
                fontWeight="700"
              >
                ॐ
              </text>
            </svg>

            <h1 className="font-tamil-serif text-xl sm:text-2xl font-bold text-[#ffe2a2] leading-snug text-balance mb-2">
              கிரஹங்களே கோவில்களாய்
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed max-w-xs mb-4">
              தமிழ் ஜோதிடக் கல்விப் புத்தகம் · ஆசிரியர் சதீஷ் குமார் நேரடிப் பாடத் தொகுப்பு
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs text-amber-200/80 mb-5 tabular-nums">
              <span>14 அத்தியாயங்கள்</span>
              <span aria-hidden="true">·</span>
              <span>15 வரைபடங்கள்</span>
              <span aria-hidden="true">·</span>
              <span>{totalPages} பக்கங்கள்</span>
            </div>

            <div
              className="w-full grid grid-cols-2 gap-2 mb-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => triggerOpen(() => onSelectVolume('class1'))}
                className="px-3 py-2 rounded-lg bg-black/25 hover:bg-black/40 border border-amber-400/35 text-xs font-medium text-amber-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                வகுப்பு 1 · அத். 1–7
              </button>
              <button
                type="button"
                onClick={() => triggerOpen(() => onSelectVolume('class2'))}
                className="px-3 py-2 rounded-lg bg-black/25 hover:bg-black/40 border border-amber-400/35 text-xs font-medium text-amber-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                வகுப்பு 2 · அத். 8–14
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerOpen(() => onOpenBook(lastReadPage > 0 ? lastReadPage : 0));
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#241309] font-bold text-sm shadow-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {lastReadPage > 0
                  ? `தொடர்ந்து படிக்க (பக்கம் ${lastReadPage + 1})`
                  : 'புத்தகத்தைத் திறக்கவும் (Open Book)'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
