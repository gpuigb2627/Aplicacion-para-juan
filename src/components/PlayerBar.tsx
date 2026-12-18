import { useEffect, useState } from 'react';
import {
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  ThumbsDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { playerEngine } from '../audio/playerEngine';
import { formatDuration } from '../data/catalog';
import type { Track } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: boolean;
  isLiked: boolean;
  queueCount: number;
  queueOpen: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: (trackId: string) => void;
  onDislikeCurrent: (trackId: string) => void;
  onToggleQueue: () => void;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  currentTimeSec,
  durationSec,
  volume,
  muted,
  shuffle,
  repeat,
  isLiked,
  queueCount,
  queueOpen,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onDislikeCurrent,
  onToggleQueue,
}: PlayerBarProps) {
  const [spectrum, setSpectrum] = useState<number[]>(() => Array.from({ length: 14 }, () => 8));

  useEffect(() => {
    if (!isPlaying) {
      setSpectrum(Array.from({ length: 14 }, () => 8));
      return;
    }
    const id = window.setInterval(() => {
      setSpectrum(playerEngine.getSpectrumBars(14));
    }, 90);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  if (!currentTrack) {
    return (
      <footer className="h-[72px] bg-[#121316] border-t border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4 text-xs text-zinc-400 shrink-0">
        <span className="truncate">
          Selecciona cualquier canción de los 80, 90 o 2000 para empezar a escuchar.
        </span>
        <button
          type="button"
          onClick={onToggleQueue}
          aria-label="Abrir cola de reproducción"
          className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
            queueOpen || queueCount > 0
              ? 'text-[#1DB954] hover:bg-white/[0.06]'
              : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <ListMusic className="w-4 h-4" />
          <span className="font-mono-tabular">Cola{queueCount > 0 ? ` (${queueCount})` : ''}</span>
        </button>
      </footer>
    );
  }

  const duration = durationSec > 0 ? durationSec : currentTrack.durationSec;
  const progressPct = duration > 0 ? Math.min(100, (currentTimeSec / duration) * 100) : 0;

  return (
    <footer className="bg-[#121316] border-t border-white/[0.08] px-3 sm:px-6 py-2.5 sm:h-[84px] flex items-center justify-between gap-3 sm:gap-6 shrink-0 z-30">
      {/* Left: Track Info + Like/Dislike */}
      <div className="flex items-center gap-3 min-w-0 flex-1 lg:flex-none lg:w-[280px]">
        <TrackArtwork
          title={currentTrack.title}
          label={currentTrack.vinylLabel}
          accentColor={currentTrack.accentColor}
          coverImage={currentTrack.coverImage}
          fallbackCover={currentTrack.fallbackCover}
          size="md"
          isPlaying={isPlaying}
        />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-white truncate">{currentTrack.title}</div>
          <div className="text-xs text-zinc-400 truncate">
            {currentTrack.artist} · {currentTrack.year}
          </div>
        </div>
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onToggleLike(currentTrack.id)}
            aria-label={isLiked ? 'Quitar de Me gusta' : 'Guardar en Me gusta'}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors ${
              isLiked ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#1DB954]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onDislikeCurrent(currentTrack.id)}
            aria-label="No me gusta y pasar a la siguiente"
            title="No me gusta y ocultar"
            className="hidden sm:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200 transition-colors"
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleQueue}
            aria-label="Abrir cola de reproducción"
            title="Cola de reproducción"
            className={`lg:hidden min-h-[40px] px-2 flex items-center justify-center gap-1 rounded-lg transition-colors ${
              queueOpen || queueCount > 0
                ? 'text-[#1DB954]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ListMusic className="w-4 h-4" />
            {queueCount > 0 && (
              <span className="text-[11px] font-mono-tabular font-semibold">{queueCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Center: Playback Controls & Scrubber */}
      <div className="flex flex-col items-center gap-1.5 lg:flex-1 lg:max-w-[560px]">
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label="Modo aleatorio"
            title="Aleatorio"
            className={`hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg transition-colors ${
              shuffle ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Canción anterior"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-300 hover:text-white transition-colors"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            className="w-10 h-10 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center transition-transform active:scale-95 shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-black" />
            ) : (
              <Play className="w-4 h-4 fill-black ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Siguiente canción"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-300 hover:text-white transition-colors"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onToggleRepeat}
            aria-label="Repetir canción"
            title="Repetir"
            className={`hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg transition-colors ${
              repeat ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2.5 w-full">
          <span className="text-[11px] font-mono-tabular text-zinc-400 w-10 text-right">
            {formatDuration(currentTimeSec)}
          </span>
          <div className="relative flex-1 h-4 flex items-center group">
            <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1DB954] transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(duration))}
              value={Math.floor(currentTimeSec)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Progreso de la canción"
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
            />
          </div>
          <span className="text-[11px] font-mono-tabular text-zinc-400 w-10">
            {formatDuration(duration)}
          </span>
        </div>
      </div>

      {/* Right: Queue Button, Live Audio Spectrum & Volume */}
      <div className="hidden lg:flex items-center justify-end gap-3 w-[280px] shrink-0">
        <button
          type="button"
          onClick={onToggleQueue}
          aria-label="Abrir cola de reproducción"
          title="Cola de reproducción"
          className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            queueOpen
              ? 'bg-[#1DB954]/15 text-[#1DB954]'
              : queueCount > 0
                ? 'text-[#1DB954] hover:bg-white/[0.06]'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <ListMusic className="w-4 h-4 shrink-0" />
          {queueCount > 0 && <span className="font-mono-tabular">{queueCount}</span>}
        </button>

        <div
          className="flex items-end gap-[2px] h-5 w-14"
          aria-hidden="true"
          title="Indicador de reproducción"
        >
          {spectrum.map((val, idx) => (
            <span
              key={idx}
              className="w-1 rounded-t-sm bg-[#1DB954]/80 transition-[height] duration-75"
              style={{ height: `${Math.max(12, val)}%` }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white transition-colors"
          >
            {muted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Control de volumen"
            className="w-20 accent-[#1DB954] cursor-pointer"
          />
        </div>
      </div>
    </footer>
  );
}
