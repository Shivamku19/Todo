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
      piano: () => this._buildFeltPiano(ctx, masterGain, disposables, intervals, session),
      kalimba: () => this._buildZenKalimba(ctx, masterGain, disposables, intervals, session),
      synth: () => this._buildCosmicSynth(ctx, masterGain, disposables, intervals, session),
      rain: () => this._buildRain(ctx, masterGain, disposables, intervals, session),
      ocean: () => this._buildOcean(ctx, masterGain, disposables),
      focus: () => this._buildDeepFocus(ctx, masterGain, disposables, intervals, session),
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
    // Minimal warm vinyl dust floor (kept very subtle behind the beat)
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx, 4, 'pink');
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1800;
    noiseFilter.Q.value = 0.7;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.015;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(destination);
    noiseSource.start();
    disposables.push(noiseSource, noiseFilter, noiseGain);

    const hatBuffer = createNoiseBuffer(ctx, 0.08, 'pink');
    const snareBuffer = createNoiseBuffer(ctx, 0.14, 'pink');

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 1150;
    padFilter.Q.value = 0.7;
    padFilter.connect(destination);
    disposables.push(padFilter);

    // Warm Rhodes jazz progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ];
    const leadMotif = [523.25, 0, 659.25, 587.33, 0, 440.0, 493.88, 392.0];

    const triggerKick = (now) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.14);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(now);
      osc.stop(now + 0.26);
    };

    const triggerSnare = (now) => {
      const src = ctx.createBufferSource();
      src.buffer = snareBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1550;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      src.connect(bp);
      bp.connect(g);
      g.connect(destination);
      src.start(now);
      src.stop(now + 0.12);

      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(185, now);
      body.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      bg.gain.setValueAtTime(0.12, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      body.connect(bg);
      bg.connect(destination);
      body.start(now);
      body.stop(now + 0.09);
    };

    const triggerHat = (now, accent = false) => {
      const src = ctx.createBufferSource();
      src.buffer = hatBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(accent ? 0.065 : 0.035, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(destination);
      src.start(now);
      src.stop(now + 0.055);
    };

    const triggerChord = (now, chordIdx) => {
      const notes = chords[chordIdx % chords.length];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        const overGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 5, now);

        over.type = 'sine';
        over.frequency.setValueAtTime(freq * 2, now);
        overGain.gain.setValueAtTime(0.22, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(0.095, now + 0.14);
        voiceGain.gain.exponentialRampToValueAtTime(0.038, now + 1.5);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.15);

        osc.connect(voiceGain);
        over.connect(overGain);
        overGain.connect(voiceGain);
        voiceGain.connect(padFilter);

        osc.start(now);
        over.start(now);
        osc.stop(now + 3.25);
        over.stop(now + 3.25);
      });
    };

    const triggerLeadNote = (now, freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.065, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(g);
      g.connect(padFilter);
      osc.start(now);
      osc.stop(now + 0.7);
    };

    let step = 0;
    let chordIndex = 0;
    const runStep = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const barStep = step % 8;

      if (barStep === 0) {
        triggerChord(now, chordIndex);
        chordIndex += 1;
      }
      if (barStep === 0 || barStep === 3 || barStep === 5) {
        triggerKick(now);
      }
      if (barStep === 2 || barStep === 6) {
        triggerSnare(now);
      }
      triggerHat(now, barStep % 2 === 0);

      const motifFreq = leadMotif[step % leadMotif.length];
      if (motifFreq > 0 && chordIndex % 2 === 1) {
        triggerLeadNote(now, motifFreq);
      }

      step += 1;
    };

    runStep();
    // 75 BPM 8th-note grid = 400ms
    const id = setInterval(runStep, 400);
    intervals.push(id);
  }

  _buildFeltPiano(ctx, destination, disposables, intervals, session) {
    const pianoFilter = ctx.createBiquadFilter();
    pianoFilter.type = 'lowpass';
    pianoFilter.frequency.value = 1450;
    pianoFilter.Q.value = 0.5;
    pianoFilter.connect(destination);
    disposables.push(pianoFilter);

    const hammerNoise = createNoiseBuffer(ctx, 0.03, 'brown');

    const playPianoNote = (now, freq, velocity = 0.14, duration = 1.9) => {
      const fundamental = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const harmonicGain = ctx.createGain();
      const env = ctx.createGain();

      fundamental.type = 'triangle';
      fundamental.frequency.setValueAtTime(freq, now);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);
      harmonicGain.gain.setValueAtTime(0.28, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(velocity, now + 0.018);
      env.gain.exponentialRampToValueAtTime(velocity * 0.35, now + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      fundamental.connect(env);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(env);
      env.connect(pianoFilter);

      fundamental.start(now);
      harmonic.start(now);
      fundamental.stop(now + duration + 0.05);
      harmonic.stop(now + duration + 0.05);

      // Subtle felt hammer thump
      const thump = ctx.createBufferSource();
      thump.buffer = hammerNoise;
      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(velocity * 0.25, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      thump.connect(thumpGain);
      thumpGain.connect(pianoFilter);
      thump.start(now);
      thump.stop(now + 0.03);
    };

    // Expressive broken-chord arpeggio cycle: Am9 -> Fmaj7 -> Cmaj7 -> G6
    const arpeggios = [
      [220.0, 261.63, 329.63, 493.88, 329.63, 261.63],
      [174.61, 220.0, 261.63, 329.63, 261.63, 220.0],
      [130.81, 196.0, 261.63, 329.63, 493.88, 329.63],
      [196.0, 246.94, 293.66, 329.63, 293.66, 246.94],
    ];
    const topNotes = [659.25, 587.33, 523.25, 587.33];

    let step = 0;
    const playStep = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const barIdx = Math.floor(step / 6) % arpeggios.length;
      const noteIdx = step % 6;
      const freq = arpeggios[barIdx][noteIdx];

      playPianoNote(now, freq, noteIdx === 0 ? 0.16 : 0.11, noteIdx === 0 ? 2.4 : 1.5);
      if (noteIdx === 2) {
        playPianoNote(now, topNotes[barIdx], 0.09, 2.1);
      }
      step += 1;
    };

    playStep();
    // 64 BPM triplet feel (~468ms)
    const id = setInterval(playStep, 468);
    intervals.push(id);
  }

  _buildZenKalimba(ctx, destination, disposables, intervals, session) {
    const playTine = (now, freq, gainLevel = 0.14) => {
      const osc = ctx.createOscillator();
      const woodTone = ctx.createOscillator();
      const woodGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Metallic-wood inharmonic transient gives kalimba its unmistakable pluck
      woodTone.type = 'triangle';
      woodTone.frequency.setValueAtTime(freq * 2.75, now);
      woodGain.gain.setValueAtTime(0.35, now);
      woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel, now + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      osc.connect(env);
      woodTone.connect(woodGain);
      woodGain.connect(env);
      env.connect(destination);

      osc.start(now);
      woodTone.start(now);
      osc.stop(now + 0.76);
      woodTone.stop(now + 0.09);
    };

    // Pentatonic C-major kalimba pattern (alternating left/right thumb tines)
    const melodyPattern = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 783.99, 880.0, 783.99,
      659.25, 880.0, 1046.5, 880.0,
      587.33, 659.25, 523.25, 392.0,
    ];
    const bassPattern = [261.63, 0, 0, 0, 196.0, 0, 0, 0, 220.0, 0, 0, 0, 196.0, 0, 261.63, 0];

    let step = 0;
    const playStep = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const idx = step % melodyPattern.length;
      playTine(now, melodyPattern[idx], 0.13);

      const bassFreq = bassPattern[idx];
      if (bassFreq > 0) {
        playTine(now, bassFreq, 0.16);
      }
      step += 1;
    };

    playStep();
    // 84 BPM 8th-note groove (~357ms)
    const id = setInterval(playStep, 357);
    intervals.push(id);
  }

  _buildCosmicSynth(ctx, destination, disposables, intervals, session) {
    const synthFilter = ctx.createBiquadFilter();
    synthFilter.type = 'lowpass';
    synthFilter.frequency.value = 920;
    synthFilter.Q.value = 1.8;

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.frequency.value = 0.11;
    filterLfoGain.gain.value = 540;
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(synthFilter.frequency);
    filterLfo.start();

    synthFilter.connect(destination);
    disposables.push(synthFilter, filterLfo, filterLfoGain);

    // Lush Juno-style space chords in D Major 9
    const chords = [
      [146.83, 220.0, 277.18, 329.63, 369.99],
      [123.47, 185.0, 246.94, 293.66, 369.99],
      [98.0, 146.83, 196.0, 246.94, 329.63],
      [110.0, 164.81, 220.0, 277.18, 329.63],
    ];

    let chordIdx = 0;
    const playPadChord = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const chord = chords[chordIdx % chords.length];
      chordIdx += 1;

      chord.forEach((freq, idx) => {
        [-8, 8].forEach((detuneCents) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx < 2 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.detune.setValueAtTime(detuneCents, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.055 : 0.036, now + 1.4);
          gain.gain.setValueAtTime(idx === 0 ? 0.055 : 0.036, now + 3.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.1);

          osc.connect(gain);
          gain.connect(synthFilter);
          osc.start(now);
          osc.stop(now + 5.2);
        });
      });
    };

    playPadChord();
    const id = setInterval(playPadChord, 4600);
    intervals.push(id);
  }

  _buildRain(ctx, destination, disposables, intervals, session) {
    // Crisp high-mid rain shower bed (distinct from muffled brown noise)
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 1100;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 4600;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 650;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.42;

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(rainGain);
    rainGain.connect(destination);

    source.start();
    lfo.start();
    disposables.push(source, highpass, lowpass, lfo, lfoGain, rainGain);

    // Individual water-droplet plinks
    const triggerDrop = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const baseFreq = 950 + Math.random() * 1450;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.045);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032 + Math.random() * 0.025, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      osc.connect(g);
      g.connect(destination);
      osc.start(now);
      osc.stop(now + 0.075);
    };

    const dropId = setInterval(() => {
      if (Math.random() > 0.3) triggerDrop();
    }, 240);
    intervals.push(dropId);

    // Occasional distant rolling thunder rumble
    const thunderBuffer = createNoiseBuffer(ctx, 3.2, 'brown');
    const triggerThunder = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = thunderBuffer;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 140;

      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.32, now + 0.55);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

      src.connect(lp);
      lp.connect(tg);
      tg.connect(destination);
      src.start(now);
      src.stop(now + 3.1);
    };

    const thunderId = setInterval(() => {
      if (Math.random() > 0.45) triggerThunder();
    }, 11000);
    intervals.push(thunderId);
  }

  _buildOcean(ctx, destination, disposables) {
    // Deep receding undertow
    const undertow = ctx.createBufferSource();
    undertow.buffer = createNoiseBuffer(ctx, 6, 'brown');
    undertow.loop = true;

    const undertowFilter = ctx.createBiquadFilter();
    undertowFilter.type = 'lowpass';
    undertowFilter.frequency.value = 280;

    const undertowGain = ctx.createGain();
    undertowGain.gain.value = 0.34;

    undertow.connect(undertowFilter);
    undertowFilter.connect(undertowGain);
    undertowGain.connect(destination);

    // Bright frothy surf crest sweeping in 7-second tidal waves
    const surf = ctx.createBufferSource();
    surf.buffer = createNoiseBuffer(ctx, 6, 'pink');
    surf.loop = true;

    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'bandpass';
    surfFilter.frequency.value = 1100;
    surfFilter.Q.value = 0.65;

    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.24;

    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.14;

    const lfoFilterGain = ctx.createGain();
    lfoFilterGain.gain.value = 850;
    waveLfo.connect(lfoFilterGain);
    lfoFilterGain.connect(surfFilter.frequency);

    const lfoAmpGain = ctx.createGain();
    lfoAmpGain.gain.value = 0.22;
    waveLfo.connect(lfoAmpGain);
    lfoAmpGain.connect(surfGain.gain);

    surf.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(destination);

    undertow.start();
    surf.start();
    waveLfo.start();
    disposables.push(
      undertow,
      undertowFilter,
      undertowGain,
      surf,
      surfFilter,
      surfGain,
      waveLfo,
      lfoFilterGain,
      lfoAmpGain
    );
  }

  _buildDeepFocus(ctx, destination, disposables, intervals, session) {
    // Soft warm sub-pad fifth (D2 + A2)
    [73.42, 110.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.value = idx === 0 ? 0.08 : 0.045;
      osc.connect(g);
      g.connect(destination);
      osc.start();
      disposables.push(osc, g);
    });

    const harpFilter = ctx.createBiquadFilter();
    harpFilter.type = 'lowpass';
    harpFilter.frequency.value = 2100;
    harpFilter.connect(destination);
    disposables.push(harpFilter);

    // Plucked D-Dorian study harp arpeggio
    const scale = [293.66, 349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0];
    let idx = 0;

    const pluckHarp = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const freq = scale[idx % scale.length];
      idx += 1;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.24, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.11, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(env);
      overtone.connect(overGain);
      overGain.connect(env);
      env.connect(harpFilter);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.5);
      overtone.stop(now + 1.5);
    };

    pluckHarp();
    // 70 BPM 8th notes (~428ms)
    const id = setInterval(pluckHarp, 428);
    intervals.push(id);
  }

  _buildForestBreeze(ctx, destination, disposables, intervals, session) {
    // Airy rustling leaves breeze
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5, 'pink');
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 950;
    bandpass.Q.value = 1.2;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 420;
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.22;

    source.connect(bandpass);
    bandpass.connect(breezeGain);
    breezeGain.connect(destination);
    source.start();
    lfo.start();
    disposables.push(source, bandpass, lfo, lfoGain, breezeGain);

    // Cascading pentatonic bamboo wind-chime clusters
    const chimes = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const playChimeCascade = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i += 1) {
        const startAt = now + i * 0.22;
        const freq = chimes[Math.floor(Math.random() * chimes.length)];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startAt);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(0.065, startAt + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4);

        osc.connect(gain);
        gain.connect(destination);
        osc.start(startAt);
        osc.stop(startAt + 2.5);
      }
    };

    // Expressive two-tone woodland songbird chirp
    const playBird = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      [0, 0.16].forEach((offset, i) => {
        const startAt = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const f0 = i === 0 ? 2250 : 2650;
        osc.frequency.setValueAtTime(f0, startAt);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.28, startAt + 0.06);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.96, startAt + 0.12);

        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(0.042, startAt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.13);

        osc.connect(g);
        g.connect(destination);
        osc.start(startAt);
        osc.stop(startAt + 0.14);
      });
    };

    playChimeCascade();
    intervals.push(setInterval(playChimeCascade, 4200));
    intervals.push(
      setInterval(() => {
        if (Math.random() > 0.35) playBird();
      }, 5200)
    );
  }

  _buildFireplace(ctx, destination, disposables, intervals, session) {
    // Low warm ember rumble kept gentle so crackles & pops stand out
    const base = ctx.createBufferSource();
    base.buffer = createNoiseBuffer(ctx, 5, 'brown');
    base.loop = true;

    const baseFilter = ctx.createBiquadFilter();
    baseFilter.type = 'lowpass';
    baseFilter.frequency.value = 260;

    const baseGain = ctx.createGain();
    baseGain.gain.value = 0.24;

    base.connect(baseFilter);
    baseFilter.connect(baseGain);
    baseGain.connect(destination);
    base.start();
    disposables.push(base, baseFilter, baseGain);

    // Distinct sharp wood pops + dry timber crackles
    const crackleBuffer = createNoiseBuffer(ctx, 0.08, 'pink');
    const playCrackle = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      const burstCount = Math.random() > 0.65 ? 2 : 1;

      for (let i = 0; i < burstCount; i += 1) {
        const startAt = now + i * (0.04 + Math.random() * 0.05);
        const src = ctx.createBufferSource();
        src.buffer = crackleBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1400 + Math.random() * 2900;
        bp.Q.value = 3.2;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(0.22 + Math.random() * 0.18, startAt + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.045);

        src.connect(bp);
        bp.connect(g);
        g.connect(destination);
        src.start(startAt);
        src.stop(startAt + 0.06);
      }

      // Occasional deeper hollow wood pop
      if (Math.random() > 0.72) {
        const popOsc = ctx.createOscillator();
        const popGain = ctx.createGain();
        popOsc.type = 'triangle';
        popOsc.frequency.setValueAtTime(240 + Math.random() * 140, now);
        popOsc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
        popGain.gain.setValueAtTime(0.16, now);
        popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        popOsc.connect(popGain);
        popGain.connect(destination);
        popOsc.start(now);
        popOsc.stop(now + 0.06);
      }
    };

    playCrackle();
    const id = setInterval(() => {
      if (Math.random() > 0.25) playCrackle();
    }, 260);
    intervals.push(id);
  }

  _buildNightCrickets(ctx, destination, disposables, intervals, session) {
    // Whisper-quiet cool night air
    const nightAir = ctx.createBufferSource();
    nightAir.buffer = createNoiseBuffer(ctx, 5, 'pink');
    nightAir.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 620;
    airFilter.Q.value = 0.8;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.06;

    nightAir.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(destination);
    nightAir.start();
    disposables.push(nightAir, airFilter, airGain);

    // Clear rhythmic twin-cricket chorus
    const playCricketChirp = (freqBase = 4200, pulses = 4) => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      for (let i = 0; i < pulses; i += 1) {
        const startAt = now + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqBase + (Math.random() - 0.5) * 60, startAt);

        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(0.068, startAt + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.042);

        osc.connect(g);
        g.connect(destination);
        osc.start(startAt);
        osc.stop(startAt + 0.048);
      }
    };

    // Occasional distant meadow frog croak
    const playFrog = () => {
      if (!this._isSessionAlive(session)) return;
      const now = ctx.currentTime;
      [0, 0.22].forEach((offset) => {
        const startAt = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(290, startAt);
        osc.frequency.exponentialRampToValueAtTime(175, startAt + 0.11);
        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(0.055, startAt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.14);
        osc.connect(g);
        g.connect(destination);
        osc.start(startAt);
        osc.stop(startAt + 0.15);
      });
    };

    playCricketChirp(4180, 4);
    intervals.push(setInterval(() => playCricketChirp(4180, 4), 1350));
    intervals.push(
      setInterval(() => {
        if (Math.random() > 0.25) playCricketChirp(4740, 3);
      }, 1900)
    );
    intervals.push(
      setInterval(() => {
        if (Math.random() > 0.4) playFrog();
      }, 4800)
    );
  }

  _buildAlphaWaves(ctx, destination, disposables) {
    // True 10Hz Alpha amplitude-modulated harmonic shimmer (no muddy noise)
    const pulseBus = ctx.createGain();
    pulseBus.gain.value = 0.09;

    const alphaLfo = ctx.createOscillator();
    alphaLfo.type = 'sine';
    alphaLfo.frequency.value = 10; // 10 Hz Alpha rhythm

    const alphaDepth = ctx.createGain();
    alphaDepth.gain.value = 0.075;
    alphaLfo.connect(alphaDepth);
    alphaDepth.connect(pulseBus.gain);
    pulseBus.connect(destination);
    alphaLfo.start();
    disposables.push(pulseBus, alphaLfo, alphaDepth);

    // Warm harmonic chord carrier pulsing at 10Hz
    [220.0, 329.63, 440.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.value = idx === 0 ? 0.5 : 0.28;
      osc.connect(g);
      g.connect(pulseBus);
      osc.start();
      disposables.push(osc, g);
    });

    // Stereo binaural beat (215Hz Left / 225Hz Right = 10Hz Alpha beat in headphones)
    if (typeof ctx.createStereoPanner === 'function') {
      [
        { freq: 215, pan: -0.75 },
        { freq: 225, pan: 0.75 },
      ].forEach(({ freq, pan }) => {
        const osc = ctx.createOscillator();
        const panner = ctx.createStereoPanner();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        panner.pan.value = pan;
        g.gain.value = 0.06;
        osc.connect(panner);
        panner.connect(g);
        g.connect(destination);
        osc.start();
        disposables.push(osc, panner, g);
      });
    }
  }
}

export const focusMusicEngine = new FocusMusicEngine();
