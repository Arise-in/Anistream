// Auth type determines how the stream is accessed
export type StreamAuthType = 
  | 'none'           // No auth needed, direct browser access
  | 'url-param'      // Auth token in URL (Type 1: Amazon, Disney, Jio)
  | 'cookie'         // Requires Cookie header via proxy (Type 2: Zee TV, Airtel)
  | 'referer';       // Requires Referer/Origin headers via proxy (Type 3: zee5.com, Aaj Tak)

export interface Channel {
  id: string;
  name: string;
  logo: string;
  group: string;
  url: string;
  provider: string;
  headers?: Record<string, string>;
  cookie?: string;
  userAgent?: string;
  licenseKey?: string;
  licenseType?: string;
  authParam?: string; // Auth query parameter extracted from URL
  isProtected: boolean; // Whether stream requires auth cookies
  authType: StreamAuthType; // How to authenticate the stream
    // For referer-based auth (Type 3)
    referer?: string;
    origin?: string;
    chno?: string;
  }

export type ProviderType = 'live' | 'anime';

export interface Provider {
  id: string;
  name: string;
  displayName: string;
  category?: string;
  logo?: string;
  lucideIcon?: string;
  channelCount?: number;
  type?: ProviderType;
}

export interface Anime {
  aid: string;
  name: string;
  jname: string;
  poster: string;
  banner: string;
}

// Available providers
export const PROVIDERS: Provider[] = [
  { id: 'jtv', name: 'jtv', displayName: 'Live Tv', category: 'Live TV · India', type: 'live', lucideIcon: 'Antenna' },
  { id: 'jstar', name: 'jstar', displayName: 'Starline', category: 'Live TV · Mixed', type: 'live', lucideIcon: 'Star' },
  { id: 'dishtv', name: 'dishtv', displayName: 'Dish Plus', category: 'Live TV · DTH', type: 'live', lucideIcon: 'Satellite' },
  { id: 'waves', name: 'waves', displayName: 'News Waves', category: 'Live TV · News', type: 'live', lucideIcon: 'Waves' },
  { id: 'shoq', name: 'shoq', displayName: 'Shoq TV', category: 'Live TV · Entertainment', type: 'live', lucideIcon: 'Zap' },
  { id: 'lgtv', name: 'lgtv', displayName: 'Smart Tv channles', category: 'Live TV · FAST Channels', type: 'live', lucideIcon: 'Monitor' },
  { id: 'runn', name: 'runn', displayName: 'Enter10 Tv', category: 'Live TV · Mixed', type: 'live', lucideIcon: 'PlayCircle' },
  { id: 'amzusa', name: 'amzusa', displayName: 'Global Tv', category: 'Live TV · International', type: 'live', lucideIcon: 'Globe' },
    { id: 'aniflix', name: 'aniflix', displayName: 'Aniflix', category: 'Anime · Premium', type: 'anime', logo: '/aniflix-logo.svg' },

];

