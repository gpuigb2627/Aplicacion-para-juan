import type { DrumStyle, ScaleType, SynthVoice, Track } from '../types/music';

const SCALE_INTERVALS: Record<ScaleType, number[]> = {
  minor: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24],
  major: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24],
  dorian: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 21, 22, 24],
  mixolydian: [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19, 21, 22, 24],
  pentatonic: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31, 34],
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class RetroSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private currentTrack: Track | null = null;
  private isPlaying = false;
  private volume = 0.72;
  private muted = false;

  private currentTimeSec = 0;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private schedulerId: number | null = null;
  private lastTickTimestamp = 0;

  private onTimeUpdateCb: ((timeSec: number) => void) | null = null;
  private onEndedCb: (() => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Build white noise buffer for snare/hi-hat synthesis
      const bufferSize = this.ctx.sampleRate * 0.5;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      // Route compressor reference on masterGain parent
      this.compressorNode = compressor;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private compressorNode: DynamicsCompressorNode | null = null;

  public setCallbacks(onTimeUpdate: (sec: number) => void, onEnded: () => void): void {
    this.onTimeUpdateCb = onTimeUpdate;
    this.onEndedCb = onEnded;
  }

  public loadAndPlay(track: Track, startAtSec = 0): void {
    if (!track.synth) return;
    this.currentTrack = track;
    this.currentTimeSec = startAtSec;
    this.stepIndex = Math.floor((startAtSec * (track.synth.bpm / 60) * 4)) % 64;
    this.play();
  }

  public play(): void {
    if (!this.currentTrack) return;
    const ctx = this.ensureContext();
    this.isPlaying = true;
    this.lastTickTimestamp = performance.now();

    if (ctx) {
      this.nextNoteTime = ctx.currentTime + 0.04;
    }

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
    }
    this.schedulerId = window.setInterval(() => this.tick(), 30);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  public seek(sec: number): void {
    if (!this.currentTrack || !this.currentTrack.synth) return;
    this.currentTimeSec = Math.max(0, Math.min(sec, this.currentTrack.durationSec));
    const stepsPerSec = (this.currentTrack.synth.bpm / 60) * 4;
    this.stepIndex = Math.floor(this.currentTimeSec * stepsPerSec) % 64;
    this.onTimeUpdateCb?.(this.currentTimeSec);
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getFrequencyBars(count = 16): number[] {
    if (!this.analyser || !this.isPlaying) {
      return Array.from({ length: count }, () => 4);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const bars: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.min(data.length - 1, Math.floor((i / count) * (data.length * 0.75)));
      const val = data[idx] ?? 0;
      bars.push(Math.max(4, Math.round((val / 255) * 100)));
    }
    return bars;
  }

  private tick(): void {
    if (!this.isPlaying || !this.currentTrack) return;

    const nowMs = performance.now();
    const deltaSec = (nowMs - this.lastTickTimestamp) / 1000;
    this.lastTickTimestamp = nowMs;

    this.currentTimeSec += deltaSec;
    if (this.currentTimeSec >= this.currentTrack.durationSec) {
      this.currentTimeSec = this.currentTrack.durationSec;
      this.onTimeUpdateCb?.(this.currentTimeSec);
      this.pause();
      this.onEndedCb?.();
      return;
    }

    this.onTimeUpdateCb?.(this.currentTimeSec);

    const ctx = this.ctx;
    if (!ctx || !this.compressorNode || !this.currentTrack.synth) return;

    const stepDuration = 60 / this.currentTrack.synth.bpm / 4; // 16th note
    while (this.nextNoteTime < ctx.currentTime + 0.12) {
      this.scheduleStep(this.stepIndex, this.nextNoteTime, stepDuration, this.currentTrack);
      this.nextNoteTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  private scheduleStep(step64: number, time: number, stepDur: number, track: Track): void {
    if (!track.synth) return;
    const bar = Math.floor(step64 / 16) % 4;
    const step16 = step64 % 16;
    const { rootMidi, scale, chordProg, bassPattern, leadMelody, drumStyle, synthVoice } = track.synth;
    const intervals = SCALE_INTERVALS[scale];
    const chordDegree = chordProg[bar];

    // 1. Drums
    this.triggerDrums(drumStyle, step16, time);

    // 2. Chord Pad / Rhythm Stab on bar downbeat and syncopation
    if (step16 === 0 || (drumStyle === '90s_house' && (step16 === 3 || step16 === 6 || step16 === 11)) || (drumStyle === '2000s_punk' && step16 % 4 === 0)) {
      const chordRoot = rootMidi + 12 + intervals[chordDegree % intervals.length];
      const third = rootMidi + 12 + intervals[(chordDegree + 2) % intervals.length];
      const fifth = rootMidi + 12 + intervals[(chordDegree + 4) % intervals.length];
      const dur = drumStyle === '90s_house' || drumStyle === '2000s_punk' ? stepDur * 2.2 : stepDur * 14;
      this.triggerChord([chordRoot, third, fifth], time, dur, synthVoice);
    }

    // 3. Bassline
    const bassOffset = bassPattern[step16];
    if (bassOffset !== undefined && bassOffset >= 0) {
      const bassNote = rootMidi + intervals[(chordDegree + bassOffset) % 7] + (bassOffset >= 7 ? 12 : 0);
      this.triggerBass(bassNote, time, stepDur * 0.9, drumStyle);
    }

    // 4. Lead Melody (active on bars 0..3 with variation)
    const leadDegree = leadMelody[step16];
    if (leadDegree !== undefined && leadDegree >= 0) {
      const octaveBoost = bar === 2 ? 12 : 0;
      const leadNote = rootMidi + 24 + intervals[leadDegree % intervals.length] + octaveBoost;
      this.triggerLead(leadNote, time, stepDur * 1.6, synthVoice);
    }
  }

  private triggerDrums(style: DrumStyle, step: number, time: number): void {
    const isKick =
      style === '90s_house' || style === '2000s_club'
        ? step % 4 === 0
        : style === '90s_boombap'
        ? step === 0 || step === 7 || step === 10
        : style === '2000s_punk'
        ? step === 0 || step === 2 || step === 8 || step === 10
        : step === 0 || step === 6 || step === 8;

    const isSnare =
      style === '2000s_punk'
        ? step === 4 || step === 12
        : step === 4 || step === 12 || (style === '90s_grunge' && step === 14);

    const isHat =
      style === '90s_house' || style === '2000s_club'
        ? step % 4 === 2
        : step % 2 === 0 || (style === '80s_gated' && step % 2 === 1);

    if (isKick) this.playKick(time, style);
    if (isSnare) this.playSnare(time, style);
    if (isHat) this.playHat(time, style === '90s_house' || style === '2000s_club');
  }

  private playKick(time: number, style: DrumStyle): void {
    if (!this.ctx || !this.compressorNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startFreq = style === '90s_boombap' ? 125 : 155;
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

    osc.connect(gain);
    gain.connect(this.compressorNode);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playSnare(time: number, style: DrumStyle): void {
    if (!this.ctx || !this.compressorNode || !this.noiseBuffer) return;

    // Noise burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = style === '80s_gated' ? 1800 : 2400;
    filter.Q.value = 0.8;

    const noiseGain = this.ctx.createGain();
    const decay = style === '80s_gated' ? 0.26 : 0.15;
    noiseGain.gain.setValueAtTime(0.28, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.compressorNode);
    noise.start(time);
    noise.stop(time + decay + 0.02);

    // Snare body tone
    const osc = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.09);
    toneGain.gain.setValueAtTime(0.24, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    osc.connect(toneGain);
    toneGain.connect(this.compressorNode);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  private playHat(time: number, open: boolean): void {
    if (!this.ctx || !this.compressorNode || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;

    const gain = this.ctx.createGain();
    const dur = open ? 0.14 : 0.045;
    gain.gain.setValueAtTime(open ? 0.11 : 0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.compressorNode);
    noise.start(time);
    noise.stop(time + dur + 0.01);
  }

  private triggerBass(midi: number, time: number, dur: number, style: DrumStyle): void {
    if (!this.ctx || !this.compressorNode) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = style === '90s_boombap' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === '90s_boombap' ? 420 : 950, time);
    filter.frequency.exponentialRampToValueAtTime(220, time + dur);
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.26, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressorNode);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private triggerChord(midis: number[], time: number, dur: number, voice: SynthVoice): void {
    if (!this.ctx || !this.compressorNode) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(voice === 'distorted_guitar' ? 2100 : 1350, time);

    const gain = this.ctx.createGain();
    const peak = voice === 'house_piano' ? 0.085 : 0.06;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    filter.connect(gain);
    gain.connect(this.compressorNode);

    midis.forEach((m) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = voice === 'house_piano' ? 'triangle' : voice === 'distorted_guitar' ? 'sawtooth' : 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(m), time);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 10, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    });
  }

  private triggerLead(midi: number, time: number, dur: number, voice: SynthVoice): void {
    if (!this.ctx || !this.compressorNode) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const freq = midiToFreq(midi);
    osc.type = voice === 'fm_bell' ? 'sine' : voice === 'funk_clav' ? 'square' : 'sawtooth';
    osc2.type = voice === 'supersaw' ? 'sawtooth' : 'triangle';

    osc.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq, time);
    osc2.detune.setValueAtTime(voice === 'supersaw' ? 14 : 6, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(voice === 'fm_bell' ? 3200 : 2400, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.12, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressorNode);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.02);
    osc2.stop(time + dur + 0.02);
  }
}

export const synthEngine = new RetroSynthEngine();
