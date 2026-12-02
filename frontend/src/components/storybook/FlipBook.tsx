import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ProtectedStoryImage } from './ProtectedStoryImage';
import { StoryPageView } from './StoryPageView';
import { StoryClassModule, StoryPage, StorybookManifest } from './types';

interface FlipBookProps {
  pages: StoryPage[];
  manifest: StorybookManifest;
  classes: StoryClassModule[];
  currentPageIndex: number;
  onChangePageIndex: (index: number) => void;
}

interface SpreadSlot {
  id: string;
  leftPage: StoryPage | null;
  rightPage: StoryPage | null;
  isSingleCover?: 'front' | 'back';
  label: string;
}

function buildDesktopSpreads(pages: StoryPage[]): SpreadSlot[] {
  if (pages.length === 0) return [];
  const spreads: SpreadSlot[] = [];

  spreads.push({
    id: 'spread-cover',
    leftPage: null,
    rightPage: pages[0],
    isSingleCover: 'front',
    label: 'அட்டைப் படம்',
  });

  const lastIndex = pages.length - 1;
  const hasBackCover = pages[lastIndex]?.kind === 'backcover';
  const middleEnd = hasBackCover ? lastIndex : pages.length;

  for (let i = 1; i < middleEnd; i += 2) {
    const left = pages[i] ?? null;
    const right = i + 1 < middleEnd ? pages[i + 1] : null;
    const label = right ? `பக்கம் ${i}–${i + 1}` : `பக்கம் ${i}`;
    spreads.push({
      id: `spread-${i}`,
      leftPage: left,
      rightPage: right,
      label,
    });
  }

  if (hasBackCover) {
    spreads.push({
      id: 'spread-backcover',
      leftPage: pages[lastIndex],
      rightPage: null,
      isSingleCover: 'back',
      label: 'நிறைவுப் பக்கம்',
    });
  }

  return spreads;
}

