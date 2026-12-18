import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { CoverTheme, Playlist, PlaylistDecadeTag, PlaylistGenreTag } from '../types/music';

interface PlaylistModalProps {
  initialPlaylist?: Playlist | null;
  initialTrackId?: string | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    description: string;
    genreTag: PlaylistGenreTag;
    decadeTag: PlaylistDecadeTag;
    coverTheme: CoverTheme;
    initialTrackId?: string | null;
  }) => void;
}

const GENRE_OPTIONS: PlaylistGenreTag[] = [
  'Mix',
  'Synth-Pop',
  'Rock',
  'Dance',
  'Hip-Hop & R&B',
  'Pop-Punk',
  'Electrónica',
];

const DECADE_OPTIONS: PlaylistDecadeTag[] = ['Todas', '80s', '90s', '2000s'];

const THEME_OPTIONS: { id: CoverTheme; label: string; color: string }[] = [
  { id: 'emerald', label: 'Esmeralda', color: '#1DB954' },
  { id: 'amber', label: 'Ámbar', color: '#F59E0B' },
  { id: 'crimson', label: 'Carmesí', color: '#EF4444' },
  { id: 'cobalt', label: 'Cobalto', color: '#38BDF8' },
  { id: 'violet', label: 'Violeta', color: '#A78BFA' },
  { id: 'slate', label: 'Grafito', color: '#A1A1AA' },
];

export function PlaylistModal({
  initialPlaylist,
  initialTrackId,
  onClose,
  onSave,
}: PlaylistModalProps) {
  const [name, setName] = useState(initialPlaylist?.name ?? '');
  const [description, setDescription] = useState(initialPlaylist?.description ?? '');
  const [genreTag, setGenreTag] = useState<PlaylistGenreTag>(initialPlaylist?.genreTag ?? 'Mix');
  const [decadeTag, setDecadeTag] = useState<PlaylistDecadeTag>(initialPlaylist?.decadeTag ?? 'Todas');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>(initialPlaylist?.coverTheme ?? 'emerald');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Escribe un nombre para tu playlist.');
      return;
    }
    onSave({
      name: trimmed.slice(0, 60),
      description: description.trim().slice(0, 200),
      genreTag,
      decadeTag,
      coverTheme,
      initialTrackId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="playlist-modal-title"
        className="w-full max-w-lg bg-[#181A1F] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <h2 id="playlist-modal-title" className="text-lg font-bold font-display text-white">
            {initialPlaylist ? 'Editar playlist' : 'Crear nueva playlist'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label htmlFor="pl-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Nombre de la playlist
            </label>
            <input
              id="pl-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej: Rock Clásico 80s, Viaje en Coche..."
              className="w-full px-3.5 py-2.5 bg-[#0B0C0E] border border-white/10 rounded-lg text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#1DB954]"
              autoFocus
            />
            {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
          </div>

          <div>
            <label htmlFor="pl-desc" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Descripción (opcional)
            </label>
            <textarea
              id="pl-desc"
              rows={2}
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Añade una nota sobre el estilo o momento de esta lista..."
              className="w-full px-3.5 py-2.5 bg-[#0B0C0E] border border-white/10 rounded-lg text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#1DB954] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pl-genre" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Apartado de género
              </label>
              <select
                id="pl-genre"
                value={genreTag}
                onChange={(e) => setGenreTag(e.target.value as PlaylistGenreTag)}
                className="w-full px-3 py-2.5 bg-[#0B0C0E] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#1DB954]"
              >
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pl-decade" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Década principal
              </label>
              <select
                id="pl-decade"
                value={decadeTag}
                onChange={(e) => setDecadeTag(e.target.value as PlaylistDecadeTag)}
                className="w-full px-3 py-2.5 bg-[#0B0C0E] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#1DB954]"
              >
                {DECADE_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d === 'Todas' ? 'Todas las décadas' : `Los ${d}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-300 mb-2">
              Color de portada
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {THEME_OPTIONS.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setCoverTheme(theme.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-2 ${
                    coverTheme === theme.id
                      ? 'bg-white/10 border-white/40 text-white'
                      : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: theme.color }}
                  />
                  <span>{theme.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#1DB954] hover:bg-[#1ED760] text-black text-sm font-semibold rounded-lg transition-colors"
            >
              {initialPlaylist ? 'Guardar cambios' : 'Crear playlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
