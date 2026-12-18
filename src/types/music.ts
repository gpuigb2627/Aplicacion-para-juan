export type Decade = '80s' | '90s' | '2000s';

export type Genre =
  | 'Synth-Pop'
  | 'Rock'
  | 'Dance'
  | 'Hip-Hop & R&B'
  | 'Pop-Punk'
  | 'Electrónica';

export type PlaylistGenreTag = Genre | 'Mix';
export type PlaylistDecadeTag = Decade | 'Todas';
export type CoverTheme = 'emerald' | 'amber' | 'crimson' | 'cobalt' | 'slate' | 'violet';

export type DrumStyle =
  | '80s_gated'
  | '90s_house'
  | '90s_boombap'
  | '90s_grunge'
  | '2000s_punk'
  | '2000s_club';

export type SynthVoice =
  | 'analog_saw'
  | 'fm_bell'
  | 'distorted_guitar'
  | 'house_piano'
  | 'supersaw'
  | 'funk_clav';

export type ScaleType = 'minor' | 'major' | 'dorian' | 'mixolydian' | 'pentatonic';

export interface TrackSynthSpec {
  bpm: number;
  rootMidi: number;
  scale: ScaleType;
  chordProg: [number, number, number, number];
  bassPattern: number[];
  leadMelody: number[];
  drumStyle: DrumStyle;
  synthVoice: SynthVoice;
}

export interface Track {
  id: string;
  itunesId?: number;
  youtubeId?: string;
  backupYoutubeId?: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  decade: Decade;
  genre: Genre;
  durationSec: number;
  previewUrl?: string;
  accentColor: string;
  coverImage?: string;
  fallbackCover?: string;
  vinylLabel: string;
  synth?: TrackSynthSpec;
}

export interface Playlist {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  genreTag: PlaylistGenreTag;
  decadeTag: PlaylistDecadeTag;
  coverTheme: CoverTheme;
  trackIds: string[];
  createdAt?: number;
  updatedAt?: number;
}

export type ActiveView =
  | { type: 'home' }
  | { type: 'search' }
  | { type: 'liked' }
  | { type: 'library' }
  | { type: 'decade'; decade: Decade }
  | { type: 'genre'; genre: Genre }
  | { type: 'playlist'; playlistId: string };
