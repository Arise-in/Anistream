import React, { useEffect, useRef, useState, useCallback } from 'react';
import shaka from 'shaka-player';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RefreshCw, ArrowLeft, Loader2, Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings, Check, X, PictureInPicture2, List, Search, Tv, SkipForward, SkipBack, Users } from 'lucide-react';
import type { Channel } from '@/lib/m3u-parser';
import { analyzePlaybackError, type PlaybackStatus } from '@/lib/playback-utils';
import { formatChannelNumber } from '@/lib/m3u-parser';
import { Slider } from '@/components/ui/slider';
import { useSettings } from '@/contexts/SettingsContext';
import { useUserTracking } from '@/hooks/useUserTracking';

interface TrackInfo {
  id: string | number;
  label: string;
  language: string;
  active: boolean;
}

interface QualityInfo {
  id: string | number;
  height: number;
  bandwidth: number;
  active: boolean;
}

interface VideoPlayerProps {
  channel: Channel;
  channels?: Channel[];
  onBack: () => void;
  onChannelSelect?: (channel: Channel) => void;
  onError?: (error: string) => void;
}

const getProxyUrl = (channel: Channel) => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return null;
  return `${supabaseUrl}/functions/v1/stream-proxy`;
};

const resolveUpstreamUrl = (requestUri: string, manifestUri: string): string => {
  try {
    return new URL(requestUri, manifestUri).toString();
  } catch {
    return requestUri;
  }
};

const addAuthParamToUri = (uri: string, authParam: string): string => {
  const separator = uri.includes('?') ? '&' : '?';
  return uri + separator + authParam;
};

