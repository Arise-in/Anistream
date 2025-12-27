import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Info } from 'lucide-react';
import type { Channel } from '@/lib/m3u-parser';
import { useLongPress } from '@/hooks/useLongPress';

interface AnimeCardProps {
  channel: Channel;
  index: number;
  onClick: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => void;
}

const AnimeCard: React.FC<AnimeCardProps> = memo(({ 
  channel, 
  index, 
  onClick, 
  isFavorite = false,
  onToggleFavorite 
}) => {
  const longPressProps = useLongPress({
    onLongPress: (e) => onToggleFavorite?.(e),
    onClick: () => onClick(),
    threshold: 600
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.3), duration: 0.4 }}
      {...longPressProps}
      tabIndex={0}
      data-section="list"
      data-index={index}
        className={`
          group relative aspect-[2/3] w-full rounded-xl overflow-hidden cursor-pointer 
          bg-white/5 border border-white/5 transition-all duration-500 tv-focusable
          hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/20 
          focus:outline-none focus:bg-white/10
          ${longPressProps.className}
        `}
    >
      {/* Poster Image */}
      <div className="absolute inset-0">
        {channel.logo ? (
          <img
            src={channel.logo}
            alt={channel.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-focus:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/5">
            <Play className="w-12 h-12 text-primary/20" />
          </div>
        )}
      </div>

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 group-focus:opacity-80 transition-opacity duration-500" />
      
      {/* Top Badges */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        {isFavorite && (
          <div className="p-2 rounded-full backdrop-blur-md bg-yellow-500 text-black shadow-glow-yellow">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
        )}
      </div>

      {/* Info Content */}
      <div className="absolute inset-x-0 bottom-0 p-4 transform translate-y-2 group-hover:translate-y-0 group-focus:translate-y-0 transition-transform duration-500">
        <h3 className="text-sm font-black text-white line-clamp-2 leading-tight drop-shadow-lg mb-1 group-hover:text-primary group-focus:text-primary transition-colors">
          {channel.name}
        </h3>
        
        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-500">
           <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1">
             <Info className="w-3 h-3" />
             View Info
           </span>
        </div>
      </div>

      {/* Play Icon Hint (TV UI Style) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-focus:opacity-100 group-hover:opacity-100 transition-opacity">
        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-glow-primary scale-0 group-hover:scale-100 group-focus:scale-100 transition-transform duration-500">
          <Play className="w-6 h-6 text-primary-foreground fill-current ml-1" />
        </div>
      </div>
    </motion.div>
  );
});

AnimeCard.displayName = 'AnimeCard';

export default AnimeCard;
