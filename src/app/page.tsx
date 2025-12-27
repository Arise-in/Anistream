'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Clock, Tv } from 'lucide-react';
import Header from '@/components/Header';
import ProviderCard from '@/components/ProviderCard';
import InstallPrompt from '@/components/InstallPrompt';
import { PROVIDERS, checkProviderStatus } from '@/lib/m3u-parser';
import dynamic from "next/dynamic";

const MiniVideoPlayer = dynamic(() => import('@/components/MiniVideoPlayer'), { ssr: false });

import { getLastProvider } from '@/hooks/useLastProvider';
import { useTVNavigation, focusFirstElement } from '@/hooks/useTVNavigation';
import { useOrientation } from '@/hooks/useOrientation';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { getRecentChannels, type RecentChannel } from '@/hooks/useRecentChannels';
import { useSettings } from '@/contexts/SettingsContext';
import { SEO } from '@/components/SEO';
import { useUserTracking } from '@/hooks/useUserTracking';
import type { Channel } from '@/lib/m3u-parser';

function UserStats() {
  const { totalRegistered, liveViewers } = useUserTracking();
  
  return (
    <div className="mt-16 pt-12 border-t border-border/30 flex flex-col items-center">
      <div className="grid grid-cols-2 gap-12 sm:gap-24">
        <div className="text-center">
          <motion.p 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-3xl sm:text-5xl font-black text-primary mb-2 drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]"
          >
            {totalRegistered}
          </motion.p>
          <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
            Total Registered
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
            <motion.p 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-3xl sm:text-5xl font-black text-white"
            >
              {liveViewers}
            </motion.p>
          </div>
          <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
            Live Viewers
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const { state: playerState } = useBackgroundPlayer();
  const { settings } = useSettings();
  const [recentChannels, setRecentChannels] = useState<RecentChannel[]>([]);
  const [isExpanding, setIsExpanding] = useState(false);
  const [providerStatuses, setProviderStatuses] = useState<Record<string, 'working' | 'not-working' | 'checking'>>({});

  useEffect(() => {
    setRecentChannels(getRecentChannels());
    
    // Check provider statuses
    const checkStatuses = async () => {
      const statuses: Record<string, 'working' | 'not-working' | 'checking'> = {};
      
      // Initialize with checking
      PROVIDERS.forEach(p => {
        statuses[p.id] = 'checking';
      });
      setProviderStatuses({ ...statuses });

      // Check in parallel
      await Promise.all(PROVIDERS.map(async (p) => {
        const isWorking = await checkProviderStatus(p.id);
        setProviderStatuses(prev => ({
          ...prev,
          [p.id]: isWorking ? 'working' : 'not-working'
        }));
      }));
    };

    checkStatuses();
  }, []);

  // Lock orientation to portrait for the main app
  useOrientation('portrait');

  // Auto-redirect to last used provider
  useEffect(() => {
    const lastProvider = getLastProvider();
    if (lastProvider && PROVIDERS.some(p => p.id === lastProvider)) {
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
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (settings.miniPlayback) setIsExpanding(true);
                            setTimeout(() => {
                              router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                            }, settings.miniPlayback ? 300 : 0);
                          }
                        }}
                      >
                        {settings.miniPlayback ? (
                          <MiniVideoPlayer 
                            channel={lastChannel} 
                            onClick={() => {
                              setIsExpanding(true);
                              setTimeout(() => {
                                router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                              }, 300);
                            }} 
                          />
                        ) : (
                          <div 
                            onClick={() => {
                              router.push(`/player/${encodeURIComponent(lastChannel.id)}`);
                            }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                            
                              {lastChannel.logo && (
                                <div className="absolute inset-0 opacity-20 grayscale group-hover:grayscale-0 group-hover:opacity-30 transition-all duration-700 z-0 group-hover:z-[15]">
                                  <img src={lastChannel.logo} alt="" className="w-full h-full object-cover blur-xl scale-110" />
                                </div>
                              )}


                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
                                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-primary flex items-center justify-center shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-300 z-10">
                                  <Play className="w-4 h-4 sm:w-6 sm:h-6 text-primary-foreground fill-current translate-x-0.5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                    <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black via-black/70 to-transparent opacity-100 z-20 pointer-events-none transition-opacity duration-300" />

                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-left flex items-end justify-between pointer-events-none z-40">
                      <div className="relative min-w-0">
                        <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-1 sm:mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Continue Watching</p>
                        <h3 className="text-lg sm:text-2xl font-bold truncate leading-tight tracking-tight max-w-[200px] sm:max-w-[280px] text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]">{lastChannel.name}</h3>
                      </div>
                      {lastChannel.logo && (
                        <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-white/5 p-2 sm:p-3 backdrop-blur-xl border border-white/10 relative flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.5)] shrink-0">
                          <img src={lastChannel.logo} alt="" className="w-full h-full object-contain filter drop-shadow-lg" />
                        </div>
                      )}
                    </div>
                  </motion.div>

                  <AnimatePresence>
                    {isExpanding && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 bg-black z-[100] flex items-center justify-center"
                        transition={{ duration: 0.3 }}
                      >
                        <motion.div 
                          layoutId="player-container"
                          className="w-full h-full bg-black"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

            </motion.section>
          )}
        </AnimatePresence>

          <div className="space-y-12">
            <section>
              <div className="flex items-center gap-3 mb-8">
                <Tv className="w-4 h-4 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground/60">Live TV Providers</h2>
              </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                  {PROVIDERS.filter(p => p.type !== 'anime').map((provider, index) => (
                    <ProviderCard
                      key={provider.id}
                      provider={provider}
                      index={index}
                      isSelected={false}
                      status={providerStatuses[provider.id]}
                      onClick={() => handleProviderSelect(provider.id)}
                    />
                  ))}
                  
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: PROVIDERS.filter(p => p.type !== 'anime').length * 0.05 }}
                    className="relative group aspect-[16/10] rounded-2xl overflow-hidden bg-muted/50 border border-border flex flex-col items-center justify-center p-4 sm:p-6 text-center"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-muted flex items-center justify-center mb-2 sm:mb-3">
                      <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-muted-foreground/60">More Coming Soon</h3>
                    <p className="text-[8px] sm:text-[10px] font-medium text-muted-foreground/30 uppercase tracking-widest mt-1">Stay Tuned</p>
                  </motion.div>
                </div>
            </section>

              <section>
                <div className="flex items-center gap-3 mb-8">
                  <Play className="w-4 h-4 text-primary" />
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground/60">Anime Providers</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {PROVIDERS.filter(p => p.type === 'anime').map((provider, index) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    index={index}
                    isSelected={false}
                    status={providerStatuses[provider.id]}
                    onClick={() => handleProviderSelect(provider.id)}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="mt-16 flex justify-center">
            <div className="px-5 py-2 rounded-full bg-muted/50 border border-border">
              <p className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-[0.2em]">
                Arrows to navigate • Enter to select
              </p>
            </div>
          </div>

          <UserStats />
        </main>

      <InstallPrompt />
    </motion.div>
  );
}
