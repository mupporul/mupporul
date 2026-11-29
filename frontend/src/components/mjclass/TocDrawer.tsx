import React, { useMemo, useState } from 'react';
import { Bookmark, Search, X } from 'lucide-react';
import { MjBookPage, MjBookTheme, MjChapterMeta, MjVolumeId } from './types';

interface TocDrawerProps {
  isOpen: boolean;
  activeTab: 'chapters' | 'bookmarks';
  theme: MjBookTheme;
  chapters: MjChapterMeta[];
  pages: MjBookPage[];
  bookmarks: string[];
  currentPageIndex: number;
  onChangeTab: (tab: 'chapters' | 'bookmarks') => void;
  onSelectPage: (index: number) => void;
  onToggleBookmark: (pageId: string) => void;
  onClose: () => void;
}

export const TocDrawer: React.FC<TocDrawerProps> = ({
  isOpen,
  activeTab,
  theme,
  chapters,
  pages,
  bookmarks,
  currentPageIndex,
  onChangeTab,
  onSelectPage,
  onToggleBookmark,
  onClose,
}) => {
  const [volumeFilter, setVolumeFilter] = useState<'all' | MjVolumeId>('all');
  const [query, setQuery] = useState('');
  const isMidnight = theme === 'midnight';

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapters.filter((ch) => {
      if (volumeFilter !== 'all' && ch.volume !== volumeFilter) return false;
      if (!q) return true;
      return (
        ch.titleTamil.toLowerCase().includes(q) ||
        ch.titleEnglish.toLowerCase().includes(q) ||
        String(ch.chapterNumber) === q
      );
    });
  }, [chapters, volumeFilter, query]);

  const bookmarkedPages = useMemo(
    () =>
      pages
        .map((page, idx) => ({ page, idx }))
        .filter((item) => bookmarks.includes(item.page.id)),
    [pages, bookmarks]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Chapters and Bookmarks"
    >
      <aside
        className={`w-full max-w-md h-full border-l border-amber-500/25 text-amber-50 flex flex-col shadow-2xl ${
          isMidnight ? 'bg-[#101524]' : 'bg-[#19130f]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-500/20 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/30">
            <button
              type="button"
              onClick={() => onChangeTab('chapters')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'chapters'
                  ? 'bg-amber-400 text-[#1b1206]'
                  : 'text-amber-100/75 hover:text-amber-100'
              }`}
            >
              அத்தியாயங்கள் ({chapters.length})
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('bookmarks')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeTab === 'bookmarks'
                  ? 'bg-amber-400 text-[#1b1206]'
                  : 'text-amber-100/75 hover:text-amber-100'
              }`}
            >
              குறித்தவை ({bookmarkedPages.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeTab === 'chapters' ? (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="px-5 py-3 border-b border-amber-500/15 space-y-2.5 shrink-0">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-amber-300/60 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="அத்தியாயம் / தலைப்பு தேடு..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-black/30 border border-amber-500/25 text-xs text-amber-50 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-black/25">
                {(
                  [
                    { id: 'all', label: 'அனைத்தும்' },
                    { id: 'class1', label: 'வகுப்பு 1' },
                    { id: 'class2', label: 'வகுப்பு 2' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVolumeFilter(item.id)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      volumeFilter === item.id
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'text-amber-100/65 hover:text-amber-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-1.5 book-scroll">
              {!query && volumeFilter === 'all' && (
                <div className="grid grid-cols-2 gap-1.5 pb-2.5 mb-2 border-b border-amber-500/15">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(0);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-left text-xs font-medium text-amber-100 cursor-pointer"
                  >
                    ஆசிரியர் அறிமுகம்
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(1);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-left text-xs font-medium text-amber-100 cursor-pointer"
                  >
                    பொருளடக்கம்
                  </button>
                </div>
              )}

              {filteredChapters.map((ch) => {
                const isActive =
                  currentPageIndex === ch.startPageIndex ||
                  currentPageIndex === ch.startPageIndex + 1;
                return (
                  <button
                    key={ch.chapterNumber}
                    type="button"
                    onClick={() => {
                      onSelectPage(ch.startPageIndex);
                      onClose();
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-500/15 border-amber-400/55 text-amber-100'
                        : 'bg-white/5 border-transparent hover:border-amber-500/25 hover:bg-white/10 text-amber-50/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-amber-300/80 mb-0.5 tabular-nums">
                      <span>
                        அத்தியாயம் {ch.chapterNumber} · {ch.volume === 'class1' ? 'வகுப்பு 1' : 'வகுப்பு 2'}
                      </span>
                      <span>பக்கம் {ch.startPageIndex + 1}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold leading-snug">{ch.titleTamil}</p>
                    {ch.titleEnglish && (
                      <p className="text-[11px] text-amber-100/60 truncate mt-0.5">{ch.titleEnglish}</p>
                    )}
                  </button>
                );
              })}

              {!query && volumeFilter === 'all' && (
                <div className="pt-3 mt-2 border-t border-amber-500/15 space-y-1.5">
                  {pages
                    .map((p, idx) => ({ p, idx }))
                    .filter((item) => item.p.volume === 'appendix')
                    .map((item) => (
                      <button
                        key={item.p.id}
                        type="button"
                        onClick={() => {
                          onSelectPage(item.idx);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-left text-xs text-amber-100 cursor-pointer"
                      >
                        <span className="truncate font-medium">{item.p.titleTamil}</span>
                        <span className="text-[11px] text-amber-300/80 tabular-nums shrink-0">
                          பக்கம் {item.p.pageNumber}
                        </span>
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-2 book-scroll">
            {bookmarkedPages.length === 0 ? (
              <div className="text-center py-12 px-4 text-amber-100/65 text-xs leading-relaxed">
                <Bookmark className="w-8 h-8 text-amber-400/50 mx-auto mb-3" aria-hidden="true" />
                <p>இதுவரை எந்தப் பக்கமும் குறிக்கப்படவில்லை.</p>
                <p className="mt-1">பக்கத்தின் மேலே உள்ள “குறி” பொத்தானைத் தட்டிச் சேமிக்கலாம்.</p>
              </div>
            ) : (
              bookmarkedPages.map(({ page, idx }) => (
                <div
                  key={page.id}
                  className="flex items-start justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 border border-amber-500/20"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(idx);
                      onClose();
                    }}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <p className="text-[11px] text-amber-300/85 tabular-nums mb-0.5">
                      பக்கம் {page.pageNumber} · {page.sectionTag}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-amber-50 truncate">
                      {page.titleTamil}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(page.id)}
                    aria-label="Remove bookmark"
                    className="p-1.5 rounded-md text-amber-200/70 hover:text-amber-100 hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
