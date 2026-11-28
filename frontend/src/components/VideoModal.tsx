import React, { useEffect, useState } from 'react';
import { X, Play, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getYouTubeEmbedUrl } from '../utils/videoUrls';

export const VideoModal: React.FC = () => {
  const { videoModalUrl, closeVideoModal, isMobileFrame } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(videoModalUrl?.initialIndex ?? 0);
  }, [videoModalUrl]);

  if (!videoModalUrl) return null;

  const urls =
    videoModalUrl.urls && videoModalUrl.urls.length > 0
      ? videoModalUrl.urls
      : videoModalUrl.url
      ? [videoModalUrl.url]
      : [];

  const safeIndex = activeIndex >= 0 && activeIndex < urls.length ? activeIndex : 0;
  const currentUrl = urls[safeIndex] || '';
  const embedUrl = getYouTubeEmbedUrl(currentUrl);
  const hasMultiple = urls.length > 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full bg-[#121422] rounded-3xl border border-[#272b42] shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
          isMobileFrame ? 'max-w-md' : 'max-w-2xl lg:max-w-3xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#22253a] gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-full bg-[#f5a623] flex items-center justify-center text-black shrink-0">
              <Play className="w-3 h-3 fill-black ml-0.5" />
            </div>
            <h3 className="text-sm font-bold text-gray-100 truncate">
              {videoModalUrl.title} — Video Tour{hasMultiple ? ` (${safeIndex + 1}/${urls.length})` : ''}
            </h3>
          </div>

          <button
            onClick={closeVideoModal}
            aria-label="Close Video"
            className="w-8 h-8 rounded-full bg-[#1b1e2f] text-gray-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Multi-Video Switcher Bar */}
        {hasMultiple && (
          <div className="px-4 py-2.5 bg-[#0f111c] border-b border-[#1f2235] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 flex-wrap">
              {urls.map((_, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#f5a623] text-black shadow-sm shadow-amber-500/20'
                        : 'bg-[#181b2d] text-gray-300 border border-[#2a2e47] hover:border-[#f5a623]/60 hover:text-white'
                    }`}
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>Video {idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex(prev => (prev > 0 ? prev - 1 : urls.length - 1))}
                aria-label="Previous Video"
                className="w-7 h-7 rounded-full bg-[#181b2d] border border-[#2a2e47] text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex(prev => (prev + 1 < urls.length ? prev + 1 : 0))}
                aria-label="Next Video"
                className="w-7 h-7 rounded-full bg-[#181b2d] border border-[#2a2e47] text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Video Player Frame */}
        <div className="relative aspect-video w-full bg-black">
          {embedUrl.includes('youtube.com/embed') ? (
            <iframe
              key={embedUrl}
              src={embedUrl}
              title={`${videoModalUrl.title} Video ${safeIndex + 1}`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : currentUrl ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <Play className="w-12 h-12 text-[#f5a623]" />
              <p className="text-sm text-gray-300">
                Opening temple video stream for {videoModalUrl.title}
              </p>
              <a
                href={currentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f5a623] text-black font-semibold text-xs"
              >
                <span>Open in Video Player</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
              <Play className="w-10 h-10 text-gray-500" />
              <p className="text-sm text-gray-400">
                No YouTube video link added for this temple yet.
              </p>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 bg-[#0d0f19] border-t border-[#1f2235] flex items-center justify-between gap-3 text-xs text-gray-400">
          <span className="truncate">Devotional Temple Darshan &amp; Pariharam Documentary</span>
          <div className="flex items-center gap-3 shrink-0">
            {currentUrl && (
              <a
                href={currentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-gray-300 hover:text-[#f5a623]"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <button
              onClick={closeVideoModal}
              className="text-amber-400 hover:underline font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
