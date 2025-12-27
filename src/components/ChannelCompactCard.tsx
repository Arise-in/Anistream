import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Tv } from 'lucide-react';
import type { Channel } from '@/lib/m3u-parser';
import { formatChannelNumber } from '@/lib/m3u-parser';
import { useLongPress } from '@/hooks/useLongPress';

interface ChannelCompactCardProps {
  channel: Channel;
  index: number;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => void;
}

const ChannelCompactCard: React.FC<ChannelCompactCardProps> = memo(({ 
  channel, 
  index, 
  onClick,
  isFavorite = false,
  onToggleFavorite 
}) => {
  const displayChno = formatChannelNumber(channel.chno, index);

  const longPressProps = useLongPress({
    onLongPress: (e) => onToggleFavorite?.(e),
    onClick: () => onClick(),
    threshold: 600
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.005, 0.1), duration: 0.2 }}
      {...longPressProps}
      tabIndex={0}
      data-section="list"
      data-index={index}
          className={`
            relative flex flex-col items-center gap-1 p-1 sm:p-1.5 rounded-lg sm:rounded-xl
            bg-white/5 border border-white/5 tv-focusable
            transition-all duration-300 group/compact cursor-pointer
            focus:outline-none focus:bg-white/10
            w-full aspect-[4/5] min-w-0 overflow-hidden
            ${longPressProps.className}
          `}
      >
        {/* Logo Container */}
        <div className="relative w-full aspect-square rounded-md sm:rounded-lg bg-white/5 flex items-center justify-center overflow-hidden border border-white/5 shrink-0">
          {channel.logo ? (
            <img 
              src={channel.logo} 
              alt=""
              className="max-w-full max-h-full object-contain p-0.5 group-hover/compact:scale-110 group-focus/compact:scale-110 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
          <Tv className="w-8 h-8 text-muted-foreground/20 group-hover/compact:text-primary/40 group-focus/compact:text-primary/40 transition-colors" />
        )}
      
        {/* Channel Number Badge */}
        <div className="absolute top-1 left-1 bg-primary text-[7px] font-black text-primary-foreground px-1.5 py-0.5 rounded-md shadow-sm border border-white/10 z-10 flex items-center justify-center min-w-[18px]">
          {displayChno}
        </div>
        
        {/* Hover/Focus overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/compact:opacity-100 group-focus/compact:opacity-100 transition-opacity flex items-center justify-center">
          <Play className="w-6 h-6 text-white fill-current" />
        </div>
      </div>

      {/* Name */}
      <span className="text-[10px] font-bold text-muted-foreground group-hover/compact:text-primary group-focus/compact:text-primary transition-colors truncate w-full px-1 text-center uppercase tracking-tight">
        {channel.name}
      </span>

      {/* Favorite absolute overlay */}
      {isFavorite && (
        <div className="absolute top-1 right-1 text-yellow-500 z-20 drop-shadow-md">
          <Star className="w-3 h-3 fill-current" />
        </div>
      )}
    </motion.div>
  );
});

ChannelCompactCard.displayName = 'ChannelCompactCard';

export default ChannelCompactCard;
