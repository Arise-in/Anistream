import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import VideoPlayer from '@/components/VideoPlayer';
import { fetchM3U, type Channel } from '@/lib/m3u-parser';
import { addRecentChannel } from '@/hooks/useRecentChannels';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { useTVNavigation } from '@/hooks/useTVNavigation';
import { useOrientation } from '@/hooks/useOrientation';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

import { SEO } from '@/components/SEO';

const PlayerPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { channelId } = useParams<{ channelId: string }>();
  const { setChannel, hideOverlay, showOverlay, state: playerState } = useBackgroundPlayer();

  // Lock orientation to landscape for the player
  useOrientation('landscape');

  // Fullscreen effect for mobile
  useEffect(() => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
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
      
      // Fullscreen needs user interaction, but sometimes we can trigger it 
      // on mount if the navigation was triggered by a click.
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
  
  const stateChannel = location.state?.channel as Channel | undefined;
  const [channel, setLocalChannel] = useState<Channel | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // TV navigation - back button shows overlay instead of navigating away
  useTVNavigation({
    onBack: () => {
      if (playerState.showOverlay) {
        // If overlay is showing, navigate back
        navigate(`/channels/${channel?.provider || stateChannel?.provider || ''}`);
      } else {
        // Show overlay, keep playing
        showOverlay();
        navigate(`/channels/${channel?.provider || stateChannel?.provider || ''}`);
      }
    },
    enabled: true,
  });

  useEffect(() => {
    // Refetch M3U to get fresh tokens
    const loadFreshChannel = async () => {
      if (!stateChannel) {
        navigate('/');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Fetch fresh M3U data to get updated tokens
        const freshChannels = await fetchM3U(stateChannel.provider);
        setChannels(freshChannels);
        
        // Find the matching channel by name (since IDs might differ)
        const freshChannel = freshChannels.find(
          ch => ch.name === stateChannel.name
        ) || freshChannels.find(
          ch => ch.id === stateChannel.id
        );

        if (freshChannel) {
          setLocalChannel(freshChannel);
          setChannel(freshChannel);
          addRecentChannel(freshChannel);
          hideOverlay();
        } else {
          // Fallback to state channel if not found
          setLocalChannel(stateChannel);
          setChannel(stateChannel);
          addRecentChannel(stateChannel);
          hideOverlay();
        }
      } catch (err) {
        console.error('Failed to refresh channel data:', err);
        // Fallback to cached channel data
        setLocalChannel(stateChannel);
        setChannel(stateChannel);
        addRecentChannel(stateChannel);
        hideOverlay();
      } finally {
        setLoading(false);
      }
    };

    loadFreshChannel();
  }, [stateChannel, navigate, setChannel, hideOverlay]);

  const handleBack = () => {
    // Show overlay and navigate - video continues in background
    showOverlay();
    if (channel) {
      navigate(`/channels/${channel.provider}`);
    } else if (stateChannel) {
      navigate(`/channels/${stateChannel.provider}`);
    } else {
      navigate('/');
    }
  };

  const handleChannelSelect = (newChannel: Channel) => {
    setLocalChannel(newChannel);
    setChannel(newChannel);
    // Logic to update the URL without triggering a full reload if possible, 
    // but VideoPlayer takes channel as prop so it should work reactively.
    navigate(`/player/${newChannel.id}`, { state: { channel: newChannel }, replace: true });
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

  if (!channel) {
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
        title={channel?.name || stateChannel?.name || 'Live Stream'} 
        description={`Watch ${channel?.name || stateChannel?.name || 'live TV'} on Anistream. Premium IPTV streaming experience.`}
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
};

export default PlayerPage;
