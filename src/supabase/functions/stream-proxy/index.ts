import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-stream-url, x-stream-cookie, x-stream-user-agent, x-stream-referer, x-stream-origin, x-auth-type, x-rewrite-m3u8',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

// Helper to rewrite M3U8 content
function rewriteM3U8(content: string, baseUrl: string, proxyBaseUrl: string, params: URLSearchParams): string {
  const lines = content.split('\n');
  let baseUri: URL;
  try {
    baseUri = new URL(baseUrl);
  } catch {
    return content;
  }
  
  const baseParams = baseUri.searchParams;

  const rewrittenLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      // Handle EXT-X-KEY or other tags with URIs
      if (trimmed.includes('URI=')) {
        return line.replace(/URI="([^"]+)"/, (match, uri) => {
          try {
            const absoluteUri = new URL(uri, baseUrl);
            // Propagate query params from base manifest (critical for Akamai tokens)
            for (const [k, v] of baseParams.entries()) {
              if (!absoluteUri.searchParams.has(k)) {
                absoluteUri.searchParams.set(k, v);
              }
            }
            const p = new URLSearchParams(params);
            p.set('url', absoluteUri.toString());
            return `URI="${proxyBaseUrl}?${p.toString()}"`;
          } catch {
            return match;
          }
        });
      }
      return line;
    }
    
    // This is a URL (segment or sub-playlist)
    try {
      const absoluteUrl = new URL(trimmed, baseUrl);
      // Propagate query params from base manifest (like hdntl, token, etc.)
      for (const [k, v] of baseParams.entries()) {
        if (!absoluteUrl.searchParams.has(k)) {
          absoluteUrl.searchParams.set(k, v);
        }
      }
      const p = new URLSearchParams(params);
      p.set('url', absoluteUrl.toString());
      return `${proxyBaseUrl}?${p.toString()}`;
    } catch {
      return line;
    }
  });
  
  return rewrittenLines.join('\n');
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const params = url.searchParams;
    const proxyBaseUrl = `${url.protocol}//${url.host}${url.pathname}`;
    
    // Support reading params from JSON body for POST requests
    let bodyParams: Record<string, string> = {};
    if (req.method === 'POST') {
      try {
        const text = await req.text();
        if (text) {
          bodyParams = JSON.parse(text);
        }
      } catch {
        // Not a JSON body
      }
    }

    // Helper to get param from query OR body OR headers
    const getParam = (name: string, headerName?: string) => {
      // 1. Check query params (case-insensitive)
      for (const [k, v] of params.entries()) {
        if (k.toLowerCase() === name.toLowerCase()) {
          return decodeURIComponent(v);
        }
      }
      // 2. Try header name as query param
      if (headerName) {
        for (const [k, v] of params.entries()) {
          if (k.toLowerCase() === headerName.toLowerCase()) {
            return decodeURIComponent(v);
          }
        }
      }
      // 3. Check body params (case-insensitive)
      for (const k in bodyParams) {
        if (k.toLowerCase() === name.toLowerCase()) {
          return bodyParams[k];
        }
      }
      // 4. Check headers
      const val = (headerName ? req.headers.get(headerName) : null);
      if (val) return val;
      
      return null;
    };

    // Get stream details - prioritize 'url' then 'streamUrl' then 'path'
    let streamUrl = getParam('url', 'x-stream-url') || getParam('streamUrl') || getParam('path');
    
    // Additional fallback: manually parse URL parameter
    if (!streamUrl) {
      const fullSearch = url.search;
      const urlMatch = fullSearch.match(/[?&]url=([^&]+)/i);
      if (urlMatch && urlMatch[1]) {
        try {
          streamUrl = decodeURIComponent(urlMatch[1]);
        } catch {
          streamUrl = urlMatch[1];
        }
      }
    }

    const authType = getParam('auth', 'x-auth-type') || 'cookie';
    const streamCookie = getParam('cookie', 'x-stream-cookie');
    const streamReferer = getParam('referer', 'x-stream-referer');
    const streamOrigin = getParam('origin', 'x-stream-origin');
    const streamUserAgent = getParam('ua', 'x-stream-user-agent') || 
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    const shouldRewrite = getParam('rewrite', 'x-rewrite-m3u8') === 'true';

    // Validate stream URL
    if (!streamUrl || streamUrl === 'undefined' || streamUrl === 'null' || streamUrl === '') {
      console.error('❌ Missing stream URL');
      console.error('Request URL:', req.url);
      console.error('Parsed params:', Object.fromEntries(params.entries()));
      
      return new Response(JSON.stringify({ 
        error: 'Missing stream URL', 
        receivedUrl: req.url,
        parsedParams: Object.fromEntries(params.entries()),
        hint: 'Use URLSearchParams on client side to build the URL'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('✅ Stream URL:', streamUrl.substring(0, 100) + '...');

    const isStarline = streamUrl.includes('hotstar.com') || streamUrl.includes('jcevents.hotstar.com');
    const isLiveIndia = streamUrl.includes('jiocinema.com') || streamUrl.includes('jio.com');

    // Add hdntl token to URL if present in cookie but missing from URL
    if (streamCookie && streamCookie.includes('hdntl=')) {
      const hdntlMatch = streamCookie.match(/hdntl=([^;]+)/);
      if (hdntlMatch && hdntlMatch[1]) {
        const hdntlValue = hdntlMatch[1].trim();
        if (!streamUrl.includes('hdntl=')) {
          const separator = streamUrl.includes('?') ? '&' : '?';
          streamUrl = `${streamUrl}${separator}hdntl=${encodeURIComponent(hdntlValue)}`;
          console.log('✅ Added hdntl token to URL');
        }
      }
    }

    // Build request headers for upstream
    const createUpstreamHeaders = (ua: string, ip: string) => {
      const headers: Record<string, string> = {
        'User-Agent': ua,
        'X-Forwarded-For': ip,
        'X-Real-IP': ip,
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
      };

      if (streamCookie) {
        headers['Cookie'] = streamCookie;
      }

      if (authType === 'referer' || streamReferer || streamOrigin || isStarline || isLiveIndia) {
        if (streamReferer) {
          headers['Referer'] = streamReferer;
        } else if (isStarline) {
          headers['Referer'] = 'https://www.hotstar.com/';
        } else if (isLiveIndia) {
          headers['Referer'] = 'https://www.jiocinema.com/';
        }

        if (streamOrigin) {
          headers['Origin'] = streamOrigin;
        } else if (isStarline) {
          headers['Origin'] = 'https://www.hotstar.com';
        } else if (isLiveIndia) {
          headers['Origin'] = 'https://www.jiocinema.com';
        }
        
        headers['Sec-Fetch-Dest'] = 'empty';
        headers['Sec-Fetch-Mode'] = 'cors';
        headers['Sec-Fetch-Site'] = 'cross-site';
      }

      return headers;
    };

    // Generate random Indian IP
    const randomIp = `122.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const upstreamHeaders = createUpstreamHeaders(streamUserAgent, randomIp);

    console.log('🔄 Fetching upstream...');

    // Fetch from upstream
    let response = await fetch(streamUrl, {
      method: 'GET',
      headers: upstreamHeaders,
      redirect: 'follow',
    });

    // Fallback strategy for 475, 403, or 401 errors
    if ([475, 403, 401].includes(response.status) && (isStarline || isLiveIndia)) {
      console.log(`⚠️ Received ${response.status}, trying mobile UA fallback...`);
      
      // Try with a mobile User-Agent
      const mobileUA = isLiveIndia 
        ? 'JioCinema/24.11.120 (Linux;Android 11) ExoPlayerLib/2.18.2'
        : 'Mozilla/5.0 (Linux; Android 12; SM-S906N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
      
      const fallbackIp = `49.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
      const fallbackHeaders = createUpstreamHeaders(mobileUA, fallbackIp);
      
      response = await fetch(streamUrl, {
        method: 'GET',
        headers: fallbackHeaders,
        redirect: 'follow',
      });

      if (!response.ok) {
        console.log(`⚠️ Mobile UA failed too (${response.status}), trying without cookies...`);
        // Last resort: try without cookies
        delete fallbackHeaders['Cookie'];
        response = await fetch(streamUrl, {
          method: 'GET',
          headers: fallbackHeaders,
          redirect: 'follow',
        });
      }
    }

    if (!response.ok) {
      console.error(`❌ Upstream error ${response.status}`);
      
      // Special message for token expiration
      let errorMsg = `Upstream error: ${response.status}`;
      if (response.status === 475 || response.status === 403) {
        errorMsg = 'Stream token expired or invalid. Please refresh the playlist to get new tokens.';
      }
      
      return new Response(JSON.stringify({ 
        error: errorMsg,
        status: response.status,
        hint: response.status === 475 ? 'Token expired - fetch fresh M3U8 playlist' : undefined
      }), {
        status: response.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('✅ Upstream response OK');

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const isM3U8 = contentType.includes('mpegurl') || contentType.includes('mpegURL') || streamUrl.includes('.m3u8');
    
    if (shouldRewrite && isM3U8) {
      console.log('🔄 Rewriting M3U8...');
      const text = await response.text();
      
      const rewriteParams = new URLSearchParams();
      if (streamCookie) rewriteParams.set('cookie', streamCookie);
      if (streamReferer) rewriteParams.set('referer', streamReferer);
      if (streamOrigin) rewriteParams.set('origin', streamOrigin);
      if (streamUserAgent) rewriteParams.set('ua', streamUserAgent);
      rewriteParams.set('auth', authType);
      rewriteParams.set('rewrite', 'true');

      const rewrittenContent = rewriteM3U8(text, streamUrl, proxyBaseUrl, rewriteParams);
      
      return new Response(rewrittenContent, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/vnd.apple.mpegurl',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
    }

    // Stream the response back (for segments or non-rewritten manifests)
    console.log('✅ Streaming response');
    
    return new Response(response.body, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Exception:', errorMessage);
    
    return new Response(JSON.stringify({ 
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});