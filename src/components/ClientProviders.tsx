'use client';

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BackgroundPlayerProvider } from "@/contexts/BackgroundPlayerContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { SecurityWrapper } from "@/components/SecurityWrapper";
import { HelmetProvider } from 'react-helmet-async';
import dynamic from "next/dynamic";
import { useState } from "react";

const BackgroundVideoPlayer = dynamic(() => import("@/components/BackgroundVideoPlayer"), { ssr: false });
const NowPlayingBanner = dynamic(() => import("@/components/NowPlayingBanner"), { ssr: false });

export function ClientProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <HelmetProvider>
      <SettingsProvider>
        <SecurityWrapper>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BackgroundPlayerProvider>
                <BackgroundVideoPlayer />
                <NowPlayingBanner />
                {children}
              </BackgroundPlayerProvider>
            </TooltipProvider>
          </QueryClientProvider>
        </SecurityWrapper>
      </SettingsProvider>
    </HelmetProvider>
  );
}
