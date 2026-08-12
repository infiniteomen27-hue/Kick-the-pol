import React, { useState } from 'react';
import {
  Hand,
  CircleDot,
  Bomb,
  Zap,
  Egg,
  Armchair,
  Box,
  Footprints,
  RotateCcw,
  Volume2,
  VolumeX,
  ShoppingBag,
  Palette,
  Sparkles,
  Home,
  ChevronDown,
  ChevronUp,
  Smile,
} from 'lucide-react';
import { PropId, PropItem, ArenaTheme } from '../types';
import { sound } from '../utils/audio';

interface UIOverlayProps {
  coins: number;
  activeTool: PropId;
  onSelectTool: (tool: PropId) => void;
  propsList: PropItem[];
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  arenaTheme: ArenaTheme;
  onChangeTheme: (theme: ArenaTheme) => void;
  onOpenShop: () => void;
  onOpenMainMenu: () => void;
  onOpenFaceMaskModal: () => void;
  lastImpactSpeed: number;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({
  coins,
  activeTool,
  onSelectTool,
  propsList,
  onReset,
  soundEnabled,
  onToggleSound,
  arenaTheme,
  onChangeTheme,
  onOpenShop,
  onOpenMainMenu,
  onOpenFaceMaskModal,
  lastImpactSpeed,
}) => {
  const [isDockExpanded, setIsDockExpanded] = useState<boolean>(true);

  const iconMap: Record<string, React.ElementType> = {
    Hand,
    CircleDot,
    Bomb,
    Zap,
    Egg,
    Armchair,
    Box,
    Footprints,
  };

  const unlockedProps = propsList.filter((p) => p.unlocked);
  const currentToolInfo = propsList.find((t) => t.id === activeTool);

  const themeNames = {
    chaamber: '🏫 Chaamber',
    classic: '🪵 Wood Room',
    cyber: '⚡ Cyber Grid',
    candy: '🍬 Candy Park',
    box: '📦 Cardboard',
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 md:p-5 select-none z-30 font-['Plus_Jakarta_Sans']">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap pointer-events-none">
        {/* Left: Main Menu Button & Coins */}
        <div className="flex items-center gap-2 md:gap-3 pointer-events-auto">
          <button
            onClick={onOpenMainMenu}
            className="p-2.5 bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-slate-800 rounded-2xl text-slate-200 hover:text-white transition-all shadow-xl flex items-center gap-2 font-bold text-xs font-['Fredoka']"
          >
            <Home className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Main Menu</span>
          </button>

          {/* Coins Counter */}
          <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-900/90 backdrop-blur-md border border-amber-500/30 rounded-2xl shadow-xl">
            <span className="text-xl animate-bounce">🪙</span>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-amber-400/80">Coins</div>
              <div className="text-lg md:text-xl font-black font-['Fredoka'] text-amber-300">
                {coins.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Impact Gauge */}
          <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Impact Speed</div>
              <div className="text-sm font-bold font-['Fredoka'] text-cyan-300">
                {lastImpactSpeed.toFixed(1)} m/s
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls: Mask, Theme, Sound, Shop, Reset */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Face Mask Button */}
          <button
            onClick={onOpenFaceMaskModal}
            className="p-2.5 bg-purple-600/90 hover:bg-purple-500 backdrop-blur-md border border-purple-500/40 rounded-2xl text-white transition-all shadow-lg flex items-center gap-1.5 text-xs font-bold active:scale-95"
            title="Custom Doll Face Mask"
          >
            <Smile className="w-4 h-4 text-purple-200" />
            <span className="hidden sm:inline font-['Fredoka']">Face Mask</span>
          </button>

          {/* Theme Selector */}
          <div className="relative group">
            <button className="p-2.5 bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-slate-800 rounded-2xl text-slate-300 hover:text-white transition-all shadow-lg flex items-center gap-1.5 text-xs font-bold">
              <Palette className="w-4 h-4 text-purple-400" />
              <span className="hidden lg:inline">{themeNames[arenaTheme]}</span>
            </button>
            <div className="absolute right-0 mt-2 hidden group-hover:flex flex-col bg-slate-900 border border-slate-800 rounded-2xl p-1.5 shadow-2xl z-50 min-w-[140px]">
              {(['chaamber', 'classic', 'cyber', 'candy', 'box'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => onChangeTheme(t)}
                  className={`px-3 py-2 text-left text-xs font-semibold rounded-xl transition-colors ${
                    arenaTheme === t ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {themeNames[t]}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              onToggleSound();
              sound.playBounce(1);
            }}
            className="p-2.5 bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-slate-800 rounded-2xl text-slate-300 hover:text-white transition-all shadow-lg"
            title={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-emerald-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
          </button>

          {/* Shop Button */}
          <button
            onClick={onOpenShop}
            className="px-3.5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline font-['Fredoka']">Shop</span>
          </button>

          {/* Reset Dummy Button */}
          <button
            onClick={onReset}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-xs rounded-2xl shadow-lg border border-slate-700 transition-all flex items-center gap-1.5 active:scale-95"
            title="Reset Dummy Position & Clear Objects"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline font-['Fredoka']">Reset</span>
          </button>
        </div>
      </div>

      {/* Bottom Tool & Prop Dock */}
      <div className="flex flex-col items-center gap-1.5 pointer-events-none pb-1">
        {/* Tool Hint Banner - pointer-events-none so drags pass straight through! */}
        {currentToolInfo && isDockExpanded && (
          <div className="px-4 py-1 bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-full text-slate-300 text-[11px] font-semibold shadow-xl text-center max-w-sm pointer-events-none transition-all">
            {currentToolInfo.description}
          </div>
        )}

        {/* Unlocked Weapons / Props Toolbar */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {isDockExpanded ? (
            <div className="p-1.5 bg-slate-900/90 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-2xl flex items-center gap-1 max-w-[92vw] overflow-x-auto scrollbar-none">
              {unlockedProps.map((tool) => {
                const IconComponent = iconMap[tool.iconName] || Box;
                const isSelected = activeTool === tool.id;

                return (
                  <button
                    key={tool.id}
                    onClick={() => {
                      onSelectTool(tool.id);
                      sound.playBounce(1.5);
                    }}
                    className={`py-1.5 px-2.5 md:px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all font-bold text-xs font-['Fredoka'] shrink-0 ${
                      isSelected
                        ? `bg-gradient-to-r ${tool.color} text-white shadow-md scale-102`
                        : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    <span>{tool.name.split(' ')[0]}</span>
                  </button>
                );
              })}

              <button
                onClick={onOpenShop}
                className="py-1.5 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-1 shrink-0 font-['Fredoka']"
              >
                + More
              </button>

              {/* Collapse Dock Button */}
              <button
                onClick={() => setIsDockExpanded(false)}
                className="p-1.5 ml-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-colors shrink-0"
                title="Minimize Toolbar for Full Floor View"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Minimized Dock Bar */
            <div className="p-1.5 bg-slate-900/90 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-2xl flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold font-['Fredoka'] text-amber-400">
                <span className="text-sm">✋</span>
                <span>Active: {currentToolInfo?.name}</span>
              </div>
              <button
                onClick={() => setIsDockExpanded(true)}
                className="py-1 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold font-['Fredoka'] flex items-center gap-1 shadow-md transition-all active:scale-95"
              >
                <span>Props Dock</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

