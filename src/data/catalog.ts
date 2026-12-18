import type { Decade, Genre, Track } from '../types/music';

const assetUrl = (filename: string) =>
  `${import.meta.env.BASE_URL}src/assets/images/${filename}`;

export const HERO_BANNER_IMAGE = assetUrl('hero_studio_banner_1797595638573.jpg');

export const DECADE_COVERS: Record<Decade, string> = {
  '80s': assetUrl('decade_scene_80s_1797596639008.jpg'),
  '90s': assetUrl('decade_scene_90s_1797596639852.jpg'),
  '2000s': assetUrl('decade_scene_2000s_1797596640173.jpg'),
};

export const GENRE_INFO: Record<
  Genre,
  {
    title: string;
    subtitle: string;
    accent: string;
    coverImage?: string;
  }
> = {
  'Synth-Pop': {
    title: 'Synth-Pop',
    subtitle: 'Sintetizadores ochenteros, new wave y melodías inolvidables.',
    accent: '#1DB954',
    coverImage: assetUrl('decade_scene_80s_1797596639008.jpg'),
  },
  Rock: {
    title: 'Rock',
    subtitle: 'Clásicos de estadio, grunge de los 90 e indie rock de los 2000.',
    accent: '#D97706',
    coverImage: assetUrl('cover_genre_rock_1797595636016.jpg'),
  },
  Dance: {
    title: 'Dance',
    subtitle: 'Pistas de baile, eurodance de los 90 y pop bailable.',
    accent: '#10B981',
    coverImage: assetUrl('cover_genre_dance_1797595638605.jpg'),
  },
  'Hip-Hop & R&B': {
    title: 'Hip-Hop & R&B',
    subtitle: 'Clásicos urbanos de los 90 y grandes hits R&B de los 2000.',
    accent: '#F59E0B',
    coverImage: assetUrl('decade_scene_90s_1797596639852.jpg'),
  },
  'Pop-Punk': {
    title: 'Pop-Punk',
    subtitle: 'Guitarras rápidas y energía juvenil de finales de los 90 y 2000.',
    accent: '#EF4444',
    coverImage: assetUrl('decade_scene_2000s_1797596640173.jpg'),
  },
  Electrónica: {
    title: 'Electrónica',
    subtitle: 'French house, trance melódico y electrónica de club.',
    accent: '#38BDF8',
  },
};

export const DECADE_INFO: Record<
  Decade,
  {
    label: string;
    years: string;
    tagline: string;
    coverImage: string;
  }
> = {
  '80s': {
    label: 'Los 80',
    years: '1980 – 1989',
    tagline: 'Queen, a-ha, Michael Jackson, Madonna, Depeche Mode, Mecano y Bon Jovi.',
    coverImage: DECADE_COVERS['80s'],
  },
  '90s': {
    label: 'Los 90',
    years: '1990 – 1999',
    tagline: 'Nirvana, Oasis, Backstreet Boys, Spice Girls, Coolio, Lauryn Hill y Daft Punk.',
    coverImage: DECADE_COVERS['90s'],
  },
  '2000s': {
    label: 'Los 2000',
    years: '2000 – 2009',
    tagline: 'Linkin Park, The Killers, Beyoncé, Eminem, Shakira, Green Day y Coldplay.',
    coverImage: DECADE_COVERS['2000s'],
  },
};

