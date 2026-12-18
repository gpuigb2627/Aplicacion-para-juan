import { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';
import type { CoverTheme } from '../types/music';

interface TrackArtworkProps {
  title: string;
  label: string;
  accentColor?: string;
  coverImage?: string;
  fallbackCover?: string;
  coverTheme?: CoverTheme;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isPlaying?: boolean;
}

const THEME_GRADIENTS: Record<CoverTheme, { bg: string; accent: string }> = {
  emerald: { bg: 'from-[#0D2818] via-[#121916] to-[#0B0C0E]', accent: '#1DB954' },
  amber: { bg: 'from-[#2A1B0A] via-[#1A1410] to-[#0B0C0E]', accent: '#F59E0B' },
  crimson: { bg: 'from-[#2B0F14] via-[#191113] to-[#0B0C0E]', accent: '#EF4444' },
  cobalt: { bg: 'from-[#0D1E33] via-[#11161F] to-[#0B0C0E]', accent: '#38BDF8' },
  slate: { bg: 'from-[#1F242D] via-[#15171C] to-[#0B0C0E]', accent: '#A1A1AA' },
  violet: { bg: 'from-[#201633] via-[#16131E] to-[#0B0C0E]', accent: '#A78BFA' },
};

export function TrackArtwork({
  title,
  label,
  accentColor = '#1DB954',
  coverImage,
  fallbackCover,
  coverTheme,
  size = 'md',
  isPlaying = false,
}: TrackArtworkProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'svg'>(
    coverImage ? 'primary' : fallbackCover ? 'fallback' : 'svg',
  );

  useEffect(() => {
    setImgStage(coverImage ? 'primary' : fallbackCover ? 'fallback' : 'svg');
  }, [coverImage, fallbackCover]);

  const sizeClasses = {
    sm: 'w-10 h-10 rounded-md',
    md: 'w-12 h-12 rounded-md',
    lg: 'w-full aspect-square rounded-lg',
    xl: 'w-40 h-40 sm:w-48 sm:h-48 rounded-xl',
  }[size];

  const activeSrc =
    imgStage === 'primary' ? coverImage : imgStage === 'fallback' ? fallbackCover : undefined;

  if (activeSrc) {
    return (
      <div className={`${sizeClasses} relative overflow-hidden bg-[#181A1F] shrink-0`}>
        <img
          src={activeSrc}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgStage === 'primary' && fallbackCover) {
              setImgStage('fallback');
            } else {
              setImgStage('svg');
            }
          }}
          className="w-full h-full object-cover"
        />
        {isPlaying && (
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
            <Disc3 className="w-5 h-5 text-[#1DB954] animate-spin" />
          </div>
        )}
      </div>
    );
  }

  const theme = coverTheme ? THEME_GRADIENTS[coverTheme] : null;
  const resolvedAccent = theme ? theme.accent : accentColor;
  const bgGradient = theme ? theme.bg : 'from-[#1E2128] via-[#15171C] to-[#0E0F12]';

  return (
    <div
      className={`${sizeClasses} relative overflow-hidden bg-gradient-to-br ${bgGradient} border border-white/[0.08] shrink-0 flex items-center justify-center select-none`}
    >
      <svg
        viewBox="0 0 100 100"
        className={`w-[82%] h-[82%] opacity-85 ${isPlaying ? 'animate-[spin_6s_linear_infinite]' : ''}`}
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="50" cy="50" r="22" fill="none" stroke={resolvedAccent} strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="14" fill={resolvedAccent} fillOpacity="0.9" />
        <circle cx="50" cy="50" r="4" fill="#0B0C0E" />
      </svg>

      {size !== 'sm' && size !== 'md' && (
        <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono-tabular tracking-wider text-white/75 truncate">
          {label}
        </span>
      )}
    </div>
  );
}
