import React from 'react';
import { ProtectedStoryImage } from './ProtectedStoryImage';
import { SpeakerId } from './types';

interface CharacterAvatarProps {
  speaker: SpeakerId;
  guruAvatarFile?: string;
  size?: 'sm' | 'md' | 'lg';
}

const GuruSvgFallback: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#FDE6B6" />
    <path d="M12 62 C14 49, 50 49, 52 62 Z" fill="#FFFFFF" stroke="#D1C7B7" strokeWidth="1.5" />
    <rect x="27" y="42" width="10" height="8" rx="4" fill="#D99B6B" />
    <ellipse cx="32" cy="30" rx="13" ry="15" fill="#E3A576" />
    <path
      d="M19 26 C19 16, 26 14, 32 14 C38 14, 45 16, 45 26 C44 21, 41 19, 39 18 C36 20, 28 20, 25 18 C23 19, 20 21, 19 26 Z"
      fill="#1F242B"
    />
    <rect x="28" y="22.5" width="8" height="2" rx="1" fill="#F8FAFC" />
    <circle cx="26" cy="29" r="1.6" fill="#1F242B" />
    <circle cx="38" cy="29" r="1.6" fill="#1F242B" />
    <path d="M25 35 Q32 32.5 39 35 Q36 37 32 36 Q28 37 25 35 Z" fill="#181A1F" />
    <path d="M27 38 Q32 42 37 38" fill="#FFFFFF" stroke="#8C3B0B" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  speaker,
  guruAvatarFile = 'guru_avatar_portrait.jpg',
  size = 'md',
}) => {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-11 h-11';

  if (speaker === 'guru') {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#FDE6B6] border border-[#D4A44C] overflow-hidden flex items-center justify-center shadow-xs`}
      >
        <ProtectedStoryImage
          filename={guruAvatarFile}
          alt="குரு ஏ.வி.ஆர். சதீஷ் குமார்"
          className="w-full h-full object-cover object-top"
          fallback={<GuruSvgFallback />}
        />
      </div>
    );
  }

  if (speaker === 'yazhini') {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#E8DBFE] border border-[#B99BE8] overflow-hidden flex items-center justify-center shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <circle cx="32" cy="32" r="32" fill="#E8DBFE" />
          <path d="M14 62 C16 50, 48 50, 50 62 Z" fill="#C026D3" />
          <circle cx="32" cy="31" r="13" fill="#E4A67A" />
          <path d="M18 32 C18 16, 46 16, 46 32 C43 23, 21 23, 18 32 Z" fill="#1E1B24" />
          <circle cx="47" cy="24" r="4.5" fill="#FDE047" />
          <circle cx="32" cy="27" r="1.3" fill="#B91C1C" />
          <circle cx="26" cy="31" r="1.6" fill="#1E1B24" />
          <circle cx="38" cy="31" r="1.6" fill="#1E1B24" />
          <path d="M27 37 Q32 41 37 37" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (speaker === 'kavin') {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#D6E9FF] border border-[#92C0F5] overflow-hidden flex items-center justify-center shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <circle cx="32" cy="32" r="32" fill="#D6E9FF" />
          <path d="M14 62 C16 50, 48 50, 50 62 Z" fill="#2563EB" />
          <circle cx="32" cy="32" r="13" fill="#DFA072" />
          <path d="M19 29 C20 15, 45 14, 45 29 C40 22, 24 23, 19 29 Z" fill="#1E293B" />
          <circle cx="27" cy="32" r="1.6" fill="#1E293B" />
          <circle cx="37" cy="32" r="1.6" fill="#1E293B" />
          <path d="M27 38 Q32 42 37 38" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (speaker === 'meera') {
    return (
      <div
        className={`${dims} shrink-0 rounded-full bg-[#FADAE7] border border-[#E59CB9] overflow-hidden flex items-center justify-center shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <circle cx="32" cy="32" r="32" fill="#FADAE7" />
          <path d="M14 62 C16 50, 48 50, 50 62 Z" fill="#EA580C" />
          <circle cx="32" cy="31" r="12.5" fill="#E9B086" />
          <path d="M18 33 C18 16, 46 16, 46 33 C42 24, 22 24, 18 33 Z" fill="#1E1B24" />
          <circle cx="17" cy="36" r="4" fill="#1E1B24" />
          <circle cx="47" cy="36" r="4" fill="#1E1B24" />
          <circle cx="32" cy="27" r="1.2" fill="#B91C1C" />
          <circle cx="27" cy="31" r="1.5" fill="#1E1B24" />
          <circle cx="37" cy="31" r="1.5" fill="#1E1B24" />
          <path d="M28 37 Q32 40.5 36 37" fill="none" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 rounded-full bg-[#D3F0DE] border border-[#8ECEA8] overflow-hidden flex items-center justify-center shadow-xs`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <circle cx="32" cy="32" r="32" fill="#D3F0DE" />
        <path d="M14 62 C16 50, 48 50, 50 62 Z" fill="#15803D" />
        <circle cx="32" cy="32" r="12.5" fill="#DC9B6B" />
        <path d="M19 28 C21 16, 44 16, 45 28 C41 21, 24 21, 19 28 Z" fill="#1E293B" />
        <rect x="23" y="29" width="7" height="5" rx="1.5" fill="none" stroke="#334155" strokeWidth="1.3" />
        <rect x="34" y="29" width="7" height="5" rx="1.5" fill="none" stroke="#334155" strokeWidth="1.3" />
        <line x1="30" y1="31.5" x2="34" y2="31.5" stroke="#334155" strokeWidth="1.2" />
        <circle cx="26.5" cy="31.5" r="1.2" fill="#1E293B" />
        <circle cx="37.5" cy="31.5" r="1.2" fill="#1E293B" />
        <path d="M28 38 Q32 41 36 38" fill="none" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
