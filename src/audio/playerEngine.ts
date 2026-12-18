import type { Track } from '../types/music';
import { synthEngine } from './synthEngine';

interface YTPlayer {
  loadVideoById(videoId: string): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setVolume(volume: number): void;
  mute(): void;
  unMute(): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      height: string | number;
      width: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

class UnifiedPlayerEngine {
  private audio: HTMLAudioElement | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytInitPromise: Promise<YTPlayer | null> | null = null;
  private ytPollTimer: number | null = null;
  private triedBackupYt = false;

  private mode: 'youtube' | 'audio' | 'synth' = 'youtube';
  private currentTrack: Track | null = null;
  private isPlaying = false;
  private volume = 0.72;
  private muted = false;
  private loadToken = 0;

  private onTimeUpdateCb: ((sec: number, durationSec?: number) => void) | null = null;
  private onEndedCb: (() => void) | null = null;
  private onErrorCb: ((msg: string) => void) | null = null;
  private onTrackResolvedCb: ((track: Track) => void) | null = null;

  private ensureYouTubePlayer(): Promise<YTPlayer | null> {
    if (typeof window === 'undefined') return Promise.resolve(null);
    if (this.ytReady && this.ytPlayer) return Promise.resolve(this.ytPlayer);
    if (this.ytInitPromise) return this.ytInitPromise;

    this.ytInitPromise = new Promise((resolve) => {
      const mountPlayer = () => {
        if (!window.YT || !window.YT.Player) {
          resolve(null);
          return;
        }
        let container = document.getElementById('onda-yt-host');
        if (!container) {
          container = document.createElement('div');
          container.id = 'onda-yt-host';
          container.style.position = 'fixed';
          container.style.bottom = '0';
          container.style.right = '0';
          container.style.width = '1px';
          container.style.height = '1px';
          container.style.opacity = '0.001';
          container.style.pointerEvents = 'none';
          container.style.overflow = 'hidden';
          document.body.appendChild(container);

          const inner = document.createElement('div');
          inner.id = 'onda-yt-iframe';
          container.appendChild(inner);
        }

        const player = new window.YT.Player('onda-yt-iframe', {
          height: '180',
          width: '320',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              this.ytPlayer = e.target;
              this.ytReady = true;
              e.target.setVolume(Math.round(this.volume * 100));
              if (this.muted) e.target.mute();
              resolve(e.target);
            },
            onStateChange: (e) => {
              if (this.mode !== 'youtube') return;
              const YTState = window.YT?.PlayerState;
              if (!YTState) return;
              if (e.data === YTState.ENDED) {
                this.isPlaying = false;
                this.stopYtPoll();
                this.onEndedCb?.();
              } else if (e.data === YTState.PLAYING) {
                this.isPlaying = true;
                this.startYtPoll();
              } else if (e.data === YTState.PAUSED) {
                this.stopYtPoll();
              }
            },
            onError: () => {
              if (this.mode !== 'youtube' || !this.currentTrack) return;
              if (!this.triedBackupYt && this.currentTrack.backupYoutubeId && this.ytPlayer) {
                this.triedBackupYt = true;
                this.ytPlayer.loadVideoById(this.currentTrack.backupYoutubeId);
                return;
              }
              this.fallbackToPreviewOrSynth();
            },
          },
        });
        this.ytPlayer = player;
      };

      if (window.YT && window.YT.Player) {
        mountPlayer();
        return;
      }

      const prevCb = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCb?.();
        mountPlayer();
      };

      if (!document.getElementById('yt-iframe-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'yt-iframe-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = () => resolve(null);
        document.head.appendChild(tag);
      }

      // Safety timeout if YouTube IFrame script is blocked by network/sandbox
      window.setTimeout(() => {
        if (!this.ytReady) resolve(null);
      }, 6000);
    });

