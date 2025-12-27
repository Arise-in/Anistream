import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Play, Shield, ShieldAlert, Star } from 'lucide-react';
import type { Channel } from '@/lib/m3u-parser';
import { formatChannelNumber } from '@/lib/m3u-parser';
import { useLongPress } from '@/hooks/useLongPress';

interface ChannelListItemProps {
  channel: Channel;
  index: number;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => void;
}

const ChannelListItem: React.FC<ChannelListItemProps> = memo(({ 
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
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.005, 0.1), duration: 0.2 }}
      {...longPressProps}
      tabIndex={0}
      data-section="list"
      data-index={index}
        className={`
          w-full flex items-center gap-4 p-3 rounded-xl
          bg-white/5 border border-white/5 cursor-pointer
          transition-all duration-300 group/list tv-focusable
          focus:outline-none focus:bg-white/10
          text-left
          ${longPressProps.className}
        `}
    >
      {/* Logo */}
      <div className="relative w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden flex-shrink-0 border border-white/5">
        {channel.logo ? (
          <img 
            src={channel.logo} 
            alt=""
            className="w-full h-full object-contain p-2 group-hover/list:scale-110 group-focus/list:scale-110 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <span className="text-lg font-bold text-muted-foreground/40 group-hover/list:text-primary/60 group-focus/list:text-primary/60 transition-colors">
            {channel.name.charAt(0).toUpperCase()}
          </span>
        )}
        
        {/* Channel Number Badge */}
        <div className="absolute inset-x-0 bottom-0 bg-primary/90 backdrop-blur-sm text-[7px] font-black text-primary-foreground py-0.5 text-center leading-none border-t border-white/10">
          {displayChno}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-bold text-foreground/90 truncate group-hover/list:text-primary group-focus/list:text-primary transition-colors tracking-tight">
          {channel.name}
        </h3>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 truncate">
          {channel.group}
        </p>
      </div>

      {/* Status indicators */}
      <div className="flex items-center gap-2">
        {isFavorite && (
          <div className="text-yellow-500">
            <Star className="w-4 h-4 fill-current" />
          </div>
        )}
        <div className="p-2 rounded-full bg-primary/10 text-primary opacity-0 group-hover/list:opacity-100 group-focus/list:opacity-100 transition-opacity">
          <Play className="w-4 h-4 fill-current" />
        </div>
      </div>
    </motion.div>
  );
});

ChannelListItem.displayName = 'ChannelListItem';

export default ChannelListItem;
