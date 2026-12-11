/**
 * Web Audio API Focus Music & Ambient Soundscape Generator
 * Synthesizes calming, loop-free ambient music and nature soundscapes locally without external audio files.
 */

export const FOCUS_TRACKS = [
  {
    id: 'lofi',
    name: 'Warm Lo-Fi',
    subtitle: 'Soft ambient chords',
  },
  {
    id: 'rain',
    name: 'Soft Rain',
    subtitle: 'Steady rainfall',
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    subtitle: 'Calm rhythmic surf',
  },
  {
    id: 'focus',
    name: 'Deep Focus',
    subtitle: 'Warm harmonic drone',
  },
  {
    id: 'breeze',
    name: 'Forest Breeze',
    subtitle: 'Soft wind & chimes',
  },
];

const STORAGE_TRACK_KEY = 'todo_focus_music_track';
const STORAGE_VOLUME_KEY = 'todo_focus_music_volume';
const DEFAULT_TRACK_ID = 'lofi';
const DEFAULT_VOLUME = 0.45;

export function isValidTrackId(trackId) {
  return FOCUS_TRACKS.some((t) => t.id === trackId);
}

export function getSavedFocusTrack() {
  try {
    const val = localStorage.getItem(STORAGE_TRACK_KEY);
    return isValidTrackId(val) ? val : DEFAULT_TRACK_ID;
  } catch {
    return DEFAULT_TRACK_ID;
  }
}

export function saveFocusTrack(trackId) {
  if (!isValidTrackId(trackId)) return;
  try {
    localStorage.setItem(STORAGE_TRACK_KEY, trackId);
  } catch {
    // ignore storage errors
  }
}

export function clampVolume(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, num));
}

export function getSavedFocusVolume() {
  try {
    const raw = localStorage.getItem(STORAGE_VOLUME_KEY);
    return raw !== null ? clampVolume(raw) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export function saveFocusVolume(volume) {
  try {
    localStorage.setItem(STORAGE_VOLUME_KEY, String(clampVolume(volume)));
  } catch {
    // ignore storage errors
  }
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!window._todoFocusAudioContext) {
    window._todoFocusAudioContext = new AudioCtx();
  }
  if (window._todoFocusAudioContext.state === 'suspended') {
    window._todoFocusAudioContext.resume().catch(() => {});
  }
  return window._todoFocusAudioContext;
}

function createNoiseBuffer(ctx, durationSeconds = 4, type = 'pink') {
  const length = Math.floor(ctx.sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === 'brown') {
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.2;
    }
  } else {
    // Paul Kellet's refined pink noise filter
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }

  return buffer;
}

class FocusMusicEngine {
  constructor() {
    this.activeSession = null;
  }

