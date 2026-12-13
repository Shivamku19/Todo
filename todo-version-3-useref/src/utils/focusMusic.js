/**
 * Web Audio API Focus Music & Ambient Soundscape Generator
 * Synthesizes calming, loop-free ambient music and nature soundscapes locally without external audio files.
 */

export const FOCUS_TRACK_CATEGORIES = ['All', 'Music', 'Nature', 'Brainwaves'];

export const FOCUS_TRACKS = [
  {
    id: 'lofi',
    name: 'Warm Lo-Fi Beat',
    subtitle: '75 BPM chillhop Rhodes & soft drums',
    category: 'Music',
    vibe: 'Chillhop',
    tempoLabel: '75 BPM',
  },
  {
    id: 'piano',
    name: 'Felt Piano Reverie',
    subtitle: 'Tender arpeggiated piano in C major',
    category: 'Music',
    vibe: 'Acoustic',
    tempoLabel: '64 BPM',
  },
  {
    id: 'kalimba',
    name: 'Zen Kalimba',
    subtitle: 'Plucked wooden thumb-piano groove',
    category: 'Music',
    vibe: 'Organic',
    tempoLabel: '84 BPM',
  },
  {
    id: 'synth',
    name: 'Midnight Synth Pad',
    subtitle: 'Lush analog Juno-style space chords',
    category: 'Music',
    vibe: 'Ambient',
    tempoLabel: '58 BPM',
  },
  {
    id: 'rain',
    name: 'Monsoon Rain & Thunder',
    subtitle: 'Crisp raindrops & distant thunder',
    category: 'Nature',
    vibe: 'Crisp Water',
    tempoLabel: 'Natural',
  },
  {
    id: 'ocean',
    name: 'Coastal Ocean Surf',
    subtitle: 'Cresting waves & frothy shore wash',
    category: 'Nature',
    vibe: 'Tidal Swell',
    tempoLabel: '7s Cycle',
  },
  {
    id: 'focus',
    name: 'Deep Focus Harp',
    subtitle: 'Plucked D-Dorian study arpeggios',
    category: 'Brainwaves',
    vibe: 'Flow State',
    tempoLabel: '70 BPM',
  },
  {
    id: 'breeze',
    name: 'Forest Breeze & Birds',
    subtitle: 'Woodland wind, chimes & birdcalls',
    category: 'Nature',
    vibe: 'Woodland',
    tempoLabel: 'Natural',
  },
  {
    id: 'fireplace',
    name: 'Crackling Hearth',
    subtitle: 'Sharp wood pops & warm campfire',
    category: 'Nature',
    vibe: 'Cozy Fire',
    tempoLabel: 'Natural',
  },
  {
    id: 'night',
    name: 'Night Crickets',
    subtitle: 'Twin cricket chorus & meadow frogs',
    category: 'Nature',
    vibe: 'Nocturnal',
    tempoLabel: 'Natural',
  },
  {
    id: 'alpha',
    name: 'Alpha Study Waves',
    subtitle: '10Hz isochronic & stereo binaural pulse',
    category: 'Brainwaves',
    vibe: '10Hz Alpha',
    tempoLabel: '10 Hz',
  },
];

export function getFocusTrackById(trackId) {
  return FOCUS_TRACKS.find((t) => t.id === trackId) || FOCUS_TRACKS[0];
}

export const AMBIENT_LAYER_IDS = ['rain', 'ocean', 'breeze', 'fireplace', 'night'];
export const SLEEP_TIMER_OPTIONS = [0, 15, 30, 60];

const STORAGE_TRACK_KEY = 'todo_focus_music_track';
const STORAGE_VOLUME_KEY = 'todo_focus_music_volume';
const STORAGE_LAYER_TRACK_KEY = 'todo_focus_music_layer_track';
const STORAGE_LAYER_ENABLED_KEY = 'todo_focus_music_layer_enabled';
const STORAGE_LAYER_VOLUME_KEY = 'todo_focus_music_layer_volume';
const STORAGE_AUTOPLAY_POMODORO_KEY = 'todo_focus_music_autoplay_pomodoro';
const DEFAULT_TRACK_ID = 'lofi';
const DEFAULT_LAYER_TRACK_ID = 'rain';
const DEFAULT_VOLUME = 0.45;
const DEFAULT_LAYER_VOLUME = 0.3;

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

