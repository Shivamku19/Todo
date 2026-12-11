import { useState, useEffect, useCallback } from 'react';
import { FocusMusicContext } from './focus-music-context';
import {
  FOCUS_TRACKS,
  focusMusicEngine,
  getSavedFocusTrack,
  saveFocusTrack,
  getSavedFocusVolume,
  saveFocusVolume,
  clampVolume,
  isValidTrackId,
} from '../utils/focusMusic';

export function FocusMusicProvider({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackId, setTrackId] = useState(() => getSavedFocusTrack());
  const [volume, setVolumeState] = useState(() => getSavedFocusVolume());

  useEffect(() => {
    return () => {
      focusMusicEngine.stop(true);
    };
  }, []);

  const startMusic = useCallback(
    (overrideTrackId) => {
      const targetTrack = overrideTrackId && isValidTrackId(overrideTrackId) ? overrideTrackId : trackId;
      if (overrideTrackId && isValidTrackId(overrideTrackId)) {
        setTrackId(overrideTrackId);
        saveFocusTrack(overrideTrackId);
      }
      const started = focusMusicEngine.start(targetTrack, volume);
      setIsPlaying(Boolean(started));
    },
    [trackId, volume]
  );

  const stopMusic = useCallback(() => {
    focusMusicEngine.stop(false);
    setIsPlaying(false);
  }, []);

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
      }
    },
    [isPlaying, volume]
  );

  const setVolume = useCallback((nextVolume) => {
    const safeVol = clampVolume(nextVolume);
    setVolumeState(safeVol);
    saveFocusVolume(safeVol);
    focusMusicEngine.setVolume(safeVol);
  }, []);

  const currentTrack = FOCUS_TRACKS.find((t) => t.id === trackId) || FOCUS_TRACKS[0];

  return (
    <FocusMusicContext.Provider
      value={{
        isPlaying,
        trackId,
        volume,
        tracks: FOCUS_TRACKS,
        currentTrack,
        togglePlay,
        startMusic,
        stopMusic,
        selectTrack,
        setVolume,
      }}
    >
      {children}
    </FocusMusicContext.Provider>
  );
}
