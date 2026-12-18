import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Disc,
  Edit3,
  Eye,
  Heart,
  Home,
  Library,
  ListMusic,
  Loader2,
  LogIn,
  LogOut,
  Music2,
  Play,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { playerEngine } from './audio/playerEngine';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlayerBar } from './components/PlayerBar';
import { PlaylistModal } from './components/PlaylistModal';
import { AndroidInstallBanner, PWAInstallButton } from './components/PWAInstallButton';
import { Sidebar } from './components/Sidebar';
import { TrackArtwork } from './components/TrackArtwork';
import { TrackRow } from './components/TrackRow';
import {
  DECADE_INFO,
  formatDuration,
  GENRE_INFO,
  HERO_BANNER_IMAGE,
  lookupItunesTracks,
  searchItunesSongs,
  TRACKS,
} from './data/catalog';
import {
  auth,
  createFirestorePlaylist,
  deleteFirestorePlaylist,
  ensureUserProfile,
  fetchUserLibrary,
  removeDislikedSong,
  removeLikedSong,
  saveDislikedSong,
  saveLikedSong,
  signInWithGoogle,
  signOutUser,
  updateFirestorePlaylistMeta,
  updateFirestorePlaylistTracks,
} from './firebase';
import type {
  ActiveView,
  CoverTheme,
  Decade,
  Genre,
  Playlist,
  PlaylistDecadeTag,
  PlaylistGenreTag,
  Track,
} from './types/music';

const STORAGE_LIKED_KEY = 'onda_liked_v1';
const STORAGE_DISLIKED_KEY = 'onda_disliked_v1';
const STORAGE_PLAYLISTS_KEY = 'onda_playlists_v1';
const STORAGE_TRACK_CACHE_KEY = 'onda_track_cache_v1';

