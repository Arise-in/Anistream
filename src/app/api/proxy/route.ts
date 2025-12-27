import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-stream-url, x-stream-cookie, x-stream-user-agent, x-stream-referer, x-stream-origin, x-auth-type, x-rewrite-m3u8',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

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
      if (trimmed.includes('URI=')) {
        return line.replace(/URI="([^"]+)"/, (match, uri) => {
          try {
            const absoluteUri = new URL(uri, baseUrl);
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
    
    try {
      const absoluteUrl = new URL(trimmed, baseUrl);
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

export async function GET(req: NextRequest) {
  return handleRequest(req);
}

export async function POST(req: NextRequest) {
  return handleRequest(req);
}

export async function OPTIONS() {
  return new NextResponse(null, { headers: corsHeaders });
}

async function handleRequest(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const params = url.searchParams;
    const proxyBaseUrl = `${url.protocol}//${url.host}${url.pathname}`;
    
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

    const getParam = (name: string, headerName?: string) => {
      for (const [k, v] of params.entries()) {
        if (k.toLowerCase() === name.toLowerCase()) {
          return decodeURIComponent(v);
        }
      }
      if (headerName) {
        for (const [k, v] of params.entries()) {
          if (k.toLowerCase() === headerName.toLowerCase()) {
            return decodeURIComponent(v);
          }
        }
      }
      for (const k in bodyParams) {
        if (k.toLowerCase() === name.toLowerCase()) {
          return bodyParams[k];
        }
      }
      const val = (headerName ? req.headers.get(headerName) : null);
      if (val) return val;
      
      return null;
    };

    let streamUrl = getParam('url', 'x-stream-url') || getParam('streamUrl') || getParam('path');
    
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

    if (!streamUrl || streamUrl === 'undefined' || streamUrl === 'null' || streamUrl === '') {
      return NextResponse.json({ error: 'Missing stream URL' }, { status: 400, headers: corsHeaders });
    }

    if (streamCookie && streamCookie.includes('hdntl=')) {
      const hdntlMatch = streamCookie.match(/hdntl=([^;]+)/);
      if (hdntlMatch && hdntlMatch[1]) {
        const hdntlValue = hdntlMatch[1].trim();
        if (!streamUrl.includes('hdntl=')) {
          const separator = streamUrl.includes('?') ? '&' : '?';
          streamUrl = `${streamUrl}${separator}hdntl=${encodeURIComponent(hdntlValue)}`;
        }
      }
    }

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

      if (authType === 'referer' || streamReferer || streamOrigin) {
        if (streamReferer) headers['Referer'] = streamReferer;
        if (streamOrigin) headers['Origin'] = streamOrigin;
        headers['Sec-Fetch-Dest'] = 'empty';
        headers['Sec-Fetch-Mode'] = 'cors';
        headers['Sec-Fetch-Site'] = 'cross-site';
      }

      return headers;
    };

    const randomIp = `122.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const upstreamHeaders = createUpstreamHeaders(streamUserAgent, randomIp);

    const response = await fetch(streamUrl, {
      method: 'GET',
      headers: upstreamHeaders,
      redirect: 'follow',
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Upstream error: ${response.status}` }, { status: response.status, headers: corsHeaders });
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const isM3U8 = contentType.includes('mpegurl') || contentType.includes('mpegURL') || streamUrl.includes('.m3u8');
    
    if (shouldRewrite && isM3U8) {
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
        },
      });
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
    
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal Server Error' }, { status: 500, headers: corsHeaders });
  }
}