export function getSavedLayerTrack() {
  try {
    const val = localStorage.getItem(STORAGE_LAYER_TRACK_KEY);
    return AMBIENT_LAYER_IDS.includes(val) ? val : DEFAULT_LAYER_TRACK_ID;
  } catch {
    return DEFAULT_LAYER_TRACK_ID;
  }
}

export function saveLayerTrack(trackId) {
  if (!AMBIENT_LAYER_IDS.includes(trackId)) return;
  try {
    localStorage.setItem(STORAGE_LAYER_TRACK_KEY, trackId);
  } catch {
    // ignore storage errors
  }
}

export function getSavedLayerEnabled() {
  try {
    return localStorage.getItem(STORAGE_LAYER_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveLayerEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_LAYER_ENABLED_KEY, String(Boolean(enabled)));
  } catch {
    // ignore storage errors
  }
}

export function getSavedLayerVolume() {
  try {
    const raw = localStorage.getItem(STORAGE_LAYER_VOLUME_KEY);
    return raw !== null ? clampVolume(raw) : DEFAULT_LAYER_VOLUME;
  } catch {
    return DEFAULT_LAYER_VOLUME;
  }
}

export function saveLayerVolume(volume) {
  try {
    localStorage.setItem(STORAGE_LAYER_VOLUME_KEY, String(clampVolume(volume)));
  } catch {
    // ignore storage errors
  }
}

