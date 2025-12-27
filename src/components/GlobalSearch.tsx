import React, { useState, useEffect } from 'react';
import { Search, X, Play, Tv, Loader2, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PROVIDERS, fetchM3U, type Channel, type Provider } from '@/lib/m3u-parser';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { addRecentChannel } from '@/hooks/useRecentChannels';
import { useSettings } from '@/contexts/SettingsContext';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult extends Channel {
  providerInfo: Provider;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const { triggerHaptic } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [allChannels, setAllChannels] = useState<SearchResult[]>([]);
  const [hasLoadedAll, setHasLoadedAll] = useState(false);
  const router = useRouter();
  
  // Pre-load all channels when dialog opens
  useEffect(() => {
    if (isOpen && !hasLoadedAll) {
      const loadAll = async () => {
        setIsLoading(true);
        try {
          const liveProviders = PROVIDERS.filter(p => p.type === 'live');
          const channelPromises = liveProviders.map(async (provider) => {
            try {
              const channels = await fetchM3U(provider.id);
              return channels.map(c => ({ ...c, providerInfo: provider }));
            } catch (e) {
              console.error(`Search failed for ${provider.id}`, e);
              return [];
            }
          });

          const results = await Promise.all(channelPromises);
          setAllChannels(results.flat());
          setHasLoadedAll(true);
        } catch (e) {
          console.error('Global search load failed', e);
        } finally {
          setIsLoading(false);
        }
      };
      loadAll();
    }
  }, [isOpen, hasLoadedAll]);

  // Filter results based on query
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const filtered = allChannels.filter(c => 
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.group.toLowerCase().includes(query.toLowerCase()) ||
      c.providerInfo.displayName.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 50);

    setResults(filtered);
  }, [query, allChannels]);

  const handleSelect = (channel: SearchResult) => {
    triggerHaptic('medium');
    addRecentChannel(channel);
    router.push(`/player/${encodeURIComponent(channel.id)}`);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0 bg-background/95 backdrop-blur-2xl border-border text-foreground overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <Search className="w-5 h-5 text-primary" />
            <Input
              autoFocus
              placeholder="Search channels, movies, or providers..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg h-10 p-0 placeholder:text-muted-foreground/30 tv-focusable"
            />

          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground/40" />
          </button>
        </div>

        <ScrollArea className="max-h-[60vh]">
          <div className="p-2">
            {query.length > 0 && query.length < 2 && (
              <div className="py-12 text-center text-muted-foreground/40">
                <p className="text-sm font-medium">Type at least 2 characters to search...</p>
              </div>
            )}

            {query.length >= 2 && results.length === 0 && !isLoading && (
              <div className="py-12 text-center text-muted-foreground/40">
                <Search className="w-12 h-12 mx-auto mb-4 opacity-10" />
                <p className="text-sm font-medium">No streams found for "{query}"</p>
              </div>
            )}

            <div className="space-y-1">
              {results.map((channel) => (
                <button
                  key={`${channel.provider}-${channel.id}`}
                  onClick={() => handleSelect(channel)}
                  className="w-full group flex items-center gap-4 p-3 rounded-xl hover:bg-muted transition-all duration-200 text-left"
                >
                  <div className="w-12 h-12 rounded-lg bg-muted border border-border overflow-hidden flex-shrink-0 relative group-hover:border-primary/40">
                    {channel.logo ? (
                      <img src={channel.logo} alt="" className="w-full h-full object-contain p-2" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Tv className="w-5 h-5 text-muted-foreground/20" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
                        {channel.name}
                      </h4>
                      <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[8px] font-black uppercase tracking-widest border border-primary/10">
                        {channel.providerInfo.displayName}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium truncate mt-0.5">
                      {channel.group}
                    </p>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg">
                      <Play className="w-4 h-4 text-primary-foreground fill-current translate-x-0.5" />
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {!query && !isLoading && (
              <div className="py-8 px-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/20 mb-4">Quick Search Tips</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-muted/50 border border-border">
                    <p className="text-xs font-bold text-muted-foreground/60 mb-1">Provider Names</p>
                    <p className="text-[10px] text-muted-foreground/30">Search "Jio" or "Star" to see all from them.</p>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/50 border border-border">
                    <p className="text-xs font-bold text-muted-foreground/60 mb-1">Categories</p>
                    <p className="text-[10px] text-muted-foreground/30">Search "Sports" or "News" for groups.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {results.length > 0 && (
          <div className="p-3 border-t border-border bg-muted/30 flex items-center justify-between">
            <p className="text-[10px] font-bold text-muted-foreground/20 uppercase tracking-widest">
              Showing {results.length} results
            </p>
            <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-widest">
              Tap to Play <ArrowRight className="w-3 h-3" />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
