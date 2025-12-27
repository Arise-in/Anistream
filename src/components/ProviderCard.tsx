import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Tv, Smartphone, Star, Satellite, Waves, Zap, Monitor, PlayCircle, Globe, Flame, Antenna, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import type { Provider } from '@/lib/m3u-parser';
import { useSettings } from '@/contexts/SettingsContext';

const iconMap: Record<string, React.ElementType> = {
  Smartphone,
  Star,
  Satellite,
  Waves,
  Zap,
  Monitor,
  PlayCircle,
  Globe,
  Flame,
  Antenna,
  Tv
};

interface ProviderCardProps {
  provider: Provider;
  index: number;
  isSelected?: boolean;
  status?: 'working' | 'not-working' | 'checking';
  onClick: () => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = memo(({ 
  provider, 
  index, 
  isSelected,
  status = 'checking',
  onClick 
}) => {
    const isAniflix = provider.id === 'aniflix';
    const isAnime = provider.type === 'anime';
    const { triggerHaptic } = useSettings();
    const IconComponent = provider.lucideIcon ? iconMap[provider.lucideIcon] || Tv : Tv;

    const handleClick = () => {
      triggerHaptic('light');
      onClick();
    };

    const accentColorClass = isAniflix ? 'text-red-500' : 'text-primary';
    const accentBorderClass = isAniflix ? 'hover:border-red-500/40 focus-visible:border-red-500/60' : 'hover:border-primary/40 focus-visible:border-primary/60';
    const accentBgClass = isAniflix ? 'group-hover:bg-red-500/10 group-focus-visible:bg-red-500/10' : 'group-hover:bg-primary/10 group-focus-visible:bg-primary/10';
    const accentTextClass = isAniflix ? 'group-hover:text-red-500 group-focus-visible:text-red-500' : 'group-hover:text-primary group-focus-visible:text-primary';
    const accentIndicatorClass = isAniflix ? 'bg-red-500' : 'bg-primary';

    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ 
          delay: index * 0.03, 
          duration: 0.2,
          ease: "easeOut"
        }}
        onClick={handleClick}
          className={`
            group relative w-full aspect-[16/10] rounded-xl overflow-hidden
            bg-white/5 border border-white/10
            transition-all duration-200 ease-out
            ${accentBorderClass}
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50
            focus-visible:scale-[1.03] focus-visible:bg-white/10
            tv-focusable
            ${isSelected ? (isAniflix ? 'border-red-500/60 scale-[1.03] bg-white/10' : 'border-primary/60 scale-[1.03] bg-white/10') : ''}
            ${isAnime ? (isAniflix ? 'border-red-500/20 bg-gradient-to-br from-red-500/10 via-white/[0.02] to-transparent shadow-2xl' : 'border-primary/20 bg-gradient-to-br from-primary/10 via-white/[0.02] to-transparent shadow-2xl') : ''}
          `}
        >
          {/* Anime background decoration */}
          {isAnime && (
            <div className={`absolute top-0 right-0 w-24 h-24 ${isAniflix ? 'bg-red-500/5' : 'bg-primary/5'} rounded-full blur-3xl -mr-10 -mt-10`} />
          )}
  
            {/* Content */}
            <div className="relative h-full flex flex-col items-center justify-center p-2.5 sm:p-6 gap-1.5 sm:gap-3">
              {/* Provider icon or logo */}
              <div className={`w-8 h-8 xs:w-10 xs:h-10 sm:w-14 sm:h-14 rounded-lg xs:rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center ${accentBgClass} transition-colors overflow-hidden`}>
                {provider.lucideIcon ? (
                  <IconComponent className={`w-4 h-4 xs:w-5 xs:h-5 sm:w-7 sm:h-7 ${isAniflix ? 'text-red-500/80' : 'text-primary/80'} ${accentTextClass} transition-colors`} />
                ) : provider.logo ? (
                  <img src={provider.logo} alt={provider.displayName} className="w-full h-full object-contain p-1.5 xs:p-2 sm:p-3" />
                ) : (
                  <IconComponent className={`w-4 h-4 xs:w-5 xs:h-5 sm:w-7 sm:h-7 ${isAniflix ? 'text-red-500/80' : 'text-primary/80'} ${accentTextClass} transition-colors`} />
                )}
              </div>
            
              {/* Provider name */}
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  <h3 className={`text-[10px] xs:text-xs sm:text-base font-bold text-foreground/90 ${accentTextClass} transition-colors tracking-tight line-clamp-1`}>
                    {provider.displayName}
                  </h3>
                  {status === 'working' && (
                    <CheckCircle2 className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-green-500" />
                  )}
                  {status === 'not-working' && (
                    <AlertCircle className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-destructive" />
                  )}
                  {status === 'checking' && (
                    <Loader2 className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-muted-foreground animate-spin" />
                  )}
                </div>
                <div className="flex flex-col items-center">
                  {status === 'not-working' && (
                    <span className="text-[6px] xs:text-[7px] sm:text-[9px] font-black uppercase text-destructive tracking-widest mb-1">Provider Offline</span>
                  )}
                  {provider.category ? (
                    <p className="text-[7px] xs:text-[8px] sm:text-[10px] font-medium text-muted-foreground/60 truncate">
                      {provider.category}
                    </p>
                  ) : provider.channelCount !== undefined && (
                    <p className="text-[7px] xs:text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1">
                      {provider.channelCount} Streams
                    </p>
                  )}
                </div>
              </div>
            </div>


      {/* Subtle selection indicator */}
      <div className={`absolute inset-x-0 bottom-0 h-1 ${accentIndicatorClass} scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-300 origin-center`} />
    </motion.button>
  );
});

ProviderCard.displayName = 'ProviderCard';

export default ProviderCard;