  start(trackId = DEFAULT_TRACK_ID, volume = DEFAULT_VOLUME) {
    const ctx = getAudioContext();
    if (!ctx) return false;

    this.stop(true);

    const safeTrack = isValidTrackId(trackId) ? trackId : DEFAULT_TRACK_ID;
    const safeVol = clampVolume(volume);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, safeVol * 0.65), ctx.currentTime + 0.4);
    masterGain.connect(ctx.destination);

    const disposables = [];
    const intervals = [];

    if (safeTrack === 'lofi') {
      this._buildLofiPad(ctx, masterGain, disposables, intervals);
    } else if (safeTrack === 'rain') {
      this._buildRain(ctx, masterGain, disposables);
    } else if (safeTrack === 'ocean') {
      this._buildOcean(ctx, masterGain, disposables);
    } else if (safeTrack === 'focus') {
      this._buildDeepFocus(ctx, masterGain, disposables);
    } else if (safeTrack === 'breeze') {
      this._buildForestBreeze(ctx, masterGain, disposables, intervals);
    }

    this.activeSession = {
      ctx,
      masterGain,
      disposables,
      intervals,
      trackId: safeTrack,
    };

    return true;
  }

  setVolume(volume) {
    if (!this.activeSession) return;
    const { ctx, masterGain } = this.activeSession;
    const safeVol = clampVolume(volume);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, safeVol * 0.65), ctx.currentTime, 0.08);
  }

  stop(immediate = false) {
    if (!this.activeSession) return;
    const session = this.activeSession;
    this.activeSession = null;

    session.intervals.forEach((id) => clearInterval(id));

    const cleanup = () => {
      session.disposables.forEach((node) => {
        try {
          if (typeof node.stop === 'function') node.stop();
        } catch {
          // ignore already-stopped nodes
        }
        try {
          if (typeof node.disconnect === 'function') node.disconnect();
        } catch {
          // ignore disconnect errors
        }
      });
      try {
        session.masterGain.disconnect();
      } catch {
        // ignore
      }
    };

    if (immediate) {
      cleanup();
    } else {
      const now = session.ctx.currentTime;
      session.masterGain.gain.cancelScheduledValues(now);
      session.masterGain.gain.setValueAtTime(Math.max(0.0001, session.masterGain.gain.value), now);
      session.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      setTimeout(cleanup, 280);
    }
  }

  _buildLofiPad(ctx, destination, disposables, intervals) {
    // Subtle warm vinyl floor
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx, 4, 'brown');
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 320;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.08;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(destination);
    noiseSource.start();
    disposables.push(noiseSource, noiseFilter, noiseGain);

    // Warm chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ];

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 560;
    padFilter.Q.value = 0.6;
    padFilter.connect(destination);
    disposables.push(padFilter);

    let chordIndex = 0;
    const playChord = () => {
      if (!this.activeSession) return;
      const now = ctx.currentTime;
      const notes = chords[chordIndex % chords.length];
      chordIndex += 1;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        // Subtle detune for analog warmth
        osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(0.11, now + 1.1);
        voiceGain.gain.setValueAtTime(0.11, now + 2.6);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.3);

        osc.connect(voiceGain);
        voiceGain.connect(padFilter);

        osc.start(now);
        osc.stop(now + 4.4);
      });
    };

    playChord();
    const id = setInterval(playChord, 4000);
    intervals.push(id);
  }

  _buildRain(ctx, destination, disposables) {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1150;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 260;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.72;

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(rainGain);
    rainGain.connect(destination);

    source.start();
    lfo.start();
    disposables.push(source, highpass, lowpass, lfo, lfoGain, rainGain);
  }

  _buildOcean(ctx, destination, disposables) {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 6, 'brown');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.42;

    // Slow rhythmic surf swell (~8s cycle)
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.125;

    const lfoFilterGain = ctx.createGain();
    lfoFilterGain.gain.value = 260;
    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(filter.frequency);

    const lfoAmpGain = ctx.createGain();
    lfoAmpGain.gain.value = 0.22;
    lfo.connect(lfoAmpGain);
    lfoAmpGain.connect(waveGain.gain);

    source.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(destination);

    source.start();
    lfo.start();
    disposables.push(source, filter, waveGain, lfo, lfoFilterGain, lfoAmpGain);
  }

  _buildDeepFocus(ctx, destination, disposables) {
    // Warm brown noise foundation
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 5, 'brown');
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 260;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(destination);
    noise.start();
    disposables.push(noise, noiseFilter, noiseGain);

    // Gentle meditative drone (C3, G3, D4)
    const freqs = [130.81, 196.0, 293.66];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = idx === 0 ? 0.12 : 0.06;

      osc.connect(gain);
      gain.connect(destination);
      osc.start();
      disposables.push(osc, gain);
    });
  }

  _buildForestBreeze(ctx, destination, disposables, intervals) {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 520;
    bandpass.Q.value = 0.9;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.15;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.32;

    source.connect(bandpass);
    bandpass.connect(breezeGain);
    breezeGain.connect(destination);
    source.start();
    lfo.start();
    disposables.push(source, bandpass, lfo, lfoGain, breezeGain);

    // Occasional soft pentatonic chimes
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const playChime = () => {
      if (!this.activeSession) return;
      const now = ctx.currentTime;
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(now);
      osc.stop(now + 2.9);
    };

    playChime();
    const id = setInterval(playChime, 3400);
    intervals.push(id);
  }
}

export const focusMusicEngine = new FocusMusicEngine();
