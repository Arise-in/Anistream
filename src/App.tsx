import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useParams } from "react-router-dom";
import { BackgroundPlayerProvider } from "@/contexts/BackgroundPlayerContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { AnimatePresence } from "framer-motion";
import ProvidersPage from "./pages/ProvidersPage";
import ChannelsPage from "./pages/ChannelsPage";
import PlayerPage from "./pages/PlayerPage";
import NotFound from "./pages/NotFound";
import BackgroundVideoPlayer from "./components/BackgroundVideoPlayer";
import NowPlayingBanner from "./components/NowPlayingBanner";
import HoverReceiver from "@/visual-edits/VisualEditsMessenger";
import { SecurityWrapper } from "./components/SecurityWrapper";

const queryClient = new QueryClient();

const ChannelsPageWrapper = () => {
  const { providerId } = useParams();
  return <ChannelsPage providerId={providerId} />;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<ProvidersPage />} />
        <Route path="/channels/:providerId" element={<ChannelsPageWrapper />} />
        <Route path="/player/:channelId" element={<PlayerPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <SettingsProvider>
    <SecurityWrapper>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <HoverReceiver />
            <BackgroundPlayerProvider>
                <BrowserRouter>
                  <BackgroundVideoPlayer />
                  <NowPlayingBanner />
                  <AnimatedRoutes />
                </BrowserRouter>
            </BackgroundPlayerProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </SecurityWrapper>
  </SettingsProvider>
);

export default App;