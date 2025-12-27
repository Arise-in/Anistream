/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import type { Channel } from '@/lib/m3u-parser';

interface BackgroundPlayerState {
  isPlaying: boolean;
  channel: Channel | null;
  showOverlay: boolean;
}

interface BackgroundPlayerContextValue {
  state: BackgroundPlayerState;
  setChannel: (channel: Channel | null) => void;
  setPlaying: (playing: boolean) => void;
  showOverlay: () => void;
  hideOverlay: () => void;
  toggleOverlay: () => void;
  playerRef: React.RefObject<HTMLVideoElement | null>;
}

const BackgroundPlayerContext = createContext<BackgroundPlayerContextValue | null>(null);

export const BackgroundPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BackgroundPlayerState>({
    isPlaying: false,
    channel: null,
    showOverlay: false,
  });
  
  const playerRef = useRef<HTMLVideoElement | null>(null);

  const setChannel = useCallback((channel: Channel | null) => {
    setState(prev => ({ ...prev, channel, isPlaying: !!channel }));
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    setState(prev => ({ ...prev, isPlaying: playing }));
  }, []);

  const showOverlay = useCallback(() => {
    setState(prev => ({ ...prev, showOverlay: true }));
  }, []);

  const hideOverlay = useCallback(() => {
    setState(prev => ({ ...prev, showOverlay: false }));
  }, []);

  const toggleOverlay = useCallback(() => {
    setState(prev => ({ ...prev, showOverlay: !prev.showOverlay }));
  }, []);

  return (
    <BackgroundPlayerContext.Provider 
      value={{ 
        state, 
        setChannel, 
        setPlaying, 
        showOverlay, 
        hideOverlay, 
        toggleOverlay,
        playerRef 
      }}
    >
      {children}
    </BackgroundPlayerContext.Provider>
  );
};

export const useBackgroundPlayer = () => {
  const context = useContext(BackgroundPlayerContext);
  if (!context) {
    throw new Error('useBackgroundPlayer must be used within BackgroundPlayerProvider');
  }
  return context;
};