export const TRACKS: Track[] = [
  // ==================== LOS 80 ====================
  {
    id: 'itunes_392429593',
    itunesId: 392429593,
    youtubeId: 'MIgK3zOk0zg',
    backupYoutubeId: '-iKeUC5_Wyw',
    title: 'Take On Me',
    artist: 'a-ha',
    album: 'Hunting High and Low',
    year: 1985,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 229,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/14/c0/22/14c02289-d2c8-bc54-564d-9290284add24/mzaf_14928377706706568365.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/3e/0a/38/3e0a38d9-b138-429a-61e1-aeac2fad3263/mzi.iefykuuf.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#1DB954',
    vinylLabel: '80S · A1',
  },
  {
    id: 'itunes_207057617',
    itunesId: 207057617,
    youtubeId: 'qeMFqkcPYcg',
    backupYoutubeId: 'mZxwGnOz7ZQ',
    title: 'Sweet Dreams (Are Made of This)',
    artist: 'Eurythmics',
    album: 'Sweet Dreams (Are Made of This)',
    year: 1983,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 215,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/65/eb/89/65eb89f3-63b5-51d1-84e9-362ddb0259e1/mzaf_13469396206931835946.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Features125/v4/ad/d3/3d/add33dea-0a4d-9509-643b-939ba6735733/dj.vpugapfp.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#10B981',
    vinylLabel: '80S · A2',
  },
  {
    id: 'itunes_269573364',
    itunesId: 269573364,
    youtubeId: 'Zi_XLOBDo_Y',
    backupYoutubeId: 'Kr4EQDVETuA',
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    album: 'Thriller',
    year: 1982,
    decade: '80s',
    genre: 'Dance',
    durationSec: 296,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/dc/bc/8a/dcbc8a3e-4ce1-c00d-cc02-eda2212053c7/mzaf_8347559338388601510.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/32/4f/fd/324ffda2-9e51-8f6a-0c2d-c6fd2b41ac55/074643811224.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#14B8A6',
    vinylLabel: '80S · B1',
  },
  {
    id: 'itunes_1422955211',
    itunesId: 1422955211,
    youtubeId: 'CuUefy9bT9U',
    backupYoutubeId: 'lDK9QqIzhwk',
    title: "Livin' On a Prayer",
    artist: 'Bon Jovi',
    album: 'Slippery When Wet',
    year: 1986,
    decade: '80s',
    genre: 'Rock',
    durationSec: 250,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/75/15/30/75153020-b7c4-7958-8907-4aa1b965dc24/mzaf_2377504467597068152.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/40/16/3e/40163e24-6985-b785-d4ea-cbae07d74812/06UMGIM05422.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '80S · B2',
  },
  {
    id: 'itunes_1440882897',
    itunesId: 1440882897,
    youtubeId: '6cucosmPj-A',
    backupYoutubeId: 'iOT_zuDHvVk',
    title: 'Every Breath You Take',
    artist: 'The Police',
    album: 'Synchronicity',
    year: 1983,
    decade: '80s',
    genre: 'Rock',
    durationSec: 253,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6c/b4/79/6cb47947-0860-8788-95b1-a2b0a908f342/mzaf_4654925634744235278.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/42/b7/db/42b7dbe1-d13f-c600-5b78-daa57c5d0f08/06UMGIM50761.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#EA580C',
    vinylLabel: '80S · C1',
  },
  {
    id: 'itunes_400603693',
    itunesId: 400603693,
    youtubeId: 'jRr5EasAq84',
    backupYoutubeId: 'PIb6AZdTr-A',
    title: 'Girls Just Want to Have Fun',
    artist: 'Cyndi Lauper',
    album: "She's So Unusual",
    year: 1983,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 235,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/95/1d/ed/951ded3d-4e31-1452-42b6-cc36070a2204/mzaf_10794841548233618528.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/8a/8c/13/8a8c13e0-06af-1710-7b7d-ebec65fb8361/074643893022.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#34D399',
    vinylLabel: '80S · C2',
  },
  {
    id: 'itunes_185717604',
    itunesId: 185717604,
    youtubeId: 'TP_eAvRXtpM',
    backupYoutubeId: 'Kb7lAMjFuA0',
    title: 'Africa',
    artist: 'Toto',
    album: 'Toto IV',
    year: 1982,
    decade: '80s',
    genre: 'Rock',
    durationSec: 296,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/bb/3d/07/bb3d07a3-b3af-2c99-5c9f-eb72796268c2/mzaf_11871467005041854011.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/69/ce/d2/69ced240-07a7-2a04-bbab-2afbacf30809/074643772822.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#F59E0B',
    vinylLabel: '80S · D1',
  },
  {
    id: 'itunes_264135997',
    itunesId: 264135997,
    youtubeId: 'iOEJHNZpeck',
    backupYoutubeId: 'c1GxjzHm5us',
    title: 'Blue Monday',
    artist: 'New Order',
    album: 'Power, Corruption & Lies',
    year: 1983,
    decade: '80s',
    genre: 'Electrónica',
    durationSec: 451,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0f/43/1c/0f431c1a-119c-6614-2736-3fbc4c8a597c/mzaf_3646998447648845325.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/31/2e/2d/312e2da7-6277-3f91-221a-bc0739a8183b/mzi.kjsrfisp.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#38BDF8',
    vinylLabel: '80S · D2',
  },

  // ==================== LOS 90 ====================
  {
    id: 'itunes_1440783625',
    itunesId: 1440783625,
    youtubeId: 'JyGNABrosb8',
    backupYoutubeId: 'Q6SHkQMFVlc',
    title: 'Smells Like Teen Spirit',
    artist: 'Nirvana',
    album: 'Nevermind',
    year: 1991,
    decade: '90s',
    genre: 'Rock',
    durationSec: 302,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/65/49/4e/65494e02-b6d3-26d8-6b0c-9bd98dcf4d5d/mzaf_7665413316386155700.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/95/fd/b9/95fdb9b2-6d2b-92a6-97f2-51c1a6d77f1a/00602527874609.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '90S · A1',
  },
  {
    id: 'itunes_1573849255',
    itunesId: 1573849255,
    youtubeId: 'gJLIiF15wjQ',
    backupYoutubeId: 'XKQsgb5M2jU',
    title: 'Wannabe',
    artist: 'Spice Girls',
    album: 'Spice',
    year: 1996,
    decade: '90s',
    genre: 'Dance',
    durationSec: 236,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/db/cb/c6/dbcbc688-8277-b365-8deb-1da3c30da079/mzaf_7842872759474974048.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/e1/92/8f/e1928fcb-0204-ca19-597a-6edaf8e6ebc8/21UMGIM16233.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '90S · A2',
  },
  {
    id: 'itunes_1437353056',
    itunesId: 1437353056,
    youtubeId: 'JYIaWeVL1JM',
    backupYoutubeId: '_TRrHFUFZNU',
    title: 'Rhythm Is a Dancer',
    artist: 'Snap!',
    album: "The Madman's Return",
    year: 1992,
    decade: '90s',
    genre: 'Dance',
    durationSec: 222,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/73/e2/71/73e271ad-fcb7-9916-e908-2fb603ac5fd6/mzaf_10512374362151303524.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/b8/65/41/b865413a-d80a-96af-f042-a82e4aa36ac1/4050538293401.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#1DB954',
    vinylLabel: '90S · B1',
  },
  {
    id: 'itunes_1517447333',
    itunesId: 1517447333,
    youtubeId: 'FVdjZYfDuLE',
    backupYoutubeId: 'PoJh4JNedns',
    title: 'Wonderwall',
    artist: 'Oasis',
    album: "(What's the Story) Morning Glory?",
    year: 1995,
    decade: '90s',
    genre: 'Rock',
    durationSec: 259,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ab/16/93/ab16933c-6203-3db9-9da9-513ff1c8496d/mzaf_16993612140334549994.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/04/92/e0/0492e08b-cbcc-9969-9ad6-8f5a0888068c/5051961007107.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#B45309',
    vinylLabel: '90S · B2',
  },
  {
    id: 'itunes_1440908981',
    itunesId: 1440908981,
    youtubeId: '3KL9mRus19o',
    backupYoutubeId: '8cztOO0JVvA',
    title: 'No Diggity (feat. Dr. Dre & Queen Pen)',
    artist: 'Blackstreet',
    album: 'Another Level',
    year: 1996,
    decade: '90s',
    genre: 'Hip-Hop & R&B',
    durationSec: 271,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/96/d7/27/96d727a5-e22b-a526-cec5-5d185180c8a0/mzaf_8685114639537905202.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/9f/b4/45/9fb4457e-7ab5-0484-a81f-4666ba8fae80/06UMGIM01977.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#F59E0B',
    vinylLabel: '90S · C1',
  },
  {
    id: 'itunes_270246724',
    itunesId: 270246724,
    youtubeId: 'R09S7CNPhFs',
    backupYoutubeId: 'aIl23kwFUqM',
    title: 'Waterfalls',
    artist: 'TLC',
    album: 'CrazySexyCool',
    year: 1994,
    decade: '90s',
    genre: 'Hip-Hop & R&B',
    durationSec: 258,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/e9/81/4e/e9814ecd-7282-e0cf-6a19-70ea78117382/mzaf_10928185948311762507.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/14/a8/69/14a86912-841d-3cb8-cf55-0439b15c6cab/dj.mjduepez.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#F59E0B',
    vinylLabel: '90S · C2',
  },
  {
    id: 'itunes_696886431',
    itunesId: 696886431,
    youtubeId: 'dwDns8x3Jb4',
    backupYoutubeId: 'K0HSD_i2DvA',
    title: 'Around the World',
    artist: 'Daft Punk',
    album: 'Homework',
    year: 1997,
    decade: '90s',
    genre: 'Electrónica',
    durationSec: 430,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4c/a5/d7/4ca5d77c-d5d9-efeb-9838-600f5b60bde8/mzaf_7271503176898847087.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Features115/v4/34/8d/c7/348dc71c-d75e-9baf-671a-994e9e74b018/dj.pimdxdmf.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#38BDF8',
    vinylLabel: '90S · D1',
  },
  {
    id: 'itunes_338349243',
    itunesId: 338349243,
    youtubeId: 'y6120QOlsfU',
    backupYoutubeId: 'SRczGJ-4M5g',
    title: 'Sandstorm',
    artist: 'Darude',
    album: 'Before the Storm',
    year: 1999,
    decade: '90s',
    genre: 'Electrónica',
    durationSec: 233,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/18/93/41189355-9033-e6e4-d7ce-97a7515e7aa9/mzaf_17924145138458674060.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music/01/a1/c8/mzi.tqopjuka.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#0284C7',
    vinylLabel: '90S · D2',
  },

  // ==================== LOS 2000 ====================
  {
    id: 'itunes_697195462',
    itunesId: 697195462,
    youtubeId: 'A2VpR8HahKc',
    backupYoutubeId: 'fa5IWHDbftI',
    title: 'One More Time',
    artist: 'Daft Punk',
    album: 'Discovery',
    year: 2000,
    decade: '2000s',
    genre: 'Electrónica',
    durationSec: 321,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5d/93/d8/5d93d83f-ad1e-da4d-1d79-9937bdff24ec/mzaf_14396932211949300852.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/fd/4a/77/fd4a77db-0ebc-d043-41a2-f32fa1bb0fb4/dj.qrikkdwj.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#38BDF8',
    vinylLabel: '00S · A1',
  },
  {
    id: 'itunes_1440891171',
    itunesId: 1440891171,
    youtubeId: 'l7MaKmKJqoc',
    backupYoutubeId: 'pvIJyRkS9y0',
    title: 'Mr. Brightside',
    artist: 'The Killers',
    album: 'Hot Fuss',
    year: 2003,
    decade: '2000s',
    genre: 'Rock',
    durationSec: 223,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c3/a0/30/c3a03008-17c5-aa29-6c6a-5e757ccdbaa5/mzaf_6073120660767081787.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/11/64/9c/11649c80-2066-dba8-77a9-df7eecae26c1/17UM1IM06937.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '00S · A2',
  },
  {
    id: 'itunes_201274644',
    itunesId: 201274644,
    youtubeId: 'w0-Z8YaI-eY',
    backupYoutubeId: 'ViwtNLUqkMY',
    title: 'Crazy in Love (feat. JAY-Z)',
    artist: 'Beyoncé',
    album: 'Dangerously in Love',
    year: 2003,
    decade: '2000s',
    genre: 'Hip-Hop & R&B',
    durationSec: 232,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7a/7f/b3/7a7fb397-c707-f7a6-93be-1db3cd1c7fcb/mzaf_10719026518601275807.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music/03/c5/d4/mzi.ldvrmhxt.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F59E0B',
    vinylLabel: '00S · B1',
  },
  {
    id: 'itunes_1440840510',
    itunesId: 1440840510,
    youtubeId: 'ok5BJlAd5-4',
    backupYoutubeId: 'r8RxevrNrbs',
    title: 'All the Small Things',
    artist: 'blink-182',
    album: 'Enema of the State',
    year: 2000,
    decade: '2000s',
    genre: 'Pop-Punk',
    durationSec: 171,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/98/22/8d/98228d8c-b66b-ef27-c97f-f44c4abb632e/mzaf_1096879951067266311.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/c1/3d/86/c13d8619-0794-ceee-6b1b-d0709119a9cf/16UMGIM35657.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#EF4444',
    vinylLabel: '00S · B2',
  },
  {
    id: 'itunes_315025826',
    itunesId: 315025826,
    youtubeId: 'HagqouQV648',
    backupYoutubeId: 'YHymfdlGaVU',
    title: 'Sk8er Boi',
    artist: 'Avril Lavigne',
    album: 'Let Go',
    year: 2002,
    decade: '2000s',
    genre: 'Pop-Punk',
    durationSec: 201,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e5/5d/cf/e55dcfa0-7512-6287-e89d-741fe71080c7/mzaf_7785083572268777793.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/32/2c/f3/322cf324-9ea1-3962-865a-f4f9bf83764d/888880191069.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F87171',
    vinylLabel: '00S · C1',
  },
  {
    id: 'itunes_251948354',
    itunesId: 251948354,
    youtubeId: '7l1A2gShWZo',
    backupYoutubeId: '2MdDeRgs1KQ',
    title: 'Toxic',
    artist: 'Britney Spears',
    album: 'In the Zone',
    year: 2003,
    decade: '2000s',
    genre: 'Dance',
    durationSec: 200,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/c4/7f/aec47f56-842d-49b4-558b-7a7523fd6728/mzaf_6693111381462300599.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/38/8b/7a/388b7a8f-10ff-a4e0-7624-65e29ac6a793/828765374828.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#1DB954',
    vinylLabel: '00S · C2',
  },
  {
    id: 'itunes_1774799818',
    itunesId: 1774799818,
    youtubeId: 'PWgvGjAhvIw',
    backupYoutubeId: 'JzqYDWBkX_Q',
    title: 'Hey Ya!',
    artist: 'Outkast',
    album: 'Speakerboxxx / The Love Below',
    year: 2003,
    decade: '2000s',
    genre: 'Hip-Hop & R&B',
    durationSec: 304,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7b/90/59/7b9059ba-a8f2-2540-5bbb-d63a178bd8ce/mzaf_1797078659976130902.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/71/ae/6a/71ae6a46-99a6-e9d8-d7f3-41c0f2df45c4/196872579123.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F59E0B',
    vinylLabel: '00S · D1',
  },
  {
    id: 'itunes_1122776156',
    itunesId: 1122776156,
    youtubeId: 'PFW2uSCZ0uE',
    backupYoutubeId: 'd020hcWA_Wg',
    title: 'Clocks',
    artist: 'Coldplay',
    album: 'A Rush of Blood to the Head',
    year: 2002,
    decade: '2000s',
    genre: 'Rock',
    durationSec: 309,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d2/9b/17/d29b173f-546a-606b-378f-8f3c333e81f1/mzaf_3952108508633208951.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b9/b4/2a/b9b42ad1-1e25-5096-da43-497a247e69a3/190295978051.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#38BDF8',
    vinylLabel: '00S · D2',
  },

  // ==================== MÁS CLÁSICOS DE LOS 80 ====================
  {
    id: 'itunes_6781076397',
    itunesId: 6781076397,
    youtubeId: 'rY0WxgSXdEE',
    backupYoutubeId: '-sXSKR8Z6Xs',
    title: 'Another One Bites The Dust',
    artist: 'Queen',
    album: 'The Game',
    year: 1980,
    decade: '80s',
    genre: 'Rock',
    durationSec: 219,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/75/d7/5d/75d75df3-f914-0bb4-87a8-ad98db94c7ed/mzaf_17554542485020964696.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/08/ee/da/08eeda1f-d44d-aec1-ec9d-0c5b9f8c8536/602527717524.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '80S · E1',
  },
  {
    id: 'itunes_80815209',
    itunesId: 80815209,
    youtubeId: '9tteAAghrR4',
    backupYoutubeId: 'UZton86SuOg',
    title: 'Material Girl',
    artist: 'Madonna',
    album: 'Like a Virgin',
    year: 1984,
    decade: '80s',
    genre: 'Dance',
    durationSec: 241,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/52/ee/ec/52eeec98-6c48-2279-c2d4-ee30e1cb5773/mzaf_1260343774460561650.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/8e/80/32/8e803264-c925-14dd-3412-2d7652c3df7b/mzi.wxptosaa.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '80S · E2',
  },
  {
    id: 'itunes_665399731',
    itunesId: 665399731,
    youtubeId: 'jON3_RHKSls',
    backupYoutubeId: '5MmzDxEmNB8',
    title: "Just Can't Get Enough",
    artist: 'Depeche Mode',
    album: 'Speak & Spell',
    year: 1981,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 221,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2a/f1/fb/2af1fb6d-695e-4fff-4313-65913ac7451c/mzaf_15927239346399358581.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music/v4/38/c8/e7/38c8e715-4b95-e566-5587-65a19b762a54/0094638087151.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#1DB954',
    vinylLabel: '80S · F1',
  },
  {
    id: 'itunes_1559885446',
    itunesId: 1559885446,
    youtubeId: 'GUh7PjiZDSg',
    backupYoutubeId: 'FvVoBFxtHC8',
    title: 'Me Colé en una Fiesta',
    artist: 'Mecano',
    album: 'Mecano',
    year: 1982,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 257,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ea/c4/2d/eac42d65-1e99-153c-892b-ef9cad9c5405/mzaf_514511160006457137.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/7d/74/08/7d740856-29b4-d84c-b3df-f7ae59a4ec8b/0859381159353.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#1DB954',
    vinylLabel: '80S · F2',
  },
  {
    id: 'itunes_1773293184',
    itunesId: 1773293184,
    youtubeId: '3BFTio5296w',
    backupYoutubeId: 'dQw4w9WgXcQ',
    title: 'Never Gonna Give You Up',
    artist: 'Rick Astley',
    album: 'Whenever You Need Somebody',
    year: 1987,
    decade: '80s',
    genre: 'Dance',
    durationSec: 214,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/6a/21/ae6a2188-3402-214d-be3e-10473798d770/mzaf_1639432720182834181.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/db/9e/2a/db9e2ae0-cb9f-f2a9-2774-de399dff2580/4099964133639.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '80S · G1',
  },
  {
    id: 'itunes_1440813515',
    itunesId: 1440813515,
    youtubeId: 'SFU1GeGFpzY',
    backupYoutubeId: 'i851svNezFw',
    title: 'Everybody Wants to Rule the World',
    artist: 'Tears for Fears',
    album: 'Songs from the Big Chair',
    year: 1985,
    decade: '80s',
    genre: 'Synth-Pop',
    durationSec: 251,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ed/23/1f/ed231f7c-78cb-3b4d-f312-fc6b7ec09063/mzaf_14579022326895349191.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/74/41/43/744143ae-afad-8380-106e-1c1bc48922e4/14UMGIM34762.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#34D399',
    vinylLabel: '80S · G2',
  },
  {
    id: 'itunes_574050602',
    itunesId: 574050602,
    youtubeId: 'kYzbBPzyWrc',
    backupYoutubeId: 'zjx0D1Ivy-Q',
    title: 'Back In Black',
    artist: 'AC/DC',
    album: 'Back In Black',
    year: 1980,
    decade: '80s',
    genre: 'Rock',
    durationSec: 256,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/08/2e/ac/082eac8c-1d0e-f72f-7b37-b8e037ff1579/mzaf_7587164327744022409.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/1e/14/58/1e145814-281a-58e0-3ab1-145f5d1af421/886443673441.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#EA580C',
    vinylLabel: '80S · H1',
  },
  {
    id: 'itunes_1321155903',
    itunesId: 1321155903,
    youtubeId: '-G8KmNF-xc4',
    backupYoutubeId: 'p3j2NYZ8FKs',
    title: 'West End Girls',
    artist: 'Pet Shop Boys',
    album: 'Please',
    year: 1985,
    decade: '80s',
    genre: 'Electrónica',
    durationSec: 286,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b5/90/09/b5900978-bbfb-7e6c-93d8-0fe4713211da/mzaf_16813858284806810472.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/3a/00/04/3a0004fb-5532-fa36-f7cd-01a2b3da8efd/190295758547.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['80s'],
    accentColor: '#38BDF8',
    vinylLabel: '80S · H2',
  },

  // ==================== MÁS CLÁSICOS DE LOS 90 ====================
  {
    id: 'itunes_283567164',
    itunesId: 283567164,
    youtubeId: 'z6Wq59qrdB0',
    backupYoutubeId: '-aKJE1lanQk',
    title: 'I Want It That Way',
    artist: 'Backstreet Boys',
    album: 'Millennium',
    year: 1999,
    decade: '90s',
    genre: 'Dance',
    durationSec: 215,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/12/cd/f8/12cdf81c-f174-cd45-9a56-9b2388df9e63/mzaf_2642298639219088626.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/5f/6b/e9/5f6be919-1b9e-30ef-45b7-cc27fc428fd5/012414167224.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '90S · E1',
  },
  {
    id: 'itunes_273143820',
    itunesId: 273143820,
    youtubeId: 'fEfvTTJNeAY',
    backupYoutubeId: 'hitIxB22QcI',
    title: '...Baby One More Time',
    artist: 'Britney Spears',
    album: '...Baby One More Time',
    year: 1998,
    decade: '90s',
    genre: 'Dance',
    durationSec: 212,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/2a/ef/e5/2aefe5c7-e83b-07b1-227e-117347aa3006/mzaf_11333878250757508664.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/51/73/28/5173280b-9b5e-c5e4-d3f8-a2612d044543/888880423368.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#1DB954',
    vinylLabel: '90S · E2',
  },
  {
    id: 'itunes_1731384547',
    itunesId: 1731384547,
    youtubeId: 'OFNrN_6Ta5I',
    backupYoutubeId: 'zGG4kWoN8Zc',
    title: 'What Is Love',
    artist: 'Haddaway',
    album: 'What Is Love',
    year: 1993,
    decade: '90s',
    genre: 'Dance',
    durationSec: 251,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/89/ea/52/89ea5203-802f-2158-614c-8c7d5cedd3df/mzaf_13828661315018209252.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/88/ec/43/88ec43e7-3321-6664-835b-73243625f668/4250282801123.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '90S · F1',
  },
  {
    id: 'itunes_947688104',
    itunesId: 947688104,
    youtubeId: '6L0LIo35sF4',
    backupYoutubeId: 'YlUKcNNmywk',
    title: 'Californication',
    artist: 'Red Hot Chili Peppers',
    album: 'Californication',
    year: 1999,
    decade: '90s',
    genre: 'Rock',
    durationSec: 322,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c7/08/cc/c708ccb1-11b7-843e-8625-a8746b0ec570/mzaf_4563159194272380674.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/07/87/66/078766a8-41b3-3e62-53ef-c30cf8f03e50/093624932130.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '90S · F2',
  },
  {
    id: 'itunes_1604646670',
    itunesId: 1604646670,
    youtubeId: '7DXlY8LhWnI',
    backupYoutubeId: 'fPO76Jlnz6c',
    title: "Gangsta's Paradise (feat. L.V.)",
    artist: 'Coolio',
    album: "Gangsta's Paradise",
    year: 1995,
    decade: '90s',
    genre: 'Hip-Hop & R&B',
    durationSec: 242,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/db/4b/4f/db4b4ff6-5fb3-fb50-7dbb-ea4c45ffdab5/mzaf_6510633620048230208.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/b7/d4/ce/b7d4cee5-38ab-34af-5605-1588e9a34fec/081227515461.png/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#F59E0B',
    vinylLabel: '90S · G1',
  },
  {
    id: 'itunes_1443258189',
    itunesId: 1443258189,
    youtubeId: 'JnRw8bXVbPI',
    backupYoutubeId: '1lyu1KKwC74',
    title: 'Bitter Sweet Symphony',
    artist: 'The Verve',
    album: 'Urban Hymns',
    year: 1997,
    decade: '90s',
    genre: 'Rock',
    durationSec: 358,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2b/85/d9/2b85d9ff-6d3a-528a-2fdc-66cd66111e87/mzaf_13620494321838247126.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/5c/b1/85/5cb18512-9cbd-7b84-4042-37f23bc2ae45/17UMGIM89555.rgb.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#B45309',
    vinylLabel: '90S · G2',
  },
  {
    id: 'itunes_1276760748',
    itunesId: 1276760748,
    youtubeId: 'T6QKqFPRZSA',
    backupYoutubeId: 'YjuhWhqY-bE',
    title: 'Doo Wop (That Thing)',
    artist: 'Lauryn Hill',
    album: 'The Miseducation of Lauryn Hill',
    year: 1998,
    decade: '90s',
    genre: 'Hip-Hop & R&B',
    durationSec: 239,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d9/2c/70/d92c708f-1a4a-d022-e188-a75ecd762b75/mzaf_926740419110213225.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/09/6b/55/096b55c4-ee8f-23bd-df8f-0ca0821f3028/886446727189.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#F59E0B',
    vinylLabel: '90S · H1',
  },
  {
    id: 'itunes_714928246',
    itunesId: 714928246,
    youtubeId: '1BoXlv-TV2c',
    backupYoutubeId: 'ruAi4VBoBSM',
    title: 'Praise You',
    artist: 'Fatboy Slim',
    album: "You've Come a Long Way Baby",
    year: 1998,
    decade: '90s',
    genre: 'Electrónica',
    durationSec: 325,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1d/6b/52/1d6b527f-7798-136b-2707-9396d7938302/mzaf_17304317127269817495.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/45/1a/16/451a1673-1aa4-63e7-cfca-8a44ce9d0779/14ULAIM03599.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['90s'],
    accentColor: '#38BDF8',
    vinylLabel: '90S · H2',
  },

  // ==================== MÁS CLÁSICOS DE LOS 2000 ====================
  {
    id: 'itunes_590431785',
    itunesId: 590431785,
    youtubeId: 'gB9P0kpc1O4',
    backupYoutubeId: 'Q3gy8A0jY10',
    title: 'In the End',
    artist: 'Linkin Park',
    album: 'Hybrid Theory',
    year: 2000,
    decade: '2000s',
    genre: 'Rock',
    durationSec: 217,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d9/33/34/d933341d-ba95-dc3b-11a3-34d6632dd62e/mzaf_10942671303595386057.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/53/a7/7f/53a77fab-c54c-a57b-8130-248fc12d0c80/093624948995.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Rock.coverImage,
    accentColor: '#D97706',
    vinylLabel: '00S · E1',
  },
  {
    id: 'itunes_1817217063',
    itunesId: 1817217063,
    youtubeId: 'H2wKAjN8Y7w',
    backupYoutubeId: 'y46mHQA5d0w',
    title: "Hips Don't Lie (feat. Wyclef Jean)",
    artist: 'Shakira',
    album: 'Oral Fixation, Vol. 2',
    year: 2005,
    decade: '2000s',
    genre: 'Dance',
    durationSec: 220,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ac/c7/61/acc7619f-c1e3-e0a5-df9b-0329a35af062/mzaf_13106936727189536738.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/0d/b5/8a/0db58a8b-7b17-dd53-3464-116a415d0f49/196872648836.jpg/400x400bb.jpg',
    fallbackCover: GENRE_INFO.Dance.coverImage,
    accentColor: '#10B981',
    vinylLabel: '00S · E2',
  },
  {
    id: 'itunes_1440903439',
    itunesId: 1440903439,
    youtubeId: 'Wj7lL6eDOqc',
    backupYoutubeId: 'Mo7q61b8vgY',
    title: 'Lose Yourself',
    artist: 'Eminem',
    album: '8 Mile',
    year: 2002,
    decade: '2000s',
    genre: 'Hip-Hop & R&B',
    durationSec: 322,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/13/5a/61/135a6154-8ca2-0523-1fa2-f4ac0ea9e1e7/mzaf_13242749689945681184.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/08/23/fc/0823fcd9-cb44-695b-32bf-b3bf51d9f800/00606949351229.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F59E0B',
    vinylLabel: '00S · F1',
  },
  {
    id: 'itunes_1441154437',
    itunesId: 1441154437,
    youtubeId: 'CvBfHwUxHIk',
    backupYoutubeId: 'cSuf0yP8C9Q',
    title: 'Umbrella (feat. JAY-Z)',
    artist: 'Rihanna',
    album: 'Good Girl Gone Bad',
    year: 2007,
    decade: '2000s',
    genre: 'Hip-Hop & R&B',
    durationSec: 255,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7b/45/22/7b452241-882c-409b-3a9b-23306b14286a/mzaf_8588243939716013218.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/2b/c0/81/2bc081c8-25f0-ba43-d451-587a54613778/16UMGIM59202.rgb.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F59E0B',
    vinylLabel: '00S · F2',
  },
  {
    id: 'itunes_1161539473',
    itunesId: 1161539473,
    youtubeId: 'Ajxn0PKbv7I',
    backupYoutubeId: 'l2hA8g1cNvQ',
    title: 'Holiday',
    artist: 'Green Day',
    album: 'American Idiot',
    year: 2004,
    decade: '2000s',
    genre: 'Pop-Punk',
    durationSec: 233,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/86/f1/d0/86f1d039-f2d6-2f5b-b34b-2b63504fa6d0/mzaf_3363059623415356317.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/0e/17/f0/0e17f011-aadf-d4d1-1c7e-b61ce39f968b/093624947301.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#EF4444',
    vinylLabel: '00S · G1',
  },
  {
    id: 'itunes_604863246',
    itunesId: 604863246,
    youtubeId: 'yfcclwdaR-w',
    backupYoutubeId: 'BxiqKGeuL2s',
    title: 'Misery Business',
    artist: 'Paramore',
    album: 'Riot!',
    year: 2007,
    decade: '2000s',
    genre: 'Pop-Punk',
    durationSec: 200,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c4/8c/e4/c48ce468-cb8c-f8ae-09d9-9f5c59cb7739/mzaf_9573386091329877856.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/bf/fa/66/bffa6672-1e97-fcf7-b301-9766f3563d68/075679954992.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#F87171',
    vinylLabel: '00S · G2',
  },
  {
    id: 'itunes_1655184119',
    itunesId: 1655184119,
    youtubeId: 'tCnBrrnOefs',
    backupYoutubeId: 'qPV9FRsHAGc',
    title: 'D.A.N.C.E.',
    artist: 'Justice',
    album: 'Cross',
    year: 2007,
    decade: '2000s',
    genre: 'Electrónica',
    durationSec: 243,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/51/ef/99/51ef9900-b098-db6d-ed02-fcb0bdc6db45/mzaf_4937896525397938127.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/51/60/51/51605115-9ce8-512c-28bb-d4ce23793887/5056556115571_cover.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#38BDF8',
    vinylLabel: '00S · H1',
  },
  {
    id: 'itunes_264720124',
    itunesId: 264720124,
    youtubeId: 'DngxJlZSpPo',
    backupYoutubeId: 'rdKfuwy6LUM',
    title: 'Kids',
    artist: 'MGMT',
    album: 'Oracular Spectacular',
    year: 2007,
    decade: '2000s',
    genre: 'Electrónica',
    durationSec: 332,
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f4/d9/e7/f4d9e734-de12-668f-2599-e6cc3c7b1576/mzaf_6940733390828007456.plus.aac.p.m4a',
    coverImage:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/72/f3/ed/72f3edba-cbb0-4887-bb89-4aedf97ecd12/888880287779.jpg/400x400bb.jpg',
    fallbackCover: DECADE_COVERS['2000s'],
    accentColor: '#38BDF8',
    vinylLabel: '00S · H2',
  },
];

