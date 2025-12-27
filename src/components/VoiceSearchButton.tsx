import React from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';

interface VoiceSearchButtonProps {
  onResult: (transcript: string) => void;
}

const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({ onResult }) => {
  const { isListening, isSupported, toggleListening } = useVoiceSearch(onResult);

  if (!isSupported) {
    return null;
  }

  return (
    <motion.button
      onClick={toggleListening}
      whileTap={{ scale: 0.95 }}
      className={`
        p-3 rounded-xl transition-all duration-200
        ${isListening 
          ? 'bg-primary text-primary-foreground animate-pulse' 
          : 'bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary'
        }
        focus:outline-none focus:ring-2 focus:ring-primary
      `}
      title={isListening ? 'Stop listening' : 'Voice search'}
    >
      <AnimatePresence mode="wait">
        {isListening ? (
          <motion.div
            key="listening"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Mic className="w-5 h-5" />
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Mic className="w-5 h-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default VoiceSearchButton;
