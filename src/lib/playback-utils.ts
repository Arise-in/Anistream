import type { Channel } from './m3u-parser';

export type PlaybackStatus = 
  | 'loading'
  | 'playing'
  | 'error'
  | 'restricted'
  | 'unsupported';

export interface PlaybackError {
  type: 'network' | 'drm' | 'cors' | 'format' | 'unknown';
  message: string;
  recoverable: boolean;
}

// Analyze error and provide user-friendly message
export function analyzePlaybackError(error: unknown): PlaybackError {
  const errorStr = String(error).toLowerCase();
  const errorObj = error as { error?: { code?: number; data?: { response?: { status?: number } } } };
  
  // Check for HTTP error codes in dash.js errors
  if (errorObj?.error?.code === 27 || errorObj?.error?.code === 28) {
    // Fragment loading errors
    const httpCode = errorObj?.error?.data?.response?.status;
    if (httpCode === 403 || httpCode === 401) {
      return {
        type: 'cors',
        message: 'This stream requires authentication that browsers cannot provide. The CDN blocks direct browser access.',
        recoverable: true,
      };
    }
  }
  
  // Check for 403/401 in error message
  if (errorStr.includes('403') || errorStr.includes('forbidden')) {
    return {
      type: 'cors',
      message: 'Access denied (403). This stream requires authentication cookies that browsers cannot send.',
      recoverable: true,
    };
  }
  
  if (errorStr.includes('401') || errorStr.includes('unauthorized')) {
    return {
      type: 'cors',
      message: 'Authentication required. This stream needs credentials that browsers cannot provide.',
      recoverable: true,
    };
  }
  
  if (errorStr.includes('cors') || errorStr.includes('cross-origin')) {
    return {
      type: 'cors',
      message: 'This stream is blocked by browser security policies (CORS).',
      recoverable: false,
    };
  }
  
  if (errorStr.includes('drm') || errorStr.includes('encrypted')) {
    return {
      type: 'drm',
      message: 'This stream requires DRM which is not supported in this browser.',
      recoverable: false,
    };
  }
  
  if (errorStr.includes('network') || errorStr.includes('fetch') || errorStr.includes('404')) {
    return {
      type: 'network',
      message: 'Unable to connect to stream. The channel may be temporarily unavailable.',
      recoverable: true,
    };
  }
  
  if (errorStr.includes('format') || errorStr.includes('codec') || errorStr.includes('unsupported')) {
    return {
      type: 'format',
      message: 'This stream format is not supported by your browser.',
      recoverable: false,
    };
  }
  
  return {
    type: 'unknown',
    message: 'An unexpected error occurred during playback.',
    recoverable: true,
  };
}

// Get playback capability for channel
export function canPlayInBrowser(channel: Channel): { 
  canPlay: boolean; 
  reason?: string;
  confidence: 'high' | 'medium' | 'low';
} {
  const url = channel.url.toLowerCase();
  
  // Cookie-based auth streams work via proxy
  if (channel.authType === 'cookie') {
    return { 
      canPlay: true, 
      reason: 'Streams through proxy',
      confidence: 'medium' 
    };
  }
  
  // Referer-based auth (zee5) works via proxy
  if (channel.authType === 'referer') {
    return { 
      canPlay: true, 
      reason: 'Streams through proxy with Referer',
      confidence: 'medium' 
    };
  }
  
  // URL param auth - high confidence
  if (channel.authType === 'url-param') {
    return { canPlay: true, confidence: 'high' };
  }
  
  // DASH streams - usually work with dash.js
  if (url.includes('.mpd')) {
    return { canPlay: true, confidence: 'medium' };
  }
  
  // HLS streams - native support in Safari, needs hls.js elsewhere
  if (url.includes('.m3u8')) {
    return { canPlay: true, confidence: 'high' };
  }
  
  // Direct MP4/TS - usually works
  if (url.includes('.mp4') || url.includes('.ts')) {
    return { canPlay: true, confidence: 'high' };
  }
  
  // Unknown format
  return { 
    canPlay: true, 
    reason: 'Unknown stream format',
    confidence: 'low',
  };
}

// Format duration for display
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}