const DEFAULT_GUEST_PLAYLISTS: Playlist[] = [
  {
    id: 'pl_guest_80s',
    ownerId: 'guest',
    name: 'Clásicos de los 80',
    description: 'a-ha, Eurythmics, Michael Jackson, Bon Jovi y New Order.',
    genreTag: 'Synth-Pop',
    decadeTag: '80s',
    coverTheme: 'emerald',
    trackIds: ['itunes_392429593', 'itunes_207057617', 'itunes_269573364', 'itunes_264135997'],
  },
  {
    id: 'pl_guest_90s',
    ownerId: 'guest',
    name: 'Himnos de los 90',
    description: 'Nirvana, Oasis, Spice Girls, Snap! y Daft Punk.',
    genreTag: 'Dance',
    decadeTag: '90s',
    coverTheme: 'amber',
    trackIds: ['itunes_1440783625', 'itunes_1517447333', 'itunes_1437353056', 'itunes_696886431'],
  },
];

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  // Dynamic Track Cache (for live searched songs saved in playlists or likes)
  const [extraTracks, setExtraTracks] = useState<Record<string, Track>>(() =>
    readLocalJson<Record<string, Track>>(STORAGE_TRACK_CACHE_KEY, {}),
  );

  // User Library State
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_LIKED_KEY, []),
  );
  const [dislikedIds, setDislikedIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_DISLIKED_KEY, []),
  );
  const [playlists, setPlaylists] = useState<Playlist[]>(() =>
    readLocalJson<Playlist[]>(STORAGE_PLAYLISTS_KEY, DEFAULT_GUEST_PLAYLISTS),
  );

  // Navigation & Search State
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [remoteSearchTracks, setRemoteSearchTracks] = useState<Track[]>([]);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);
  const [decadeFilter, setDecadeFilter] = useState<Decade | 'Todas'>('Todas');
  const [genreFilter, setGenreFilter] = useState<Genre | 'Todos'>('Todos');
  const [homeDecadeTab, setHomeDecadeTab] = useState<Decade | 'Todas'>('Todas');
  const [showHiddenTracks, setShowHiddenTracks] = useState(false);
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [catalogPickerQuery, setCatalogPickerQuery] = useState('');

  // Modal State
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [pendingTrackForPlaylist, setPendingTrackForPlaylist] = useState<string | null>(null);

  // Audio Player State
  const [queue, setQueue] = useState<Track[]>(TRACKS);
  const [upNextQueue, setUpNextQueue] = useState<Track[]>([]);
  const [queueDrawerOpen, setQueueDrawerOpen] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(TRACKS[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [currentDurationSec, setCurrentDurationSec] = useState(TRACKS[0]?.durationSec ?? 229);
  const [volume, setVolume] = useState(0.72);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{
    message: string;
    undoAction?: () => void;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string, undoAction?: () => void) => {
    setToast({ message, undoAction });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  // Combined Track Registry (Built-in + Live Searched Cache)
  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    TRACKS.forEach((t) => map.set(t.id, t));
    Object.values(extraTracks).forEach((t) => map.set(t.id, t));
    remoteSearchTracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [extraTracks, remoteSearchTracks]);

  const registerTracks = useCallback((tracks: Track[]) => {
    if (tracks.length === 0) return;
    setExtraTracks((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const t of tracks) {
        if (!TRACKS.some((base) => base.id === t.id)) {
          const existing = next[t.id];
          if (!existing || (t.youtubeId && !existing.youtubeId)) {
            next[t.id] = t;
            changed = true;
          }
        }
      }
      return changed ? next : prev;
    });
  }, []);

  // Persist extra track metadata cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRACK_CACHE_KEY, JSON.stringify(extraTracks));
    } catch {
      // ignore storage quota errors
    }
  }, [extraTracks]);

  // Hydrate missing iTunes track metadata if loaded from another device's Firestore library
  useEffect(() => {
    const neededIds = new Set<string>([
      ...likedIds,
      ...playlists.flatMap((p) => p.trackIds),
    ]);
    const missingItunesNums: number[] = [];
    neededIds.forEach((id) => {
      if (!trackMap.has(id) && id.startsWith('itunes_')) {
        const num = Number(id.replace('itunes_', ''));
        if (Number.isFinite(num) && num > 0) {
          missingItunesNums.push(num);
        }
      }
    });
    if (missingItunesNums.length === 0) return;

    let cancelled = false;
    void lookupItunesTracks(missingItunesNums).then((found) => {
      if (!cancelled && found.length > 0) {
        registerTracks(found);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [likedIds, playlists, trackMap, registerTracks]);

  // Auth listener & Firestore library loader
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await ensureUserProfile(nextUser);
          const lib = await fetchUserLibrary(nextUser.uid);
          setLikedIds(lib.likedIds);
          setDislikedIds(lib.dislikedIds);
          setPlaylists(lib.playlists);
        } catch (err) {
          console.error('Error syncing library:', err);
        }
      } else {
        setLikedIds(readLocalJson<string[]>(STORAGE_LIKED_KEY, []));
        setDislikedIds(readLocalJson<string[]>(STORAGE_DISLIKED_KEY, []));
        setPlaylists(readLocalJson<Playlist[]>(STORAGE_PLAYLISTS_KEY, DEFAULT_GUEST_PLAYLISTS));
      }
    });
    return unsubscribe;
  }, []);

  // Persist guest changes in localStorage when signed out
  useEffect(() => {
    if (!authReady || user) return;
    localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(likedIds));
  }, [likedIds, authReady, user]);

  useEffect(() => {
    if (!authReady || user) return;
    localStorage.setItem(STORAGE_DISLIKED_KEY, JSON.stringify(dislikedIds));
  }, [dislikedIds, authReady, user]);

  useEffect(() => {
    if (!authReady || user) return;
    localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(playlists));
  }, [playlists, authReady, user]);

  // Live iTunes Search in Buscador (debounced)
  useEffect(() => {
    if (activeView.type !== 'search') return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setRemoteSearchTracks([]);
      setIsSearchingRemote(false);
      return;
    }

    let cancelled = false;
    setIsSearchingRemote(true);
    const timer = window.setTimeout(() => {
      void searchItunesSongs(q, 16)
        .then((results) => {
          if (!cancelled) {
            setRemoteSearchTracks(results);
            setIsSearchingRemote(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setIsSearchingRemote(false);
          }
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, activeView.type]);

  const currentTrack = useMemo(
    () => (currentTrackId ? trackMap.get(currentTrackId) ?? null : null),
    [currentTrackId, trackMap],
  );

  // Playback navigation handlers
  const playTrack = useCallback(
    (track: Track, newQueue?: Track[]) => {
      registerTracks([track]);
      if (newQueue && newQueue.length > 0) {
        setQueue(newQueue);
      }
      setCurrentTrackId(track.id);
      setCurrentTimeSec(0);
      setCurrentDurationSec(track.durationSec || 210);
      setIsPlaying(true);
      void playerEngine.loadAndPlay(track);
    },
    [registerTracks],
  );

  const handleAddToQueue = useCallback(
    (track: Track) => {
      registerTracks([track]);
      setUpNextQueue((prev) => [...prev, track]);
      showToast(`Añadida a la cola: ${track.title}`, () => {
        setUpNextQueue((prev) => prev.slice(0, -1));
      });
    },
    [registerTracks, showToast],
  );

  const handleRemoveFromQueue = useCallback((indexToRemove: number) => {
    setUpNextQueue((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  }, []);

  const handleNext = useCallback(() => {
    if (repeat && currentTrack) {
      playTrack(currentTrack);
      return;
    }
    if (upNextQueue.length > 0) {
      const [nextQueued, ...restQueue] = upNextQueue;
      setUpNextQueue(restQueue);
      if (nextQueued) {
        playTrack(nextQueued);
        return;
      }
    }
    const activeQueue = queue.filter((t) => !dislikedIds.includes(t.id));
    const list = activeQueue.length > 0 ? activeQueue : TRACKS;
    if (!currentTrackId) {
      if (list[0]) playTrack(list[0], list);
      return;
    }
    if (shuffle && list.length > 1) {
      const candidates = list.filter((t) => t.id !== currentTrackId);
      const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? list[0];
      playTrack(pick);
      return;
    }
    const idx = list.findIndex((t) => t.id === currentTrackId);
    const next = list[(idx + 1) % list.length] ?? list[0];
    if (next) playTrack(next);
  }, [upNextQueue, queue, dislikedIds, currentTrackId, repeat, currentTrack, shuffle, playTrack]);

  const handlePrev = useCallback(() => {
    if (currentTimeSec > 4 && currentTrack) {
      playerEngine.seek(0);
      setCurrentTimeSec(0);
      return;
    }
    const activeQueue = queue.filter((t) => !dislikedIds.includes(t.id));
    const list = activeQueue.length > 0 ? activeQueue : TRACKS;
    const idx = list.findIndex((t) => t.id === currentTrackId);
    const prev = list[(idx - 1 + list.length) % list.length] ?? list[0];
    if (prev) playTrack(prev);
  }, [currentTimeSec, currentTrack, queue, dislikedIds, currentTrackId, playTrack]);

  // Bind playerEngine callbacks
  useEffect(() => {
    playerEngine.setCallbacks(
      (sec, dur) => {
        setCurrentTimeSec(sec);
        if (dur && dur > 0) setCurrentDurationSec(dur);
      },
      () => {
        handleNext();
      },
      (msg) => {
        setIsPlaying(false);
        showToast(msg);
      },
      (resolved) => {
        registerTracks([resolved]);
        setCurrentDurationSec(resolved.durationSec);
      },
    );
  }, [handleNext, showToast, registerTracks]);

  const handleTogglePlay = useCallback(
    (track?: Track, contextQueue?: Track[]) => {
      if (track && track.id !== currentTrackId) {
        playTrack(track, contextQueue);
        return;
      }
      if (!currentTrack) {
        if (TRACKS[0]) playTrack(TRACKS[0], contextQueue ?? TRACKS);
        return;
      }
      if (isPlaying) {
        playerEngine.pause();
        setIsPlaying(false);
      } else {
        if (currentTimeSec === 0) {
          void playerEngine.loadAndPlay(currentTrack);
        } else {
          playerEngine.play();
        }
        setIsPlaying(true);
      }
    },
    [currentTrackId, currentTrack, isPlaying, currentTimeSec, playTrack],
  );

  // Like / Unlike toggle
  const handleToggleLike = useCallback(
    async (trackId: string) => {
      const alreadyLiked = likedIds.includes(trackId);
      const track = trackMap.get(trackId);
      if (track) registerTracks([track]);

      if (alreadyLiked) {
        setLikedIds((prev) => prev.filter((id) => id !== trackId));
        showToast(`Quitada de Tus Me Gusta: ${track?.title ?? 'Canción'}`);
        if (user) {
          await removeLikedSong(user.uid, trackId);
        }
      } else {
        setLikedIds((prev) => [...prev, trackId]);
        if (dislikedIds.includes(trackId)) {
          setDislikedIds((prev) => prev.filter((id) => id !== trackId));
          if (user) await removeDislikedSong(user.uid, trackId);
        }
        showToast(`Guardada en Tus Me Gusta: ${track?.title ?? 'Canción'}`);
        if (user) {
          await saveLikedSong(user.uid, trackId);
        }
      }
    },
    [likedIds, dislikedIds, trackMap, registerTracks, user, showToast],
  );

  // Dislike / Hide toggle ("quitarla si no le gusta")
  const handleToggleDislike = useCallback(
    async (trackId: string, skipIfCurrent = false) => {
      const alreadyDisliked = dislikedIds.includes(trackId);
      const track = trackMap.get(trackId);

      if (alreadyDisliked) {
        setDislikedIds((prev) => prev.filter((id) => id !== trackId));
        showToast(`Canción restaurada: ${track?.title ?? ''}`);
        if (user) {
          await removeDislikedSong(user.uid, trackId);
        }
      } else {
        setDislikedIds((prev) => [...prev, trackId]);
        if (likedIds.includes(trackId)) {
          setLikedIds((prev) => prev.filter((id) => id !== trackId));
          if (user) await removeLikedSong(user.uid, trackId);
        }
        if (user) {
          await saveDislikedSong(user.uid, trackId);
        }
        showToast(`Ocultada de tus listas: ${track?.title ?? ''}`, () => {
          void handleToggleDislike(trackId, false);
        });
        if (skipIfCurrent || currentTrackId === trackId) {
          handleNext();
        }
      }
    },
    [dislikedIds, likedIds, trackMap, user, currentTrackId, handleNext, showToast],
  );

  // Playlist CRUD
  const handleSavePlaylist = async (data: {
    name: string;
    description: string;
    genreTag: PlaylistGenreTag;
    decadeTag: PlaylistDecadeTag;
    coverTheme: CoverTheme;
    initialTrackId?: string | null;
  }) => {
    if (data.initialTrackId) {
      const t = trackMap.get(data.initialTrackId);
      if (t) registerTracks([t]);
    }

    if (editingPlaylist) {
      const updated: Playlist = {
        ...editingPlaylist,
        name: data.name,
        description: data.description,
        genreTag: data.genreTag,
        decadeTag: data.decadeTag,
        coverTheme: data.coverTheme,
      };
      setPlaylists((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setPlaylistModalOpen(false);
      setEditingPlaylist(null);
      showToast(`Playlist "${updated.name}" actualizada`);
      if (user) {
        await updateFirestorePlaylistMeta(updated.id, {
          name: updated.name,
          description: updated.description,
          genreTag: updated.genreTag,
          decadeTag: updated.decadeTag,
          coverTheme: updated.coverTheme,
        });
      }
    } else {
      const newId = `pl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const initialTracks = data.initialTrackId ? [data.initialTrackId] : [];
      const newPl: Playlist = {
        id: newId,
        ownerId: user?.uid ?? 'guest',
        name: data.name,
        description: data.description,
        genreTag: data.genreTag,
        decadeTag: data.decadeTag,
        coverTheme: data.coverTheme,
        trackIds: initialTracks,
      };
      setPlaylists((prev) => [newPl, ...prev]);
      setPlaylistModalOpen(false);
      setPendingTrackForPlaylist(null);
      setActiveView({ type: 'playlist', playlistId: newId });
      showToast(`Playlist "${newPl.name}" creada`);
      if (user) {
        await createFirestorePlaylist(user.uid, newPl);
      }
    }
  };

  const handleToggleTrackInPlaylist = async (playlistId: string, trackId: string) => {
    const target = playlists.find((p) => p.id === playlistId);
    if (!target) return;
    const t = trackMap.get(trackId);
    if (t) registerTracks([t]);

    const exists = target.trackIds.includes(trackId);
    const nextTrackIds = exists
      ? target.trackIds.filter((id) => id !== trackId)
      : [...target.trackIds, trackId].slice(0, 100);

    setPlaylists((prev) =>
      prev.map((p) => (p.id === playlistId ? { ...p, trackIds: nextTrackIds } : p)),
    );
    showToast(exists ? `Quitada de "${target.name}"` : `Añadida a "${target.name}"`);
    if (user) {
      await updateFirestorePlaylistTracks(playlistId, nextTrackIds);
    }
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    const target = playlists.find((p) => p.id === playlistId);
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
    setActiveView({ type: 'home' });
    showToast(`Playlist "${target?.name ?? ''}" eliminada`);
    if (user) {
      await deleteFirestorePlaylist(playlistId);
    }
  };

  // Filtered tracks
  const visibleCatalog = useMemo(() => {
    if (showHiddenTracks) return TRACKS;
    return TRACKS.filter((t) => !dislikedIds.includes(t.id));
  }, [dislikedIds, showHiddenTracks]);

  const homeTracks = useMemo(() => {
    if (homeDecadeTab === 'Todas') return visibleCatalog;
    return visibleCatalog.filter((t) => t.decade === homeDecadeTab);
  }, [visibleCatalog, homeDecadeTab]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const localMatches = visibleCatalog.filter((t) => {
      if (decadeFilter !== 'Todas' && t.decade !== decadeFilter) return false;
      if (genreFilter !== 'Todos' && t.genre !== genreFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.decade.toLowerCase().includes(q) ||
        String(t.year).includes(q)
      );
    });

    if (!q || remoteSearchTracks.length === 0) return localMatches;

    const seenIds = new Set(localMatches.map((t) => t.id));
    const filteredRemote = remoteSearchTracks.filter((t) => {
      if (seenIds.has(t.id)) return false;
      if (!showHiddenTracks && dislikedIds.includes(t.id)) return false;
      if (decadeFilter !== 'Todas' && t.decade !== decadeFilter) return false;
      if (genreFilter !== 'Todos' && t.genre !== genreFilter) return false;
      return true;
    });

    return [...localMatches, ...filteredRemote];
  }, [
    visibleCatalog,
    remoteSearchTracks,
    searchQuery,
    decadeFilter,
    genreFilter,
    showHiddenTracks,
    dislikedIds,
  ]);

  const likedTracks = useMemo(
    () =>
      likedIds
        .map((id) => trackMap.get(id))
        .filter((t): t is Track => Boolean(t)),
    [likedIds, trackMap],
  );

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    setShowCatalogPicker(false);
    if (view.type === 'search') {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  };

  const handleGoogleAuth = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      if (user) {
        await signOutUser();
        showToast('Sesión cerrada');
      } else {
        await signInWithGoogle();
        showToast('Biblioteca sincronizada con Google');
      }
    } catch (err) {
      console.error(err);
      showToast('No se pudo completar la autenticación');
    } finally {
      setAuthBusy(false);
    }
  };

  const activePlaylist =
    activeView.type === 'playlist'
      ? playlists.find((p) => p.id === activeView.playlistId) ?? null
      : null;

  return (
    <div className="h-[100dvh] flex flex-col bg-[#0B0C0E] text-[#F4F4F5] overflow-hidden">
      <OfflineIndicator />
      <AndroidInstallBanner onNotify={(msg) => showToast(msg)} />
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          activeView={activeView}
          likedCount={likedTracks.length}
          playlists={playlists}
          onNavigate={navigateTo}
          onCreatePlaylist={() => {
            setEditingPlaylist(null);
            setPendingTrackForPlaylist(null);
            setPlaylistModalOpen(true);
          }}
          onNotify={(msg) => showToast(msg)}
        />

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gradient-to-b from-[#16181D] via-[#0B0C0E] to-[#0B0C0E]">
          {/* Top Bar Contract: 3-Zone Header */}
          <header className="pt-[env(safe-area-inset-top)] border-b border-white/[0.07] shrink-0 bg-[#0B0C0E]/80 backdrop-blur-md">
            <div className="h-16 px-3 sm:px-8 flex items-center justify-between gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => navigateTo({ type: 'home' })}
              className="flex items-center gap-2 text-lg font-bold font-display tracking-tight text-white whitespace-nowrap shrink-0"
            >
              <Disc className="w-5 h-5 text-[#1DB954] lg:hidden" />
              <span>Onda</span>
            </button>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
              <button
                type="button"
                onClick={() => navigateTo({ type: 'home' })}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                  activeView.type === 'home' ? 'text-white underline underline-offset-8 decoration-[#1DB954]' : ''
                }`}
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => navigateTo({ type: 'search' })}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                  activeView.type === 'search' ? 'text-white underline underline-offset-8 decoration-[#1DB954]' : ''
                }`}
              >
                Buscador
              </button>
              <button
                type="button"
                onClick={() => navigateTo({ type: 'library' })}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                  activeView.type === 'library' ? 'text-white underline underline-offset-8 decoration-[#1DB954]' : ''
                }`}
              >
                Géneros
              </button>
              <button
                type="button"
                onClick={() => navigateTo({ type: 'liked' })}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                  activeView.type === 'liked' ? 'text-white underline underline-offset-8 decoration-[#1DB954]' : ''
                }`}
              >
                Me gusta
              </button>
            </nav>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <PWAInstallButton variant="header" onNotify={(msg) => showToast(msg)} />
              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleAuth}
                className="px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.08]"
              >
                {user ? (
                  <>
                    <span className="max-w-[96px] sm:max-w-[120px] truncate">{user.displayName || 'Mi cuenta'}</span>
                    <LogOut className="w-3.5 h-3.5 text-zinc-400" />
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-[#1DB954]" />
                    <span className="hidden sm:inline">Guardar con Google</span>
                    <span className="sm:hidden">Acceder</span>
                  </>
                )}
              </button>
            </div>
            </div>
          </header>

          {/* Scrollable Main Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-10">
            {/* ==================== HOME VIEW ==================== */}
            {activeView.type === 'home' && (
              <>
                <section className="relative rounded-2xl overflow-hidden border border-white/[0.08] min-h-[260px] sm:min-h-[300px] flex items-end">
                  <img
                    src={HERO_BANNER_IMAGE}
                    alt="Consola de estudio analógico"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/70 to-black/25" />

                  <div className="relative z-10 p-6 sm:p-8 max-w-2xl space-y-4">
                    <p className="text-xs font-medium text-[#1DB954]">
                      Éxitos originales · Los 80 · Los 90 · Los 2000
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white leading-tight">
                      Sonidos que marcaron tres décadas
                    </h1>
                    <p className="text-sm sm:text-base text-zinc-300 max-w-xl">
                      Escucha clásicos reales de los 80, 90 y 2000, busca cualquier canción y arma playlists por género.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const pool = visibleCatalog.length > 0 ? visibleCatalog : TRACKS;
                          if (pool[0]) playTrack(pool[0], pool);
                        }}
                        className="px-5 py-2.5 bg-[#1DB954] hover:bg-[#1ED760] text-black font-semibold text-sm rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-4 h-4 fill-black" />
                        <span>Reproducir Mix</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo({ type: 'search' })}
                        className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-medium text-sm rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Search className="w-4 h-4" />
                        <span>Buscar cualquier canción</span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Decade Cards */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
                      Explora por década
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {(['80s', '90s', '2000s'] as Decade[]).map((dec) => {
                      const info = DECADE_INFO[dec];
                      const count = visibleCatalog.filter((t) => t.decade === dec).length;
                      return (
                        <div
                          key={dec}
                          className="group bg-[#15171C] hover:bg-[#1B1E25] border border-white/[0.07] rounded-xl p-4 transition-colors flex flex-col gap-4"
                        >
                          <button
                            type="button"
                            onClick={() => navigateTo({ type: 'decade', decade: dec })}
                            className="relative aspect-square rounded-lg overflow-hidden bg-[#0B0C0E] text-left focus-visible:outline-2 focus-visible:outline-[#1DB954]"
                          >
                            <img
                              src={info.coverImage}
                              alt={info.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <span className="absolute bottom-3 left-3 text-lg font-bold font-display text-white">
                              {info.label}
                            </span>
                          </button>

                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => navigateTo({ type: 'decade', decade: dec })}
                              className="text-left min-w-0 flex-1"
                            >
                              <div className="text-xs font-mono-tabular text-zinc-400">
                                {info.years} · {count} canciones
                              </div>
                              <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                                {info.tagline}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const decTracks = visibleCatalog.filter((t) => t.decade === dec);
                                if (decTracks[0]) playTrack(decTracks[0], decTracks);
                              }}
                              aria-label={`Reproducir ${info.label}`}
                              className="w-10 h-10 rounded-full bg-[#1DB954] hover:bg-[#1ED760] text-black flex items-center justify-center shrink-0 transition-transform active:scale-95"
                            >
                              <Play className="w-4 h-4 fill-black ml-0.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Apartados por Género */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
                      Apartados por género
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlaylist(null);
                        setPendingTrackForPlaylist(null);
                        setPlaylistModalOpen(true);
                      }}
                      className="text-xs font-semibold text-[#1DB954] hover:text-[#1ED760] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear playlist</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(Object.keys(GENRE_INFO) as Genre[]).map((genre) => {
                      const info = GENRE_INFO[genre];
                      const count = visibleCatalog.filter((t) => t.genre === genre).length;
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => navigateTo({ type: 'genre', genre })}
                          className="group text-left bg-[#15171C] hover:bg-[#1B1E25] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4 transition-colors"
                        >
                          <TrackArtwork
                            title={info.title}
                            label={genre}
                            accentColor={info.accent}
                            coverImage={info.coverImage}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-white group-hover:text-[#1DB954] transition-colors truncate">
                              {info.title}
                            </div>
                            <div className="text-xs text-zinc-400 truncate mt-0.5">
                              {count} canciones · 80s, 90s y 2000s
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Featured Catalog with Decade Switcher */}
                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
                        Clásicos para escuchar ahora
                      </h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        Arrastra cualquier canción hacia la izquierda o derecha para añadirla a la cola.
                      </p>
                    </div>
                    <div className="flex items-center gap-1 p-1 bg-[#15171C] border border-white/[0.07] rounded-lg self-start">
                      {(['Todas', '80s', '90s', '2000s'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setHomeDecadeTab(tab)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            homeDecadeTab === tab
                              ? 'bg-[#1DB954] text-black font-semibold'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {tab === 'Todas' ? 'Todas' : `Los ${tab}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.07] pt-2 divide-y divide-white/[0.04]">
                    {homeTracks.map((track, idx) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={idx}
                        isCurrent={currentTrackId === track.id}
                        isPlaying={isPlaying}
                        isLiked={likedIds.includes(track.id)}
                        isDisliked={dislikedIds.includes(track.id)}
                        playlists={playlists}
                        onPlayToggle={(t) => handleTogglePlay(t, homeTracks)}
                        onAddToQueue={handleAddToQueue}
                        onToggleLike={(id) => void handleToggleLike(id)}
                        onToggleDislike={(id) => void handleToggleDislike(id)}
                        onToggleTrackInPlaylist={(plId, tId) =>
                          void handleToggleTrackInPlaylist(plId, tId)
                        }
                        onCreatePlaylistWithTrack={(tId) => {
                          setEditingPlaylist(null);
                          setPendingTrackForPlaylist(tId);
                          setPlaylistModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* ==================== SEARCH VIEW ==================== */}
            {activeView.type === 'search' && (
              <section className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                    Buscador de canciones
                  </h1>
                  <p className="text-sm text-zinc-400">
                    Busca canciones reales de los 80, 90 y 2000 por título, artista o género.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative max-w-2xl">
                  <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ej: Queen, Madonna, Nirvana, Backstreet Boys, Shakira, Linkin Park..."
                    className="w-full pl-12 pr-11 py-3.5 bg-[#15171C] border border-white/10 rounded-xl text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#1DB954]"
                  />
                  {isSearchingRemote ? (
                    <Loader2 className="w-4 h-4 text-[#1DB954] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpiar búsqueda"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )
                  )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 p-1 bg-[#15171C] border border-white/[0.07] rounded-lg">
                    {(['Todas', '80s', '90s', '2000s'] as const).map((dec) => (
                      <button
                        key={dec}
                        type="button"
                        onClick={() => setDecadeFilter(dec)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          decadeFilter === dec
                            ? 'bg-white text-black font-semibold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {dec === 'Todas' ? 'Todas las décadas' : `Los ${dec}`}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#15171C] border border-white/[0.07] rounded-lg">
                    {(['Todos', 'Synth-Pop', 'Rock', 'Dance', 'Hip-Hop & R&B', 'Pop-Punk', 'Electrónica'] as const).map(
                      (gen) => (
                        <button
                          key={gen}
                          type="button"
                          onClick={() => setGenreFilter(gen)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            genreFilter === gen
                              ? 'bg-[#1DB954] text-black font-semibold'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {gen}
                        </button>
                      ),
                    )}
                  </div>

                  {dislikedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowHiddenTracks((prev) => !prev)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        showHiddenTracks
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-[#15171C] border-white/[0.08] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>
                        {showHiddenTracks
                          ? 'Ocultar marcadas No me gusta'
                          : `Ver ocultas (${dislikedIds.length})`}
                      </span>
                    </button>
                  )}
                </div>

                {/* Search Results */}
                {searchResults.length === 0 && !isSearchingRemote ? (
                  <div className="bg-[#15171C] border border-white/[0.07] rounded-xl p-10 text-center space-y-3">
                    <Music2 className="w-8 h-8 text-zinc-500 mx-auto" />
                    <h3 className="text-base font-semibold text-white">
                      No encontramos canciones con esos filtros
                    </h3>
                    <p className="text-sm text-zinc-400">
                      Prueba con otro artista o limpia los filtros de década y género.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDecadeFilter('Todas');
                        setGenreFilter('Todos');
                      }}
                      className="px-4 py-2 bg-[#1DB954] text-black text-xs font-semibold rounded-lg hover:bg-[#1ED760] transition-colors"
                    >
                      Mostrar todo el catálogo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-xs text-zinc-400 font-mono-tabular">
                      {searchResults.length} {searchResults.length === 1 ? 'resultado' : 'resultados'}
                    </div>
                    <div className="border-t border-white/[0.07] pt-2 divide-y divide-white/[0.04]">
                      {searchResults.map((track, idx) => (
                        <TrackRow
                          key={track.id}
                          track={track}
                          index={idx}
                          isCurrent={currentTrackId === track.id}
                          isPlaying={isPlaying}
                          isLiked={likedIds.includes(track.id)}
                          isDisliked={dislikedIds.includes(track.id)}
                          playlists={playlists}
                          onPlayToggle={(t) => handleTogglePlay(t, searchResults)}
                          onAddToQueue={handleAddToQueue}
                          onToggleLike={(id) => void handleToggleLike(id)}
                          onToggleDislike={(id) => void handleToggleDislike(id)}
                          onToggleTrackInPlaylist={(plId, tId) =>
                            void handleToggleTrackInPlaylist(plId, tId)
                          }
                          onCreatePlaylistWithTrack={(tId) => {
                            registerTracks([track]);
                            setEditingPlaylist(null);
                            setPendingTrackForPlaylist(tId);
                            setPlaylistModalOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ==================== LIKED SONGS VIEW ==================== */}
            {activeView.type === 'liked' && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end gap-6 bg-[#15171C] border border-white/[0.08] rounded-2xl p-6">
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl bg-gradient-to-br from-[#1DB954]/30 via-[#143D24] to-[#0B0C0E] border border-[#1DB954]/30 flex items-center justify-center shrink-0">
                    <Heart className="w-16 h-16 text-[#1DB954] fill-[#1DB954]" />
                  </div>
                  <div className="space-y-3 min-w-0 flex-1">
                    <div className="text-xs font-medium text-[#1DB954]">Colección personal</div>
                    <h1 className="text-3xl sm:text-4xl font-bold font-display text-white">
                      Tus Me Gusta
                    </h1>
                    <p className="text-sm text-zinc-400">
                      {likedTracks.length}{' '}
                      {likedTracks.length === 1 ? 'canción guardada' : 'canciones guardadas'}
                      {likedTracks.length > 0 && (
                        <>
                          {' '}
                          ·{' '}
                          <span className="font-mono-tabular">
                            {formatDuration(
                              likedTracks.reduce((acc, t) => acc + t.durationSec, 0),
                            )}
                          </span>
                        </>
                      )}
                    </p>
                    {likedTracks.length > 0 && (
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => playTrack(likedTracks[0], likedTracks)}
                          className="px-5 py-2.5 bg-[#1DB954] hover:bg-[#1ED760] text-black text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Play className="w-4 h-4 fill-black" />
                          <span>Reproducir todo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShuffle(true);
                            const rand =
                              likedTracks[Math.floor(Math.random() * likedTracks.length)];
                            if (rand) playTrack(rand, likedTracks);
                          }}
                          className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Shuffle className="w-4 h-4" />
                          <span>Aleatorio</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {likedTracks.length === 0 ? (
                  <div className="bg-[#15171C] border border-white/[0.07] rounded-xl p-10 text-center space-y-3">
                    <Heart className="w-8 h-8 text-zinc-500 mx-auto" />
                    <h3 className="text-base font-semibold text-white">
                      Aún no has guardado canciones
                    </h3>
                    <p className="text-sm text-zinc-400">
                      Pulsa el corazón junto a cualquier canción de los 80, 90 o 2000 para guardarla aquí.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo({ type: 'home' })}
                      className="px-4 py-2 bg-[#1DB954] text-black text-xs font-semibold rounded-lg hover:bg-[#1ED760] transition-colors"
                    >
                      Explorar canciones
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.04]">
                    {likedTracks.map((track, idx) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={idx}
                        isCurrent={currentTrackId === track.id}
                        isPlaying={isPlaying}
                        isLiked={true}
                        isDisliked={dislikedIds.includes(track.id)}
                        playlists={playlists}
                        onPlayToggle={(t) => handleTogglePlay(t, likedTracks)}
                        onAddToQueue={handleAddToQueue}
                        onToggleLike={(id) => void handleToggleLike(id)}
                        onToggleDislike={(id) => void handleToggleDislike(id)}
                        onToggleTrackInPlaylist={(plId, tId) =>
                          void handleToggleTrackInPlaylist(plId, tId)
                        }
                        onCreatePlaylistWithTrack={(tId) => {
                          setEditingPlaylist(null);
                          setPendingTrackForPlaylist(tId);
                          setPlaylistModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ==================== LIBRARY & GENRES VIEW ==================== */}
            {activeView.type === 'library' && (
              <section className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
                      Tu Biblioteca y Géneros
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1">
                      Organiza tus propias playlists por género o explora las colecciones temáticas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlaylist(null);
                      setPendingTrackForPlaylist(null);
                      setPlaylistModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-[#1DB954] hover:bg-[#1ED760] text-black text-sm font-semibold rounded-lg flex items-center gap-2 self-start transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nueva playlist</span>
                  </button>
                </div>

                {/* User Playlists Grid */}
                <div className="space-y-3">
                  <h2 className="text-lg font-bold font-display text-white">
                    Tus playlists personalizadas
                  </h2>
                  {playlists.length === 0 ? (
                    <div className="bg-[#15171C] border border-white/[0.07] rounded-xl p-6 text-sm text-zinc-400 flex items-center justify-between gap-4">
                      <span>Todavía no has creado ninguna playlist personalizada.</span>
                      <button
                        type="button"
                        onClick={() => setPlaylistModalOpen(true)}
                        className="px-3.5 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
                      >
                        Crear playlist
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {playlists.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => navigateTo({ type: 'playlist', playlistId: pl.id })}
                          className="text-left bg-[#15171C] hover:bg-[#1B1E25] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4 transition-colors"
                        >
                          <TrackArtwork
                            title={pl.name}
                            label={pl.genreTag}
                            coverTheme={pl.coverTheme}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-white truncate">{pl.name}</div>
                            <div className="text-xs text-zinc-400 truncate mt-0.5">
                              {pl.genreTag} · {pl.decadeTag === 'Todas' ? '80s/90s/2000s' : `Los ${pl.decadeTag}`} ·{' '}
                              <span className="font-mono-tabular">{pl.trackIds.length}</span> canciones
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Curated Genre Sections */}
                <div className="space-y-3">
                  <h2 className="text-lg font-bold font-display text-white">
                    Apartados por género musical
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(Object.keys(GENRE_INFO) as Genre[]).map((genre) => {
                      const info = GENRE_INFO[genre];
                      const count = visibleCatalog.filter((t) => t.genre === genre).length;
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => navigateTo({ type: 'genre', genre })}
                          className="text-left bg-[#15171C] hover:bg-[#1B1E25] border border-white/[0.07] rounded-xl p-4 space-y-3 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <TrackArtwork
                              title={info.title}
                              label={genre}
                              accentColor={info.accent}
                              coverImage={info.coverImage}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="text-base font-bold text-white">{info.title}</div>
                              <div className="text-xs font-mono-tabular text-zinc-400">
                                {count} canciones disponibles
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-zinc-400 line-clamp-2">{info.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* ==================== DECADE / GENRE VIEW ==================== */}
            {(activeView.type === 'decade' || activeView.type === 'genre') && (() => {
              const isDecade = activeView.type === 'decade';
              const title = isDecade
                ? DECADE_INFO[activeView.decade].label
                : GENRE_INFO[activeView.genre].title;
              const subtitle = isDecade
                ? `${DECADE_INFO[activeView.decade].years} · ${DECADE_INFO[activeView.decade].tagline}`
                : GENRE_INFO[activeView.genre].subtitle;
              const coverImg = isDecade
                ? DECADE_INFO[activeView.decade].coverImage
                : GENRE_INFO[activeView.genre].coverImage;
              const accent = isDecade ? '#1DB954' : GENRE_INFO[activeView.genre].accent;
              const list = visibleCatalog.filter((t) =>
                isDecade ? t.decade === activeView.decade : t.genre === activeView.genre,
              );

              return (
                <section className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-6 bg-[#15171C] border border-white/[0.08] rounded-2xl p-6">
                    <TrackArtwork
                      title={title}
                      label={isDecade ? activeView.decade : activeView.genre}
                      accentColor={accent}
                      coverImage={coverImg}
                      size="xl"
                    />
                    <div className="space-y-3 min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#1DB954]">
                        {isDecade ? 'Década' : 'Apartado de género'}
                      </div>
                      <h1 className="text-3xl sm:text-4xl font-bold font-display text-white">
                        {title}
                      </h1>
                      <p className="text-sm text-zinc-400 max-w-xl">{subtitle}</p>
                      <div className="text-xs font-mono-tabular text-zinc-400">
                        {list.length} canciones ·{' '}
                        {formatDuration(list.reduce((acc, t) => acc + t.durationSec, 0))}
                      </div>
                      {list.length > 0 && (
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => playTrack(list[0], list)}
                            className="px-5 py-2.5 bg-[#1DB954] hover:bg-[#1ED760] text-black text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors"
                          >
                            <Play className="w-4 h-4 fill-black" />
                            <span>Reproducir</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShuffle(true);
                              const pick = list[Math.floor(Math.random() * list.length)];
                              if (pick) playTrack(pick, list);
                            }}
                            className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                          >
                            <Shuffle className="w-4 h-4" />
                            <span>Aleatorio</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-white/[0.04]">
                    {list.map((track, idx) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={idx}
                        isCurrent={currentTrackId === track.id}
                        isPlaying={isPlaying}
                        isLiked={likedIds.includes(track.id)}
                        isDisliked={dislikedIds.includes(track.id)}
                        playlists={playlists}
                        onPlayToggle={(t) => handleTogglePlay(t, list)}
                        onAddToQueue={handleAddToQueue}
                        onToggleLike={(id) => void handleToggleLike(id)}
                        onToggleDislike={(id) => void handleToggleDislike(id)}
                        onToggleTrackInPlaylist={(plId, tId) =>
                          void handleToggleTrackInPlaylist(plId, tId)
                        }
                        onCreatePlaylistWithTrack={(tId) => {
                          setEditingPlaylist(null);
                          setPendingTrackForPlaylist(tId);
                          setPlaylistModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </section>
              );
            })()}

            {/* ==================== CUSTOM PLAYLIST VIEW ==================== */}
            {activeView.type === 'playlist' && activePlaylist && (() => {
              const plTracks = activePlaylist.trackIds
                .map((id) => trackMap.get(id))
                .filter((t): t is Track => Boolean(t));

              const pickerPool = Array.from(trackMap.values()).filter((t) => {
                const q = catalogPickerQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  t.title.toLowerCase().includes(q) ||
                  t.artist.toLowerCase().includes(q) ||
                  t.genre.toLowerCase().includes(q) ||
                  t.decade.toLowerCase().includes(q)
                );
              });

              return (
                <section className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-6 bg-[#15171C] border border-white/[0.08] rounded-2xl p-6">
                    <TrackArtwork
                      title={activePlaylist.name}
                      label={activePlaylist.genreTag}
                      coverTheme={activePlaylist.coverTheme}
                      size="xl"
                    />
                    <div className="space-y-3 min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#1DB954]">
                        Playlist · {activePlaylist.genreTag} ·{' '}
                        {activePlaylist.decadeTag === 'Todas'
                          ? '80s, 90s y 2000s'
                          : `Los ${activePlaylist.decadeTag}`}
                      </div>
                      <h1 className="text-3xl sm:text-4xl font-bold font-display text-white">
                        {activePlaylist.name}
                      </h1>
                      {activePlaylist.description && (
                        <p className="text-sm text-zinc-400 max-w-xl">
                          {activePlaylist.description}
                        </p>
                      )}
                      <div className="text-xs font-mono-tabular text-zinc-400">
                        {plTracks.length} {plTracks.length === 1 ? 'canción' : 'canciones'}
                        {plTracks.length > 0 && (
                          <>
                            {' '}
                            ·{' '}
                            {formatDuration(plTracks.reduce((acc, t) => acc + t.durationSec, 0))}
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {plTracks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => playTrack(plTracks[0], plTracks)}
                            className="px-5 py-2.5 bg-[#1DB954] hover:bg-[#1ED760] text-black text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors"
                          >
                            <Play className="w-4 h-4 fill-black" />
                            <span>Reproducir</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowCatalogPicker((prev) => !prev)}
                          className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{showCatalogPicker ? 'Cerrar selector' : 'Añadir canciones'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlaylist(activePlaylist);
                            setPlaylistModalOpen(true);
                          }}
                          className="px-3.5 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePlaylist(activePlaylist.id)}
                          aria-label="Eliminar playlist"
                          className="px-3.5 py-2.5 bg-white/[0.06] hover:bg-red-500/20 text-zinc-300 hover:text-red-300 text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Add Tracks Drawer */}
                  {showCatalogPicker && (
                    <div className="bg-[#15171C] border border-white/[0.08] rounded-xl p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h3 className="text-sm font-bold text-white">
                          Añadir canciones del catálogo
                        </h3>
                        <input
                          type="search"
                          value={catalogPickerQuery}
                          onChange={(e) => setCatalogPickerQuery(e.target.value)}
                          placeholder="Filtrar por título, artista, género o década..."
                          className="px-3.5 py-2 bg-[#0B0C0E] border border-white/10 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#1DB954] sm:w-72"
                        />
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.05]">
                        {pickerPool.map((track) => {
                          const added = activePlaylist.trackIds.includes(track.id);
                          return (
                            <div
                              key={track.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <TrackArtwork
                                  title={track.title}
                                  label={track.vinylLabel}
                                  accentColor={track.accentColor}
                                  coverImage={track.coverImage}
                                  fallbackCover={track.fallbackCover}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-white truncate">
                                    {track.title}
                                  </div>
                                  <div className="text-xs text-zinc-400 truncate">
                                    {track.artist} · {track.decade} · {track.genre}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleToggleTrackInPlaylist(activePlaylist.id, track.id)
                                }
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                                  added
                                    ? 'bg-white/10 text-zinc-200 hover:bg-red-500/20 hover:text-red-300'
                                    : 'bg-[#1DB954] text-black hover:bg-[#1ED760]'
                                }`}
                              >
                                {added ? 'Quitar' : 'Añadir'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {plTracks.length === 0 ? (
                    <div className="bg-[#15171C] border border-white/[0.07] rounded-xl p-10 text-center space-y-3">
                      <Music2 className="w-8 h-8 text-zinc-500 mx-auto" />
                      <h3 className="text-base font-semibold text-white">
                        Esta playlist está vacía
                      </h3>
                      <p className="text-sm text-zinc-400">
                        Usa el botón "Añadir canciones" o el símbolo "+" en cualquier canción para agregar temas aquí.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowCatalogPicker(true)}
                        className="px-4 py-2 bg-[#1DB954] text-black text-xs font-semibold rounded-lg hover:bg-[#1ED760] transition-colors"
                      >
                        Añadir canciones ahora
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.04]">
                      {plTracks.map((track, idx) => (
                        <TrackRow
                          key={track.id}
                          track={track}
                          index={idx}
                          isCurrent={currentTrackId === track.id}
                          isPlaying={isPlaying}
                          isLiked={likedIds.includes(track.id)}
                          isDisliked={dislikedIds.includes(track.id)}
                          playlists={playlists}
                          onPlayToggle={(t) => handleTogglePlay(t, plTracks)}
                          onAddToQueue={handleAddToQueue}
                          onToggleLike={(id) => void handleToggleLike(id)}
                          onToggleDislike={(id) => void handleToggleDislike(id)}
                          onToggleTrackInPlaylist={(plId, tId) =>
                            void handleToggleTrackInPlaylist(plId, tId)
                          }
                          onCreatePlaylistWithTrack={(tId) => {
                            setEditingPlaylist(null);
                            setPendingTrackForPlaylist(tId);
                            setPlaylistModalOpen(true);
                          }}
                          playlistRemoveContext={{
                            playlistId: activePlaylist.id,
                            onRemove: (plId, tId) => void handleToggleTrackInPlaylist(plId, tId),
                          }}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })()}
          </div>
        </main>
      </div>

      {/* Persistent Audio Player Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTimeSec={currentTimeSec}
        durationSec={currentDurationSec}
        volume={volume}
        muted={muted}
        shuffle={shuffle}
        repeat={repeat}
        isLiked={currentTrack ? likedIds.includes(currentTrack.id) : false}
        queueCount={upNextQueue.length}
        queueOpen={queueDrawerOpen}
        onTogglePlay={() => handleTogglePlay()}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={(sec) => {
          playerEngine.seek(sec);
          setCurrentTimeSec(sec);
        }}
        onVolumeChange={(v) => {
          setVolume(v);
          setMuted(false);
          playerEngine.setMuted(false);
          playerEngine.setVolume(v);
        }}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          playerEngine.setMuted(next);
        }}
        onToggleShuffle={() => setShuffle((prev) => !prev)}
        onToggleRepeat={() => setRepeat((prev) => !prev)}
        onToggleLike={(id) => void handleToggleLike(id)}
        onDislikeCurrent={(id) => void handleToggleDislike(id, true)}
        onToggleQueue={() => setQueueDrawerOpen((prev) => !prev)}
      />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden grid grid-cols-4 min-h-14 pb-[env(safe-area-inset-bottom)] bg-[#0F1013] border-t border-white/[0.08] shrink-0"
      >
        <button
          type="button"
          onClick={() => navigateTo({ type: 'home' })}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView.type === 'home' ? 'text-[#1DB954]' : 'text-zinc-400'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Inicio</span>
        </button>
        <button
          type="button"
          onClick={() => navigateTo({ type: 'search' })}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView.type === 'search' ? 'text-[#1DB954]' : 'text-zinc-400'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Buscar</span>
        </button>
        <button
          type="button"
          onClick={() => navigateTo({ type: 'liked' })}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView.type === 'liked' ? 'text-[#1DB954]' : 'text-zinc-400'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Me gusta</span>
        </button>
        <button
          type="button"
          onClick={() => navigateTo({ type: 'library' })}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView.type === 'library' || activeView.type === 'playlist'
              ? 'text-[#1DB954]'
              : 'text-zinc-400'
          }`}
        >
          <Library className="w-4 h-4" />
          <span>Biblioteca</span>
        </button>
      </nav>

      {/* Playlist Create / Edit Modal */}
      {playlistModalOpen && (
        <PlaylistModal
          initialPlaylist={editingPlaylist}
          initialTrackId={pendingTrackForPlaylist}
          onClose={() => {
            setPlaylistModalOpen(false);
            setEditingPlaylist(null);
            setPendingTrackForPlaylist(null);
          }}
          onSave={(data) => void handleSavePlaylist(data)}
        />
      )}

      {/* Queue Drawer */}
      {queueDrawerOpen && (() => {
        const activeList = queue.filter((t) => !dislikedIds.includes(t.id));
        const currentIdx = currentTrackId
          ? activeList.findIndex((t) => t.id === currentTrackId)
          : -1;
        const upcomingAuto =
          currentIdx >= 0
            ? activeList.slice(currentIdx + 1, currentIdx + 9)
            : activeList.slice(0, 8);

        return (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
            onClick={() => setQueueDrawerOpen(false)}
          >
            <aside
              aria-label="Cola de reproducción"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#121316] border-l border-white/10 h-full flex flex-col shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ListMusic className="w-5 h-5 text-[#1DB954]" />
                  <h2 className="text-base font-bold font-display text-white">
                    Cola de reproducción
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setQueueDrawerOpen(false)}
                  aria-label="Cerrar cola"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {currentTrack && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-zinc-400">Sonando ahora</div>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.06] border border-white/[0.08]">
                      <TrackArtwork
                        title={currentTrack.title}
                        label={currentTrack.vinylLabel}
                        accentColor={currentTrack.accentColor}
                        coverImage={currentTrack.coverImage}
                        fallbackCover={currentTrack.fallbackCover}
                        size="sm"
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#1DB954] truncate">
                          {currentTrack.title}
                        </div>
                        <div className="text-xs text-zinc-400 truncate">
                          {currentTrack.artist} · {currentTrack.year}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-medium text-zinc-400">
                      Siguiente en la cola ({upNextQueue.length})
                    </div>
                    {upNextQueue.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setUpNextQueue([])}
                        className="text-xs text-zinc-400 hover:text-white transition-colors"
                      >
                        Vaciar cola
                      </button>
                    )}
                  </div>

                  {upNextQueue.length === 0 ? (
                    <div className="bg-[#181A20] border border-white/[0.06] rounded-xl p-4 text-xs text-zinc-400 leading-relaxed">
                      Tu cola está vacía. Arrastra cualquier canción hacia la izquierda o derecha para añadirla aquí.
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.05] bg-[#181A20] border border-white/[0.07] rounded-xl px-2">
                      {upNextQueue.map((track, idx) => (
                        <div
                          key={`${track.id}_${idx}`}
                          className="py-2.5 px-2 flex items-center gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              handleRemoveFromQueue(idx);
                              playTrack(track);
                            }}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left group"
                          >
                            <TrackArtwork
                              title={track.title}
                              label={track.vinylLabel}
                              accentColor={track.accentColor}
                              coverImage={track.coverImage}
                              fallbackCover={track.fallbackCover}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-white group-hover:text-[#1DB954] truncate transition-colors">
                                {track.title}
                              </div>
                              <div className="text-xs text-zinc-400 truncate">
                                {track.artist} · {formatDuration(track.durationSec)}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFromQueue(idx)}
                            aria-label={`Quitar ${track.title} de la cola`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-red-400 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {upcomingAuto.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-medium text-zinc-400">
                      A continuación en tu lista
                    </div>
                    <div className="divide-y divide-white/[0.04]">
                      {upcomingAuto.map((track) => (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => playTrack(track)}
                          className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-white/[0.04] rounded-lg px-2 transition-colors"
                        >
                          <TrackArtwork
                            title={track.title}
                            label={track.vinylLabel}
                            accentColor={track.accentColor}
                            coverImage={track.coverImage}
                            fallbackCover={track.fallbackCover}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-zinc-200 truncate">
                              {track.title}
                            </div>
                            <div className="text-xs text-zinc-500 truncate">
                              {track.artist} · {formatDuration(track.durationSec)}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        );
      })()}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-28 lg:bottom-24 right-4 sm:right-6 z-50 bg-[#1F2228] border border-white/15 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3"
        >
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              type="button"
              onClick={() => {
                toast.undoAction?.();
                setToast(null);
              }}
              className="text-[#1DB954] hover:text-[#1ED760] font-semibold whitespace-nowrap"
            >
              Deshacer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