const VideoPlayer: React.FC<VideoPlayerProps> = ({ channel, channels = [], onBack, onChannelSelect, onError }) => {
  const { settings } = useSettings();
  const { channelViewers } = useUserTracking(channel.id);
  const currentIndex = channels.findIndex(ch => ch.id === channel.id);


    const displayChno = formatChannelNumber(channel.chno, currentIndex >= 0 ? currentIndex : 0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<shaka.Player | null>(null);
    const [status, setStatus] = useState<PlaybackStatus>('loading');
    const [errorInfo, setErrorInfo] = useState<{ message: string; recoverable: boolean } | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [volume, setVolume] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isPiP, setIsPiP] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [showChannels, setShowChannels] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showVolumeSlider, setShowVolumeSlider] = useState(false);
    const [isMobile] = useState(false);
    const [isPortrait] = useState(false);
    const [aspectRatio, setAspectRatio] = useState<'best-fit' | '16:9' | '4:3' | 'stretch' | 'zoom'>('best-fit');

    const [settingsTab, setSettingsTab] = useState<'quality' | 'audio' | 'captions' | 'aspect'>('quality');
    const [audioTracks, setAudioTracks] = useState<TrackInfo[]>([]);
    const [textTracks, setTextTracks] = useState<TrackInfo[]>([]);
    const [qualityLevels, setQualityLevels] = useState<QualityInfo[]>([]);
    const [autoQuality, setAutoQuality] = useState(true);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const hasPlaybackStartedRef = useRef(false);
    const lastProgressAtRef = useRef<number>(0);
    const lastProgressTimeRef = useRef<number>(0);

    const togglePlayPause = useCallback(() => {
      if (videoRef.current) {
        if (videoRef.current.paused) {
          videoRef.current.play();
        } else {
          videoRef.current.pause();
        }
      }
    }, []);

    const playNextChannel = useCallback(() => {
      if (!channels.length || !onChannelSelect) return;
      const currentIndex = channels.findIndex(ch => ch.id === channel.id);
      const nextIndex = (currentIndex + 1) % channels.length;
      onChannelSelect(channels[nextIndex]);
    }, [channels, channel.id, onChannelSelect]);

    const playPreviousChannel = useCallback(() => {
      if (!channels.length || !onChannelSelect) return;
      const currentIndex = channels.findIndex(ch => ch.id === channel.id);
      const prevIndex = (currentIndex - 1 + channels.length) % channels.length;
      onChannelSelect(channels[prevIndex]);
    }, [channels, channel.id, onChannelSelect]);

      const resetControlsTimeout = useCallback(() => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(() => {
          if (!videoRef.current?.paused && !showChannels && !showSettings) {
            setShowControls(false);
            setShowVolumeSlider(false);
          }
        }, 5000);
      }, [showChannels, showSettings]);

      useEffect(() => {
        let isMounted = true;
        const videoElement = videoRef.current;
        const initPlayer = async () => {
          if (!videoElement || !isMounted) return;

          if (!shaka.Player.isBrowserSupported()) {
            setStatus('error');
            setErrorInfo({
              message: 'Your browser does not support video playback.',
              recoverable: false,
            });
            return;
          }

          // Always clean up existing player and video element before starting new one
          if (playerRef.current) {
            try {
              await playerRef.current.destroy();
            } catch (e) {
              console.error('Error destroying player:', e);
            }
            playerRef.current = null;
          }
          
          if (videoElement) {
            videoElement.pause();
            videoElement.removeAttribute('src');
            videoElement.load();
          }

          setStatus('loading');
          setErrorInfo(null);
          hasPlaybackStartedRef.current = false;

          timeoutRef.current = setTimeout(() => {
            if (isMounted) {
              setStatus('error');
              setErrorInfo({
                message: 'Stream took too long to load. The channel may be unavailable.',
                recoverable: true,
              });
            }
          }, 20000);

          try {
            const player = new shaka.Player();
            await player.attach(videoElement);
            if (!isMounted) {
              await player.destroy();
              return;
            }
            playerRef.current = player;


            player.configure({
              streaming: {
                bufferingGoal: settings.lowLatency ? 10 : 30,
                rebufferingGoal: settings.lowLatency ? 1 : 2,
                bufferBehind: 30,
                retryParameters: {
                  maxAttempts: 3,
                  baseDelay: 1000,
                  backoffFactor: 2,
                  fuzzFactor: 0.5,
                },
                lowLatencyMode: settings.lowLatency,
              },
              abr: {
                enabled: true,
                defaultBandwidthEstimate: settings.dataSaver ? 500000 : 1000000,
                restrictions: settings.dataSaver ? { maxHeight: 720 } : {},
              },
            });


              if (channel.licenseKey) {
                // Robust ClearKey parsing: can handle "KEYID:KEY", "KEYID:KEY|URL", or just "KEYID:KEY" with whitespace
                const keyPart = channel.licenseKey.split('|')[0].trim();
                const [keyId, key] = keyPart.indexOf(':') > -1 
                  ? keyPart.split(':').map(s => s.trim()) 
                  : [null, null];

                if (keyId && key) {
                  console.log('Configuring ClearKey DRM:', { keyId });
                  player.configure({
                    drm: {
                      clearKeys: {
                        [keyId]: key,
                      },
                      servers: {}, // Disable other license servers to prevent 6020 errors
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

          // Configure request filter based on auth type
          player.getNetworkingEngine()?.registerRequestFilter((type, request) => {
            // IMPORTANT: Do NOT attempt to set/override the browser User-Agent header for direct playback.
            // It triggers CORS preflight and is blocked by browsers anyway.

            switch (channel.authType) {
              case 'cookie':
              case 'referer': {
                const proxyUrl = getProxyUrl(channel);
                if (proxyUrl) {
                  const originalUrl = request.uris[0];
                  const upstreamUrl = resolveUpstreamUrl(originalUrl, channel.url);
                  
                  // For premium providers, use URI rewriting for better compatibility with all players
                  // and to avoid CORS issues on segments.
                  const isPremiumProvider = 
                    channel.url.includes('hotstar.com') || 
                    channel.url.includes('zee5.com') ||
                    channel.provider === 'jstar' || 
                    channel.provider === 'jtv';
                  
                  if (isPremiumProvider && (type === shaka.net.NetworkingEngine.RequestType.MANIFEST)) {
                    // Rewrite the manifest so all segment requests automatically go through the proxy with headers
                    const p = new URLSearchParams();
                    p.set('url', upstreamUrl);
                    
                    if (channel.cookie) p.set('cookie', channel.cookie);
                    
                    const referer = channel.referer || 'https://www.hotstar.com/';
                    const origin = channel.origin || 'https://www.hotstar.com';
                    p.set('referer', referer);
                    p.set('origin', origin);
                    p.set('auth', 'referer');
                    p.set('rewrite', 'true');
                    
                    request.uris = [`${proxyUrl}?${p.toString()}`];
                    // No need for headers here as they are in query params for the proxy
                  } else {
                    // Direct proxying via headers (for segments or non-rewritten manifests)
                    request.uris = [proxyUrl];
                    request.headers['x-stream-url'] = upstreamUrl;
                    
                    if (channel.cookie) {
                      request.headers['x-stream-cookie'] = channel.cookie;
                    }
                    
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
                }
                break;
              }

              case 'url-param': {
                // TYPE 1: Ensure the token param is appended to *every* request (manifest + segments)
                // Only for the channel's own host, matching the user's working HTML approach.
                if (channel.authParam) {
                  try {
                    const baseHost = new URL(channel.url).host;
                    request.uris = request.uris.map((uri) => {
                      const resolved = new URL(uri, channel.url);
                      if (resolved.host !== baseHost) return resolved.toString();
                      return addAuthParamToUri(resolved.toString(), channel.authParam!);
                    });
                  } catch {
                    // If URL parsing fails, fall back to naive append
                    request.uris = request.uris.map((uri) => addAuthParamToUri(uri, channel.authParam!));
                  }
                }
                break;
              }

              case 'none':
              default: {
                // No auth needed - don't set any headers to avoid CORS issues
                break;
              }
            }
          });

            player.addEventListener('error', (event: shaka.util.FakeEvent) => {
              const error = (event as unknown as { detail: shaka.util.Error }).detail;
            const isCritical = error?.severity === shaka.util.Error.Severity.CRITICAL;

            // Shaka can emit recoverable/non-fatal errors while playback continues.
            // If we're already playing (or have clearly started and time is progressing), suppress the on-screen error.
            const video = videoRef.current;
            const currentTime = video?.currentTime ?? 0;
            const now = Date.now();

              const providerSuppressList = new Set(['lgtv', 'jstar', 'jtv', 'runn', 'samsungtv', 'waves', 'dishtv']);
            const shouldPreferNoOverlay = providerSuppressList.has(channel.provider);

            const hasProgressedRecently =
              currentTime > 0 &&
              (currentTime !== lastProgressTimeRef.current
                ? (lastProgressAtRef.current = now, lastProgressTimeRef.current = currentTime, true)
                : now - lastProgressAtRef.current < 2500);

            const isActivelyPlaying = !!video && !video.paused && video.readyState >= 2;

            if (!isCritical && (isActivelyPlaying || hasProgressedRecently || shouldPreferNoOverlay)) {
              console.warn('Shaka non-fatal error (suppressed overlay):', error);
              return;
            }

            console.error('Shaka error:', error);

            let message = 'An error occurred during playback.';
            let recoverable = true;

            if (
              error.code === shaka.util.Error.Code.LICENSE_REQUEST_FAILED ||
              error.code === shaka.util.Error.Code.LOAD_INTERRUPTED
            ) {
              message = 'This stream requires DRM that cannot be processed in the browser.';
              recoverable = true;
            } else if (error.code === shaka.util.Error.Code.HTTP_ERROR) {
              const httpCode = error.data?.[1] as number;
              if (httpCode === 403 || httpCode === 401) {
                if (channel.authType === 'cookie') {
                  message = 'Access denied (403). Cookie-auth stream failed. Cookie may be expired.';
                } else if (channel.authType === 'referer') {
                  // Akamai/zee5 blocks datacenter IPs - this is expected
                  message = 'Access denied (403). This stream (Akamai CDN) blocks cloud server IPs. May require Indian IP/VPN.';
                } else if (channel.authType === 'url-param') {
                  message = 'Access denied (403). Token in URL is likely expired or missing on segment requests.';
                } else {
                  message = 'Access denied (403). This stream is blocked for direct browser playback.';
                }
              } else {
                message = `Network error: HTTP ${httpCode}`;
              }
            } else if (isCritical) {
              message = 'Critical playback error. This stream may not be compatible.';
              recoverable = true;
            }

            setStatus('error');
            setErrorInfo({ message, recoverable });
            onError?.(message);
          });

           // Determine manifest URI based on auth type
           let manifestUri = channel.url;

           // Ensure auth param is in the manifest URL (and will also be forced for segments via request filter)
           if (channel.authType === 'url-param' && channel.authParam) {
             manifestUri = addAuthParamToUri(manifestUri, channel.authParam);
           }

          console.log(`Loading stream: ${channel.name} (${channel.authType})`);
          await player.load(manifestUri);

          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

            if (videoElement) {
              await videoElement.play();
              hasPlaybackStartedRef.current = true;
              lastProgressAtRef.current = Date.now();
              lastProgressTimeRef.current = videoElement.currentTime;
            }
          setStatus('playing');
          setIsPlaying(true);

        } catch (error: unknown) {
          console.error('Player initialization error:', error);
          
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

          let message = 'Failed to load stream.';
          let recoverable = true;

          const shakaError = error as shaka.util.Error;
          if (shakaError.code) {
            if (shakaError.code === shaka.util.Error.Code.HTTP_ERROR) {
              const httpCode = shakaError.data?.[1] as number;
              if (httpCode === 403 || httpCode === 401) {
                message = 'This stream requires authentication that browsers cannot provide.';
              }
            } else if (shakaError.code === shaka.util.Error.Code.CONTENT_UNSUPPORTED_BY_BROWSER) {
              message = 'This content format is not supported by your browser.';
              recoverable = false;
            }
          }

          const analyzed = analyzePlaybackError(error);
          setStatus('error');
          setErrorInfo({ message: analyzed.message || message, recoverable });
          onError?.(message);
        }
      };

      initPlayer();

        return () => {
          isMounted = false;
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
          }
          if (playerRef.current) {
            playerRef.current.destroy();
            playerRef.current = null;
          }
          if (videoElement) {
            videoElement.pause();
            videoElement.removeAttribute('src');
            videoElement.load();
          }
        };
      }, [channel, settings.lowLatency, settings.dataSaver, onError]);


    // Video event listeners
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleVolumeChange = () => {
        setIsMuted(video.muted || video.volume === 0);
        setVolume(video.volume);
      };

      video.addEventListener('play', handlePlay);
      video.addEventListener('pause', handlePause);
      video.addEventListener('volumechange', handleVolumeChange);

      return () => {
        video.removeEventListener('play', handlePlay);
        video.removeEventListener('pause', handlePause);
        video.removeEventListener('volumechange', handleVolumeChange);
      };
    }, []);

    // Fullscreen change listener
    useEffect(() => {
      const handleFullscreenChange = () => {
        setIsFullscreen(!!document.fullscreenElement);
      };

      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // PiP change listener
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handlePiPEnter = () => setIsPiP(true);
      const handlePiPLeave = () => setIsPiP(false);

      video.addEventListener('enterpictureinpicture', handlePiPEnter);
      video.addEventListener('leavepictureinpicture', handlePiPLeave);

      return () => {
        video.removeEventListener('enterpictureinpicture', handlePiPEnter);
        video.removeEventListener('leavepictureinpicture', handlePiPLeave);
      };
    }, []);

    // Remote control / Keyboard controls (TV optimized)
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        resetControlsTimeout();
        
        // If overlays are open, let them handle their own navigation
        // but keep global keys like Backspace/Escape working
        const isOverlayOpen = showChannels || showSettings;

        switch (e.key) {
          case ' ':
          case 'k':
          case 'Enter':
          case 'MediaPlayPause':
            // Only handle play/pause if NOT focusing a button (let the button's onClick handle it)
            if (!isOverlayOpen && !showControls) {
              e.preventDefault();
              togglePlayPause();
            }
            break;

          case 'm':
          case 'AudioVolumeMute':
            e.preventDefault();
            toggleMute();
            break;
          case 'f':
            e.preventDefault();
            toggleFullscreen();
            break;
          case 'p':
            e.preventDefault();
            togglePiP();
            break;
          case 'ChannelUp':
          case 'PageUp':
            e.preventDefault();
            playNextChannel();
            break;
          case 'ChannelDown':
          case 'PageDown':
            e.preventDefault();
            playPreviousChannel();
            break;
          case 'Escape':
          case 'Backspace':
          case 'GoBack':
            e.preventDefault();
            if (showChannels) {
              setShowChannels(false);
            } else if (showSettings) {
              setShowSettings(false);
            } else if (isFullscreen) {
              document.exitFullscreen();
            } else if (isPiP) {
              document.exitPictureInPicture();
            } else {
              onBack();
            }
            break;
          case 'AudioVolumeUp':
            e.preventDefault();
            if (videoRef.current) {
              const newVol = Math.min(1, videoRef.current.volume + 0.1);
              videoRef.current.volume = newVol;
              setVolume(newVol);
            }
            break;
          case 'AudioVolumeDown':
            e.preventDefault();
            if (videoRef.current) {
              const newVol = Math.max(0, videoRef.current.volume - 0.1);
              videoRef.current.volume = newVol;
              setVolume(newVol);
            }
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFullscreen, isPiP, onBack, resetControlsTimeout, showChannels, showSettings, togglePlayPause, playNextChannel, playPreviousChannel, showControls]);

    // Focus management for remote control - handled by useTVNavigation in PlayerPage
    // but we can ensure focus is restored when controls appear
    useEffect(() => {
      if (showControls && !showChannels && !showSettings) {
        // Just make sure something is focused if nothing is
        if (!document.activeElement || document.activeElement === document.body) {
          const firstFocusable = containerRef.current?.querySelector('.tv-focusable') as HTMLElement;
          firstFocusable?.focus();
        }
      }
    }, [showControls, showChannels, showSettings]);

    // Handle focus when controls are hidden to ensure clean view on TV
    useEffect(() => {
      if (!showControls && !showChannels && !showSettings) {
        const activeElement = document.activeElement as HTMLElement;
        if (containerRef.current?.contains(activeElement)) {
          activeElement.blur();
        }
      }
    }, [showControls, showChannels, showSettings]);

    // Focus the active channel when the channel list is opened
    useEffect(() => {
      if (showChannels) {
        // Small timeout to allow the sidebar to render
        setTimeout(() => {
          const activeChannel = document.querySelector('[data-active-channel="true"]') as HTMLElement;
          if (activeChannel) {
            activeChannel.focus();
          } else {
            const firstChannel = document.querySelector('.channel-sidebar-item') as HTMLElement;
            if (firstChannel) {
              firstChannel.focus();
            }
          }
        }, 150);
      }
    }, [showChannels]);

    // Focus the settings panel when opened
    useEffect(() => {
      if (showSettings) {
        setTimeout(() => {
          const activeTab = document.querySelector('.settings-tab-active') as HTMLElement;
          if (activeTab) {
            activeTab.focus();
          } else {
            const firstTab = document.querySelector('.settings-tab-button') as HTMLElement;
            if (firstTab) {
              firstTab.focus();
            }
          }
        }, 150);
      }
    }, [showSettings]);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
    }
  };

  const handleVolumeChange = (values: number[]) => {
    if (videoRef.current) {
      const newVolume = values[0];
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
      setVolume(newVolume);
    }
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const togglePiP = async () => {
    if (!videoRef.current) return;
    
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (error) {
      console.error('PiP error:', error);
    }
  };

  const updateTracks = useCallback(() => {
    if (!playerRef.current) return;

    const variantTracks = playerRef.current.getVariantTracks();
    const uniqueAudioLanguages = new Map<string, TrackInfo>();
    
    variantTracks.forEach((track) => {
      const key = track.language || 'default';
      if (!uniqueAudioLanguages.has(key)) {
        uniqueAudioLanguages.set(key, {
          id: track.id,
          label: track.label || track.language || 'Default',
          language: track.language || 'und',
          active: track.active || false,
        });
      } else if (track.active) {
        uniqueAudioLanguages.get(key)!.active = true;
      }
    });
    setAudioTracks(Array.from(uniqueAudioLanguages.values()));

    const captionTracks = playerRef.current.getTextTracks();
    setTextTracks(captionTracks.map((track) => ({
      id: track.id,
      label: track.label || track.language || 'Unknown',
      language: track.language || 'und',
      active: track.active || false,
    })));

    const qualities = new Map<number, QualityInfo>();
    variantTracks.forEach((track) => {
      if (track.height && !qualities.has(track.height)) {
        qualities.set(track.height, {
          id: track.id,
          height: track.height,
          bandwidth: track.bandwidth || 0,
          active: track.active || false,
        });
      }
    });
    setQualityLevels(Array.from(qualities.values()).sort((a, b) => b.height - a.height));
  }, []);

  const selectAudioTrack = (language: string) => {
    if (!playerRef.current) return;
    playerRef.current.selectAudioLanguage(language);
    setTimeout(updateTracks, 100);
  };

  const selectTextTrack = (language: string | null) => {
    if (!playerRef.current) return;
    if (language === null) {
      playerRef.current.setTextTrackVisibility(false);
    } else {
      playerRef.current.setTextTrackVisibility(true);
      playerRef.current.selectTextLanguage(language);
    }
    setTimeout(updateTracks, 100);
  };

  const selectQuality = (height: number | 'auto') => {
    if (!playerRef.current) return;
    
    if (height === 'auto') {
      playerRef.current.configure({ abr: { enabled: true } });
      setAutoQuality(true);
    } else {
      playerRef.current.configure({ abr: { enabled: false } });
      const tracks = playerRef.current.getVariantTracks();
      const track = tracks.find(t => t.height === height);
      if (track) {
        playerRef.current.selectVariantTrack(track, true);
      }
      setAutoQuality(false);
    }
    setTimeout(updateTracks, 100);
  };

  const toggleSettings = () => {
    setShowSettings(!showSettings);
    if (!showSettings) {
      updateTracks();
    }
  };

  const handleRetry = async () => {
    if (playerRef.current) {
      await playerRef.current.destroy();
      playerRef.current = null;
    }
    setStatus('loading');
    setErrorInfo(null);
    window.location.reload();
  };

  const getVolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeX className="w-6 h-6" />;
    return <Volume2 className="w-6 h-6" />;
  };

  return (
    <div 
      ref={containerRef}
      className={`fixed inset-0 bg-black z-50 ${isMobile && isPortrait ? 'forced-landscape' : ''}`}
      onMouseMove={resetControlsTimeout}
      onClick={resetControlsTimeout}
    >
      {/* Top Right Channel Number - Ultra Elite Style */}
      <div className="absolute top-6 right-6 z-20 pointer-events-none select-none">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: showControls ? 1 : 0, x: showControls ? 0 : 20 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col items-end"
        >
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] leading-none mb-1">Channel</span>
              <span className="text-4xl sm:text-6xl font-black text-white/90 tracking-tighter leading-none drop-shadow-2xl">
                {displayChno}
              </span>
            </div>
            <div className="w-1.5 h-12 sm:h-16 bg-primary rounded-full shadow-[0_0_20px_rgba(var(--primary-rgb),0.5)] border border-white/10" />
          </div>
        </motion.div>
      </div>

        {/* Video element */}
        <video
          ref={videoRef}
          className={`w-full h-full transition-all duration-300 ${
            aspectRatio === 'stretch' ? 'object-fill' :
            aspectRatio === 'zoom' ? 'object-cover' :
            aspectRatio === '16:9' ? 'aspect-video object-fill mx-auto my-auto h-auto max-w-full max-h-full' :
            aspectRatio === '4:3' ? 'aspect-[4/3] object-fill mx-auto my-auto h-auto max-w-full max-h-full' :
            'object-contain'
          }`}
          autoPlay
          playsInline
        />


      {/* Header overlay */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : -20 }}
        transition={{ duration: 0.2 }}
        className={`absolute top-0 left-0 right-0 z-10 p-4 sm:p-6 bg-gradient-to-b from-black/80 to-transparent ${showControls ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 focus:outline-none tv-focusable"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="text-lg sm:text-xl font-bold text-white truncate">{channel.name}</h1>

                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/50">

                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Live</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm text-white/60 truncate">{channel.group}</p>
                <div className="w-1 h-1 rounded-full bg-white/20" />
<div className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    <Users className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-bold text-primary animate-pulse tracking-wide">{channelViewers} WATCHING</span>
                  </div>
              </div>
            </div>
          </div>

      </motion.div>

      {/* Bottom controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 20 }}
        transition={{ duration: 0.2 }}
        className={`absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent ${showControls ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
          <div className="flex items-center justify-between max-w-4xl mx-auto gap-2 sm:gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Prev Channel */}
                <button
                  onClick={playPreviousChannel}
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 shadow-lg focus:outline-none hidden sm:flex tv-focusable"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                {/* Play/Pause */}
                <button
                  onClick={togglePlayPause}
                  className="p-3 sm:p-4 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 shadow-lg hover:scale-105 focus:outline-none tv-focusable"
                >
                  {isPlaying ? <Pause className="w-6 h-6 sm:w-7 sm:h-7" /> : <Play className="w-6 h-6 sm:w-7 sm:h-7" />}
                </button>

                {/* Next Channel */}
                <button
                  onClick={playNextChannel}
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 shadow-lg focus:outline-none hidden sm:flex tv-focusable"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
                
                {/* Volume with slider */}
                <div 
                  className="relative flex items-center"
                  onMouseEnter={() => setShowVolumeSlider(true)}
                  onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  <button
                    onClick={toggleMute}
                    className="p-3 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 shadow-lg hover:scale-105 focus:outline-none tv-focusable"
                  >
                    {getVolumeIcon()}
                  </button>
                  
                  <AnimatePresence>
                    {showVolumeSlider && (
                      <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 100 }}
                        exit={{ opacity: 0, width: 0 }}
                        className="ml-2 overflow-hidden"
                      >
                        <Slider
                          value={[isMuted ? 0 : volume]}
                          max={1}
                          step={0.01}
                          onValueChange={handleVolumeChange}
                          className="w-24"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Channel List */}
                <button
                  onClick={() => setShowChannels(!showChannels)}
                  className={`p-3 rounded-xl transition-all duration-200 backdrop-blur-sm border shadow-lg hover:scale-105 focus:outline-none tv-focusable ${
                    showChannels 
                      ? 'bg-white/20 text-white border-white/30' 
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/5'
                  }`}
                >
                  <List className="w-6 h-6" />
                </button>

                {/* Picture in Picture */}
                {typeof document !== 'undefined' && document.pictureInPictureEnabled && (
                  <button
                    onClick={togglePiP}
                    className={`p-3 rounded-xl transition-all duration-200 backdrop-blur-sm border shadow-lg hover:scale-105 focus:outline-none tv-focusable ${
                      isPiP 
                        ? 'bg-white/20 text-white border-white/30' 
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/5'
                    }`}
                  >
                    <PictureInPicture2 className="w-6 h-6" />
                  </button>
                )}
                
                {/* Settings */}
                <button
                  onClick={toggleSettings}
                  className={`p-3 rounded-xl transition-all duration-200 backdrop-blur-sm border shadow-lg hover:scale-105 focus:outline-none tv-focusable ${
                    showSettings 
                      ? 'bg-white/20 text-white border-white/30' 
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/5'
                  }`}
                >
                  <Settings className="w-6 h-6" />
                </button>
                
                  {/* Fullscreen */}
                  <button
                    onClick={toggleFullscreen}
                    className="p-3 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-all duration-200 backdrop-blur-sm border border-white/10 shadow-lg hover:scale-105 focus:outline-none tv-focusable"
                  >
                    {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
                  </button>
              </div>


        </div>
      </motion.div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute right-4 bottom-28 z-30 w-72 bg-black/90 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
          >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="text-white font-semibold">Settings</h3>
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors focus:outline-none tv-focusable settings-close-button"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                    <div className="flex border-b border-white/10">
                      {(['quality', 'audio', 'captions', 'aspect'] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setSettingsTab(tab)}
                          className={`flex-1 py-3 text-[10px] sm:text-xs font-medium transition-colors capitalize focus:outline-none settings-tab-button tv-focusable ${
                            settingsTab === tab 
                              ? 'text-primary border-b-2 border-primary bg-primary/10 settings-tab-active' 
                              : 'text-white/60 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>


                  <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    {settingsTab === 'quality' && (
                      <div className="p-2">
                        <button
                          onClick={() => selectQuality('auto')}
                          className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                            autoQuality ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                          }`}
                        >
                          <span>Auto</span>
                          {autoQuality && <Check className="w-4 h-4" />}
                        </button>
                        {qualityLevels.map((quality) => (
                          <button
                            key={quality.height}
                            onClick={() => selectQuality(quality.height)}
                            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                              !autoQuality && quality.active ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                            }`}
                          >
                            <span>{quality.height}p</span>
                            <span className="text-xs text-white/50">{Math.round(quality.bandwidth / 1000)} kbps</span>
                          </button>
                        ))}
                        {qualityLevels.length === 0 && (
                          <p className="text-white/50 text-sm p-3 text-center">No quality options available</p>
                        )}
                      </div>
                    )}

                      {settingsTab === 'audio' && (
                        <div className="p-2">
                          {audioTracks.map((track) => (
                            <button
                              key={track.id}
                              onClick={() => selectAudioTrack(track.language)}
                              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                                track.active ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                              }`}
                            >
                              <span className="capitalize">{track.label}</span>
                              {track.active && <Check className="w-4 h-4" />}
                            </button>
                          ))}
                          {audioTracks.length === 0 && (
                            <p className="text-white/50 text-sm p-3 text-center">No audio tracks available</p>
                          )}
                        </div>
                      )}

                      {settingsTab === 'captions' && (
                        <div className="p-2">
                          <button
                            onClick={() => selectTextTrack(null)}
                            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                              textTracks.every(t => !t.active) ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                            }`}
                          >
                            <span>Off</span>
                            {textTracks.every(t => !t.active) && <Check className="w-4 h-4" />}
                          </button>
                          {textTracks.map((track) => (
                            <button
                              key={track.id}
                              onClick={() => selectTextTrack(track.language)}
                              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                                track.active ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                              }`}
                            >
                              <span className="capitalize">{track.label}</span>
                              {track.active && <Check className="w-4 h-4" />}
                            </button>
                          ))}
                          {textTracks.length === 0 && (
                            <p className="text-white/50 text-sm p-3 text-center">No captions available</p>
                          )}
                        </div>
                      )}

                      {settingsTab === 'aspect' && (
                        <div className="p-2">
                          {[
                            { id: 'best-fit', label: 'Best Fit' },
                            { id: '16:9', label: '16:9 (Wide)' },
                            { id: '4:3', label: '4:3 (Classic)' },
                            { id: 'stretch', label: 'Stretch to Fill' },
                            { id: 'zoom', label: 'Zoom / Crop' },
                          ].map((option) => (
                            <button
                              key={option.id}
                                onClick={() => setAspectRatio(option.id as 'best-fit' | '16:9' | '4:3' | 'stretch' | 'zoom')}
                              className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors focus:outline-none settings-option-button tv-focusable ${
                                aspectRatio === option.id ? 'bg-primary/20 text-primary' : 'text-white hover:bg-white/10'
                              }`}
                            >
                              <span className="text-sm">{option.label}</span>
                              {aspectRatio === option.id && <Check className="w-4 h-4" />}
                            </button>
                          ))}
                        </div>
                      )}




              </div>
            </motion.div>
          )}
        </AnimatePresence>


      {/* Channel Switcher Sidebar */}
      <AnimatePresence>
        {showChannels && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowChannels(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-30"
            />
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-0 top-0 bottom-0 z-40 w-80 bg-black/95 backdrop-blur-2xl border-r border-white/10 flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Tv className="w-5 h-5 text-white/40" />
                      Channels
                    </h3>
                      <button 
                        onClick={() => setShowChannels(false)}
                        className="p-2 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-all focus:outline-none tv-focusable"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                      <input
                        type="text"
                        placeholder="Search channels..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all tv-focusable"
                      />
                    </div>
                  </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pt-6 px-3 pb-10 space-y-2">
                      {channels
                        .filter(ch => ch.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((ch) => {
                          const originalIndex = channels.findIndex(c => c.id === ch.id);
                          const chDisplay = formatChannelNumber(ch.chno, originalIndex >= 0 ? originalIndex : 0);
                          
                              return (
                                <motion.button
                                  key={ch.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  data-active-channel={ch.id === channel.id}
                                  onClick={() => {
                                    onChannelSelect?.(ch);
                                    setShowChannels(false);
                                  }}
                                  className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group relative overflow-hidden focus:outline-none tv-focusable channel-sidebar-item ${
                                    ch.id === channel.id 
                                      ? 'bg-white/10 text-white border border-white/20 shadow-xl' 
                                        : 'text-white/70 hover:bg-white/5 hover:text-white border border-transparent'
                                    }`}
                                >

                            <div className="absolute right-8 top-1/2 -translate-y-1/2 text-6xl font-black text-white/[0.03] select-none pointer-events-none group-hover:text-white/[0.05] transition-colors">
                              {chDisplay}
                            </div>
                            <div className={`relative w-12 h-12 rounded-xl flex-shrink-0 overflow-hidden border transition-all ${
                              ch.id === channel.id ? 'bg-white/10 border-white/20' : 'bg-white/5 border-white/5 group-hover:border-white/10'
                            }`}>
                              {ch.logo ? (
                                <img src={ch.logo} alt="" className="w-full h-full object-contain p-1.5" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Tv className="w-6 h-6 opacity-20" />
                                </div>
                              )}
                              {ch.id === channel.id && (
                                <div className="absolute inset-0 bg-white/5 flex items-center justify-center">
                                  <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 text-left relative z-10">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/50 border border-white/5">
                                  CH {chDisplay}
                                </span>
                                <p className="text-sm font-bold truncate group-hover:translate-x-1 transition-transform">
                                  {ch.name}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">

                              <span className={`text-[9px] uppercase tracking-widest font-black ${ch.id === channel.id ? 'text-white/60' : 'text-white/40'}`}>
                                {ch.provider}
                              </span>
                              <span className="text-[9px] opacity-40 font-medium translate-y-[0px]">•</span>
                              <span className="text-[9px] opacity-40 font-medium truncate uppercase tracking-tighter">
                                {ch.group}
                              </span>
                            </div>
                          </div>
                            {ch.id === channel.id && (
                              <motion.div 
                                layoutId="active-indicator"
                                className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                              />
                            )}
                          </motion.button>
                        );
                      })}
                </div>


            </motion.div>
          </>
        )}
      </AnimatePresence>

        {/* Professional Loading Overlay */}
        <AnimatePresence>
          {status === 'loading' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl z-20"
            >
              <div className="relative flex items-center justify-center">
                {/* Subtle outer glow pulse */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.15, 0.3, 0.15]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute w-48 h-48 bg-primary/20 rounded-full blur-[80px]"
                />
                
                {/* Modern subtle ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-32 h-32 rounded-full border-2 border-primary/10 border-t-primary shadow-[0_0_20px_rgba(14,165,233,0.2)]"
                />
                
                {/* Static center logo/icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.05, 1],
                    }}
                    transition={{ 
                      scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                    }}
                    className="w-20 h-20 bg-primary/5 backdrop-blur-xl rounded-3xl border border-primary/20 flex items-center justify-center shadow-2xl overflow-hidden"
                  >
                    {channel.logo ? (
                      <img 
                        src={channel.logo} 
                        alt="" 
                        className="w-12 h-12 object-contain filter drop-shadow-[0_0_12px_rgba(14,165,233,0.4)]"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                          const next = e.currentTarget.nextElementSibling as HTMLElement;
                          if (next) next.style.display = 'block';
                        }}
                      />
                    ) : null}
                    <Tv 
                      className={`w-10 h-10 text-primary ${channel.logo ? 'hidden' : 'block'}`} 
                    />
                  </motion.div>
                </div>
              </div>
              
              <div className="mt-16 text-center space-y-4">
                <div className="space-y-1">
                  <motion.h2 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-black text-white tracking-tighter"
                  >
                    {channel.name}
                  </motion.h2>
                  <div className="flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Live Broadcast</p>
                  </div>
                </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="flex gap-2 h-1 items-center">
                      {[0, 0.1, 0.2, 0.3, 0.4].map((delay, i) => (
                        <motion.div
                          key={i}
                          animate={{ 
                            height: [2, 12, 2],
                            opacity: [0.3, 1, 0.3]
                          }}
                          transition={{ duration: 1, repeat: Infinity, delay }}
                          className="w-1 bg-primary/40 rounded-full shadow-[0_0_8px_rgba(14,165,233,0.3)]"
                        />
                      ))}
                    </div>
                    <p className="text-primary/40 text-[9px] font-black uppercase tracking-[0.4em]">Initializing Stream</p>
                  </div>
              </div>

              {/* Minimal footer details */}
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-8 text-[9px] text-white/20 uppercase tracking-[0.3em] font-bold">
                <span className="flex items-center gap-2">HD Quality</span>
                <span className="w-1 h-1 rounded-full bg-white/10" />
                <span className="flex items-center gap-2">Secure Link</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Error overlay */}
      {status === 'error' && errorInfo && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/95 z-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md text-center p-8"
          >
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">
              Playback Unavailable
            </h2>
            <p className="text-white/70 mb-6">
              {errorInfo.message}
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={onBack}
                className="px-6 py-3 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors focus:ring-2 focus:ring-primary focus:outline-none"
              >
                Back to Channels
              </button>
              {errorInfo.recoverable && (
                <button
                  onClick={handleRetry}
                  className="px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors focus:ring-2 focus:ring-primary focus:outline-none flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
