import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChannelInputOverlayProps {
  channelNumber: string;
  visible: boolean;
}

const ChannelInputOverlay: React.FC<ChannelInputOverlayProps> = ({ channelNumber, visible }) => {
  return (
    <AnimatePresence>
      {visible && channelNumber && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed top-8 right-8 z-[100] pointer-events-none"
        >
          <div className="glass-card px-8 py-4 rounded-2xl">
            <p className="text-muted-foreground text-sm mb-1">Channel</p>
            <p className="text-4xl font-bold text-foreground tabular-nums">
              {channelNumber}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChannelInputOverlay;
