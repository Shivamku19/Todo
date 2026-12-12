import { useState, useEffect, useCallback } from 'react';
import { FocusMusicContext } from './focus-music-context';
import {
  FOCUS_TRACKS,
  AMBIENT_LAYER_IDS,
  focusMusicEngine,
  getSavedFocusTrack,
  saveFocusTrack,
  getSavedFocusVolume,
  saveFocusVolume,
  getSavedLayerTrack,
  saveLayerTrack,
  getSavedLayerEnabled,
  saveLayerEnabled,
  getSavedLayerVolume,
  saveLayerVolume,
  getSavedAutoPlayPomodoro,
  saveAutoPlayPomodoro,
  clampVolume,
  isValidTrackId,
} from '../utils/focusMusic';

export function FocusMusicProvider({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackId, setTrackId] = useState(() => getSavedFocusTrack());
  const [volume, setVolumeState] = useState(() => getSavedFocusVolume());
  const [layerTrackId, setLayerTrackId] = useState(() => getSavedLayerTrack());
  const [isLayerEnabled, setIsLayerEnabled] = useState(() => getSavedLayerEnabled());
  const [layerVolume, setLayerVolumeState] = useState(() => getSavedLayerVolume());
  const [autoPlayWithPomodoro, setAutoPlayWithPomodoroState] = useState(() =>
    getSavedAutoPlayPomodoro()
  );
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState(0);
  const [sleepRemainingSeconds, setSleepRemainingSeconds] = useState(0);

  useEffect(() => {
    return () => {
      focusMusicEngine.stop(true);
    };
  }, []);

  const stopMusic = useCallback(() => {
    focusMusicEngine.stop(false);
    setIsPlaying(false);
    setSleepRemainingSeconds(0);
    setSleepTimerMinutes(0);
  }, []);

  useEffect(() => {
    if (!isPlaying || sleepTimerMinutes <= 0) return undefined;

    const timer = setInterval(() => {
      setSleepRemainingSeconds((prev) => {
        if (prev <= 1) {
          focusMusicEngine.stop(false);
          setIsPlaying(false);
          setSleepTimerMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, sleepTimerMinutes]);

  const startMusic = useCallback(
    (overrideTrackId) => {
      const targetTrack = overrideTrackId && isValidTrackId(overrideTrackId) ? overrideTrackId : trackId;
      if (overrideTrackId && isValidTrackId(overrideTrackId)) {
        setTrackId(overrideTrackId);
        saveFocusTrack(overrideTrackId);
      }
      const started = focusMusicEngine.start(targetTrack, volume);
      if (started && isLayerEnabled && layerTrackId !== targetTrack) {
        focusMusicEngine.startLayer(layerTrackId, layerVolume);
      }
      setIsPlaying(Boolean(started));
    },
    [trackId, volume, isLayerEnabled, layerTrackId, layerVolume]
  );

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  }, [isPlaying, startMusic, stopMusic]);

  const selectTrack = useCallback(
    (nextTrackId) => {
      if (!isValidTrackId(nextTrackId)) return;
      setTrackId(nextTrackId);
      saveFocusTrack(nextTrackId);
      if (isPlaying) {
        focusMusicEngine.start(nextTrackId, volume);
        if (isLayerEnabled && layerTrackId !== nextTrackId) {
          focusMusicEngine.startLayer(layerTrackId, layerVolume);
        } else if (layerTrackId === nextTrackId) {
          focusMusicEngine.stopLayer(true);
        }
      }
    },
    [isPlaying, volume, isLayerEnabled, layerTrackId, layerVolume]
  );

  const nextTrack = useCallback(() => {
    const idx = FOCUS_TRACKS.findIndex((t) => t.id === trackId);
    const next = FOCUS_TRACKS[(idx + 1) % FOCUS_TRACKS.length];
    if (next) {
      selectTrack(next.id);
    }
  }, [trackId, selectTrack]);

  const setVolume = useCallback((nextVolume) => {
    const safeVol = clampVolume(nextVolume);
    setVolumeState(safeVol);
    saveFocusVolume(safeVol);
    focusMusicEngine.setVolume(safeVol);
  }, []);

  const toggleLayer = useCallback(() => {
    const nextEnabled = !isLayerEnabled;
    setIsLayerEnabled(nextEnabled);
    saveLayerEnabled(nextEnabled);
    if (isPlaying) {
      if (nextEnabled && layerTrackId !== trackId) {
        focusMusicEngine.startLayer(layerTrackId, layerVolume);
      } else {
        focusMusicEngine.stopLayer(false);
      }
    }
  }, [isLayerEnabled, isPlaying, layerTrackId, layerVolume, trackId]);

  const selectLayerTrack = useCallback(
    (nextLayerId) => {
      if (!AMBIENT_LAYER_IDS.includes(nextLayerId)) return;
      setLayerTrackId(nextLayerId);
      saveLayerTrack(nextLayerId);
      if (isPlaying && isLayerEnabled && nextLayerId !== trackId) {
        focusMusicEngine.startLayer(nextLayerId, layerVolume);
      }
    },
    [isPlaying, isLayerEnabled, layerVolume, trackId]
  );

  const setLayerVolume = useCallback((nextVol) => {
    const safeVol = clampVolume(nextVol);
    setLayerVolumeState(safeVol);
    saveLayerVolume(safeVol);
    focusMusicEngine.setLayerVolume(safeVol);
  }, []);

  const setSleepTimer = useCallback(
    (minutes) => {
      const safeMins = Number(minutes) || 0;
      setSleepTimerMinutes(safeMins);
      setSleepRemainingSeconds(safeMins > 0 ? safeMins * 60 : 0);
      if (safeMins > 0 && !isPlaying) {
        startMusic();
      }
    },
    [isPlaying, startMusic]
  );

  const setAutoPlayWithPomodoro = useCallback((enabled) => {
    const nextVal = Boolean(enabled);
    setAutoPlayWithPomodoroState(nextVal);
    saveAutoPlayPomodoro(nextVal);
  }, []);

  const currentTrack = FOCUS_TRACKS.find((t) => t.id === trackId) || FOCUS_TRACKS[0];
  const layerTracks = FOCUS_TRACKS.filter((t) => AMBIENT_LAYER_IDS.includes(t.id));

  return (
    <FocusMusicContext.Provider
      value={{
        isPlaying,
        trackId,
        volume,
        tracks: FOCUS_TRACKS,
        currentTrack,
        layerTracks,
        layerTrackId,
        isLayerEnabled,
        layerVolume,
        autoPlayWithPomodoro,
        sleepTimerMinutes,
        sleepRemainingSeconds,
        togglePlay,
        startMusic,
        stopMusic,
        selectTrack,
        nextTrack,
        setVolume,
        toggleLayer,
        selectLayerTrack,
        setLayerVolume,
        setAutoPlayWithPomodoro,
        setSleepTimer,
      }}
    >
      {children}
    </FocusMusicContext.Provider>
  );
}
