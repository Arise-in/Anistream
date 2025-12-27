'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { fetchM3U, type Channel, PROVIDERS } from '@/lib/m3u-parser';
import { addRecentChannel } from '@/hooks/useRecentChannels';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { useTVNavigation } from '@/hooks/useTVNavigation';
import { useOrientation } from '@/hooks/useOrientation';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { SEO } from '@/components/SEO';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer'), { ssr: false });

export default function PlayerPage({ params }: { params: Promise<{ channelId: string }> }) {
  const { channelId } = use(params);
  const router = useRouter();
  const { setChannel, hideOverlay, showOverlay, state: playerState } = useBackgroundPlayer();

  const [channel, setLocalChannel] = useState<Channel | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lock orientation to landscape for the player
  useOrientation('landscape');

  // Fullscreen effect for mobile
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

  // TV navigation
  useTVNavigation({
    onBack: () => {
      showOverlay();
      if (channel) {
        router.push(`/channels/${channel.provider}`);
      } else {
        router.push('/');
      }
    },
    enabled: true,
  });

  useEffect(() => {
    const loadChannel = async () => {
      if (!channelId) {
        router.push('/');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Extract provider from ID (format: providerId-index)
        const decodedId = decodeURIComponent(channelId);
        const providerId = decodedId.split('-')[0];
        
        if (!providerId || !PROVIDERS.some(p => p.id === providerId)) {
          router.push('/');
          return;
        }

        // Fetch fresh M3U data
        const freshChannels = await fetchM3U(providerId);
        setChannels(freshChannels);
        
        const freshChannel = freshChannels.find(ch => ch.id === decodedId);

        if (freshChannel) {
          setLocalChannel(freshChannel);
          setChannel(freshChannel);
          addRecentChannel(freshChannel);
          hideOverlay();
        } else {
          setError('Channel not found');
          setTimeout(() => router.push(`/channels/${providerId}`), 2000);
        }
      } catch (err) {
        console.error('Failed to load channel data:', err);
        setError('Failed to load stream. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadChannel();
  }, [channelId, router, setChannel, hideOverlay]);

  const handleBack = () => {
    showOverlay();
    if (channel) {
      router.push(`/channels/${channel.provider}`);
    } else {
      router.push('/');
    }
  };

  const handleChannelSelect = (newChannel: Channel) => {
    setLocalChannel(newChannel);
    setChannel(newChannel);
    router.replace(`/player/${encodeURIComponent(newChannel.id)}`);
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

  if (error || !channel) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="glass-card p-8 rounded-2xl text-center">
          <p className="text-destructive font-bold mb-4">{error || 'Channel not found'}</p>
          <button onClick={handleBack} className="px-6 py-2 bg-primary text-white rounded-xl uppercase tracking-widest text-xs font-bold">Back</button>
        </div>
      </div>
    );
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
        title={channel.name} 
        description={`Watch ${channel.name} on Anistream. Premium IPTV streaming experience.`}
      />
      <div className="w-full h-full max-w-6xl mx-auto bg-background rounded-none sm:rounded-3xl border border-white/5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden relative group">
        <VideoPlayer
          channel={channel}
          channels={channels}
          onBack={handleBack}
          onChannelSelect={handleChannelSelect}
        />
      </div>
    </motion.div>
  );
}