interface ItunesResultItem {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  releaseDate?: string;
  previewUrl?: string;
  artworkUrl100?: string;
  primaryGenreName?: string;
}

function inferDecade(year: number): Decade {
  if (year < 1990) return '80s';
  if (year < 2000) return '90s';
  return '2000s';
}

function mapGenre(rawGenre?: string): Genre {
  const g = (rawGenre || '').toLowerCase();
  if (g.includes('rock') || g.includes('metal') || g.includes('alternative')) return 'Rock';
  if (g.includes('punk')) return 'Pop-Punk';
  if (g.includes('hip-hop') || g.includes('rap') || g.includes('r&b') || g.includes('soul')) {
    return 'Hip-Hop & R&B';
  }
  if (g.includes('electronic')) return 'Electrónica';
  if (g.includes('dance')) return 'Dance';
  return 'Synth-Pop';
}

function mapItunesItemToTrack(r: ItunesResultItem): Track | null {
  if (!r.trackId || !r.trackName || !r.artistName || !r.previewUrl) return null;
  const year = r.releaseDate ? new Date(r.releaseDate).getFullYear() : 1995;
  const safeYear = Number.isFinite(year) ? year : 1995;
  const decade = inferDecade(safeYear);
  const genre = mapGenre(r.primaryGenreName);
  const artwork = r.artworkUrl100
    ? r.artworkUrl100.replace('100x100bb', '400x400bb')
    : undefined;

  return {
    id: `itunes_${r.trackId}`,
    itunesId: r.trackId,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName || 'Sencillo',
    year: safeYear,
    decade,
    genre,
    durationSec: 210,
    previewUrl: r.previewUrl,
    coverImage: artwork,
    fallbackCover: DECADE_COVERS[decade],
    accentColor: GENRE_INFO[genre].accent,
    vinylLabel: `${decade.toUpperCase()} · LIVE`,
  };
}

export async function searchItunesSongs(term: string, limit = 15): Promise<Track[]> {
  const q = term.trim();
  if (!q) return [];
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=${limit}`,
  );
  if (!res.ok) return [];
  const json = (await res.json()) as { results?: ItunesResultItem[] };
  return (json.results ?? [])
    .map(mapItunesItemToTrack)
    .filter((t): t is Track => Boolean(t));
}

export async function lookupItunesTracks(itunesIds: number[]): Promise<Track[]> {
  if (itunesIds.length === 0) return [];
  const res = await fetch(
    `https://itunes.apple.com/lookup?id=${itunesIds.slice(0, 50).join(',')}`,
  );
  if (!res.ok) return [];
  const json = (await res.json()) as { results?: ItunesResultItem[] };
  return (json.results ?? [])
    .map(mapItunesItemToTrack)
    .filter((t): t is Track => Boolean(t));
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
