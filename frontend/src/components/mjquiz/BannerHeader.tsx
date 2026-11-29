import React from 'react';
import { BookOpen, Bookmark, FileText, Play, Search, X } from 'lucide-react';

interface BannerHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  showSearchRow: boolean;
  bookmarkCount: number;
  canAccessBook: boolean;
  onGoHome: () => void;
  onStartQuick10: () => void;
  onSelectBookmarks: () => void;
  onOpenTxtManager: () => void;
  onOpenBook?: () => void;
  isCustomTxt: boolean;
}

export const BannerHeader: React.FC<BannerHeaderProps> = ({
  searchQuery,
  onSearchChange,
  showSearchRow,
  bookmarkCount,
  canAccessBook,
  onGoHome,
  onStartQuick10,
  onSelectBookmarks,
  onOpenTxtManager,
  onOpenBook,
  isCustomTxt,
}) => {
  return (
    <header className="w-full px-3 sm:px-4 pt-3 pb-3 border-b border-[#1f2233]/70 bg-[#0d0f18]/98 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav className="flex items-center flex-wrap gap-3 sm:gap-5 text-xs sm:text-sm font-semibold text-gray-300">
          <button
            type="button"
            onClick={onGoHome}
            className="whitespace-nowrap shrink-0 cursor-pointer hover:text-[#f5a623] transition-colors font-tamil"
          >
            முகப்பு
          </button>

          {canAccessBook && onOpenBook && (
            <button
              type="button"
              onClick={onOpenBook}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#f5a623] transition-colors font-tamil"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#f5a623]" />
              <span>பாடநூல்</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSelectBookmarks}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#f5a623] transition-colors font-tamil tabular-nums"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#f5a623]" />
            <span>குறித்தவை{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTxtManager}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#f5a623] transition-colors font-tamil"
          >
            <FileText className="w-3.5 h-3.5 text-[#f5a623]" />
            <span>{isCustomTxt ? '.txt (தனிப்பயன்)' : '.txt கோப்பு'}</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={onStartQuick10}
          className="h-8 px-3.5 rounded-full bg-[#f5a623] hover:bg-[#e69818] text-black text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-md shadow-amber-500/20 cursor-pointer transition-all active:scale-95 font-tamil"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>விரைவுத் தேர்வு</span>
        </button>
      </div>

      {showSearchRow && (
        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search chapters, astrology questions, planets, or #1–#14..."
            className="w-full bg-[#181a27] text-gray-100 placeholder-gray-400 text-sm rounded-full pl-10 pr-9 py-2 border border-[#2e3146] focus:outline-none focus:border-[#f5a623] focus:ring-1 focus:ring-[#f5a623] transition-all font-tamil"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 bg-[#24273c] w-5 h-5 rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
    </header>
  );
};
