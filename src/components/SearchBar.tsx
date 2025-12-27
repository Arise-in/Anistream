import React from 'react';
import { Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import VoiceSearchButton from './VoiceSearchButton';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  showIcon?: boolean;
  onVoiceResult?: (transcript: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ 
  value, 
  onChange, 
  placeholder = "Search channels...",
  className = "",
  showIcon = true,
  onVoiceResult
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative w-full ${className}`}
    >
      {showIcon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none z-10">
          <Search className="w-5 h-5" />
        </div>
      )}
      
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`
              w-full h-12 ${showIcon ? 'pl-12' : 'pl-4'} pr-24 
              bg-transparent border-none
              text-foreground placeholder:text-muted-foreground/50
              focus:outline-none focus:ring-0
              transition-all duration-300
              tv-focusable
            `}
          />

      
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value && (
          <button
            onClick={() => onChange('')}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {onVoiceResult && (
          <VoiceSearchButton onResult={onVoiceResult} />
        )}
      </div>
    </motion.div>
  );
};

export default SearchBar;
