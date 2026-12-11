import { createContext, useContext } from 'react';

export const FocusMusicContext = createContext({
  isPlaying: false,
  trackId: 'lofi',
  volume: 0.45,
  tracks: [],
  currentTrack: null,
  togglePlay: () => {},
  startMusic: () => {},
  stopMusic: () => {},
  selectTrack: () => {},
  setVolume: () => {},
});

export const useFocusMusic = () => {
  return useContext(FocusMusicContext);
};
