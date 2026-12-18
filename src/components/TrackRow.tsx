import {
  useState,
  useRef,
  useEffect,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  Heart,
  ListPlus,
  Pause,
  Play,
  Plus,
  ThumbsDown,
  Trash2,
  Check,
} from 'lucide-react';
import { formatDuration } from '../data/catalog';
import type { Playlist, Track } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

const SWIPE_THRESHOLD = 68;
const MAX_SWIPE_OFFSET = 120;
const DRAG_START_SLOP = 10;

interface TrackRowProps {
  track: Track;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  isLiked: boolean;
  isDisliked: boolean;
  playlists: Playlist[];
  onPlayToggle: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDislike: (trackId: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylistWithTrack: (trackId: string) => void;
  playlistRemoveContext?: {
    playlistId: string;
    onRemove: (playlistId: string, trackId: string) => void;
  };
}

export function TrackRow({
  track,
  index,
  isCurrent,
  isPlaying,
  isLiked,
  isDisliked,
  playlists,
  onPlayToggle,
  onAddToQueue,
  onToggleLike,
  onToggleDislike,
  onToggleTrackInPlaylist,
  onCreatePlaylistWithTrack,
  playlistRemoveContext,
}: TrackRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const trackingRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    active: boolean;
    lastOffset: number;
  } | null>(null);
  const didDragRef = useRef(false);
  const resetDidDragTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (resetDidDragTimerRef.current) {
        window.clearTimeout(resetDidDragTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-no-drag="true"], input, a')) return;

    trackingRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      lastOffset: 0,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = trackingRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.active) {
      if (Math.abs(dy) > DRAG_START_SLOP && Math.abs(dy) > Math.abs(dx)) {
        trackingRef.current = null;
        return;
      }
      if (Math.abs(dx) > DRAG_START_SLOP && Math.abs(dx) > Math.abs(dy) * 1.15) {
        state.active = true;
        didDragRef.current = true;
        setMenuOpen(false);
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unavailable
        }
      } else {
        return;
      }
    }

    const clamped = Math.max(-MAX_SWIPE_OFFSET, Math.min(MAX_SWIPE_OFFSET, dx));
    state.lastOffset = clamped;
    setDragOffsetX(clamped);
  };

  const finishDrag = (triggerQueue: boolean) => {
    const state = trackingRef.current;
    trackingRef.current = null;

    if (state?.active) {
      if (triggerQueue && Math.abs(state.lastOffset) >= SWIPE_THRESHOLD) {
        onAddToQueue(track);
      }
      if (resetDidDragTimerRef.current) {
        window.clearTimeout(resetDidDragTimerRef.current);
      }
      resetDidDragTimerRef.current = window.setTimeout(() => {
        didDragRef.current = false;
      }, 160);
    }

    setIsDragging(false);
    setDragOffsetX(0);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!trackingRef.current || trackingRef.current.pointerId !== e.pointerId) return;
    if (trackingRef.current.active) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    }
    finishDrag(true);
  };

  const handlePointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!trackingRef.current || trackingRef.current.pointerId !== e.pointerId) return;
    finishDrag(false);
  };

  const handleClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  const dragReady = Math.abs(dragOffsetX) >= SWIPE_THRESHOLD;

  return (
    <div
      className={`relative rounded-lg ${
        dragOffsetX !== 0 || isDragging ? 'overflow-hidden' : ''
      }`}
    >
      {/* Queue Swipe Reveal Background */}
      {dragOffsetX !== 0 && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-lg flex items-center px-5 pointer-events-none transition-colors duration-100 ${
            dragReady
              ? 'bg-[#1DB954] text-black'
              : 'bg-[#1DB954]/20 text-[#1DB954]'
          } ${dragOffsetX > 0 ? 'justify-start' : 'justify-end'}`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
            <ListPlus className="w-4 h-4 shrink-0" />
            <span>{dragReady ? 'Suelta para añadir a la cola' : 'Añadir a la cola'}</span>
          </div>
        </div>
      )}

      {/* Sliding Foreground Track Row */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
        title="Arrastra hacia la izquierda o derecha para poner en cola"
        style={{
          transform: dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
          transition: isDragging
            ? 'none'
            : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`group relative flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 rounded-lg touch-pan-y select-none cursor-grab active:cursor-grabbing transition-colors duration-150 ${
          dragOffsetX !== 0
            ? 'bg-[#14161B]'
            : isCurrent
              ? 'bg-white/[0.08]'
              : 'hover:bg-white/[0.04]'
        }`}
      >
        {/* Index / Play Toggle */}
        <button
          type="button"
          data-no-drag="true"
          onClick={() => onPlayToggle(track)}
          aria-label={isCurrent && isPlaying ? `Pausar ${track.title}` : `Reproducir ${track.title}`}
          className="w-8 h-10 flex items-center justify-center shrink-0 text-sm font-mono-tabular text-zinc-400 hover:text-white focus-visible:outline-2 focus-visible:outline-[#1DB954] rounded"
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 text-[#1DB954] fill-[#1DB954]" />
          ) : (
            <>
              <span className={`group-hover:hidden ${isCurrent ? 'text-[#1DB954] font-semibold' : ''}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <Play className="w-4 h-4 hidden group-hover:block text-white fill-white" />
            </>
          )}
        </button>

        {/* Cover + Title + Artist (clickable row trigger, also draggable) */}
        <button
          type="button"
          onClick={() => onPlayToggle(track)}
          className="flex items-center gap-3 min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-[#1DB954] rounded"
        >
          <TrackArtwork
            title={track.title}
            label={track.vinylLabel}
            accentColor={track.accentColor}
            coverImage={track.coverImage}
            fallbackCover={track.fallbackCover}
            size="sm"
            isPlaying={isCurrent && isPlaying}
          />
          <div className="min-w-0 flex-1">
            <div
              className={`text-sm font-semibold truncate ${
                isCurrent ? 'text-[#1DB954]' : 'text-zinc-100'
              }`}
            >
              {track.title}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 truncate mt-0.5">
              <span className="truncate">{track.artist}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{track.year}</span>
            </div>
          </div>
        </button>

        {/* Unboxed Metadata (Desktop) */}
        <div className="hidden md:flex items-center gap-2 text-xs text-zinc-400 w-56 shrink-0 truncate">
          <span className="truncate">
            {track.decade === '80s' ? 'Los 80' : track.decade === '90s' ? 'Los 90' : 'Los 2000'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{track.genre}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 shrink-0" data-no-drag="true">
          {/* Quick Queue Button (accessible complement to horizontal swipe) */}
          <button
            type="button"
            onClick={() => onAddToQueue(track)}
            aria-label={`Poner ${track.title} en cola`}
            title="Poner en cola (o arrastra izquierda/derecha)"
            className="hidden sm:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-500 hover:text-[#1DB954] transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954]"
          >
            <ListPlus className="w-4 h-4" />
          </button>

          {/* Heart / Like */}
          <button
            type="button"
            onClick={() => onToggleLike(track.id)}
            aria-label={isLiked ? `Quitar ${track.title} de Me gusta` : `Guardar ${track.title} en Me gusta`}
            title={isLiked ? 'Quitar de Me gusta' : 'Guardar en Me gusta'}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954] ${
              isLiked
                ? 'text-[#1DB954] hover:text-[#1ED760]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#1DB954]' : ''}`} />
          </button>

          {/* Dislike / Remove */}
          <button
            type="button"
            onClick={() => onToggleDislike(track.id)}
            aria-label={isDisliked ? `Restaurar ${track.title}` : `No me gusta ${track.title}`}
            title={isDisliked ? 'Restaurar canción' : 'No me gusta / Ocultar'}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954] ${
              isDisliked
                ? 'text-amber-400 hover:text-amber-300'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-amber-400/30' : ''}`} />
          </button>

          {/* Add to playlist dropdown OR remove from current playlist */}
          {playlistRemoveContext ? (
            <button
              type="button"
              onClick={() => playlistRemoveContext.onRemove(playlistRemoveContext.playlistId, track.id)}
              aria-label={`Quitar ${track.title} de esta playlist`}
              title="Quitar de esta playlist"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-400 transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={`Añadir ${track.title} a una playlist`}
                title="Añadir a playlist"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954]"
              >
                <Plus className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-11 z-40 w-60 bg-[#1F2228] border border-white/10 rounded-xl shadow-2xl py-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onAddToQueue(track);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-zinc-100 hover:bg-white/[0.07] flex items-center gap-2 border-b border-white/[0.06] transition-colors"
                  >
                    <ListPlus className="w-3.5 h-3.5 text-[#1DB954]" />
                    <span>Añadir a la cola</span>
                  </button>
                  <div className="px-3 py-1.5 text-xs font-medium text-zinc-400 border-b border-white/[0.06]">
                    Añadir a playlist
                  </div>
                  <div className="max-h-48 overflow-y-auto py-1">
                    {playlists.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-zinc-500">
                        Aún no tienes playlists creadas.
                      </div>
                    ) : (
                      playlists.map((pl) => {
                        const inPlaylist = pl.trackIds.includes(track.id);
                        return (
                          <button
                            key={pl.id}
                            type="button"
                            onClick={() => {
                              onToggleTrackInPlaylist(pl.id, track.id);
                            }}
                            className="w-full px-3 py-2 text-left text-xs text-zinc-200 hover:bg-white/[0.07] flex items-center justify-between gap-2 transition-colors"
                          >
                            <span className="truncate">{pl.name}</span>
                            {inPlaylist && <Check className="w-3.5 h-3.5 text-[#1DB954] shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                  <div className="border-t border-white/[0.06] pt-1 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onCreatePlaylistWithTrack(track.id);
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-[#1DB954] hover:bg-white/[0.07] flex items-center gap-2 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nueva playlist con esta canción</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Duration */}
        <div className="hidden sm:block w-12 text-right text-xs font-mono-tabular text-zinc-400 shrink-0">
          {formatDuration(track.durationSec)}
        </div>
      </div>
    </div>
  );
}