// Parse M3U playlist content
export function parseM3U(content: string, providerId: string): Channel[] {
  const lines = content.split('\n');
  const channels: Channel[] = [];
  let currentChannel: Partial<Channel> | null = null;
  let nextChannelProps: Partial<Channel> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

      if (line.startsWith('#EXTINF:')) {
        const logoMatch = line.match(/tvg-logo="([^"]*)"/);
        const groupMatch = line.match(/group-title="([^"]*)"/);
        const chnoMatch = line.match(/tvg-chno="([^"]*)"/);
        
        const commaIndex = line.lastIndexOf(',');
        const name = commaIndex > -1 ? line.substring(commaIndex + 1).trim() : 'Unknown Channel';

        currentChannel = {
          id: `${providerId}-${channels.length}`,
          name: name,
          logo: logoMatch ? logoMatch[1] : '',
          chno: chnoMatch ? chnoMatch[1] : undefined,
          group: groupMatch ? groupMatch[1] : 'Uncategorized',
          provider: providerId,
          headers: {},
          ...nextChannelProps
        };
        nextChannelProps = {};
      } else if (line.startsWith('#EXTVLCOPT:')) {
        const target = currentChannel || nextChannelProps;
        if (!target.headers) target.headers = {};
        
        const userAgentMatch = line.match(/#EXTVLCOPT:http-user-agent=(.+)/);
        if (userAgentMatch) {
          target.userAgent = userAgentMatch[1];
          target.headers['User-Agent'] = userAgentMatch[1];
        }
        
        const headerMatch = line.match(/#EXTVLCOPT:http-(.+?)=(.+)/);
        if (headerMatch && headerMatch[1] !== 'user-agent') {
          const key = headerMatch[1].toLowerCase();
          const value = headerMatch[2];
          target.headers[headerMatch[1]] = value;
          
          if (key === 'referrer' || key === 'referer') target.referer = value;
          if (key === 'origin') target.origin = value;
        }
    } else if (line.startsWith('#EXTHTTP:')) {
      const target = currentChannel || nextChannelProps;
      if (!target.headers) target.headers = {};
      
      try {
        const jsonMatch = line.match(/#EXTHTTP:(.+)/);
        if (jsonMatch) {
          const httpHeaders = JSON.parse(jsonMatch[1]);
          if (httpHeaders.cookie) {
            target.cookie = httpHeaders.cookie;
            target.headers['Cookie'] = httpHeaders.cookie;
          }
          Object.assign(target.headers, httpHeaders);
        }
      } catch (e) {
        console.warn('Failed to parse EXTHTTP:', line);
      }
    } else if (line.startsWith('#KODIPROP:')) {
      const target = currentChannel || nextChannelProps;
      
      const licenseTypeMatch = line.match(/#KODIPROP:inputstream\.adaptive\.license_type=(.+)/);
      if (licenseTypeMatch) {
        target.licenseType = licenseTypeMatch[1];
      }
      
      const licenseKeyMatch = line.match(/#KODIPROP:inputstream\.adaptive\.license_key=(.+)/);
      if (licenseKeyMatch) {
        target.licenseKey = licenseKeyMatch[1];
      }
    } else if (line && !line.startsWith('#') && currentChannel) {
      currentChannel.url = line;
      
      try {
        const raw = line;

        const pickRawParam = (key: string) => {
          const re = new RegExp(`[?&]${key}=([^&]+)`);
          const m = raw.match(re);
          return m?.[1] ?? null;
        };

        const hdnea = pickRawParam('__hdnea__');
        const hdntl = pickRawParam('hdntl');
        const token = pickRawParam('token');

        if (hdnea) {
          currentChannel.authParam = `__hdnea__=${hdnea}`;
        } else if (hdntl) {
          currentChannel.authParam = `hdntl=${hdntl}`;
        } else if (token) {
          currentChannel.authParam = `token=${token}`;
        } else {
          const qIndex = raw.indexOf('?');
          if (qIndex >= 0 && qIndex < raw.length - 1) {
            currentChannel.authParam = raw.slice(qIndex + 1);
          }
        }
      } catch {
        // ignore
      }

      const hasCookie = !!currentChannel.cookie;
      const hasAuthParam = !!currentChannel.authParam;

      const urlParamOnlyCDNs = [
        'jiotvpllive.cdn.jio.com',
        'jiotvmtlive.cdn.jio.com', 
        'cdn.jio.com',
        'ottb.live.cf.ww.aiv-cdn.net',
        'aiv-cdn.net',
        'linear.mediatailor.',
      ];
      const isUrlParamOnlyCDN = urlParamOnlyCDNs.some(d => line.includes(d));

      const directPlayProviders = new Set(['lgtv', 'runn', 'waves']);
      const isDirectPlayProvider = directPlayProviders.has(providerId);

        const isZee5Domain = line.includes('zee5.com');
        const isHotstarDomain = line.includes('hotstar.com');
        
        const isDishTV = providerId === 'dishtv';
        
        if (isDishTV || isDirectPlayProvider || (!hasCookie && !hasAuthParam && !isZee5Domain && !isHotstarDomain)) {
          currentChannel.authType = 'none';
          currentChannel.isProtected = false;
          if (!isDishTV) {
            currentChannel.headers = {};
            currentChannel.cookie = undefined;
            currentChannel.userAgent = undefined;
          }
        } else if (isZee5Domain || isHotstarDomain) {
          currentChannel.authType = 'referer';
          currentChannel.isProtected = true;
          
          if (isZee5Domain) {
            currentChannel.referer = currentChannel.referer || 'https://www.zee5.com/';
            currentChannel.origin = currentChannel.origin || 'https://www.zee5.com';
          } else if (isHotstarDomain) {
            currentChannel.referer = currentChannel.referer || 'https://www.hotstar.com/';
            currentChannel.origin = currentChannel.origin || 'https://www.hotstar.com';
          }

          currentChannel.userAgent =
            currentChannel.userAgent ||
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36';
        } else if (isUrlParamOnlyCDN && hasAuthParam) {
          currentChannel.authType = 'url-param';
          currentChannel.isProtected = false;
          currentChannel.cookie = undefined;
          currentChannel.userAgent = undefined;
          currentChannel.headers = {};
        } else if (hasAuthParam) {
        currentChannel.authType = 'url-param';
        currentChannel.isProtected = false;
      } else if (hasCookie) {
        currentChannel.authType = 'cookie';
        currentChannel.isProtected = true;
      } else {
        currentChannel.authType = 'none';
        currentChannel.isProtected = false;
      }

      channels.push(currentChannel as Channel);
      currentChannel = null;
    }
  }

  return channels;
}

export async function fetchM3U(providerId: string): Promise<Channel[]> {
  const urls = [
    `https://raw.githubusercontent.com/alex8875/m3u/main/${providerId}.m3u`,
    `https://raw.githubusercontent.com/Arise-in/m3u/main/${providerId}.m3u`
  ];
  
  let lastError: any = null;

  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        lastError = new Error(`Failed to fetch from ${url}: ${response.status}`);
        continue;
      }
      
      const content = await response.text();
      
      // Check for error markers in the content
      if (content.includes('error(1)') || content.includes('404: Not Found') || content.trim().length < 10) {
        lastError = new Error(`Provider at ${url} is returning error content.`);
        continue;
      }
      
      return parseM3U(content, providerId);
    } catch (error) {
      console.error(`Error fetching M3U for ${providerId} from ${url}:`, error);
      lastError = error;
    }
  }
  
  throw lastError || new Error('All M3U providers failed or are offline.');
}

