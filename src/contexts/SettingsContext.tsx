/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from 'react';

interface SettingsState {
  enableAnimations: boolean;
  dataSaver: boolean;
  disableBackgroundVideo: boolean;
  defaultProvider: string;
  hapticFeedback: boolean;
  lowLatency: boolean;
  theme: 'dark' | 'light' | 'system';
  autoRotate: boolean;
  proxyEnabled: boolean;
  miniPlayback: boolean;
}

interface SettingsContextValue {
  settings: SettingsState;
  updateSetting: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
  clearCache: () => void;
  triggerHaptic: (type?: 'light' | 'medium' | 'heavy') => void;
}

const DEFAULT_SETTINGS: SettingsState = {
  enableAnimations: true,
  dataSaver: true,
  disableBackgroundVideo: true,
  defaultProvider: 'all',
  hapticFeedback: true,
  lowLatency: true,
  theme: 'dark',
  autoRotate: true,
  proxyEnabled: true,
  miniPlayback: true,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app-settings');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        } catch (e) {
          console.error('Failed to parse settings', e);
        }
      }
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized || typeof window === 'undefined') return;
    
    localStorage.setItem('app-settings', JSON.stringify(settings));
    
    // Apply animations setting
    if (settings.enableAnimations) {
      document.documentElement.classList.remove('no-animations');
    } else {
      document.documentElement.classList.add('no-animations');
    }

    // Theme application function
    const applyTheme = (theme: 'dark' | 'light' | 'system') => {
      const root = window.document.documentElement;
      root.classList.remove("light", "dark");
      
      let effectiveTheme = theme;
      if (theme === "system") {
        effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
      
      root.classList.add(effectiveTheme);
      root.style.colorScheme = effectiveTheme;
    };

    applyTheme(settings.theme);

    // Listen for system theme changes if theme is set to system
    if (settings.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = () => applyTheme("system");
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, [settings, isInitialized]);

  const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (typeof window === 'undefined' || !settings.hapticFeedback || !window.navigator.vibrate) return;
    
    switch (type) {
      case 'light': window.navigator.vibrate(10); break;
      case 'medium': window.navigator.vibrate(20); break;
      case 'heavy': window.navigator.vibrate(50); break;
    }
  };

  const clearCache = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, clearCache, triggerHaptic }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};