    return this.ytInitPromise;
  }

  private startYtPoll(): void {
    this.stopYtPoll();
    this.ytPollTimer = window.setInterval(() => {
      if (this.mode !== 'youtube' || !this.ytPlayer || !this.isPlaying) return;
      try {
        const cur = this.ytPlayer.getCurrentTime();
        const dur = this.ytPlayer.getDuration();
        if (Number.isFinite(cur)) {
          this.onTimeUpdateCb?.(
            cur,
            Number.isFinite(dur) && dur > 0 ? dur : this.currentTrack?.durationSec,
          );
        }
      } catch {
        // ignore transient iframe poll error
      }
    }, 250);
  }

  private stopYtPoll(): void {
    if (this.ytPollTimer !== null) {
      window.clearInterval(this.ytPollTimer);
      this.ytPollTimer = null;
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.volume = this.muted ? 0 : this.volume;

      el.addEventListener('timeupdate', () => {
        if (this.mode === 'audio') {
          const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : undefined;
          this.onTimeUpdateCb?.(el.currentTime, dur);
        }
      });

      el.addEventListener('loadedmetadata', () => {
        if (this.mode === 'audio' && Number.isFinite(el.duration) && el.duration > 0) {
          this.onTimeUpdateCb?.(el.currentTime, el.duration);
        }
      });

      el.addEventListener('ended', () => {
        if (this.mode === 'audio') {
          this.isPlaying = false;
          this.onEndedCb?.();
        }
      });

      el.addEventListener('error', () => {
        if (this.mode === 'audio' && this.currentTrack) {
          if (this.currentTrack.synth) {
            this.mode = 'synth';
            synthEngine.loadAndPlay(this.currentTrack, 0);
          } else {
            this.isPlaying = false;
            this.onErrorCb?.(`No se pudo reproducir "${this.currentTrack.title}".`);
          }
        }
      });

      this.audio = el;
    }
    return this.audio;
  }

  private fallbackToPreviewOrSynth(): void {
    const track = this.currentTrack;
    if (!track) return;
    this.stopYtPoll();

    const audio = this.ensureAudio();
    if (track.previewUrl && audio) {
      this.mode = 'audio';
      audio.src = track.previewUrl;
      audio.currentTime = 0;
      audio.volume = this.muted ? 0 : this.volume;
      this.isPlaying = true;
      void audio.play().catch(() => {
        if (track.synth) {
          this.mode = 'synth';
          synthEngine.loadAndPlay(track, 0);
        }
      });
      return;
    }

    if (track.synth) {
      this.mode = 'synth';
      this.isPlaying = true;
      synthEngine.loadAndPlay(track, 0);
    } else {
      this.isPlaying = false;
      this.onErrorCb?.(`No se pudo reproducir "${track.title}".`);
    }
  }

  public setCallbacks(
    onTimeUpdate: (sec: number, durationSec?: number) => void,
    onEnded: () => void,
    onError?: (msg: string) => void,
    onTrackResolved?: (track: Track) => void,
  ): void {
    this.onTimeUpdateCb = onTimeUpdate;
    this.onEndedCb = onEnded;
    this.onErrorCb = onError ?? null;
    this.onTrackResolvedCb = onTrackResolved ?? null;

    synthEngine.setCallbacks(
      (sec) => {
        if (this.mode === 'synth') {
          this.onTimeUpdateCb?.(sec, this.currentTrack?.durationSec);
        }
      },
      () => {
        if (this.mode === 'synth') {
          this.isPlaying = false;
          this.onEndedCb?.();
        }
      },
    );
  }

  public async loadAndPlay(track: Track): Promise<void> {
    const token = ++this.loadToken;
    this.currentTrack = track;
    this.triedBackupYt = false;
    this.isPlaying = true;

    this.stopYtPoll();
    this.audio?.pause();
    synthEngine.pause();
    try {
      this.ytPlayer?.pauseVideo();
    } catch {
      // ignore
    }

    let resolvedTrack = track;
    if (!resolvedTrack.youtubeId) {
      try {
        const res = await fetch(
          `/api/yt-resolve?q=${encodeURIComponent(`${track.artist} ${track.title}`)}`,
        );
        if (res.ok && token === this.loadToken) {
          const data = (await res.json()) as {
            youtubeId?: string;
            backupYoutubeId?: string;
            durationSec?: number;
          };
          if (data.youtubeId) {
            resolvedTrack = {
              ...track,
              youtubeId: data.youtubeId,
              backupYoutubeId: data.backupYoutubeId,
              durationSec: data.durationSec || track.durationSec,
            };
            this.currentTrack = resolvedTrack;
            this.onTrackResolvedCb?.(resolvedTrack);
          }
        }
      } catch {
        // ignore network error and fall back
      }
    }

    if (token !== this.loadToken) return;

    if (resolvedTrack.youtubeId) {
      this.mode = 'youtube';
      const player = await this.ensureYouTubePlayer();
      if (token !== this.loadToken) return;

      if (player) {
        player.setVolume(Math.round(this.volume * 100));
        if (this.muted) player.mute();
        else player.unMute();
        player.loadVideoById(resolvedTrack.youtubeId);
        player.playVideo();
        this.startYtPoll();
        return;
      }
    }

    this.fallbackToPreviewOrSynth();
  }

  public play(): void {
    if (!this.currentTrack) return;
    this.isPlaying = true;
    if (this.mode === 'youtube' && this.ytPlayer) {
      this.ytPlayer.playVideo();
      this.startYtPoll();
    } else if (this.mode === 'audio' && this.audio) {
      void this.audio.play().catch(() => {
        if (this.currentTrack?.synth) {
          this.mode = 'synth';
          synthEngine.loadAndPlay(this.currentTrack, 0);
        }
      });
    } else if (this.currentTrack.synth) {
      synthEngine.play();
    }
  }

  public pause(): void {
    this.isPlaying = false;
    this.stopYtPoll();
    try {
      this.ytPlayer?.pauseVideo();
    } catch {
      // ignore
    }
    this.audio?.pause();
    synthEngine.pause();
  }

  public seek(sec: number): void {
    if (!this.currentTrack) return;
    if (this.mode === 'youtube' && this.ytPlayer) {
      const dur = this.ytPlayer.getDuration() || this.currentTrack.durationSec;
      const clamped = Math.max(0, Math.min(sec, dur));
      this.ytPlayer.seekTo(clamped, true);
      this.onTimeUpdateCb?.(clamped, dur);
    } else if (this.mode === 'audio' && this.audio) {
      const dur =
        Number.isFinite(this.audio.duration) && this.audio.duration > 0
          ? this.audio.duration
          : this.currentTrack.durationSec;
      const clamped = Math.max(0, Math.min(sec, dur));
      this.audio.currentTime = clamped;
      this.onTimeUpdateCb?.(clamped, dur);
    } else {
      synthEngine.seek(sec);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ytPlayer) {
      this.ytPlayer.setVolume(Math.round(this.volume * 100));
    }
    if (this.audio) {
      this.audio.volume = this.muted ? 0 : this.volume;
    }
    synthEngine.setVolume(this.volume);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ytPlayer) {
      if (muted) this.ytPlayer.mute();
      else this.ytPlayer.unMute();
    }
    if (this.audio) {
      this.audio.volume = this.muted ? 0 : this.volume;
    }
    synthEngine.setMuted(muted);
  }

  public getSpectrumBars(count = 14): number[] {
    if (!this.isPlaying) {
      return Array.from({ length: count }, () => 8);
    }
    if (this.mode === 'synth') {
      return synthEngine.getFrequencyBars(count);
    }
    const t = performance.now() / 160;
    return Array.from({ length: count }, (_, i) => {
      const wave = Math.sin(t + i * 0.7) * 0.45 + Math.cos(t * 1.4 - i * 0.4) * 0.35 + 0.5;
      return Math.max(14, Math.min(96, Math.round(wave * 75)));
    });
  }
}

export const playerEngine = new UnifiedPlayerEngine();