export async function checkProviderStatus(providerId: string): Promise<boolean> {
  if (providerId === 'aniflix') return true; // Anime provider usually has different logic
  
  const urls = [
    `https://raw.githubusercontent.com/alex8875/m3u/main/${providerId}.m3u`,
    `https://raw.githubusercontent.com/Arise-in/m3u/main/${providerId}.m3u`
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) continue;
      
      const text = await response.text();
      if (text.includes('error(1)') || text.includes('404: Not Found') || text.trim().length < 10) {
        continue;
      }
      return true;
    } catch {
      continue;
    }
  }
  
  return false;
}

export async function fetchAnimeData(): Promise<Anime[]> {
  const url = 'https://raw.githubusercontent.com/OtakuFlix/ADATA/refs/heads/main/anime_data.txt';
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch anime data: ${response.status}`);
    }
    const data = await response.json();
    
    return data.map((item: Record<string, unknown>) => ({
      ...item,
      aid: String(item.aid),
      poster: typeof item.poster === 'string' && item.poster.includes(',') 
        ? item.poster.split(',')[0].trim() 
        : (item.poster as string)
    })) as Anime[];
  } catch (error) {
    console.error('Error fetching anime data:', error);
    throw error;
  }
}

export function getChannelGroups(channels: Channel[]): string[] {
  const groups = new Set(channels.map(c => c.group));
  return Array.from(groups).sort();
}

export function getStreamType(url: string): 'dash' | 'hls' | 'direct' | 'unknown' {
  if (url.includes('.mpd')) return 'dash';
  if (url.includes('.m3u8')) return 'hls';
  if (url.includes('.mp4') || url.includes('.ts')) return 'direct';
  return 'unknown';
}

export function isLikelyRestricted(channel: Channel): boolean {
  if (channel.headers && Object.keys(channel.headers).length > 0) {
    return true;
  }
  const restrictedProviders = ['jcinema'];
  return restrictedProviders.includes(channel.provider);
}

export function formatChannelNumber(chno: string | number | undefined, index: number): string {
  let num = chno ? String(chno) : String(index + 1);
  if (num === '0' || num === '00' || num === '000') {
    num = String(index + 1);
  }
  return num.padStart(3, '0');
}
