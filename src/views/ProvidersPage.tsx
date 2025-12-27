'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Clock, Tv } from 'lucide-react';
import Header from '@/components/Header';
import ProviderCard from '@/components/ProviderCard';
import InstallPrompt from '@/components/InstallPrompt';
import MiniVideoPlayer from '@/components/MiniVideoPlayer';
import { PROVIDERS, fetchM3U, checkProviderStatus, type Channel } from '@/lib/m3u-parser';
import { getLastProvider } from '@/hooks/useLastProvider';
import { useTVNavigation, focusFirstElement } from '@/hooks/useTVNavigation';
import { useOrientation } from '@/hooks/useOrientation';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { getRecentChannels } from '@/hooks/useRecentChannels';
import { useSettings } from '@/contexts/SettingsContext';

import { SEO } from '@/components/SEO';

const ProvidersPage: React.FC = () => {
  const router = useRouter();
  const { state: playerState } = useBackgroundPlayer();
  const { settings } = useSettings();
  const recentChannels = useMemo(() => getRecentChannels(), []);
  const [isExpanding, setIsExpanding] = useState(false);
  const [providerStatuses, setProviderStatuses] = useState<Record<string, 'working' | 'not-working' | 'checking'>>({});

  // Check provider statuses on mount
  useEffect(() => {
    const checkAll = async () => {
      // Initialize all as checking
      const initial: Record<string, 'working' | 'not-working' | 'checking'> = {};
      PROVIDERS.forEach(p => initial[p.id] = 'checking');
      setProviderStatuses(initial);

      // Check each provider
      PROVIDERS.forEach(async (p) => {
        const isWorking = await checkProviderStatus(p.id);
        setProviderStatuses(prev => ({
          ...prev,
          [p.id]: isWorking ? 'working' : 'not-working'
        }));
      });
    };
    checkAll();
  }, []);

  // Lock orientation to portrait for the main app
  useOrientation('portrait');

  // Auto-redirect to last used provider - Optimized for instant navigation
  useEffect(() => {
    const lastProvider = getLastProvider();
    if (lastProvider && PROVIDERS.some(p => p.id === lastProvider)) {
      // Small delay to ensure state/routing is ready, but keep it feeling "instant"
      const redirectTimer = setTimeout(() => {
        router.replace(`/channels/${lastProvider}`);
      }, 10);
      return () => clearTimeout(redirectTimer);
    }
  }, [router]);

  // Focus first focusable element on mount
  useEffect(() => {
    const timer = setTimeout(() => focusFirstElement(), 100);
    return () => clearTimeout(timer);
  }, []);

  // TV navigation
  useTVNavigation({
    enabled: true,
  });

  const handleProviderSelect = (providerId: string) => {
    router.push(`/channels/${providerId}`);
  };

  const lastChannel = useMemo(() => {
    const validChannels = recentChannels.filter(ch => ch.url && ch.url.trim() !== "");
    return validChannels.length > 0 ? validChannels[0] : null;
  }, [recentChannels]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`min-h-screen bg-background text-foreground transition-all duration-300 ${playerState.showOverlay ? 'player-overlay' : ''}`}
    >
      <SEO 
        title="Home" 
        description="Anistream - Premium IPTV streaming experience. Choose your live TV or Anime provider and start watching instantly." 
      />
      <Header />
      
      <main className="container mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
        {/* Continue Watching / Last Channel Tile */}
        <AnimatePresence>
          {lastChannel && (
            <motion.section 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <Clock className="w-4 h-4 text-primary" />
                <h2 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-muted-foreground/60">Continue Watching</h2>
              </div>
              
              <div className="relative">
                <motion.div
                  layoutId={settings.miniPlayback ? "player-container" : undefined}
                  className={`tv-focusable cursor-pointer group relative w-full sm:w-[400px] aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-secondary border border-border hover:border-primary/50 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:scale-[1.02] ${isExpanding ? 'scale-[2] z-50 opacity-0' : ''}`}
                  tabIndex={0}
                  onClick={() => {
                    if (settings.miniPlayback) {
                      setIsExpanding(true);
                      setTimeout(() => {
                        router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                      }, 300);
                    } else {
                      router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (settings.miniPlayback) {
                        setIsExpanding(true);
                        setTimeout(() => {
                          router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                        }, 300);
                      } else {
                        router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                      }
                    }
                  }}
                >
                  {settings.miniPlayback ? (
                    <MiniVideoPlayer 
                      channel={lastChannel as Channel} 
                      onClick={() => {
                        setIsExpanding(true);
                        setTimeout(() => {
                          router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                        }, 300);
                      }} 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary/50 group-hover:bg-secondary/80 transition-colors">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Play className="w-8 h-8 text-primary fill-primary" />
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Grid Header */}
        <div className="flex items-center gap-3 mb-8 px-4 sm:px-0">
          <div className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_20px_rgba(var(--primary),0.5)]" />
          <h2 className="text-2xl font-bold tracking-tight">Streaming Providers</h2>
        </div>
        
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8 px-4 sm:px-0">
          {PROVIDERS.map((provider) => (
              <div 
                key={provider.id} 
                onClick={() => router.push(`/channels/${provider.id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    router.push(`/channels/${provider.id}`);
                  }
                }}
                tabIndex={0}
                className="tv-focusable cursor-pointer outline-none"
              >
                <ProviderCard 
                  provider={provider} 
                  index={0} 
                  status={providerStatuses[provider.id]}
                  onClick={() => router.push(`/channels/${provider.id}`)} 
                />
              </div>

          ))}
        </div>
      </main>
    </motion.div>
  );
};

export default ProvidersPage;