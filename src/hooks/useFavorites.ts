const FAVORITES_KEY = 'anistream_favorites';

export const getFavorites = (): string[] => {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const setFavorites = (favorites: string[]) => {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

export const toggleFavorite = (channelId: string): boolean => {
  const favorites = getFavorites();
  const index = favorites.indexOf(channelId);
  
  if (index > -1) {
    favorites.splice(index, 1);
    setFavorites(favorites);
    return false;
  } else {
    favorites.push(channelId);
    setFavorites(favorites);
    return true;
  }
};

export const isFavorite = (channelId: string): boolean => {
  return getFavorites().includes(channelId);
};
