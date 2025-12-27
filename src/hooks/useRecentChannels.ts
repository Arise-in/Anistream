import type { Channel, StreamAuthType } from '@/lib/m3u-parser';

const RECENT_CHANNELS_KEY = 'anistream_recent_channels';
const MAX_RECENT_CHANNELS = 10;

export interface RecentChannel extends Channel {
  timestamp: number;
}

export const getRecentChannels = (): RecentChannel[] => {
  try {
    const stored = localStorage.getItem(RECENT_CHANNELS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addRecentChannel = (channel: Channel): void => {
  try {
    const recents = getRecentChannels();
    
    // Remove if already exists
    const filtered = recents.filter(r => r.id !== channel.id);
    
    // Add to front with current timestamp and full playback info
    const updated: RecentChannel[] = [
      {
        ...channel,
        timestamp: Date.now(),
      },
      ...filtered,
    ].filter(ch => ch.url && ch.url.length > 0).slice(0, MAX_RECENT_CHANNELS);
    
    localStorage.setItem(RECENT_CHANNELS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save recent channel:', err);
  }
};

export const getRecentChannelIds = (): string[] => {
  return getRecentChannels().map(r => r.id);
};

export const sortChannelsByRecent = (channels: Channel[]): Channel[] => {
  const recentIds = getRecentChannelIds();
  
  if (recentIds.length === 0) return channels;
  
  const recentChannels: Channel[] = [];
  const otherChannels: Channel[] = [];
  
  // Create a map for quick lookup of recent positions
  const recentIndexMap = new Map(recentIds.map((id, index) => [id, index]));
  
  channels.forEach(channel => {
    if (recentIndexMap.has(channel.id)) {
      recentChannels.push(channel);
    } else {
      otherChannels.push(channel);
    }
  });
  
  // Sort recent channels by their order in recentIds (most recent first)
  recentChannels.sort((a, b) => {
    return (recentIndexMap.get(a.id) ?? 0) - (recentIndexMap.get(b.id) ?? 0);
  });
  
  return [...recentChannels, ...otherChannels];
};
