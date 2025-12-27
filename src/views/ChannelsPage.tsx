'use client';

import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, WifiOff, RefreshCw, Star, Tv, Play, LayoutGrid, Search, Clock, Smartphone, Satellite, Waves, Zap, Monitor, PlayCircle, Globe, Flame, Antenna } from 'lucide-react';
import { Virtuoso, VirtuosoGrid, type VirtuosoHandle, type VirtuosoGridHandle } from 'react-virtuoso';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import CategoryFilter from '@/components/CategoryFilter';
import ChannelCard from '@/components/ChannelCard';
import ChannelListItem from '@/components/ChannelListItem';
import ChannelCompactCard from '@/components/ChannelCompactCard';
import AnimeCard from '@/components/AnimeCard';
import LayoutSelector, { type LayoutType } from '@/components/LayoutSelector';
import VoiceSearchButton from '@/components/VoiceSearchButton';
import { LoadingList } from '@/components/LoadingStates';
import { fetchM3U, fetchAnimeData, getChannelGroups, PROVIDERS, type Channel, formatChannelNumber } from '@/lib/m3u-parser';
import { setLastProvider, clearLastProvider } from '@/hooks/useLastProvider';
import { getFavorites, toggleFavorite } from '@/hooks/useFavorites';
import { useOrientation } from '@/hooks/useOrientation';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { addRecentChannel, sortChannelsByRecent, getRecentChannels } from '@/hooks/useRecentChannels';
import { toast } from 'sonner';
import { useTVNavigation, focusFirstElement } from '@/hooks/useTVNavigation';
import { useLongPress } from '@/hooks/useLongPress';
import { SEO } from '@/components/SEO';

const LAYOUT_STORAGE_KEY = 'anistream_channel_layout';

const iconMap: Record<string, React.ElementType> = {
  Smartphone,
  Star,
  Satellite,
  Waves,
  Zap,
  Monitor,
  PlayCircle,
  Globe,
  Flame,
  Antenna,
  Tv
};