export const FlipBook: React.FC<FlipBookProps> = ({
  pages,
  manifest,
  classes,
  currentPageIndex,
  onChangePageIndex,
}) => {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const [flipState, setFlipState] = useState<{
    direction: 'next' | 'prev';
    fromSpreadIdx: number;
    toSpreadIdx: number;
  } | null>(null);

  const [mobileAnim, setMobileAnim] = useState<'next' | 'prev' | null>(null);
  const [zoomed, setZoomed] = useState<{ filename: string; alt: string; caption?: string } | null>(
    null
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const spreads = useMemo(() => buildDesktopSpreads(pages), [pages]);

  const currentSpreadIndex = useMemo(() => {
    const targetId = pages[currentPageIndex]?.id;
    const idx = spreads.findIndex(
      (s) => s.leftPage?.id === targetId || s.rightPage?.id === targetId
    );
    return idx >= 0 ? idx : 0;
  }, [pages, currentPageIndex, spreads]);

  const goToSpread = useCallback(
    (nextSpreadIdx: number) => {
      if (flipState) return;
      if (nextSpreadIdx < 0 || nextSpreadIdx >= spreads.length) return;
      if (nextSpreadIdx === currentSpreadIndex) return;

      const direction = nextSpreadIdx > currentSpreadIndex ? 'next' : 'prev';
      const targetSpread = spreads[nextSpreadIdx];
      const nextPage = targetSpread.leftPage ?? targetSpread.rightPage;
      const nextPageIdx = nextPage ? pages.findIndex((p) => p.id === nextPage.id) : 0;

      const fromSpread = spreads[currentSpreadIndex];
      if (isDesktop && !fromSpread.isSingleCover && !targetSpread.isSingleCover) {
        setFlipState({
          direction,
          fromSpreadIdx: currentSpreadIndex,
          toSpreadIdx: nextSpreadIdx,
        });
        flipTimerRef.current = window.setTimeout(() => {
          onChangePageIndex(Math.max(0, nextPageIdx));
          setFlipState(null);
        }, 640);
      } else {
        onChangePageIndex(Math.max(0, nextPageIdx));
      }
    },
    [flipState, spreads, currentSpreadIndex, pages, isDesktop, onChangePageIndex]
  );

  const handleNext = useCallback(() => {
    if (isDesktop) {
      goToSpread(currentSpreadIndex + 1);
    } else if (currentPageIndex < pages.length - 1) {
      setMobileAnim('next');
      onChangePageIndex(currentPageIndex + 1);
      window.setTimeout(() => setMobileAnim(null), 380);
    }
  }, [isDesktop, goToSpread, currentSpreadIndex, currentPageIndex, pages.length, onChangePageIndex]);

  const handlePrev = useCallback(() => {
    if (isDesktop) {
      goToSpread(currentSpreadIndex - 1);
    } else if (currentPageIndex > 0) {
      setMobileAnim('prev');
      onChangePageIndex(currentPageIndex - 1);
      window.setTimeout(() => setMobileAnim(null), 380);
    }
  }, [isDesktop, goToSpread, currentSpreadIndex, currentPageIndex, onChangePageIndex]);

  const jumpToPageId = useCallback(
    (pageId: string) => {
      const targetIdx = pages.findIndex((p) => p.id === pageId);
      if (targetIdx < 0) return;
      if (isDesktop) {
        const spreadIdx = spreads.findIndex(
          (s) => s.leftPage?.id === pageId || s.rightPage?.id === pageId
        );
        if (spreadIdx >= 0 && spreadIdx !== currentSpreadIndex) {
          goToSpread(spreadIdx);
        }
      } else {
        setMobileAnim(targetIdx >= currentPageIndex ? 'next' : 'prev');
        onChangePageIndex(targetIdx);
        window.setTimeout(() => setMobileAnim(null), 380);
      }
    },
    [pages, isDesktop, spreads, currentSpreadIndex, goToSpread, currentPageIndex, onChangePageIndex]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (zoomed) {
        if (e.key === 'Escape') setZoomed(null);
        return;
      }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed, handleNext, handlePrev]);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const activeSpread = spreads[currentSpreadIndex] ?? spreads[0];
  const fromSpread = flipState ? spreads[flipState.fromSpreadIdx] : null;
  const toSpread = flipState ? spreads[flipState.toSpreadIdx] : null;

  const canGoPrev = isDesktop ? currentSpreadIndex > 0 : currentPageIndex > 0;
  const canGoNext = isDesktop
    ? currentSpreadIndex < spreads.length - 1
    : currentPageIndex < pages.length - 1;

  return (
    <div
      className="flex-1 min-h-0 w-full flex flex-col items-center justify-between px-3 sm:px-5 py-3 select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex-1 min-h-0 w-full max-w-[1200px] flex items-center justify-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canGoPrev || Boolean(flipState)}
          aria-label="முந்தைய பக்கம்"
          className="hidden sm:flex w-10 h-10 rounded-full bg-[#3A291F]/90 hover:bg-[#523A2B] disabled:opacity-25 disabled:cursor-not-allowed text-amber-200 border border-[#6E503B] items-center justify-center shadow-lg transition-all cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {isDesktop ? (
          <div className="book-stage w-full h-full max-h-[650px] flex items-center justify-center">
            {activeSpread?.isSingleCover && !flipState ? (
              <div className="w-full max-w-[480px] h-full rounded-r-2xl rounded-l-md shadow-[0_28px_60px_-15px_rgba(0,0,0,0.8)] border border-[#5B3D28] overflow-hidden">
                <StoryPageView
                  page={(activeSpread.rightPage ?? activeSpread.leftPage)!}
                  allPages={pages}
                  manifest={manifest}
                  classes={classes}
                  side="cover"
                  onOpenBook={handleNext}
                  onJumpToPageId={jumpToPageId}
                  onZoomImage={(filename, alt, caption) => setZoomed({ filename, alt, caption })}
                />
              </div>
            ) : (
              <div className="relative w-full h-full rounded-2xl p-2 sm:p-2.5 bg-gradient-to-b from-[#4F3222] via-[#3A2317] to-[#2B1910] shadow-[0_32px_70px_-18px_rgba(0,0,0,0.85)] border border-[#6B4730]">
                <div className="relative w-full h-full grid grid-cols-2 rounded-xl overflow-visible bg-[#EFE5CF] shadow-inner">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/15 via-black/30 to-black/15 z-20"
                  />

                  <div className="relative h-full min-h-0 rounded-l-xl overflow-hidden border-r border-[#CBB48C]">
                    {(() => {
                      const leftTarget = flipState
                        ? flipState.direction === 'next'
                          ? fromSpread?.leftPage
                          : toSpread?.leftPage
                        : activeSpread.leftPage;
                      return leftTarget ? (
                        <StoryPageView
                          page={leftTarget}
                          allPages={pages}
                          manifest={manifest}
                          classes={classes}
                          side="left"
                          onJumpToPageId={jumpToPageId}
                          onZoomImage={(filename, alt, caption) =>
                            setZoomed({ filename, alt, caption })
                          }
                        />
                      ) : (
                        <div className="h-full w-full storybook-paper-left" />
                      );
                    })()}
                  </div>

                  <div className="relative h-full min-h-0 rounded-r-xl overflow-hidden">
                    {(() => {
                      const rightTarget = flipState
                        ? flipState.direction === 'next'
                          ? toSpread?.rightPage
                          : fromSpread?.rightPage
                        : activeSpread.rightPage;
                      return rightTarget ? (
                        <StoryPageView
                          page={rightTarget}
                          allPages={pages}
                          manifest={manifest}
                          classes={classes}
                          side="right"
                          onJumpToPageId={jumpToPageId}
                          onZoomImage={(filename, alt, caption) =>
                            setZoomed({ filename, alt, caption })
                          }
                        />
                      ) : (
                        <div className="h-full w-full storybook-paper-right flex items-center justify-center p-8 text-center text-sm text-[#8A6D49]">
                          வகுப்புக் குறிப்புப் பக்கம்
                        </div>
                      );
                    })()}
                  </div>

                  {flipState && (
                    <div
                      className={`book-leaf absolute top-0 bottom-0 w-1/2 z-30 pointer-events-none ${
                        flipState.direction === 'next'
                          ? 'right-0 animate-flip-next'
                          : 'left-0 animate-flip-prev'
                      }`}
                    >
                      <div
                        className={`book-leaf-face absolute inset-0 overflow-hidden shadow-2xl ${
                          flipState.direction === 'next' ? 'rounded-r-xl' : 'rounded-l-xl'
                        }`}
                      >
                        {flipState.direction === 'next' && fromSpread?.rightPage ? (
                          <StoryPageView
                            page={fromSpread.rightPage}
                            allPages={pages}
                            manifest={manifest}
                            classes={classes}
                            side="right"
                          />
                        ) : flipState.direction === 'prev' && fromSpread?.leftPage ? (
                          <StoryPageView
                            page={fromSpread.leftPage}
                            allPages={pages}
                            manifest={manifest}
                            classes={classes}
                            side="left"
                          />
                        ) : (
                          <div className="h-full w-full storybook-paper-single" />
                        )}
                      </div>

                      <div
                        className={`book-leaf-face book-leaf-back absolute inset-0 overflow-hidden shadow-2xl ${
                          flipState.direction === 'next' ? 'rounded-l-xl' : 'rounded-r-xl'
                        }`}
                      >
                        {flipState.direction === 'next' && toSpread?.leftPage ? (
                          <StoryPageView
                            page={toSpread.leftPage}
                            allPages={pages}
                            manifest={manifest}
                            classes={classes}
                            side="left"
                          />
                        ) : flipState.direction === 'prev' && toSpread?.rightPage ? (
                          <StoryPageView
                            page={toSpread.rightPage}
                            allPages={pages}
                            manifest={manifest}
                            classes={classes}
                            side="right"
                          />
                        ) : (
                          <div className="h-full w-full storybook-paper-single" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md h-full max-h-[650px] rounded-2xl p-1.5 bg-[#462B1D] shadow-2xl border border-[#6E4933]">
            <div
              className={`w-full h-full rounded-xl overflow-hidden ${
                mobileAnim === 'next'
                  ? 'animate-mobile-next'
                  : mobileAnim === 'prev'
                    ? 'animate-mobile-prev'
                    : ''
              }`}
            >
              <StoryPageView
                page={pages[currentPageIndex]}
                allPages={pages}
                manifest={manifest}
                classes={classes}
                side={pages[currentPageIndex]?.kind === 'cover' ? 'cover' : 'single'}
                onOpenBook={handleNext}
                onJumpToPageId={jumpToPageId}
                onZoomImage={(filename, alt, caption) => setZoomed({ filename, alt, caption })}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleNext}
          disabled={!canGoNext || Boolean(flipState)}
          aria-label="அடுத்த பக்கம்"
          className="hidden sm:flex w-10 h-10 rounded-full bg-[#3A291F]/90 hover:bg-[#523A2B] disabled:opacity-25 disabled:cursor-not-allowed text-amber-200 border border-[#6E503B] items-center justify-center shadow-lg transition-all cursor-pointer shrink-0"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="w-full max-w-2xl pt-2.5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canGoPrev || Boolean(flipState)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#35261D] hover:bg-[#493428] disabled:opacity-35 text-xs font-semibold text-amber-100 border border-[#5B4333] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>முந்தைய பக்கம்</span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto px-1">
          {isDesktop
            ? spreads.map((sp, idx) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => goToSpread(idx)}
                  aria-label={sp.label}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentSpreadIndex
                      ? 'w-7 bg-amber-300'
                      : 'w-2 bg-[#6E5440] hover:bg-amber-200/70'
                  }`}
                />
              ))
            : pages.map((pg, idx) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => jumpToPageId(pg.id)}
                  aria-label={pg.title}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentPageIndex
                      ? 'w-6 bg-amber-300'
                      : 'w-2 bg-[#6E5440] hover:bg-amber-200/70'
                  }`}
                />
              ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canGoNext || Boolean(flipState)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-300 hover:bg-amber-200 disabled:opacity-35 text-xs font-bold text-[#23160E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <span>அடுத்த பக்கம்</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomed(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl bg-[#FCF8EF] border border-[#DFC99E] p-3 sm:p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="மூடு"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/70 hover:bg-black text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <ProtectedStoryImage
              filename={zoomed.filename}
              alt={zoomed.alt}
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
            {zoomed.caption && (
              <p className="text-xs sm:text-sm text-[#4A3723] text-center mt-3 font-medium">
                {zoomed.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
