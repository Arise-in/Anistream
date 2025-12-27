import React from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutGrid, 
  TrendingUp, 
  Heart, 
  GraduationCap, 
  Tv, 
  Globe, 
  Star, 
  Smile, 
  Coffee, 
  Film, 
  Music, 
  Newspaper, 
  Trophy,
  Zap,
  BookOpen,
  Play
} from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
}

const getCategoryIcon = (category: string) => {
  const cat = category.toLowerCase();
  if (cat === 'all' || cat === '') return LayoutGrid;
  if (cat.includes('business')) return TrendingUp;
  if (cat.includes('devotional')) return Heart;
  if (cat.includes('educational')) return BookOpen;
  if (cat.includes('entertainment')) return Play;
  if (cat.includes('infotainment')) return Globe;
  if (cat.includes('jiostar')) return Star;
  if (cat.includes('kids')) return Smile;
  if (cat.includes('lifestyle')) return Coffee;
  if (cat.includes('movies')) return Film;
  if (cat.includes('music')) return Music;
  if (cat.includes('news')) return Newspaper;
  if (cat.includes('sports')) return Trophy;
  return Zap;
};

const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
  categories, 
  selected, 
  onSelect 
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 px-1"
    >
      <CategoryButton 
        label="All"
        isSelected={selected === ''}
        onClick={() => onSelect('')}
      />
      
      {categories.map((category) => (
        <CategoryButton 
          key={category}
          label={category}
          isSelected={selected === category}
          onClick={() => onSelect(category)}
        />
      ))}
    </motion.div>
  );
};

const CategoryButton = ({ label, isSelected, onClick }: { label: string, isSelected: boolean, onClick: () => void }) => {
  const Icon = getCategoryIcon(label);
  
  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center justify-center w-full px-3.5 py-2.5 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider
        transition-all duration-300 overflow-hidden group border
        ${isSelected 
          ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-[1.02] z-10' 
          : 'bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground border-white/5'
        }
        focus:outline-none focus:ring-2 focus:ring-primary/40
        tv-focusable
      `}
      data-section="categories"
    >
      {/* Background Icon */}
      <div className={`
        absolute -right-2 -bottom-2 transition-all duration-500 opacity-10 group-hover:opacity-20 group-hover:scale-110
        ${isSelected ? 'opacity-20 scale-110 rotate-12' : '-rotate-12'}
      `}>
        <Icon size={48} strokeWidth={1} />
      </div>

      <div className="relative flex items-center gap-2.5 z-10">
        <Icon className={`w-4 h-4 transition-transform duration-500 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`} />
        <span>{label}</span>
      </div>
    </button>
  );
};

export default CategoryFilter;
