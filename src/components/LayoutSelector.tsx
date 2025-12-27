import React from 'react';
import { LayoutGrid, List, Grid3X3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type LayoutType = 'grid' | 'list' | 'compact';

interface LayoutSelectorProps {
  layout: LayoutType;
  onChange: (layout: LayoutType) => void;
}

const layouts: { type: LayoutType; icon: React.ReactNode; label: string }[] = [
  { type: 'grid', icon: <LayoutGrid className="w-4 h-4" />, label: 'Grid' },
  { type: 'list', icon: <List className="w-4 h-4" />, label: 'List' },
  { type: 'compact', icon: <Grid3X3 className="w-4 h-4" />, label: 'Compact' },
];

const LayoutSelector: React.FC<LayoutSelectorProps> = ({ layout, onChange }) => {
  return (
    <div className="flex items-center gap-1.5 p-1 bg-white/5 rounded-full border border-white/5">
      {layouts.map(({ type, icon, label }) => {
        const isActive = layout === type;
        return (
            <button
              key={type}
              onClick={() => onChange(type)}
              className={`
                relative flex items-center justify-center gap-2 h-9 rounded-full transition-all duration-300
                focus:outline-none focus:ring-2 focus:ring-primary/40
                tv-focusable
                ${isActive 
                  ? 'bg-[#00A3FF] text-white px-4 shadow-[0_0_20px_rgba(0,163,255,0.3)]' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5 px-2.5'
                }
              `}
            >

            <span className={`${isActive ? 'scale-110' : 'scale-100'} transition-transform duration-300`}>
              {icon}
            </span>
            <AnimatePresence mode="wait">
              {isActive && (
                <motion.span
                  initial={{ width: 0, opacity: 0, x: -10 }}
                  animate={{ width: 'auto', opacity: 1, x: 0 }}
                  exit={{ width: 0, opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="text-xs font-bold whitespace-nowrap overflow-hidden"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
};

export default LayoutSelector;
