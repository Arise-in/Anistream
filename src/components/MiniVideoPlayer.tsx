import React, { useEffect, useRef, useState } from 'react';
import shaka from 'shaka-player';
import { Volume2, VolumeX, Maximize2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Channel } from '@/lib/m3u-parser';
import { useSettings } from '@/contexts/SettingsContext';
import { supabase } from '@/integrations/supabase/client';

interface MiniVideoPlayerProps {
  channel: Channel;
  onClick: () => void;
}

function addAuthParamToUri(uri: string, authParam: string): string {
  const separator = uri.includes('?') ? '&' : '?';
  return uri + separator + authParam;
}

function resolveUpstreamUrl(requestUri: string, manifestUri: string): string {
  try {
    return new URL(requestUri, manifestUri).toString();
  } catch {
    return requestUri;
  }
}

const MiniVideoPlayer: React.FC<MiniVideoPlayerProps> = ({ channel, onClick }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<shaka.Player | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { settings } = useSettings();

  useEffect(() => {
    let isMounted = true;

    const initPlayer = async () => {
      if (!videoRef.current || !isMounted || typeof window === 'undefined') return;

      try {
        if (!shaka.Player.isBrowserSupported()) return;

        if (!channel.url) {
          setError('Missing stream URL');
          setIsLoading(false);
          return;
        }

        if (playerRef.current) {
          try {
            await playerRef.current.destroy();
          } catch (e) {
            // Ignore destroy errors
          }
          playerRef.current = null;
        }

        if (!isMounted) return;

        const player = new shaka.Player();
        await player.attach(videoRef.current);
        if (!isMounted) {
          await player.destroy();
          return;
        }
        playerRef.current = player;

        const onPlaying = () => {
          if (isMounted) {
            setHasStarted(true);
            setIsLoading(false);
            setError(null);
          }
        };
        
        const onTimeUpdate = () => {
          if (isMounted && videoRef.current && videoRef.current.currentTime > 0) {
            setHasStarted(true);
            setIsLoading(false);
            setError(null);
            videoRef.current.removeEventListener('timeupdate', onTimeUpdate);
          }
        };

        const onWaiting = () => {
          if (isMounted) setIsLoading(true);
        };

        videoRef.current.addEventListener('playing', onPlaying);
        videoRef.current.addEventListener('timeupdate', onTimeUpdate);
        videoRef.current.addEventListener('waiting', onWaiting);

        player.configure({
          streaming: {
            bufferingGoal: 5,
            rebufferingGoal: 1,
          },
          abr: {
            enabled: true,
            restrictions: { maxHeight: 480 },
          }
        });

        player.getNetworkingEngine()?.registerRequestFilter((type, request) => {
          const supabaseUrl = (supabase as unknown as { supabaseUrl: string }).supabaseUrl;
          if (!supabaseUrl) return;

          const proxyUrl = `${supabaseUrl}/functions/v1/stream-proxy`;
          request.headers = request.headers || {};

          const isPremiumProvider = 
            channel.url.includes('hotstar.com') || 
            channel.url.includes('zee5.com') ||
            channel.provider === 'jstar' ||
            channel.provider === 'jtv';

          switch (channel.authType) {
            case 'cookie':
            case 'referer': {
              const originalUrl = request.uris[0];
              const upstreamUrl = resolveUpstreamUrl(originalUrl, channel.url);
              
              if (isPremiumProvider && (type === shaka.net.NetworkingEngine.RequestType.MANIFEST)) {
                const p = new URLSearchParams();
                p.set('url', upstreamUrl);
                if (channel.cookie) p.set('cookie', channel.cookie);
                p.set('referer', channel.referer || 'https://www.hotstar.com/');
                p.set('origin', channel.origin || 'https://www.hotstar.com');
                p.set('auth', 'referer');
                p.set('rewrite', 'true');
                request.uris = [`${proxyUrl}?${p.toString()}`];
              } else {
                request.uris = [proxyUrl];
                request.headers['x-stream-url'] = upstreamUrl;
                if (channel.cookie) request.headers['x-stream-cookie'] = channel.cookie;
                if (channel.authType === 'referer' || channel.referer || channel.origin) {
                  request.headers['x-auth-type'] = 'referer';
                  request.headers['x-stream-referer'] = channel.referer || (channel.url.includes('zee5.com') ? 'https://www.zee5.com/' : 'https://www.hotstar.com/');
                  request.headers['x-stream-origin'] = channel.origin || (channel.url.includes('zee5.com') ? 'https://www.zee5.com' : 'https://www.hotstar.com');
                }
                request.headers['x-stream-user-agent'] = 
                  channel.userAgent || 
                  (channel.provider === 'dishtv' || channel.url.includes('airtel') 
                    ? 'tv.accedo.airtel.wynk/1.97.1 (Linux;Android 11) ExoPlayerLib/2.19.1'
                    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/129.0.0.0 Safari/537.36');
              }
              break;
            }
            case 'url-param': {
              if (channel.authParam) {
                try {
                  const baseHost = new URL(channel.url).host;
                  request.uris = request.uris.map((uri) => {
                    const resolved = new URL(uri, channel.url);
                    if (resolved.host !== baseHost) return resolved.toString();
                    return addAuthParamToUri(resolved.toString(), channel.authParam!);
                  });
                } catch {
                  request.uris = request.uris.map((uri) => addAuthParamToUri(uri, channel.authParam!));
                }
              }
              break;
            }
          }
        });

        if (channel.licenseKey) {
          const keyPart = channel.licenseKey.split('|')[0].trim();
          const [keyId, key] = keyPart.indexOf(':') > -1 
            ? keyPart.split(':').map(s => s.trim()) 
            : [null, null];

          if (keyId && key) {
            player.configure({
              drm: {
                clearKeys: {
                  [keyId]: key,
                },
                servers: {},
                advanced: {
                  'org.w3.clearkey': {
                    'videoRobustness': '',
                    'audioRobustness': '',
                    'sessionType': 'temporary',
                  }
                }
              },
            });
          }
        }

        player.addEventListener('error', (event: Event) => {
          const error = (event as unknown as { detail: shaka.util.Error }).detail;
          const isCritical = error?.severity === shaka.util.Error.Severity.CRITICAL;
          if (!isCritical && hasStarted) return;

          console.error('[MiniPlayer] Shaka error event:', error.code);
          if (isMounted) {
            setError(`Playback error: ${error.code}`);
            setIsLoading(false);
          }
        });

        let manifestUri = channel.url;
        if (channel.authType === 'url-param' && channel.authParam) {
          manifestUri = addAuthParamToUri(manifestUri, channel.authParam);
        }

        setIsLoading(true);
        const mimeType = manifestUri.includes('.mpd') ? 'application/dash+xml' : 'application/x-mpegurl';
        await player.load(manifestUri, null, mimeType);
        
        if (isMounted && videoRef.current) {
          videoRef.current.muted = true;
          await videoRef.current.play();
        }
      } catch (e: unknown) {
        console.error('[MiniPlayer] Playback failed:', e);
        if (isMounted) {
          setError('Failed to load');
          setIsLoading(false);
        }
      }
    };

    initPlayer();

    return () => {
      isMounted = false;
      if (playerRef.current) {
        playerRef.current.destroy();
      }
    };
  }, [channel.id, channel.url, channel.licenseKey, channel.authParam, channel.authType, channel.cookie, channel.origin, channel.provider, channel.referer, channel.userAgent, hasStarted]); 

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  return (
    <div className="relative w-full h-full group bg-black overflow-hidden rounded-xl border border-white/5 shadow-2xl" onClick={onClick}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 pointer-events-none overflow-hidden"
          >
            <motion.div
              animate={{
                left: ["-100%", "200%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-0 w-[50%] h-[1.5px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(var(--primary),0.5)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!hasStarted && channel.logo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10"
          >
            <div className="absolute inset-0 bg-black/60 z-0" />
            <img 
              src={channel.logo} 
              alt="" 
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40 z-10"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-4">
              <img 
                src={channel.logo} 
                alt={channel.name} 
                className={`relative w-24 h-24 object-contain drop-shadow-2xl transition-all duration-700 z-10 ${isLoading ? 'scale-90 opacity-80 blur-[1px]' : 'scale-100'}`}
              />
              {isLoading && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
                  <Loader2 className="w-3 h-3 text-primary animate-spin" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Loading Stream</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <video
        ref={videoRef}
        className={`w-full h-full object-cover transition-opacity duration-700 ${hasStarted ? 'opacity-100' : 'opacity-0'}`}
        playsInline
        autoPlay
        muted
      />
      
      {hasStarted && isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      )}

      <div className="absolute top-3 right-3 flex gap-2 z-20">
        <button
          onClick={toggleMute}
          className="p-2 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/10 hover:bg-black/80 transition-all focus:ring-2 focus:ring-primary pointer-events-auto"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-30">
        <div className="p-3 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30">
          <Maximize2 className="w-6 h-6 text-primary shadow-lg" />
        </div>
      </div>
    </div>
  );
};

export default MiniVideoPlayer;