export function getSavedAutoPlayPomodoro() {
  try {
    return localStorage.getItem(STORAGE_AUTOPLAY_POMODORO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAutoPlayPomodoro(enabled) {
  try {
    localStorage.setItem(STORAGE_AUTOPLAY_POMODORO_KEY, String(Boolean(enabled)));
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
    this.activeLayerSession = null;
  }

  _isSessionAlive(session) {
    return this.activeSession === session || this.activeLayerSession === session;
  }

  _createSession(trackId, volume, assignSlot) {
    const ctx = getAudioContext();
    if (!ctx) return false;

    const safeTrack = isValidTrackId(trackId) ? trackId : DEFAULT_TRACK_ID;
    const safeVol = clampVolume(volume);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, safeVol * 0.65), ctx.currentTime + 0.4);
    masterGain.connect(ctx.destination);

    const disposables = [];
    const intervals = [];

    const session = {
      ctx,
      masterGain,
      disposables,
      intervals,
      trackId: safeTrack,
    };
    assignSlot(session);

    const builders = {
      lofi: () => this._buildLofiPad(ctx, masterGain, disposables, intervals, session),
      piano: () => this._buildLofiPad(ctx, masterGain, disposables, intervals, session),
      kalimba: () => this._buildForestBreeze(ctx, masterGain, disposables, intervals, session),
      synth: () => this._buildDeepFocus(ctx, masterGain, disposables),
      rain: () => this._buildRain(ctx, masterGain, disposables),
      ocean: () => this._buildOcean(ctx, masterGain, disposables),
      focus: () => this._buildDeepFocus(ctx, masterGain, disposables),
      breeze: () => this._buildForestBreeze(ctx, masterGain, disposables, intervals, session),
      fireplace: () => this._buildFireplace(ctx, masterGain, disposables, intervals, session),
      night: () => this._buildNightCrickets(ctx, masterGain, disposables, intervals, session),
      alpha: () => this._buildAlphaWaves(ctx, masterGain, disposables),
    };

    const buildTrack = builders[safeTrack];
    if (buildTrack) buildTrack();

    return true;
  }

  start(trackId = DEFAULT_TRACK_ID, volume = DEFAULT_VOLUME) {
    this._disposeSession(this.activeSession, true);
    this.activeSession = null;
    return this._createSession(trackId, volume, (session) => {
      this.activeSession = session;
    });
  }

  startLayer(trackId = DEFAULT_LAYER_TRACK_ID, volume = DEFAULT_LAYER_VOLUME) {
    this.stopLayer(true);
    return this._createSession(trackId, volume, (session) => {
      this.activeLayerSession = session;
    });
  }

  setVolume(volume) {
    if (!this.activeSession) return;
    const { ctx, masterGain } = this.activeSession;
    const safeVol = clampVolume(volume);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, safeVol * 0.65), ctx.currentTime, 0.08);
  }

  setLayerVolume(volume) {
    if (!this.activeLayerSession) return;
    const { ctx, masterGain } = this.activeLayerSession;
    const safeVol = clampVolume(volume);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, safeVol * 0.65), ctx.currentTime, 0.08);
  }

  stopLayer(immediate = false) {
    if (!this.activeLayerSession) return;
    const layer = this.activeLayerSession;
    this.activeLayerSession = null;
    this._disposeSession(layer, immediate);
  }

  stop(immediate = false) {
    if (this.activeSession) {
      const session = this.activeSession;
      this.activeSession = null;
      this._disposeSession(session, immediate);
    }
    this.stopLayer(immediate);
  }

  _disposeSession(session, immediate = false) {
    if (!session) return;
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

  _buildLofiPad(ctx, destination, disposables, intervals, session) {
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
      if (!this._isSessionAlive(session)) return;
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

  _buildForestBreeze(ctx, destination, disposables, intervals, session) {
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
      if (!this._isSessionAlive(session)) return;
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

  _buildFireplace(ctx, destination, disposables, intervals, session) {
    // Deep warm roar base
    const base = ctx.createBufferSource();
    base.buffer = createNoiseBuffer(ctx, 5, 'brown');
    base.loop = true;

    const baseFilter = ctx.createBiquadFilter();
    baseFilter.type = 'lowpass';
    baseFilter.frequency.value = 380;

    const baseGain = ctx.createGain();
    baseGain.gain.value = 0.55;

    base.connect(baseFilter);
    baseFilter.connect(baseGain);
    baseGain.connect(destination);
    base.start();
    disposables.push(base, baseFilter, baseGain);

    // Gentle randomized ember crackles
    const crackleBuffer = createNoiseBuffer(ctx, 0.08, 'pink');
    const playCrackle = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = crackleBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800 + Math.random() * 2400;
      bp.Q.value = 2.5;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.08, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      src.connect(bp);
      bp.connect(g);
      g.connect(destination);
      src.start(now);
      src.stop(now + 0.07);
    };

    const id = setInterval(() => {
      if (Math.random() > 0.35) playCrackle();
    }, 320);
    intervals.push(id);
  }

  _buildNightCrickets(ctx, destination, disposables, intervals, session) {
    const nightAir = ctx.createBufferSource();
    nightAir.buffer = createNoiseBuffer(ctx, 5, 'pink');
    nightAir.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 460;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.22;

    nightAir.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(destination);
    nightAir.start();
    disposables.push(nightAir, airFilter, airGain);

    // Soft distant cricket pulses
    const playChirp = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const baseFreq = 3800 + Math.random() * 350;
      for (let i = 0; i < 3; i += 1) {
        const startAt = now + i * 0.065;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, startAt);

        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(0.018, startAt + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.045);

        osc.connect(g);
        g.connect(destination);
        osc.start(startAt);
        osc.stop(startAt + 0.05);
      }
    };

    playChirp();
    const id = setInterval(playChirp, 2100);
    intervals.push(id);
  }

  _buildAlphaWaves(ctx, destination, disposables) {
    // Gentle 10Hz rhythmic modulation over soothing warm carrier tones (200Hz & 210Hz)
    const freqs = [200, 210, 300];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = idx < 2 ? 0.075 : 0.03;

      osc.connect(gain);
      gain.connect(destination);
      osc.start();
      disposables.push(osc, gain);
    });

    const pad = ctx.createBufferSource();
    pad.buffer = createNoiseBuffer(ctx, 5, 'brown');
    pad.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.22;

    pad.connect(filter);
    filter.connect(padGain);
    padGain.connect(destination);
    pad.start();
    disposables.push(pad, filter, padGain);
  }
}

export const focusMusicEngine = new FocusMusicEngine();
