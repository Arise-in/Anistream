'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';
import { fetchM3U, type Channel, PROVIDERS } from '@/lib/m3u-parser';
import { addRecentChannel } from '@/hooks/useRecentChannels';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { useTVNavigation } from '@/hooks/useTVNavigation';
import { useOrientation } from '@/hooks/useOrientation';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { SEO } from '@/components/SEO';

interface PlayerPageProps {
  channelId?: string;
  channel?: Channel;
}

export default function PlayerPage({ channelId, channel: initialChannel }: PlayerPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { setChannel, hideOverlay, showOverlay, state: playerState } = useBackgroundPlayer();

  useOrientation('landscape');

  useEffect(() => {
    const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      const enterFullscreen = async () => {
        try {
          const docEl = document.documentElement as HTMLElement & { 
            requestFullscreen?: () => Promise<void>; 
            webkitRequestFullscreen?: () => Promise<void>; 
            msRequestFullscreen?: () => Promise<void>; 
          };
          if (docEl.requestFullscreen) await docEl.requestFullscreen();
          else if (docEl.webkitRequestFullscreen) await docEl.webkitRequestFullscreen();
          else if (docEl.msRequestFullscreen) await docEl.msRequestFullscreen();
        } catch (e) {
          console.warn('Fullscreen request failed', e);
        }
      };
      enterFullscreen();
    }
    
    return () => {
      const exitFullscreen = async () => {
        try {
          const doc = document as Document & {
            exitFullscreen?: () => Promise<void>;
            webkitExitFullscreen?: () => Promise<void>;
            msExitFullscreen?: () => Promise<void>;
          };
          if (doc.exitFullscreen) await doc.exitFullscreen();
          else if (doc.webkitExitFullscreen) await (doc.webkitExitFullscreen());
          else if (doc.msExitFullscreen) await (doc.msExitFullscreen());
        } catch (e) {
          // Ignore exit fullscreen errors
        }
      };
      exitFullscreen();
    };
  }, []);
  
  const [localChannel, setLocalChannel] = useState<Channel | null>(initialChannel || null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  useTVNavigation({
    onBack: () => {
      if (playerState.showOverlay) {
        router.push(`/channels/${localChannel?.provider || ''}`);
      } else {
        showOverlay();
        router.push(`/channels/${localChannel?.provider || ''}`);
      }
    },
    enabled: true,
  });

  useEffect(() => {
    const loadFreshChannel = async () => {
      if (!initialChannel && !channelId) {
        router.push('/');
        return;
      }

      setLoading(true);

      try {
        const targetChannel = initialChannel;
        if (!targetChannel) {
          router.push('/');
          return;
        }

        const freshChannels = await fetchM3U(targetChannel.provider);
        setChannels(freshChannels);
        
        const freshChannel = freshChannels.find(
          ch => ch.name === targetChannel.name
        ) || freshChannels.find(
          ch => ch.id === targetChannel.id
        );

        if (freshChannel) {
          setLocalChannel(freshChannel);
          setChannel(freshChannel);
          addRecentChannel(freshChannel);
          hideOverlay();
        } else {
          setLocalChannel(targetChannel);
          setChannel(targetChannel);
          addRecentChannel(targetChannel);
          hideOverlay();
        }
      } catch (err) {
        console.error('Failed to refresh channel data:', err);
        if (initialChannel) {
          setLocalChannel(initialChannel);
          setChannel(initialChannel);
          addRecentChannel(initialChannel);
          hideOverlay();
        }
      } finally {
        setLoading(false);
      }
    };

    loadFreshChannel();
  }, [initialChannel, channelId, router, setChannel, hideOverlay]);

  const handleBack = () => {
    showOverlay();
    if (localChannel) {
      router.push(`/channels/${localChannel.provider}`);
    } else {
      router.push('/');
    }
  };

  const handleChannelSelect = (newChannel: Channel) => {
    setLocalChannel(newChannel);
    setChannel(newChannel);
    router.replace(`/player/${newChannel.id}`);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="glass-card p-8 rounded-2xl text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading fresh stream data...</p>
        </div>
      </div>
    );
  }

  if (!localChannel) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 bg-background overflow-hidden flex items-center justify-center p-0 sm:p-4 md:p-8"
    >
      <SEO 
        title={localChannel?.name || 'Live Stream'} 
        description={`Watch ${localChannel?.name || 'live TV'} on Anistream. Premium IPTV streaming experience.`}
      />
      <div className="w-full h-full max-w-6xl mx-auto bg-background rounded-none sm:rounded-3xl border border-white/5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden relative group">
        <VideoPlayer
          channel={localChannel}
          channels={channels}
          onBack={handleBack}
          onChannelSelect={handleChannelSelect}
        />
      </div>
    </motion.div>
  );
}
