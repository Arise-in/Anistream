import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Send, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

  export function TelegramPopup() {
    const [isOpen, setIsOpen] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);

    useEffect(() => {
      // Using v2 key to ensure it shows once after the update
      const lastShown = localStorage.getItem('telegram-popup-last-shown-v2');
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;

      if (!lastShown || now - parseInt(lastShown) > twentyFourHours) {
        const timer = setTimeout(() => {
          setIsOpen(true);
          console.log("Telegram Popup Triggered");
        }, 2000);
        return () => clearTimeout(timer);
      }
    }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isOpen) {
      handleClose();
    }
    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('telegram-popup-last-shown-v2', Date.now().toString());
  };

  const handleJoin = () => {
    window.open('https://t.me/Ani_stream', '_blank');
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) handleClose();
    }}>
      <DialogContent className="sm:max-w-[425px] bg-zinc-900/95 border-zinc-800 backdrop-blur-xl text-white overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
          <motion.div 
            className="h-full bg-blue-500"
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 30, ease: "linear" }}
          />
        </div>
        
        <DialogHeader className="pt-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-500/10 rounded-xl">
              <Send className="w-6 h-6 text-blue-500" />
            </div>
            <DialogTitle className="text-xl font-bold">Join our Community!</DialogTitle>
          </div>
          <DialogDescription className="text-zinc-400 text-base leading-relaxed">
            Never miss an update! Join our Telegram channel for the latest anime releases, server status, and exclusive community features.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 flex flex-col items-center justify-center gap-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <img 
              src="https://telegram.org/img/t_logo.png" 
              alt="Telegram" 
              className="relative w-20 h-20 rounded-full"
            />
          </div>
          <div className="text-center">
            <p className="font-semibold text-lg">@Ani_stream</p>
            <p className="text-sm text-zinc-500">Official Updates & Community</p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0 sm:justify-between items-center pt-2">
          <p className="text-xs text-zinc-600 mb-2 sm:mb-0">Auto-closing in {timeLeft}s</p>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="ghost" 
              onClick={handleClose}
              className="flex-1 sm:flex-none text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
                Already joined

            </Button>
            <Button 
              onClick={handleJoin}
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-500 text-white gap-2 font-semibold"
            >
              Join Now
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
