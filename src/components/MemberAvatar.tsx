import { useState } from 'react';
import type { Gender } from '../types.ts';

interface MemberAvatarProps {
  name: string;
  gender: Gender;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(H\.|Hj\.|dr\.|Dr\.|Drs\.|Dra\.|Ir\.|S\.Kom|S\.H\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MemberAvatar({
  name,
  gender,
  avatarUrl,
  size = 'md',
  className = '',
}: MemberAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const fallbackBg =
    gender === 'L'
      ? 'bg-[#E3EFE9] text-[#14533C] dark:bg-[#193328] dark:text-[#A3CEBA]'
      : 'bg-[#F2ECE0] text-[#78571B] dark:bg-[#332A19] dark:text-[#DFC592]';

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto profil ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} rounded-lg object-cover shrink-0 border border-black/5 dark:border-white/10 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} ${fallbackBg} rounded-lg flex items-center justify-center font-semibold tracking-tight shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
