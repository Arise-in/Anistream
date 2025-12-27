import React, { useEffect, useRef, useState } from 'react';
import shaka from 'shaka-player';
import { usePathname } from 'next/navigation';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import { useSettings } from '@/contexts/SettingsContext';
import { supabase } from '@/integrations/supabase/client';
import type { Channel } from '@/lib/m3u-parser';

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

function getProxyUrl(channel: Channel): string | null {
  const supabaseUrl = (supabase as unknown as { supabaseUrl: string }).supabaseUrl;
  if (!supabaseUrl) return null;
  return `${supabaseUrl}/functions/v1/stream-proxy`;
}

export function BackgroundVideoPlayer() {
  const { state, playerRef } = useBackgroundPlayer();
  const { settings } = useSettings();
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement>(null);
  const shakaPlayerRef = useRef<shaka.Player | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const isPlayerPage = pathname?.startsWith('/player/');

  useEffect(() => {
    if (videoRef.current && playerRef) {
      (playerRef as React.MutableRefObject<HTMLVideoElement | null>).current = videoRef.current;
    }
  }, [playerRef]);

  useEffect(() => {
    let isMounted = true;

    if (!state.channel || !videoRef.current || settings.disableBackgroundVideo || isPlayerPage) {
      if (shakaPlayerRef.current) {
        shakaPlayerRef.current.destroy();
        shakaPlayerRef.current = null;
      }
      setIsInitialized(false);
      return;
    }

    const initPlayer = async () => {
      if (typeof window === 'undefined') return;
      
      try {
        if (!shaka.Player.isBrowserSupported()) return;

        if (shakaPlayerRef.current) {
          await shakaPlayerRef.current.destroy();
          shakaPlayerRef.current = null;
        }

        if (!isMounted) return;

        const player = new shaka.Player();
        await player.attach(videoRef.current!);
        if (!isMounted) {
          await player.destroy();
          return;
        }
        shakaPlayerRef.current = player;

        player.configure({
          streaming: {
            bufferingGoal: 30,
            rebufferingGoal: 2,
            bufferBehind: 30,
            retryParameters: { maxAttempts: 3, baseDelay: 1000 },
          },
          abr: { enabled: true },
        });

        const channel = state.channel;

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

        player.getNetworkingEngine()?.registerRequestFilter((type, request) => {
          const proxyUrl = getProxyUrl(channel);
          
          switch (channel.authType) {
            case 'cookie': {
              if (proxyUrl) {
                const upstreamUrl = resolveUpstreamUrl(request.uris[0], channel.url);
                request.uris = [proxyUrl];
                request.headers['x-stream-url'] = upstreamUrl;
                request.headers['x-stream-cookie'] = channel.cookie || '';
                request.headers['x-stream-user-agent'] = channel.userAgent || 'tv.accedo.airtel.wynk/1.97.1 (Linux;Android 11) ExoPlayerLib/2.19.1';
              }
              break;
            }
            case 'referer': {
              if (proxyUrl) {
                const upstreamUrl = resolveUpstreamUrl(request.uris[0], channel.url);
                request.uris = [proxyUrl];
                request.headers['x-stream-url'] = upstreamUrl;
                request.headers['x-auth-type'] = 'referer';
                request.headers['x-stream-referer'] = channel.referer || 'https://www.hotstar.com/';
                request.headers['x-stream-origin'] = channel.origin || 'https://www.hotstar.com';
                request.headers['x-stream-user-agent'] = channel.userAgent || 'Mozilla/5.0';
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

        let manifestUri = channel.url;
        if (channel.authType === 'url-param' && channel.authParam) {
          manifestUri = addAuthParamToUri(manifestUri, channel.authParam);
        }

        await player.load(manifestUri);
        if (isMounted && videoRef.current) {
          await videoRef.current.play();
          setIsInitialized(true);
        }

      } catch (error) {
        console.error('Background player error:', error);
      }
    };

    initPlayer();

    return () => {
      isMounted = false;
      if (shakaPlayerRef.current) {
        shakaPlayerRef.current.destroy();
        shakaPlayerRef.current = null;
      }
    };
  }, [state.channel, settings.disableBackgroundVideo, isPlayerPage]);

  if (!state.channel || isPlayerPage) return null;

  return (
    <div 
      className={`fixed inset-0 pointer-events-none transition-opacity duration-500 ${
        state.showOverlay ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <video
        ref={videoRef}
        className={`w-full h-full object-cover bg-background transition-all duration-500 ${
          state.showOverlay ? 'grayscale-[0.4] brightness-[0.35] scale-105' : 'grayscale-0 brightness-100 scale-100'
        }`}
        autoPlay
        playsInline
        muted={true}
      />
      <div className={`absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/60 transition-opacity duration-300 ${state.showOverlay ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}

export default BackgroundVideoPlayer;
