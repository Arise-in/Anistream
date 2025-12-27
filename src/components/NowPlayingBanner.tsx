import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Tv, Activity, Play, Volume2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useBackgroundPlayer } from '@/contexts/BackgroundPlayerContext';
import AudioSpectrum from '@/components/AudioSpectrum';

const NowPlayingBanner: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { state: playerState, setChannel, hideOverlay, playerRef } = useBackgroundPlayer();

  const handleStopBackgroundVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playerRef?.current) {
      playerRef.current.pause();
      playerRef.current.src = '';
    }
    setChannel(null);
    hideOverlay();
  };

  const handleResumeFullscreen = () => {
    if (playerState.channel) {
      router.push(`/player/${encodeURIComponent(playerState.channel.id)}`);
    }
  };

  const isPlayerPage = pathname?.startsWith('/player/');

  if (!playerState.showOverlay || !playerState.channel || isPlayerPage) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed bottom-6 left-0 right-0 z-[100] px-4 pointer-events-none"
      >
        <div className="max-w-4xl mx-auto pointer-events-auto">
            <div className="relative group overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem] border border-white/10 bg-black/60 backdrop-blur-[40px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] transition-all duration-500 hover:border-primary/40">
              {/* Glossy Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
              
              <div className="relative flex items-center gap-3 sm:gap-6 p-2 sm:p-4">
                {/* Premium Artwork */}
                <div 
                  className="relative w-12 h-12 sm:w-20 sm:h-20 rounded-[1rem] sm:rounded-[1.5rem] overflow-hidden cursor-pointer flex-shrink-0 shadow-2xl ring-1 ring-white/10 group-hover:ring-primary/50 transition-all duration-500 bg-black/40"
                  onClick={handleResumeFullscreen}
                >
                  {playerState.channel.logo ? (
                    <img 
                      src={playerState.channel.logo} 
                      alt="" 
                      className="w-full h-full object-contain p-1.5 sm:p-2.5 transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Tv className="w-6 h-6 sm:w-8 sm:h-8 text-primary/40" />
                    </div>
                  )}
                  
                  {/* Visualizer overlay - Very subtle spectrum */}
                  <div className="absolute inset-0 flex flex-col justify-end p-1 sm:p-2 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent">
                    <AudioSpectrum isPlaying={true} barCount={8} className="h-2 sm:h-4 w-full justify-center gap-[1px]" />
                  </div>
                </div>
                
                {/* Info & Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 sm:mb-1">
                    <span className="flex items-center gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[7px] sm:text-[8px] font-black uppercase tracking-widest border border-primary/20">
                      <Activity className="w-2 sm:w-2.5 h-2 sm:h-2.5 animate-pulse" />
                      Live
                    </span>
                    <span className="text-[8px] sm:text-[9px] font-bold text-white/30 truncate tracking-widest uppercase hidden xs:inline">
                      {playerState.channel.group}
                    </span>
                  </div>
                  
                  <h3 className="text-sm sm:text-2xl font-black text-white truncate leading-tight tracking-tight group-hover:text-primary transition-colors duration-300">
                    {playerState.channel.name}
                  </h3>
                </div>
                
                {/* Luxury Controls */}
                <div className="flex items-center gap-1.5 sm:gap-4 ml-auto">
                  <button
                    onClick={handleResumeFullscreen}
                    className="group/btn flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-4 rounded-xl sm:rounded-3xl bg-primary text-primary-foreground font-black text-[9px] sm:text-[10px] transition-all hover:scale-[1.05] active:scale-[0.95] overflow-hidden relative shadow-[0_10px_20px_-5px_rgba(var(--primary-rgb),0.5)]"
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden md:inline tracking-[0.2em] uppercase">Return to Full</span>
                    <span className="inline md:hidden tracking-[0.1em] uppercase">Play</span>
                  </button>
                  
                  <button
                    onClick={handleStopBackgroundVideo}
                    className="p-2.5 sm:p-4 rounded-xl sm:rounded-3xl bg-white/5 text-white/40 hover:text-white hover:bg-destructive transition-all active:scale-90 border border-white/5"
                    title="Close Preview"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            
            {/* Dynamic Progress Indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
              <motion.div 
                className="h-full bg-gradient-to-r from-primary/20 via-primary to-primary/20"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NowPlayingBanner;
