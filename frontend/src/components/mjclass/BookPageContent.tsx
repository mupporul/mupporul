import React, { useRef } from 'react';
import { ArrowRight, Bookmark, Maximize2 } from 'lucide-react';
import { MjBookPage, MjBookTheme } from './types';

interface BookPageContentProps {
  page: MjBookPage;
  side: 'left' | 'right' | 'single';
  theme: MjBookTheme;
  isBookmarked: boolean;
  onToggleBookmark: (pageId: string) => void;
  onJumpToId: (targetId: string) => void;
  onInspectSvg: (svgHtml: string, caption?: string) => void;
  onOpenMjQuiz?: () => void;
}

export const BookPageContent: React.FC<BookPageContentProps> = ({
  page,
  side,
  theme,
  isBookmarked,
  onToggleBookmark,
  onJumpToId,
  onInspectSvg,
  onOpenMjQuiz,
}) => {
  const proseRef = useRef<HTMLDivElement>(null);
  const isMidnight = theme === 'midnight';

  const handleProseClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    const jumpBtn = target.closest<HTMLElement>('[data-jump-id]');
    if (jumpBtn) {
      const targetId = jumpBtn.getAttribute('data-jump-id');
      if (targetId) {
        e.preventDefault();
        onJumpToId(targetId);
      }
      return;
    }

    const svgBox = target.closest<HTMLElement>('.svg-frame');
    if (svgBox) {
      const svgEl = svgBox.querySelector('svg');
      if (svgEl) {
        const nextSibling = svgBox.nextElementSibling;
        const caption =
          nextSibling && nextSibling.classList.contains('svg-caption')
            ? nextSibling.textContent || undefined
            : undefined;
        onInspectSvg(svgEl.outerHTML, caption);
      }
    }
  };

  return (
    <article
      className={`relative h-full flex flex-col bg-[var(--paper-bg)] text-[var(--paper-ink)] select-text ${
        side === 'left'
          ? 'rounded-l-xl border-r border-[var(--paper-border)]'
          : side === 'right'
            ? 'rounded-r-xl'
            : 'rounded-xl'
      }`}
    >
      {side === 'left' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 spine-shadow-left rounded-l-xl z-10"
        />
      )}
      {side === 'right' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 spine-shadow-right rounded-r-xl z-10"
        />
      )}

      {isBookmarked && (
        <div
          aria-hidden="true"
          className="absolute -top-1 right-10 z-20 w-5 h-9 bg-gradient-to-b from-amber-500 to-amber-700 shadow-md"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)' }}
        />
      )}

      <header className="relative z-20 flex items-center justify-between gap-3 px-5 sm:px-7 pt-4 pb-2.5 border-b border-[var(--paper-border)] shrink-0">
        <span className="text-[11px] sm:text-xs font-medium text-[var(--paper-subink)] truncate">
          {page.sectionTag}
        </span>

        <button
          type="button"
          onClick={() => onToggleBookmark(page.id)}
          aria-label={isBookmarked ? 'Remove bookmark from this page' : 'Bookmark this page'}
          title={isBookmarked ? 'புத்தகக்குறியை நீக்கு' : 'இப்பக்கத்தைக் குறி'}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
            isBookmarked
              ? isMidnight
                ? 'text-amber-300 bg-amber-500/15'
                : 'text-amber-700 bg-amber-500/15'
              : 'text-[var(--paper-subink)] hover:text-[var(--paper-accent)]'
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${
              isBookmarked
                ? isMidnight
                  ? 'fill-amber-400 text-amber-300'
                  : 'fill-amber-500 text-amber-600'
                : ''
            }`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{isBookmarked ? 'குறித்தது' : 'குறி'}</span>
        </button>
      </header>

      <div className="relative z-20 flex-1 min-h-0 overflow-y-auto book-scroll px-5 sm:px-7 py-4">
        <div className="mb-3.5">
          <h2 className="font-tamil-serif text-lg sm:text-xl font-bold text-[var(--paper-accent)] leading-snug text-balance">
            {page.titleTamil}
          </h2>
          {page.titleEnglish && (
            <p className="text-xs text-[var(--paper-subink)] mt-1">{page.titleEnglish}</p>
          )}
        </div>

        {page.kind === 'theory' && (
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--paper-subink)] mb-3">
            <Maximize2 className="w-3 h-3 text-[var(--paper-gold)] shrink-0" aria-hidden="true" />
            <span>வரைபடத்தைப் பெரிதாக்கிப் பார்க்க அதன் மீது தட்டவும்</span>
          </div>
        )}

        <div
          ref={proseRef}
          onClick={handleProseClick}
          className="mj-prose"
          dangerouslySetInnerHTML={{ __html: page.htmlContent }}
        />

        {(page.kind === 'practice' || page.kind === 'backcover') && onOpenMjQuiz && (
          <div className="mt-5 pt-3.5 border-t border-[var(--paper-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={onOpenMjQuiz}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--paper-accent)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <span>MJQuiz-ல் பயிற்சி செய்க</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <footer className="relative z-20 px-5 sm:px-7 py-2.5 border-t border-[var(--paper-border)] flex items-center justify-between text-[11px] text-[var(--paper-subink)] tabular-nums shrink-0">
        <span>கிரஹங்களே கோவில்களாய்</span>
        <span className="font-semibold text-[var(--paper-accent)]">பக்கம் {page.pageNumber}</span>
      </footer>
    </article>
  );
};
