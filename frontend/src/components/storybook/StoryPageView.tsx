import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Sparkles, ZoomIn } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { ProtectedStoryImage } from './ProtectedStoryImage';
import { StoryWidget } from './StoryWidgets';
import { CharacterProfile, SpeakerId, StoryClassModule, StoryPage, StorybookManifest } from './types';

interface StoryPageViewProps {
  page: StoryPage;
  allPages: StoryPage[];
  manifest: StorybookManifest;
  classes: StoryClassModule[];
  side: 'left' | 'right' | 'single' | 'cover';
  onOpenBook?: () => void;
  onJumpToPageId?: (pageId: string) => void;
  onZoomImage?: (filename: string, alt: string, caption?: string) => void;
}

export const StoryPageView: React.FC<StoryPageViewProps> = ({
  page,
  allPages,
  manifest,
  classes,
  side,
  onOpenBook,
  onJumpToPageId,
  onZoomImage,
}) => {
  const [expandedClassId, setExpandedClassId] = useState<string | null>(null);
  const paperClass =
    side === 'left'
      ? 'storybook-paper-left'
      : side === 'right'
        ? 'storybook-paper-right'
        : 'storybook-paper-single';

  /* 1. FRONT HARDCOVER */
  if (page.kind === 'cover') {
    return (
      <div className="h-full w-full relative overflow-hidden rounded-r-2xl rounded-l-md bg-[#2A1810] text-[#FFF8E7] flex flex-col justify-between shadow-inner">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/50 via-amber-900/40 to-transparent z-20 pointer-events-none"
        />

        {page.illustration ? (
          <ProtectedStoryImage
            filename={page.illustration.src}
            alt={page.illustration.alt}
            className="absolute inset-0 w-full h-full object-cover"
            fallback={
              <div className="absolute inset-0 bg-gradient-to-br from-[#3D1E10] via-[#6B3418] to-[#1D2448]" />
            }
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#3D1E10] via-[#6B3418] to-[#1D2448]" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/15 to-black/85 pointer-events-none"
        />

        <div className="relative z-10 px-6 sm:px-8 pt-6 text-center space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-amber-200">{page.kicker}</p>
          <h1
            className="text-2xl sm:text-3xl font-tamil-title font-extrabold text-white drop-shadow-md leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {page.title}
          </h1>
          <p className="text-xs sm:text-sm text-amber-100/95 font-medium">{page.subtitle}</p>
        </div>

        <div className="relative z-10 px-6 sm:px-8 pb-6 pt-4 flex flex-col items-center gap-2.5 text-center">
          <p className="text-xs text-amber-100/90">
            குரு ஏ.வி.ஆர். சதீஷ் குமார் · கதை வடிவ ஜோதிடப் புத்தகம் ({classes.length}/
            {manifest.plannedTotalClasses ?? 15} வகுப்புகள்)
          </p>
          {onOpenBook && (
            <button
              type="button"
              onClick={onOpenBook}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#23160E] font-bold text-sm shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>புத்தகத்தைத் திறக்கவும்</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  /* 2. CAST & STORYTELLERS INTRO PAGE */
  if (page.kind === 'cast') {
    return (
      <div className={`h-full w-full ${paperClass} px-5 sm:px-7 py-5 flex flex-col overflow-y-auto storybook-scroll`}>
        <div className="space-y-1 pb-3 border-b border-[#E3D3B3]">
          <p className="text-xs font-semibold text-[#9A3412]">{page.kicker}</p>
          <h2 className="text-xl sm:text-2xl font-tamil-title font-bold text-[#2C1E14] leading-snug">
            {page.title}
          </h2>
          {page.subtitle && <p className="text-xs text-[#6E553A]">{page.subtitle}</p>}
        </div>

        <div className="mt-4 space-y-2.5 flex-1">
          {manifest.characterOrder.map((id: SpeakerId) => {
            const char: CharacterProfile | undefined = manifest.characters[id];
            if (!char) return null;
            return (
              <div
                key={id}
                className={`rounded-2xl border ${char.bubbleBorder} ${char.bubbleBg} p-3 flex items-start gap-3`}
              >
                <CharacterAvatar
                  speaker={id}
                  guruAvatarFile={manifest.guruAvatar}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className={`text-sm font-bold ${char.nameColor}`}>{char.nameTa}</h3>
                    <span className="text-[11px] text-[#7A6144]">· {char.roleTa}</span>
                  </div>
                  <p className="text-xs text-[#3F2E1E] mt-1 leading-relaxed">{char.descriptionTa}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-2 border-t border-[#E6D7B9] flex items-center justify-between text-[11px] text-[#856A48] tabular-nums">
          <span>குருகுலக் கதைப் புத்தகம்</span>
          <span>பக்கம் {page.pageNumberLabel}</span>
        </div>
      </div>
    );
  }

  /* 3. ILLUSTRATED TABLE OF CONTENTS (SCALES TO 15 CLASSES) */
  if (page.kind === 'toc') {
    const totalPlanned = manifest.plannedTotalClasses ?? 15;
    const remainingCount = Math.max(0, totalPlanned - classes.length);

    return (
      <div className={`h-full w-full ${paperClass} px-5 sm:px-7 py-5 flex flex-col overflow-y-auto storybook-scroll`}>
        <div className="space-y-1 pb-3 border-b border-[#E3D3B3]">
          <p className="text-xs font-semibold text-[#9A3412]">{page.kicker}</p>
          <h2 className="text-xl sm:text-2xl font-tamil-title font-bold text-[#2C1E14] leading-snug">
            {page.title}
          </h2>
          {page.subtitle && <p className="text-xs text-[#6E553A]">{page.subtitle}</p>}
        </div>

        <div className="mt-4 space-y-4 flex-1">
          {/* Top Quick-Navigate Vaguppu Cards (immediately visible on open) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {classes.map((cls) => {
              const firstPageId = cls.pages[0]?.id;
              const lastPageId = cls.pages[cls.pages.length - 1]?.id;
              const startIdx = firstPageId ? allPages.findIndex((ap) => ap.id === firstPageId) : -1;
              const endIdx = lastPageId ? allPages.findIndex((ap) => ap.id === lastPageId) : -1;
              const rangeLabel =
                startIdx >= 0 && endIdx >= startIdx
                  ? `பக்கம் ${startIdx}–${endIdx}`
                  : `${cls.pages.length} பக்கங்கள்`;

              return (
                <button
                  key={`quick-${cls.id}`}
                  type="button"
                  onClick={() => firstPageId && onJumpToPageId?.(firstPageId)}
                  className="text-left rounded-2xl border border-[#D4AF6A] bg-gradient-to-br from-[#FFFDF7] to-[#FEF4DA] hover:from-[#FEF3C7] hover:to-[#FDE68A]/70 p-3.5 shadow-xs transition-all cursor-pointer group flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#9A3412]">
                        {cls.numberLabel}
                      </span>
                      <span className="text-[11px] font-semibold text-[#7A5E3B] tabular-nums">
                        {rangeLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-tamil-title font-bold text-[#2C1E14] mt-1 leading-snug line-clamp-2">
                      {cls.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-[#EFE0B9] text-xs font-bold text-[#8C3B0B] group-hover:text-[#6B2804]">
                    <span>{cls.numberLabel} திறக்க</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expandable Chapter Details per Vaguppu */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#7A5E3B]">
              வகுப்பு வாரியான அத்தியாய விவரங்கள் (தொட்டுப் பார்க்கவும்)
            </p>
            {classes.map((cls) => {
              const isOpen = expandedClassId === cls.id;
              const firstPageId = cls.pages[0]?.id;
              return (
                <div key={cls.id} className="rounded-2xl border border-[#DFC99E] bg-[#FFFDF7] overflow-hidden">
                  <div className="p-3.5 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedClassId(isOpen ? null : cls.id)}
                      className="flex-1 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#9A3412]">{cls.numberLabel}</span>
                        <span className="text-[11px] text-[#7A6144] tabular-nums">
                          · {cls.pages.length} பக்கங்கள்
                        </span>
                      </div>
                      <h3 className="text-sm font-tamil-title font-bold text-[#2C1E14] mt-0.5 group-hover:text-[#9A3412]">
                        {cls.title}
                      </h3>
                      <p className="text-[11px] text-[#6A5238] mt-1 leading-relaxed line-clamp-2">
                        {cls.summary}
                      </p>
                    </button>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {firstPageId && (
                        <button
                          type="button"
                          onClick={() => onJumpToPageId?.(firstPageId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-[#23160E] text-[11px] font-bold cursor-pointer"
                        >
                          <span>செல்க</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedClassId(isOpen ? null : cls.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7A5E3B] hover:text-[#9A3412] cursor-pointer"
                      >
                        <span>{isOpen ? 'சுருக்கு' : 'பட்டியல்'}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-[#EFE3C8] space-y-1 bg-[#FFF9EB]/50">
                      {cls.pages.map((p, idx) => {
                        const pageIdx = allPages.findIndex((ap) => ap.id === p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onJumpToPageId?.(p.id)}
                            className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg text-left hover:bg-[#FEF3C7] transition-colors cursor-pointer group"
                          >
                            <span className="text-xs font-medium text-[#3F2E1E] group-hover:text-[#9A3412] truncate">
                              {idx + 1}. {p.title}
                            </span>
                            <span className="text-[11px] font-semibold text-[#8A6D49] shrink-0 tabular-nums">
                              பக்கம் {pageIdx}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {remainingCount > 0 && (
            <div className="rounded-2xl border border-dashed border-[#D8C196] bg-[#FBF4E4]/70 p-3.5">
              <p className="text-xs font-bold text-[#7A5E3B]">
                விரைவில் வரும் வகுப்புகள் · {classes.length + 1} முதல் {totalPlanned} வரை
              </p>
              <p className="text-xs text-[#6E553A] mt-1 leading-relaxed">
                தனிப்பட்ட களஞ்சியத்தில் (avr-jothidam-book) புதிய வகுப்புகளைச் சேர்த்தவுடன், இங்கே தானாகப் பொருளடக்கத்தில் தோன்றும்.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-2 border-t border-[#E6D7B9] flex items-center justify-between text-[11px] text-[#856A48] tabular-nums">
          <span>பொருளடக்கம் ({classes.length}/{totalPlanned} வகுப்புகள்)</span>
          <span>பக்கம் {page.pageNumberLabel}</span>
        </div>
      </div>
    );
  }

  /* 4. BACK COVER */
  if (page.kind === 'backcover') {
    return (
      <div className="h-full w-full relative overflow-hidden rounded-l-2xl rounded-r-md bg-gradient-to-br from-[#2B1912] via-[#412316] to-[#1B2242] text-[#FFF8E7] px-7 py-8 flex flex-col justify-between text-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-300">{page.kicker}</p>
          <h2 className="text-2xl sm:text-3xl font-tamil-title font-bold text-white leading-snug">
            {page.title}
          </h2>
          {page.subtitle && <p className="text-sm text-amber-100/90">{page.subtitle}</p>}
        </div>

        <div className="my-auto py-6 space-y-4 max-w-md mx-auto">
          <div className="mx-auto w-20 h-20 rounded-full bg-amber-300/15 border border-amber-300/40 flex items-center justify-center">
            <Sparkles className="w-9 h-9 text-amber-300" />
          </div>
          {page.narrative?.map((line, i) => (
            <p key={i} className="text-sm text-amber-50/90 leading-relaxed">
              {line}
            </p>
          ))}
        </div>

        <div className="space-y-3">
          {onJumpToPageId && (
            <button
              type="button"
              onClick={() => onJumpToPageId('front-cover')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#23160E] font-bold text-sm transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>முதல் பக்கத்திற்குச் செல்ல</span>
            </button>
          )}
          <p className="text-xs text-amber-200/75">
            குரு ஏ.வி.ஆர். சதீஷ் குமார் · தமிழ் ஜோதிடக் கதைப் புத்தகம்
          </p>
        </div>
      </div>
    );
  }

  /* 5. REGULAR ILLUSTRATED STORY PAGE */
  return (
    <div className={`h-full w-full ${paperClass} px-5 sm:px-7 py-5 flex flex-col overflow-y-auto storybook-scroll`}>
      <div className="space-y-1 pb-2.5 border-b border-[#E3D3B3]">
        {page.kicker && <p className="text-[11px] font-semibold text-[#9A3412]">{page.kicker}</p>}
        <h2
          className="text-lg sm:text-xl font-tamil-title font-bold text-[#2C1E14] leading-snug"
          style={{ textWrap: 'balance' }}
        >
          {page.title}
        </h2>
        {page.subtitle && <p className="text-xs text-[#6E553A]">{page.subtitle}</p>}
      </div>

      <div className="mt-3.5 space-y-3.5 flex-1">
        {page.illustration && (
          <figure className="space-y-1.5">
            <div className="relative rounded-2xl overflow-hidden border border-[#DFC99E] bg-[#EFE3C8] group">
              <ProtectedStoryImage
                filename={page.illustration.src}
                alt={page.illustration.alt}
                className="w-full h-44 sm:h-48 object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                fallback={
                  <div className="w-full h-44 flex flex-col items-center justify-center p-4 text-center text-[#6E553A] bg-[#F6ECD7]">
                    <Sparkles className="w-6 h-6 text-amber-700 mb-1" />
                    <p className="text-xs font-medium">{page.illustration.alt}</p>
                  </div>
                }
              />

              {onZoomImage && (
                <button
                  type="button"
                  onClick={() =>
                    onZoomImage(
                      page.illustration!.src,
                      page.illustration!.alt,
                      page.illustration!.caption
                    )
                  }
                  aria-label="படத்தைப் பெரிதாக்க"
                  className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              )}
            </div>
            {page.illustration.caption && (
              <figcaption className="text-[11px] text-[#7A6144] italic text-center">
                {page.illustration.caption}
              </figcaption>
            )}
          </figure>
        )}

        {page.dialogues && page.dialogues.length > 0 && (
          <div className="space-y-2.5">
            {page.dialogues.map((dlg, idx) => {
              const char = manifest.characters[dlg.speaker];
              if (!char) return null;
              const isGuru = dlg.speaker === 'guru';
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 ${isGuru ? '' : 'pl-2 sm:pl-4'}`}
                >
                  <CharacterAvatar
                    speaker={dlg.speaker}
                    guruAvatarFile={manifest.guruAvatar}
                    size="sm"
                  />
                  <div
                    className={`flex-1 rounded-2xl border ${char.bubbleBorder} ${char.bubbleBg} px-3.5 py-2.5`}
                  >
                    <p className={`text-[11px] font-bold ${char.nameColor}`}>{char.nameTa}</p>
                    <p className="text-xs sm:text-[13px] text-[#2B2118] mt-0.5 leading-relaxed">
                      {dlg.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {page.widget && <StoryWidget widget={page.widget} />}

        {page.takeaway && (
          <div className="rounded-2xl border border-[#DFC184] bg-[#FDF1D4] p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C3B0B]">
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
              <span>{page.takeaway.title}</span>
            </div>
            <ul className="space-y-1 text-xs text-[#422E1A] leading-relaxed">
              {page.takeaway.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#B45309] font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-[#E6D7B9] flex items-center justify-between text-[11px] text-[#856A48] tabular-nums">
        <span>குரு ஏ.வி.ஆர். சதீஷ் குமார்</span>
        <span>பக்கம் {page.pageNumberLabel}</span>
      </div>
    </div>
  );
};
