import { Heart, Home, Library, ListMusic, Plus, Search, Disc } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { ActiveView, Decade, Playlist } from '../types/music';
import { PWAInstallButton } from './PWAInstallButton';
import { TrackArtwork } from './TrackArtwork';

interface SidebarProps {
  activeView: ActiveView;
  likedCount: number;
  playlists: Playlist[];
  onNavigate: (view: ActiveView) => void;
  onCreatePlaylist: () => void;
  onNotify?: (msg: string) => void;
}

export function Sidebar({
  activeView,
  likedCount,
  playlists,
  onNavigate,
  onCreatePlaylist,
  onNotify,
}: SidebarProps) {
  const { isInstalled } = usePWAInstall();
  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-white/[0.1] text-white'
        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
    }`;

  return (
    <aside className="hidden lg:flex lg:flex-col w-[264px] shrink-0 bg-[#0F1013] border-r border-white/[0.07] h-full select-none">
      {/* Brand Wordmark */}
      <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/[0.06]">
        <Disc className="w-6 h-6 text-[#1DB954] shrink-0" />
        <span className="text-xl font-bold font-display tracking-tight text-white">
          Onda
        </span>
      </div>

      {/* Primary Navigation */}
      <nav className="p-3 space-y-1">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className={navItemClass(activeView.type === 'home')}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Inicio</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'search' })}
          className={navItemClass(activeView.type === 'search')}
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>Buscador</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'liked' })}
          className={navItemClass(activeView.type === 'liked')}
        >
          <Heart className={`w-4 h-4 shrink-0 ${activeView.type === 'liked' ? 'text-[#1DB954] fill-[#1DB954]' : ''}`} />
          <span className="flex-1 text-left">Tus Me Gusta</span>
          <span className="text-xs font-mono-tabular text-zinc-500">{likedCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'library' })}
          className={navItemClass(activeView.type === 'library')}
        >
          <Library className="w-4 h-4 shrink-0" />
          <span>Géneros y Décadas</span>
        </button>
      </nav>

      {/* Decade Shortcuts */}
      <div className="px-5 pt-3 pb-2">
        <div className="text-xs font-medium text-zinc-500 mb-2">Décadas</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(['80s', '90s', '2000s'] as Decade[]).map((dec) => {
            const active = activeView.type === 'decade' && activeView.decade === dec;
            return (
              <button
                key={dec}
                type="button"
                onClick={() => onNavigate({ type: 'decade', decade: dec })}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1DB954] text-black font-semibold'
                    : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1] hover:text-white'
                }`}
              >
                {dec}
              </button>
            );
          })}
        </div>
      </div>

      {/* User Playlists */}
      <div className="flex-1 flex flex-col min-h-0 mt-2 border-t border-white/[0.06]">
        <div className="px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">Tus Playlists</span>
          <button
            type="button"
            onClick={onCreatePlaylist}
            aria-label="Crear nueva playlist"
            title="Crear nueva playlist"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {playlists.length === 0 ? (
            <div className="px-2 py-4 text-xs text-zinc-500 space-y-2">
              <p>Crea listas para organizar tu música por género o época.</p>
              <button
                type="button"
                onClick={onCreatePlaylist}
                className="text-xs font-medium text-[#1DB954] hover:text-[#1ED760]"
              >
                + Crear primera playlist
              </button>
            </div>
          ) : (
            playlists.map((pl) => {
              const isActive = activeView.type === 'playlist' && activeView.playlistId === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onNavigate({ type: 'playlist', playlistId: pl.id })}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? 'bg-white/[0.1] text-white'
                      : 'text-zinc-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <TrackArtwork
                    title={pl.name}
                    label={pl.genreTag}
                    coverTheme={pl.coverTheme}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{pl.name}</div>
                    <div className="text-xs text-zinc-500 truncate flex items-center gap-1">
                      <ListMusic className="w-3 h-3 shrink-0" />
                      <span className="truncate">{pl.genreTag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{pl.trackIds.length}</span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {!isInstalled && (
        <div className="p-3 border-t border-white/[0.06]">
          <PWAInstallButton variant="sidebar" onNotify={onNotify} />
        </div>
      )}
    </aside>
  );
}
