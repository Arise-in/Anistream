import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Play, AlertCircle, Tv, Star } from 'lucide-react';
import type { Channel } from '@/lib/m3u-parser';
import { isLikelyRestricted, formatChannelNumber } from '@/lib/m3u-parser';
import { useLongPress } from '@/hooks/useLongPress';

interface ChannelCardProps {
  channel: Channel;
  index: number;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => void;
}

const ChannelCard: React.FC<ChannelCardProps> = memo(({ 
  channel, 
  index, 
  onClick, 
  isFavorite = false,
  onToggleFavorite 
}) => {
  const restricted = isLikelyRestricted(channel);
  const displayChno = formatChannelNumber(channel.chno, index);

  const longPressProps = useLongPress({
    onLongPress: (e) => onToggleFavorite?.(e),
    onClick: () => onClick(),
    threshold: 600
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.01, 0.2), duration: 0.2 }}
      {...longPressProps}
      tabIndex={0}
      data-section="list"
      data-index={index}
          className={`
            group/card relative w-full p-1.5 sm:p-2 rounded-xl sm:rounded-2xl overflow-hidden
            bg-white/5 border border-white/5 cursor-pointer
            transition-all duration-300 ease-out tv-focusable
            hover:border-primary/40 hover:bg-white/10
            focus:outline-none focus:bg-white/10
            text-left
            ${longPressProps.className}
          `}
      >
        <div className="flex items-center gap-2">
          {/* Channel logo */}
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-white/5 flex-shrink-0 overflow-hidden border border-white/5">
            {channel.logo ? (
              <img
                src={channel.logo}
                alt=""
                className="w-full h-full object-contain p-0.5 group-hover/card:scale-110 group-focus/card:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Tv className="w-6 h-6 text-muted-foreground/40 group-hover/card:text-primary/60 group-focus/card:text-primary/60 transition-colors" />
            </div>
          )}
          
          {/* Channel Number Badge */}
          <div className="absolute top-1 left-1 bg-primary text-[8px] font-black text-primary-foreground px-1.5 py-0.5 rounded-md shadow-sm border border-white/10 z-10 flex items-center justify-center min-w-[24px]">
            {displayChno}
          </div>
        </div>

        {/* Channel info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-foreground/90 truncate group-hover/card:text-primary group-focus/card:text-primary transition-colors tracking-tight">
            {channel.name}
          </h3>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 truncate mt-0.5">
            {channel.group}
          </p>
        </div>

        {/* Status indicator */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(e);
            }}
            className={`
              p-1.5 rounded-full transition-all duration-300 hover:scale-110 active:scale-95
              ${isFavorite 
                ? 'text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.3)]' 
                : 'text-muted-foreground/30 hover:text-yellow-500/50'}
            `}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          {restricted && (
            <AlertCircle className="w-4 h-4 text-yellow-500/40" />
          )}
        </div>
      </div>

      {/* Subtle selection bar */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 group-focus:scale-x-100 transition-transform duration-500" />
    </motion.div>
  );
});

ChannelCard.displayName = 'ChannelCard';

export default ChannelCard;
