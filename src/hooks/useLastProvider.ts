import { useState, useEffect } from 'react';

const LAST_PROVIDER_KEY = 'anistream_last_provider';

export const clearLastProvider = () => {
  localStorage.removeItem(LAST_PROVIDER_KEY);
};

export function useLastProvider() {
  const [lastProvider, setLastProviderState] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(LAST_PROVIDER_KEY);
    }
    return null;
  });

  const setLastProvider = (providerId: string) => {
    localStorage.setItem(LAST_PROVIDER_KEY, providerId);
    setLastProviderState(providerId);
  };

  const clearLastProvider = () => {
    localStorage.removeItem(LAST_PROVIDER_KEY);
    setLastProviderState(null);
  };

  return { lastProvider, setLastProvider, clearLastProvider };
}

export function getLastProvider(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(LAST_PROVIDER_KEY);
  }
  return null;
}

export function setLastProvider(providerId: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LAST_PROVIDER_KEY, providerId);
  }
}
