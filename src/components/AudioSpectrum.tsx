import React from 'react';
import { motion } from 'framer-motion';

interface AudioSpectrumProps {
  isPlaying?: boolean;
  barCount?: number;
  className?: string;
}

const AudioSpectrum: React.FC<AudioSpectrumProps> = ({ 
  isPlaying = true, 
  barCount = 5,
  className = '' 
}) => {
  const bars = Array.from({ length: barCount }, (_, i) => i);
  
  return (
    <div className={`flex items-end gap-0.5 h-6 ${className}`}>
      {bars.map((index) => (
        <motion.div
          key={index}
          className="w-1 bg-primary rounded-full"
          initial={{ height: 4 }}
          animate={isPlaying ? {
            height: [4, 12 + Math.random() * 12, 6, 16 + Math.random() * 8, 4],
          } : { height: 4 }}
          transition={{
            duration: 0.8 + Math.random() * 0.4,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: index * 0.1,
          }}
        />
      ))}
    </div>
  );
};

export default AudioSpectrum;
