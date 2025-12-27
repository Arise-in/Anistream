import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tv, Search } from 'lucide-react';
import Link from 'next/link';
import { SettingsDialog } from './SettingsDialog';
import { GlobalSearch } from './GlobalSearch';

const Header: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-40 w-full glass border-b border-border"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - ANISTREAM style */}
            <Link href="/" className="flex items-center gap-2 group rounded-lg px-2 py-1" tabIndex={-1}>

            <h1 className="text-2xl font-black tracking-tight pointer-events-none">
              <span className="text-foreground">ANI</span>
              <span className="text-muted-foreground">STREAM</span>
            </h1>
          </Link>

            {/* Actions */}
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="hidden xs:flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-2 rounded-lg mr-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="hidden sm:inline font-bold uppercase tracking-widest text-[10px]">Live TV</span>
                  <Tv className="w-4 h-4 sm:hidden" />
                </div>

                  <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 rounded-xl bg-secondary hover:bg-accent text-foreground transition-all duration-200 border border-border focus:ring-2 focus:ring-primary focus:outline-none tv-focusable"
                  >
                    <Search className="w-5 h-5" />
                  </button>


                <SettingsDialog />
              </div>

        </div>
      </div>
      
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </motion.header>
  );
};

export default Header;
