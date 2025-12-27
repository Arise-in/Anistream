import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Settings, 
  Sparkles, 
  Database, 
  VideoOff, 
  Zap, 
  Fingerprint, 
  Globe, 
  Moon, 
  Sun, 
  Monitor, 
  RotateCw, 
  Trash2,
  ShieldCheck
} from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

export const SettingsDialog: React.FC = () => {
  const { settings, updateSetting, clearCache, triggerHaptic } = useSettings();

  const handleUpdateSetting = <K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) => {
    triggerHaptic('light');
    updateSetting(key, value);
  };

  const handleClearCache = () => {
    triggerHaptic('heavy');
    if (confirm('Are you sure you want to clear all data? This will reset your favorites, history and settings.')) {
      clearCache();
    }
  };

  return (
    <Dialog>
        <DialogTrigger asChild>
          <button 
            onClick={() => triggerHaptic('light')}
            className="p-2 rounded-xl bg-secondary hover:bg-accent text-foreground transition-all duration-200 border border-border focus:ring-2 focus:ring-primary focus:outline-none tv-focusable"
          >
            <Settings className="w-5 h-5" />
          </button>
        </DialogTrigger>

      <DialogContent className="sm:max-w-[425px] bg-background/95 backdrop-blur-2xl border-border text-foreground p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase tracking-tight">
            <Settings className="w-5 h-5 text-primary" />
            Control Center
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 pt-2 space-y-8">
            {/* Appearance Section */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border pb-2">Appearance</h4>
              
              {/* Theme Selector */}
              <div className="space-y-3">
                <Label className="text-sm font-bold flex items-center gap-2">
                  <Moon className="w-4 h-4 text-purple-500" />
                  App Theme
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'dark', icon: Moon, label: 'Dark' },
                    { id: 'light', icon: Sun, label: 'Light' },
                    { id: 'system', icon: Monitor, label: 'System' }
                  ].map((t) => (
                    <button
                      key={t.id}
                        onClick={() => handleUpdateSetting('theme', t.id as 'dark' | 'light' | 'system')}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
                        settings.theme === t.id 
                          ? 'bg-primary/20 border-primary text-primary' 
                          : 'bg-secondary border-border text-muted-foreground hover:bg-accent'
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    Visual Effects
                  </Label>
                  <p className="text-[10px] text-muted-foreground font-medium">Animations & transitions</p>
                </div>
                <Switch 
                  checked={settings.enableAnimations} 
                  onCheckedChange={(val) => handleUpdateSetting('enableAnimations', val)}
                />
              </div>
            </div>

            {/* Playback Section */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border pb-2">Playback & Data</h4>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-bold flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-500" />
                    Data Optimizer
                  </Label>
                  <p className="text-[10px] text-muted-foreground font-medium">Lower bitrate on mobile data</p>
                </div>
                <Switch 
                  checked={settings.dataSaver} 
                  onCheckedChange={(val) => handleUpdateSetting('dataSaver', val)}
                />
              </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" />
                      Mini Playback
                    </Label>
                    <p className="text-[10px] text-muted-foreground font-medium">Autoplay in continue watching</p>
                  </div>
                  <Switch 
                    checked={settings.miniPlayback} 
                    onCheckedChange={(val) => handleUpdateSetting('miniPlayback', val)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-green-500" />
                      Stream Proxy
                    </Label>
                    <p className="text-[10px] text-muted-foreground font-medium">Fix playback for restricted streams</p>
                  </div>
                  <Switch 
                    checked={settings.proxyEnabled} 
                    onCheckedChange={(val) => handleUpdateSetting('proxyEnabled', val)}
                  />
                </div>

              <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold flex items-center gap-2">
                      <VideoOff className="w-4 h-4 text-red-500" />
                      Auto-Background
                    </Label>
                    <p className="text-[10px] text-muted-foreground font-medium">Show video player preview in background</p>
                  </div>
                <Switch 
                  checked={!settings.disableBackgroundVideo} 
                  onCheckedChange={(val) => handleUpdateSetting('disableBackgroundVideo', !val)}
                />
              </div>
            </div>

            {/* Mobile Section */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border pb-2">Mobile Features</h4>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-bold flex items-center gap-2">
                    <RotateCw className="w-4 h-4 text-orange-500" />
                    Auto-Rotate
                  </Label>
                  <p className="text-[10px] text-muted-foreground font-medium">Force landscape in player</p>
                </div>
                <Switch 
                  checked={settings.autoRotate} 
                  onCheckedChange={(val) => handleUpdateSetting('autoRotate', val)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-bold flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-pink-500" />
                    Haptic Engine
                  </Label>
                  <p className="text-[10px] text-muted-foreground font-medium">Tactile feedback on touch</p>
                </div>
                <Switch 
                  checked={settings.hapticFeedback} 
                  onCheckedChange={(val) => handleUpdateSetting('hapticFeedback', val)}
                />
              </div>
            </div>

            {/* Maintenance Section */}
            <div className="space-y-4 pt-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border pb-2">Maintenance</h4>
              
              <Button 
                variant="destructive" 
                className="w-full h-12 rounded-xl font-bold uppercase tracking-widest text-[10px] gap-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 transition-all duration-300"
                onClick={handleClearCache}
              >
                <Trash2 className="w-4 h-4" />
                Clear All App Data
              </Button>
              <p className="text-[9px] text-muted-foreground/40 text-center uppercase tracking-tighter">Resets favorites, recent channels, and settings</p>
            </div>
          </div>
        </ScrollArea>
        
        <div className="p-4 border-t border-border bg-muted/30 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">Anistream v1.0.0 • Build 2025</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