const RecentChannelItem = ({ channel, onSelect, onToggleFavorite, isFavorite }: { 
  channel: Channel, 
  onSelect: (c: Channel) => void,
  onToggleFavorite: (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent, id: string) => void,
  isFavorite: boolean
}) => {
  const longPressProps = useLongPress({
    onLongPress: (e) => onToggleFavorite(e, channel.id),
    onClick: () => onSelect(channel),
    threshold: 600
  });

  return (
    <motion.div
      {...longPressProps}
      tabIndex={0}
      className={`
        flex-shrink-0 w-32 sm:w-40 snap-start cursor-pointer group 
        focus:outline-none outline-none text-left
        transition-all duration-300 tv-focusable
        ${longPressProps.className}
      `}
      data-section="recents"
    >
      <div className="aspect-video rounded-lg sm:rounded-xl bg-white/5 border border-white/10 overflow-hidden relative group-hover:border-primary/40 transition-all duration-300">
        {channel.logo ? (
          <img src={channel.logo} alt="" className="w-full h-full object-contain p-3 sm:p-4 group-hover:scale-110 group-focus:scale-110 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/5">
            <Tv className="w-6 h-6 sm:w-8 sm:h-8 text-primary/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity flex items-center justify-center">
          <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white fill-current" />
        </div>
        {isFavorite && (
          <div className="absolute top-1 right-1 text-yellow-500 drop-shadow-md">
            <Star className="w-3 h-3 fill-current" />
          </div>
        )}
      </div>
      <p className="mt-1.5 sm:mt-2 text-[8px] sm:text-[10px] font-bold text-muted-foreground group-hover:text-primary group-focus:text-primary transition-colors truncate text-center uppercase tracking-wider px-1 sm:px-2">
        {channel.name}
      </p>
    </motion.div>
  );
};

export default function ChannelsPage({ providerId: propProviderId }: { providerId?: string } = {}) {
  const router = useRouter();
  const { state: playerState } = useBackgroundPlayer();
  
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [layout, setLayout] = useState<LayoutType>('grid');
  const [isLayoutLoaded, setIsLayoutLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (saved) {
      setLayout(saved as LayoutType);
    }
    setIsLayoutLoaded(true);
  }, []);

  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  
  const providerId = propProviderId;
  const provider = PROVIDERS.find(p => p.id === providerId);

  useTVNavigation();

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  useEffect(() => {
    if (providerId) {
      setLastProvider(providerId);
    }
  }, [providerId]);

  useEffect(() => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, layout);
  }, [layout]);

  const isAnimeProvider = provider?.type === 'anime';

  useEffect(() => {
    if (!providerId) return;

    const loadChannels = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let data: Channel[] = [];
        if (isAnimeProvider) {
          const animeData = await fetchAnimeData();
          data = animeData.map(anime => ({
            id: anime.aid,
            name: anime.name,
            logo: anime.poster,
            group: 'Anime',
            url: `https://aniflix.in/anime/info/${anime.aid}`,
            provider: providerId,
            isProtected: false,
            authType: 'none'
          }));
        } else {
          data = await fetchM3U(providerId);
        }
        setChannels(data);
      } catch (err) {
        console.error('Failed to load channels:', err);
        const message = err instanceof Error ? err.message : 'Failed to load list. Please try again.';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadChannels();
  }, [providerId, isAnimeProvider]);

  const categories = useMemo(() => getChannelGroups(channels), [channels]);

  const filteredChannels = useMemo(() => {
    const filtered = channels.filter(channel => {
      const matchesSearch = searchQuery === '' || 
        channel.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === '' || 
        channel.group === selectedCategory;
      const matchesFavorite = !showFavoritesOnly || favorites.includes(channel.id);
      return matchesSearch && matchesCategory && matchesFavorite;
    });
    
    return sortChannelsByRecent(filtered);
  }, [channels, searchQuery, selectedCategory, showFavoritesOnly, favorites]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement as HTMLElement;
      if (!activeElement || !activeElement.classList.contains('tv-focusable')) return;
      
      const section = activeElement.getAttribute('data-section');
      
      if (section === 'categories' && e.key === 'ArrowDown') {
        const categoriesElements = Array.from(document.querySelectorAll('[data-section="categories"]'));
        const activeRect = activeElement.getBoundingClientRect();
        
        const hasBelow = categoriesElements.some(cat => {
          const rect = cat.getBoundingClientRect();
          return rect.top > activeRect.bottom - 5;
        });

        if (!hasBelow) {
          const recents = document.querySelector('[data-section="recents"]') as HTMLElement;
          const list = document.querySelector('[data-section="list"]') as HTMLElement;
          
          if (recents) {
            e.preventDefault();
            recents.focus();
            return;
          } else if (list) {
            e.preventDefault();
            list.focus();
            return;
          }
        }
      }

      if (section !== 'list') {
        if (section === 'recents' && e.key === 'ArrowDown') {
          const listFirstItem = document.querySelector('[data-section="list"]') as HTMLElement;
          if (listFirstItem) {
            e.preventDefault();
            listFirstItem.focus();
            return;
          }
        }

        if (section === 'recents' && e.key === 'ArrowUp') {
          const categoriesEls = Array.from(document.querySelectorAll('[data-section="categories"]'));
          const lastCategory = categoriesEls[categoriesEls.length - 1] as HTMLElement;
          if (lastCategory) {
            e.preventDefault();
            lastCategory.focus();
            return;
          }
        }
        
        return;
      }

      const index = parseInt(activeElement.getAttribute('data-index') || '-1');
      if (index === -1) return;

      if (e.key === 'ArrowUp') {
        let topRowColumns = 1;
        const width = window.innerWidth;
        if (layout === 'grid') topRowColumns = width >= 1280 ? 3 : 2;
        else if (isAnimeProvider) {
          if (width >= 1536) topRowColumns = 7;
          else if (width >= 1280) topRowColumns = 6;
          else if (width >= 1024) topRowColumns = 5;
          else if (width >= 768) topRowColumns = 4;
          else if (width >= 640) topRowColumns = 3;
          else topRowColumns = 2;
        } else if (layout === 'compact') {
          if (width >= 1024) topRowColumns = 8;
          else if (width >= 768) topRowColumns = 6;
          else if (width >= 640) topRowColumns = 4;
          else topRowColumns = 3;
        }

        if (index < topRowColumns) {
          const recents = document.querySelector('[data-section="recents"]') as HTMLElement;
          const categoriesEls = Array.from(document.querySelectorAll('[data-section="categories"]'));
          const lastCategory = categoriesEls[categoriesEls.length - 1] as HTMLElement;

          if (recents) {
            e.preventDefault();
            recents.focus();
            return;
          } else if (lastCategory) {
            e.preventDefault();
            lastCategory.focus();
            return;
          }
        }
      }

      let nextIndex = -1;
      let columns = 1;
      const w = window.innerWidth;
      
      if (layout === 'grid') {
        columns = w >= 1280 ? 3 : 2;
      } else if (isAnimeProvider) {
        if (w >= 1536) columns = 7;
        else if (w >= 1280) columns = 6;
        else if (w >= 1024) columns = 5;
        else if (w >= 768) columns = 4;
        else if (w >= 640) columns = 3;
        else columns = 2;
      } else if (layout === 'compact') {
        if (w >= 1024) columns = 8;
        else if (w >= 768) columns = 6;
        else if (w >= 640) columns = 4;
        else columns = 3;
      }

      if (e.key === 'ArrowDown') nextIndex = index + columns;
      else if (e.key === 'ArrowUp') nextIndex = index - columns;
      else if (e.key === 'ArrowRight') nextIndex = index + 1;
      else if (e.key === 'ArrowLeft') nextIndex = index - 1;

      if (nextIndex >= 0 && nextIndex < filteredChannels.length) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setFocusedIndex(nextIndex);
        
        virtuosoRef.current?.scrollToIndex({ index: nextIndex, align: 'center', behavior: 'smooth' });
        
        let attempts = 0;
        const focusInterval = setInterval(() => {
          const nextEl = document.querySelector(`[data-index="${nextIndex}"][data-section="list"]`) as HTMLElement;
          if (nextEl) {
            nextEl.focus();
            document.querySelectorAll('.tv-focused').forEach(el => el.classList.remove('tv-focused'));
            nextEl.classList.add('tv-focused');
            clearInterval(focusInterval);
          }
          if (++attempts > 10) clearInterval(focusInterval);
        }, 30);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [filteredChannels.length, layout, isAnimeProvider]);

  useEffect(() => {
    const timer = setTimeout(() => {
      focusFirstElement();
    }, 500);
    return () => clearTimeout(timer);
  }, [providerId]);

  const handleChannelSelect = useCallback((channel: Channel) => {
    if (isAnimeProvider) {
      window.location.href = `https://aniflix.in/anime/info/${channel.id}`;
      return;
    }
    addRecentChannel(channel);
    router.push(`/player/${encodeURIComponent(channel.id)}`);
  }, [router, isAnimeProvider]);

  const handleVoiceResult = useCallback((transcript: string) => {
    setSearchQuery(transcript);
  }, []);

  const handleToggleFavorite = useCallback((e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent, channelId: string) => {
    e.stopPropagation();
    const isNowFavorite = toggleFavorite(channelId);
    setFavorites(getFavorites());
    toast.success(isNowFavorite ? 'Added to favorites' : 'Removed from favorites');
  }, []);

  const handleChangeProvider = () => {
    clearLastProvider();
    router.push('/');
  };

  const recentChannels = useMemo(() => {
    const recents = getRecentChannels();
    return channels.filter(c => recents.some(r => r.id === c.id))
      .sort((a, b) => {
        const aIdx = recents.findIndex(r => r.id === a.id);
        const bIdx = recents.findIndex(r => r.id === b.id);
        return aIdx - bIdx;
      }).slice(0, 8);
  }, [channels]);

  const renderVirtualizedList = () => {
    if (layout === 'list') {
      return (
        <Virtuoso
          ref={virtuosoRef}
          style={{ height: 'calc(100vh - 400px)', minHeight: '500px' }}
          data={filteredChannels}
          totalCount={filteredChannels.length}
          itemContent={(index, channel) => (
            <div className="pb-3 px-2">
              <ChannelListItem
                channel={channel}
                index={index}
                onClick={() => handleChannelSelect(channel)}
                isFavorite={favorites.includes(channel.id)}
                onToggleFavorite={(e) => handleToggleFavorite(e, channel.id)}
              />
            </div>
          )}
        />
      );
    }

    const gridConfig = isAnimeProvider
      ? {
          listClassName: 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 sm:gap-3',
          itemClassName: ''
        }
      : layout === 'grid' 
        ? { 
            listClassName: 'grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-3',
            itemClassName: ''
          }
        : { 
            listClassName: 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3',
            itemClassName: ''
          };

    return (
      <VirtuosoGrid
        ref={virtuosoRef}
        style={{ height: 'calc(100vh - 400px)', minHeight: '600px' }}
        data={filteredChannels}
        totalCount={filteredChannels.length}
        listClassName={gridConfig.listClassName}
        itemContent={(index, channel) => (
          <div className="p-0.5 sm:p-1">
            {isAnimeProvider ? (
              <AnimeCard
                channel={channel}
                index={index}
                onClick={() => handleChannelSelect(channel)}
                isFavorite={favorites.includes(channel.id)}
                onToggleFavorite={(e) => handleToggleFavorite(e, channel.id)}
              />
            ) : layout === 'grid' ? (
              <ChannelCard
                channel={channel}
                index={index}
                onClick={() => handleChannelSelect(channel)}
                isFavorite={favorites.includes(channel.id)}
                onToggleFavorite={(e) => handleToggleFavorite(e, channel.id)}
              />
            ) : (
              <ChannelCompactCard
                channel={channel}
                index={index}
                onClick={() => handleChannelSelect(channel)}
                isFavorite={favorites.includes(channel.id)}
                onToggleFavorite={(e) => handleToggleFavorite(e, channel.id)}
              />
            )}
          </div>
        )}
      />
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`min-h-screen transition-all duration-300 bg-background ${playerState.showOverlay ? 'player-overlay' : ''}`}
    >
      <SEO 
        title={provider?.displayName || 'Channels'} 
        description={`Browse live TV channels from ${provider?.displayName || 'your provider'}. ${filteredChannels.length} streams available.`}
      />
      <Header />

      <main className="w-full py-2 sm:py-4 px-2 sm:px-4 lg:px-6">
        <section className="mx-0 mb-4 sm:mb-6 bg-white/5 border border-white/5 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 relative overflow-hidden">
          <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 ${provider?.id === 'aniflix' ? 'bg-red-500/10 border-red-500/20' : ''}`}>
                {(() => {
                  const IconComponent = provider?.lucideIcon ? iconMap[provider.lucideIcon] || Tv : Tv;
                  return <IconComponent className={`w-5 h-5 sm:w-7 sm:h-7 ${provider?.id === 'aniflix' ? 'text-red-500' : 'text-primary'}`} />;
                })()}
              </div>
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-x-2 gap-y-0.5">
                <h1 className="text-base sm:text-2xl font-black tracking-tight text-foreground truncate">{provider?.displayName || providerId}</h1>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="flex items-center gap-1 px-1 py-0.5 rounded-full bg-primary/10 text-primary text-[6px] sm:text-[9px] font-black uppercase tracking-widest border border-primary/10">
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-primary rounded-full animate-pulse" />
                    {isAnimeProvider ? 'Anime' : 'Live'}
                  </span>
                  <p className="text-[7px] sm:text-[10px] text-muted-foreground font-bold uppercase tracking-wider truncate">
                    {loading ? 'Syncing...' : `${filteredChannels.length} Streams`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={handleChangeProvider}
                className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg bg-primary text-primary-foreground font-black shadow-lg hover:scale-[1.02] transition-all duration-300 text-[8px] sm:text-[10px] uppercase tracking-widest tv-focusable"
                data-section="controls"
              >
                <Tv className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Switch Provider</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
            <div className="lg:col-span-8">
              <div className="flex items-center bg-white/5 rounded-xl sm:rounded-2xl p-1 sm:p-1.5 border border-white/5 focus-within:bg-white/10 focus-within:border-primary/40 transition-all duration-300">
                <SearchBar 
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onVoiceResult={handleVoiceResult}
                  placeholder="Search streams..."
                  className="flex-1"
                />
                <div className="flex items-center gap-1 sm:gap-2 px-1 sm:px-2">
                  <button
                    onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                    className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-300 tv-focusable ${
                      showFavoritesOnly 
                        ? 'bg-yellow-500 text-black shadow-glow-yellow' 
                        : 'bg-white/5 text-muted-foreground hover:bg-white/10'
                    }`}
                    data-section="controls"
                  >
                    <Star className={`w-4 h-4 sm:w-5 sm:h-5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4">
              <div className="h-full py-2.5 sm:py-0 bg-white/5 rounded-xl sm:rounded-2xl border border-white/5 flex items-center justify-between px-4 sm:px-6">
                <span className="text-[9px] sm:text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">View</span>
                <LayoutSelector layout={layout} onChange={setLayout} />
              </div>
            </div>
          </div>

          {categories.length > 1 && (
            <div className="mt-6 pt-6 sm:mt-8 sm:pt-8 border-t border-white/5">
              <div className="flex items-center gap-2 mb-3 sm:mb-4">
                <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.2em] sm:tracking-[0.3em]">Categories</span>
              </div>
              <CategoryFilter
                categories={categories}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />
            </div>
          )}
        </section>

        <AnimatePresence>
          {!loading && recentChannels.length > 0 && !searchQuery && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <Clock className="w-4 h-4 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground/60">Recently Watched</h2>
              </div>
              <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-none snap-x mask-fade-right px-4 touch-pan-x overscroll-contain">
                {recentChannels.map((channel) => (
                  <RecentChannelItem
                    key={`recent-${channel.id}`}
                    channel={channel}
                    onSelect={handleChannelSelect}
                    onToggleFavorite={handleToggleFavorite}
                    isFavorite={favorites.includes(channel.id)}
                  />
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="relative min-h-[400px] mx-2 sm:mx-4 lg:mx-6 pb-10" id="channel-list-container">
          {loading ? (
            <LoadingList count={12} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
                <WifiOff className="w-10 h-10 text-destructive" />
              </div>
              <h2 className="text-2xl font-black mb-3">{error}</h2>
              <button onClick={() => typeof window !== 'undefined' && window.location.reload()} className="px-10 py-4 bg-destructive text-white font-bold rounded-2xl uppercase tracking-widest text-xs tv-focusable" data-section="controls">Retry Now</button>
            </div>
          ) : filteredChannels.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-40">
              <Search className="w-12 h-12 mb-4" />
              <p className="text-xl font-bold">No streams found</p>
            </div>
          ) : (
            renderVirtualizedList()
          )}
        </div>
      </main>
    </motion.div>
  );
}
