import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Play, MoreVertical, Share2, Edit3, Trash2, Info, Star, X, ListVideo } from 'lucide-react';
import { Temple } from '../types';
import { PLANETS, DEITIES } from '../data/constants';
import { getTempleVideoUrls } from '../utils/videoUrls';
import { useApp } from '../context/AppContext';
import { buildTempleNumberMap } from '../utils/templeNumbering';

interface TempleCardProps {
  temple: Temple;
  templeNumber?: number;
  matchedSolutionTagIds?: string[];
  totalRequestedSolutions?: number;
}

export const TempleCard: React.FC<TempleCardProps> = ({
  temple,
  templeNumber,
  matchedSolutionTagIds,
  totalRequestedSolutions,
}) => {
  const {
    currentUser,
    openEditModal,
    openDetailModal,
    openVideoModal,
    deleteTemple,
    deities,
    solutionTags,
    temples,
    templeNumberMap,
  } = useApp();

  const resolvedTempleNumber =
    templeNumber ??
    templeNumberMap?.get(temple.id) ??
    (Array.isArray(temples) && temples.length > 0 ? buildTempleNumberMap(temples).get(temple.id) : undefined);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showJothidarNotes, setShowJothidarNotes] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const hasJothidarNotes = Boolean(
    (temple.jothidarPaarvai || temple.jothidarPaarvaiNotes?.trim()) &&
      temple.jothidarPaarvaiNotes?.trim()
  );

  const videoUrls = getTempleVideoUrls(temple);
  const hasMultipleVideos = videoUrls.length > 1;

  const canEdit = currentUser.role === 'contributor' || currentUser.role === 'admin';
  const canDelete = currentUser.role === 'admin';

  // Close 3-dot menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
        setConfirmingDelete(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Check out ${temple.name} (${temple.nameTamil}) on Mupporul: ${window.location.origin}`
      );
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const deityObj = deities?.find(d => d.id === temple.deity) || DEITIES.find(d => d.id === temple.deity);

  return (
    <article className="rounded-2xl bg-[#161825] border border-[#272a3d] shadow-lg hover:border-[#383d58] transition-all flex flex-col">
      {/* Temple Banner Image with 3-dot action menu (menu lives outside overflow-hidden so items are never clipped) */}
      <div className="relative aspect-[16/9] w-full shrink-0 bg-[#10121d] rounded-t-2xl">
        <div className="absolute inset-0 overflow-hidden rounded-t-2xl">
          {temple.imageUrl && temple.imageUrl.trim() ? (
            <img
              src={temple.imageUrl.trim()}
              alt={temple.name}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105 cursor-pointer"
              loading="lazy"
              onClick={() => openDetailModal(temple)}
            />
          ) : (
            <div
              onClick={() => openDetailModal(temple)}
              className="w-full h-full bg-gradient-to-br from-[#171a2b] via-[#131524] to-[#1e1b2e] flex flex-col items-center justify-center px-4 text-center cursor-pointer"
            >
              <span className="text-2xl text-amber-400/80 mb-1" aria-hidden="true">ॐ</span>
              <span className="text-[11px] font-medium text-gray-400 font-tamil">
                திருத்தலம்
              </span>
            </div>
          )}

          {/* Gradient Overlay for contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#161825] via-transparent to-black/30 pointer-events-none" />
        </div>

        {/* Option A: Adaptive Cyan Temple Number Pill (Top Left, opposite 3-dot button) */}
        {resolvedTempleNumber !== undefined && (
          <div
            className="absolute top-3 left-3 z-20 pointer-events-none"
            aria-label={`Temple number ${resolvedTempleNumber}`}
            title={`Temple #${resolvedTempleNumber}`}
          >
            <span className="inline-flex items-center justify-center min-w-8 h-8 px-2.5 rounded-full bg-[#0a1320]/75 backdrop-blur-md border border-cyan-400/80 text-cyan-300 text-xs font-bold tabular-nums leading-none shadow-md shadow-cyan-950/50">
              #{resolvedTempleNumber}
            </span>
          </div>
        )}

        {/* Option A (Multi-Video): Photo Corner Badge (Bottom Right) */}
        {hasMultipleVideos && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openVideoModal(videoUrls, temple.name);
            }}
            aria-label={`${videoUrls.length} videos available`}
            title={`${videoUrls.length} videos available`}
            className="absolute bottom-2.5 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0a1320]/80 backdrop-blur-md border border-amber-400/60 text-amber-300 text-[11px] font-semibold tabular-nums leading-none shadow-md shadow-amber-950/40 hover:bg-[#141b2d] active:scale-95 transition-all cursor-pointer"
          >
            <ListVideo className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{videoUrls.length} Videos</span>
          </button>
        )}

        {/* 3-dot Action Menu Button (Top Right) */}
        <div className="absolute top-3 right-3 z-20" ref={menuRef}>
          <button
            onClick={() => {
              setIsMenuOpen(!isMenuOpen);
              setConfirmingDelete(false);
            }}
            aria-label="More options"
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-gray-200 hover:text-white flex items-center justify-center border border-white/10 hover:bg-black/70 transition-colors shadow-md cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* 3-dot Dropdown */}
          {isMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 rounded-xl bg-[#1b1e2e] border border-[#31364e] shadow-2xl py-1.5 z-30 text-xs">
              <button
                onClick={() => {
                  openDetailModal(temple);
                  setIsMenuOpen(false);
                  setConfirmingDelete(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-200 hover:bg-[#252a3f] text-left cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>View Full Details</span>
              </button>

              {canEdit && (
                <button
                  onClick={() => {
                    openEditModal(temple);
                    setIsMenuOpen(false);
                    setConfirmingDelete(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-amber-300 hover:bg-[#252a3f] text-left font-medium cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Temple ({currentUser.role})</span>
                </button>
              )}

              <button
                onClick={handleShare}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-200 hover:bg-[#252a3f] text-left cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-blue-400" />
                <span>{copiedShare ? 'Copied link!' : 'Share Temple'}</span>
              </button>

              {canDelete && (
                <div className="border-t border-[#2d3249] mt-1 pt-1">
                  {!confirmingDelete ? (
                    <button
                      onClick={() => setConfirmingDelete(true)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400 hover:bg-red-950/40 text-left cursor-pointer font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Temple (Admin)</span>
                    </button>
                  ) : (
                    <div className="px-3 py-2 space-y-2 bg-red-950/30">
                      <p className="text-[11px] text-red-200 font-semibold leading-snug">
                        Delete "{temple.name}"?
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={async () => {
                            setIsMenuOpen(false);
                            setConfirmingDelete(false);
                            await deleteTemple(temple.id);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-[11px] cursor-pointer text-center"
                        >
                          Confirm Delete
                        </button>
                        <button
                          onClick={() => setConfirmingDelete(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#252a3f] hover:bg-[#31364e] text-gray-300 text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Temple Title (English) */}
          <div className="cursor-pointer" onClick={() => openDetailModal(temple)}>
            <h3 className="text-lg font-bold text-gray-100 leading-snug hover:text-amber-400 transition-colors">
              {temple.name}
            </h3>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#f5a623] flex-shrink-0" />
            <span className="truncate">{temple.location}</span>
          </div>

          {/* Associated Planet & Deity Badges */}
          <div className="flex items-center gap-1.5 flex-wrap mt-3">
            {temple.planets.map(planetId => {
              const p = PLANETS.find(x => x.id === planetId);
              if (!p) return null;
              return (
                <span
                  key={p.id}
                  className="px-2.5 py-0.5 rounded-full text-xs font-tamil text-[#f5a623] bg-[#1a1c29] border border-[#f5a623]/60 font-medium tracking-wide shadow-sm"
                  title={`${p.nameEnglish} - ${p.grahaLord}`}
                >
                  {p.nameTamil}
                </span>
              );
            })}

            {deityObj && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-tamil text-gray-300 bg-[#202334] border border-[#353952]">
                {deityObj.nameTamil}
              </span>
            )}
          </div>

          {matchedSolutionTagIds && matchedSolutionTagIds.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-[#222538] text-xs font-tamil leading-relaxed">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-cyan-300">
                {typeof totalRequestedSolutions === 'number' && totalRequestedSolutions > 1 && (
                  <span className="font-semibold tabular-nums text-amber-300">
                    {matchedSolutionTagIds.length}/{totalRequestedSolutions} தீர்வு
                  </span>
                )}
                {typeof totalRequestedSolutions === 'number' && totalRequestedSolutions > 1 && (
                  <span className="text-gray-600" aria-hidden="true">·</span>
                )}
                <span className="text-gray-200">
                  {matchedSolutionTagIds
                    .map(id => solutionTags?.find(t => t.id === id)?.nameTamil || id)
                    .join(' · ')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions Row (Matching Screenshot 1) */}
        <div className="mt-4 pt-3 border-t border-[#24273a] flex items-center justify-between gap-2">
          {/* "Watch" Link / Multi-Video Pill (Option B) */}
          {hasMultipleVideos ? (
            <button
              type="button"
              onClick={() => openVideoModal(videoUrls, temple.name)}
              aria-label={`Watch ${videoUrls.length} videos`}
              className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/50 hover:bg-amber-500/25 active:scale-95 transition-all group cursor-pointer text-left shrink-0 shadow-sm shadow-amber-500/15"
            >
              <div className="w-5 h-5 rounded-full bg-[#f5a623] flex items-center justify-center text-black group-hover:scale-105 transition-transform shadow-sm shadow-amber-500/25 shrink-0">
                <Play className="w-2.5 h-2.5 fill-black ml-0.5" />
              </div>
              <span className="text-xs font-semibold text-amber-300 whitespace-nowrap tabular-nums">
                Watch · {videoUrls.length}
              </span>
              <ListVideo className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openVideoModal(videoUrls, temple.name)}
              className="flex items-center gap-2 group cursor-pointer text-left shrink-0"
            >
              <div className="w-6 h-6 rounded-full bg-[#f5a623] flex items-center justify-center text-black group-hover:scale-110 transition-transform shadow-md shadow-amber-500/20 shrink-0">
                <Play className="w-3 h-3 fill-black ml-0.5" />
              </div>
              <span className="text-xs font-semibold text-[#f5a623] underline decoration-[#f5a623]/60 group-hover:decoration-[#f5a623] transition-colors whitespace-nowrap">
                Watch
              </span>
            </button>
          )}

          <div className="flex items-center gap-2">
            {/* Cyan Star Button -> Opens saved Jothidar Paarvai notes popup */}
            {hasJothidarNotes && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowJothidarNotes(true);
                }}
                aria-label="பாவ/ராசி தொடர்பு"
                title="பாவ/ராசி தொடர்பு"
                className="w-8 h-8 rounded-full bg-cyan-500/15 border border-cyan-400/80 text-cyan-400 hover:bg-cyan-500/25 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-sm shadow-cyan-500/20"
              >
                <Star className="w-4 h-4 fill-cyan-400 text-cyan-400" />
              </button>
            )}

            {/* "Details" Button -> Opens drawer / modal with X icon on click */}
            <button
              onClick={() => openDetailModal(temple)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-300 border border-amber-500/50 hover:bg-amber-500/10 active:scale-95 transition-all cursor-pointer shadow-sm"
            >
              <span>Details</span>
              <Info className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Jothidar Paarvai Notes Popup (Portaled to document.body so header/main overflow never clips top/bottom on mobile) */}
      {showJothidarNotes && hasJothidarNotes && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-150"
            onClick={() => setShowJothidarNotes(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="பாவ/ராசி தொடர்பு"
              className="w-full max-w-md max-h-[85dvh] flex flex-col bg-[#141624] border border-cyan-500/50 rounded-2xl shadow-2xl shadow-cyan-950/40 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#24273c] bg-[#161c2c] shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Star className="w-4 h-4 fill-cyan-400 text-cyan-400 shrink-0" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-cyan-300 font-tamil truncate">
                      பாவ/ராசி தொடர்பு
                    </h4>
                    <p className="text-[11px] text-gray-400 truncate">{temple.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowJothidarNotes(false)}
                  aria-label="பாவ/ராசி தொடர்பு மூடு"
                  className="w-7 h-7 rounded-full bg-[#22253a] hover:bg-[#2c304a] text-gray-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                <p className="text-xs sm:text-sm text-gray-100 leading-relaxed whitespace-pre-line font-tamil">
                  {temple.jothidarPaarvaiNotes}
                </p>
              </div>
              <div className="px-4 py-2.5 border-t border-[#24273c] bg-[#111320] flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setShowJothidarNotes(false)}
                  className="px-4 py-1.5 rounded-xl bg-[#202336] hover:bg-[#282d46] text-gray-200 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </article>
  );
};
