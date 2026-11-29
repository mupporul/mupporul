import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MjBookPage, MjBookTheme } from './types';
import { BookPageContent } from './BookPageContent';

export interface FlipTransition {
  direction: 'next' | 'prev';
  fromIndex: number;
  toIndex: number;
}

interface BookViewerProps {
  pages: MjBookPage[];
  pageIndex: number;
  isDesktop: boolean;
  theme: MjBookTheme;
  flipping: FlipTransition | null;
  bookmarks: string[];
  onFlipNext: () => void;
  onFlipPrev: () => void;
  onToggleBookmark: (pageId: string) => void;
  onJumpToId: (targetId: string) => void;
  onOpenMjQuiz?: () => void;
}

export const BookViewer: React.FC<BookViewerProps> = ({
  pages,
  pageIndex,
  isDesktop,
  theme,
  flipping,
  bookmarks,
  onFlipNext,
  onFlipPrev,
  onToggleBookmark,
  onJumpToId,
  onOpenMjQuiz,
}) => {
  const [zoomedSvg, setZoomedSvg] = useState<{ svgHtml: string; caption?: string } | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isMidnight = theme === 'midnight';

  useEffect(() => {
    if (!zoomedSvg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedSvg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedSvg]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) onFlipNext();
      else onFlipPrev();
    }
  };

  const openInspect = (svgHtml: string, caption?: string) => {
    setZoomedSvg({ svgHtml, caption });
  };

  if (!isDesktop) {
    const currentPage = pages[pageIndex];
    const hasPrev = pageIndex > 0;
    const hasNext = pageIndex < pages.length - 1;

    return (
      <>
        <div
          className="relative flex-1 min-h-0 w-full max-w-2xl mx-auto px-2.5 sm:px-4 py-2 sm:py-3 flex flex-col book-perspective"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative flex-1 min-h-0 rounded-2xl p-1.5 sm:p-2 bg-[var(--book-board)] border border-[var(--book-board-border)] shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col">
            <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden bg-[var(--paper-bg)]">
              {flipping ? (
                <div className="absolute inset-0">
                  <BookPageContent
                    page={
                      flipping.direction === 'next'
                        ? pages[flipping.toIndex]
                        : pages[flipping.fromIndex]
                    }
                    side="single"
                    theme={theme}
                    isBookmarked={bookmarks.includes(
                      (flipping.direction === 'next'
                        ? pages[flipping.toIndex]
                        : pages[flipping.fromIndex]
                      ).id
                    )}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
              ) : (
                <div className="h-full">
                  <BookPageContent
                    page={currentPage}
                    side="single"
                    theme={theme}
                    isBookmarked={bookmarks.includes(currentPage.id)}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
              )}

              {flipping && (
                <div
                  className={`absolute inset-0 z-30 shadow-2xl pointer-events-none ${
                    flipping.direction === 'next' ? 'flip-single-forward' : 'flip-single-backward'
                  }`}
                >
                  <BookPageContent
                    page={
                      flipping.direction === 'next'
                        ? pages[flipping.fromIndex]
                        : pages[flipping.toIndex]
                    }
                    side="single"
                    theme={theme}
                    isBookmarked={bookmarks.includes(
                      (flipping.direction === 'next'
                        ? pages[flipping.fromIndex]
                        : pages[flipping.toIndex]
                      ).id
                    )}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
              )}
            </div>

            {hasPrev && (
              <button
                type="button"
                onClick={onFlipPrev}
                aria-label="Previous page"
                className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-40 w-9 h-9 rounded-full border border-amber-400/50 text-amber-200 flex items-center justify-center shadow-lg cursor-pointer hover:bg-amber-500 hover:text-black transition-colors ${
                  isMidnight ? 'bg-[#141a2b]/95' : 'bg-[#1a130e]/90'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {hasNext && (
              <button
                type="button"
                onClick={onFlipNext}
                aria-label="Next page"
                className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-40 w-9 h-9 rounded-full border border-amber-400/50 text-amber-200 flex items-center justify-center shadow-lg cursor-pointer hover:bg-amber-500 hover:text-black transition-colors ${
                  isMidnight ? 'bg-[#141a2b]/95' : 'bg-[#1a130e]/90'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {zoomedSvg && (
          <SvgLightbox
            svgHtml={zoomedSvg.svgHtml}
            caption={zoomedSvg.caption}
            onClose={() => setZoomedSvg(null)}
          />
        )}
      </>
    );
  }

  const baseIndex = pageIndex % 2 === 0 ? pageIndex : pageIndex - 1;
  const hasPrevSpread = baseIndex > 0;
  const hasNextSpread = baseIndex + 2 < pages.length;

  let leftStaticPage = pages[baseIndex];
  let rightStaticPage = pages[baseIndex + 1];

  if (flipping) {
    if (flipping.direction === 'next') {
      leftStaticPage = pages[flipping.fromIndex];
      rightStaticPage = pages[flipping.toIndex + 1];
    } else {
      leftStaticPage = pages[flipping.toIndex];
      rightStaticPage = pages[flipping.fromIndex + 1];
    }
  }

  const spineEdgeClass = isMidnight
    ? 'from-[#1f263b] via-[#262e47] to-[#171d2f]'
    : 'from-[#d2c19c] via-[#ebe0c6] to-[#f8f1e0]';

  return (
    <>
      <div className="relative flex-1 min-h-0 w-full max-w-[1320px] mx-auto px-8 py-2.5 flex flex-col book-perspective">
        <div className="relative flex-1 min-h-0 rounded-2xl p-2 bg-[var(--book-board)] border-2 border-[var(--book-board-border)] shadow-[0_28px_65px_rgba(0,0,0,0.55)] flex">
          <div
            aria-hidden="true"
            className={`w-2 shrink-0 rounded-l-lg bg-gradient-to-r ${spineEdgeClass} border-r border-black/15`}
          />

          <div className="relative flex-1 min-h-0 grid grid-cols-2 bg-[var(--paper-bg)] rounded-lg overflow-hidden shadow-inner">
            <div className="relative min-h-0 h-full overflow-hidden">
              {leftStaticPage && (
                <BookPageContent
                  page={leftStaticPage}
                  side="left"
                  theme={theme}
                  isBookmarked={bookmarks.includes(leftStaticPage.id)}
                  onToggleBookmark={onToggleBookmark}
                  onJumpToId={onJumpToId}
                  onInspectSvg={openInspect}
                  onOpenMjQuiz={onOpenMjQuiz}
                />
              )}
            </div>

            <div className="relative min-h-0 h-full overflow-hidden">
              {rightStaticPage && (
                <BookPageContent
                  page={rightStaticPage}
                  side="right"
                  theme={theme}
                  isBookmarked={bookmarks.includes(rightStaticPage.id)}
                  onToggleBookmark={onToggleBookmark}
                  onJumpToId={onJumpToId}
                  onInspectSvg={openInspect}
                  onOpenMjQuiz={onOpenMjQuiz}
                />
              )}
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 z-20 bg-gradient-to-r from-transparent via-black/20 to-transparent"
            />

            {flipping && flipping.direction === 'next' && pages[flipping.fromIndex + 1] && pages[flipping.toIndex] && (
              <div className="absolute top-0 bottom-0 left-1/2 w-1/2 z-30 pointer-events-none flip-sheet-forward shadow-2xl">
                <div className="absolute inset-0 backface-hidden overflow-hidden">
                  <BookPageContent
                    page={pages[flipping.fromIndex + 1]}
                    side="right"
                    theme={theme}
                    isBookmarked={bookmarks.includes(pages[flipping.fromIndex + 1].id)}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
                <div className="absolute inset-0 backface-hidden rotate-y-180 overflow-hidden">
                  <BookPageContent
                    page={pages[flipping.toIndex]}
                    side="left"
                    theme={theme}
                    isBookmarked={bookmarks.includes(pages[flipping.toIndex].id)}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
              </div>
            )}

            {flipping && flipping.direction === 'prev' && pages[flipping.fromIndex] && pages[flipping.toIndex + 1] && (
              <div className="absolute top-0 bottom-0 left-0 w-1/2 z-30 pointer-events-none flip-sheet-backward shadow-2xl">
                <div className="absolute inset-0 backface-hidden overflow-hidden">
                  <BookPageContent
                    page={pages[flipping.fromIndex]}
                    side="left"
                    theme={theme}
                    isBookmarked={bookmarks.includes(pages[flipping.fromIndex].id)}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
                <div className="absolute inset-0 backface-hidden rotate-y-180 overflow-hidden">
                  <BookPageContent
                    page={pages[flipping.toIndex + 1]}
                    side="right"
                    theme={theme}
                    isBookmarked={bookmarks.includes(pages[flipping.toIndex + 1].id)}
                    onToggleBookmark={onToggleBookmark}
                    onJumpToId={onJumpToId}
                    onInspectSvg={openInspect}
                    onOpenMjQuiz={onOpenMjQuiz}
                  />
                </div>
              </div>
            )}
          </div>

          <div
            aria-hidden="true"
            className={`w-2 shrink-0 rounded-r-lg bg-gradient-to-l ${spineEdgeClass} border-l border-black/15`}
          />

          {hasPrevSpread && (
            <button
              type="button"
              onClick={onFlipPrev}
              aria-label="Previous spread"
              title="முந்தைய பக்கம் (←)"
              className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-40 w-10 h-10 rounded-full border border-amber-400/55 text-amber-200 flex items-center justify-center shadow-xl cursor-pointer hover:bg-amber-400 hover:text-[#1f1308] transition-colors ${
                isMidnight ? 'bg-[#141a2b]/95' : 'bg-[#1a130e]/95'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {hasNextSpread && (
            <button
              type="button"
              onClick={onFlipNext}
              aria-label="Next spread"
              title="அடுத்த பக்கம் (→)"
              className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-40 w-10 h-10 rounded-full border border-amber-400/55 text-amber-200 flex items-center justify-center shadow-xl cursor-pointer hover:bg-amber-400 hover:text-[#1f1308] transition-colors ${
                isMidnight ? 'bg-[#141a2b]/95' : 'bg-[#1a130e]/95'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {zoomedSvg && (
        <SvgLightbox
          svgHtml={zoomedSvg.svgHtml}
          caption={zoomedSvg.caption}
          onClose={() => setZoomedSvg(null)}
        />
      )}
    </>
  );
};

interface SvgLightboxProps {
  svgHtml: string;
  caption?: string;
  onClose: () => void;
}

const SvgLightbox: React.FC<SvgLightboxProps> = ({ svgHtml, caption, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged Astrology Diagram"
    >
      <div
        className="w-full max-w-4xl bg-[#fffdf8] rounded-2xl border border-amber-500/50 shadow-2xl p-4 sm:p-6 text-[#221b17]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[#e2d1ae]">
          <p className="text-xs sm:text-sm font-semibold text-[#5b1424] truncate">
            {caption || 'விளக்கப்படம் (Enlarged Diagram)'}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close diagram"
            className="w-8 h-8 rounded-full bg-[#f4ebd8] hover:bg-[#e7d7b6] text-[#221b17] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div
          className="w-full max-h-[75dvh] overflow-auto flex items-center justify-center [&_svg]:w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      </div>
    </div>
  );
};
