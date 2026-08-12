import React, { useState } from 'react';
import { Play, ShoppingBag, Palette, HelpCircle, Volume2, VolumeX, Sparkles, X, Camera, Smile } from 'lucide-react';
import { sound } from '../utils/audio';
import { ArenaTheme } from '../types';

interface MainMenuProps {
  coins: number;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenCustomDoll: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  arenaTheme: ArenaTheme;
  onChangeTheme: (theme: ArenaTheme) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  coins,
  onStartGame,
  onOpenShop,
  onOpenCustomDoll,
  soundEnabled,
  onToggleSound,
  arenaTheme,
  onChangeTheme,
}) => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const themeNames = {
    chaamber: '🏫 Chaamber',
    classic: '🪵 Wood Room',
    cyber: '⚡ Cyber Grid',
    candy: '🍬 Candy Park',
    box: '📦 Cardboard',
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 flex flex-col items-center justify-between p-6 select-none font-['Plus_Jakarta_Sans']">
      {/* Background Animated Gradient Mesh & Particles */}
      <div className="absolute inset-0 bg-radial from-amber-500/10 via-purple-900/10 to-slate-950 pointer-events-none" />

      {/* Top Header */}
      <div className="w-full max-w-4xl flex items-center justify-between z-10">
        <div className="flex items-center gap-2 bg-slate-900/90 border border-amber-500/30 px-4 py-2 rounded-2xl shadow-xl backdrop-blur-md">
          <span className="text-2xl animate-bounce">🪙</span>
          <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Balance:</span>
          <span className="text-xl font-black font-['Fredoka'] text-amber-300">{coins.toLocaleString()}</span>
        </div>

        <button
          onClick={() => {
            onToggleSound();
            sound.playBounce(1);
          }}
          className="p-3 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-2xl text-slate-300 hover:text-white transition-all shadow-xl backdrop-blur-md flex items-center gap-2"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5 text-emerald-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
          <span className="text-xs font-bold hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>

      {/* Center Hero Section */}
      <div className="z-10 flex flex-col items-center text-center my-auto max-w-lg">
        {/* Animated Buddy Hero Badge */}
        <div className="relative mb-6">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 p-1 shadow-2xl shadow-amber-500/30 animate-pulse">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center border-4 border-amber-400 relative overflow-hidden">
              <span className="text-5xl md:text-6xl animate-bounce">🧸</span>
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-950 px-3 py-1 rounded-full text-xs font-black font-['Fredoka'] shadow-lg flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            READY!
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-black font-['Fredoka'] text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-amber-500 tracking-tight drop-shadow-lg uppercase">
          KICK THE POL
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-semibold mt-2">
          Physics Ragdoll Sandbox Arena with Interactive Props & Weapons
        </p>

        {/* Main Action Buttons */}
        <div className="w-full space-y-3.5 mt-8">
          <button
            onClick={() => {
              sound.playBounce(1.5);
              onStartGame();
            }}
            className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-lg md:text-xl font-['Fredoka'] rounded-2xl shadow-xl shadow-amber-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center justify-center gap-3"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            PLAY ARENA NOW
          </button>

          {/* Custom Doll Photo Button */}
          <button
            onClick={() => {
              sound.playBounce(1.2);
              onOpenCustomDoll();
            }}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base md:text-lg font-['Fredoka'] rounded-2xl shadow-xl shadow-purple-600/30 border border-purple-400/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center justify-center gap-2.5"
          >
            <Camera className="w-5 h-5 text-purple-200 animate-pulse" />
            <span>📷 CUSTOM DOLL (FACE PHOTO)</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                sound.playBounce(1.2);
                onOpenShop();
              }}
              className="py-3.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-slate-200 font-bold text-sm md:text-base font-['Fredoka'] rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 group"
            >
              <ShoppingBag className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              PROPS & SHOP
            </button>

            <button
              onClick={() => {
                sound.playBounce(1.2);
                setShowHowToPlay(true);
              }}
              className="py-3.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-200 font-bold text-sm md:text-base font-['Fredoka'] rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 group"
            >
              <HelpCircle className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              HOW TO PLAY
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Arena Theme Selection Bar */}
      <div className="z-10 w-full max-w-md bg-slate-900/80 border border-slate-800/80 backdrop-blur-md p-3 rounded-2xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 pl-2">
          <Palette className="w-4 h-4 text-purple-400" />
          <span>Arena Theme:</span>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto">
          {(['chaamber', 'classic', 'cyber', 'candy', 'box'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                sound.playBounce(1.1);
                onChangeTheme(t);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                arenaTheme === t
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {themeNames[t].split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* How To Play Modal */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-cyan-400" />
                <h3 className="text-xl font-bold font-['Fredoka'] text-slate-100">How to Play</h3>
              </div>
              <button
                onClick={() => setShowHowToPlay(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 my-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
                <span className="text-lg">🖐️</span>
                <div>
                  <strong className="text-amber-400 block font-['Fredoka'] text-sm">Drag & Slap</strong>
                  Select Hand tool to click and grab Buddy anywhere (even on the floor) or tap him for slaps!
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
                <span className="text-lg">🛋️</span>
                <div>
                  <strong className="text-cyan-400 block font-['Fredoka'] text-sm">Spawn Props & Objects</strong>
                  Unlock Tubelight, Eggs, Chairs, Tables, and High Heels in the Shop to throw and crush Buddy!
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
                <span className="text-lg">💣</span>
                <div>
                  <strong className="text-rose-400 block font-['Fredoka'] text-sm">High-Velocity Explosions</strong>
                  Click with Explosive Grenades or Bouncy Balls to unleash kinetic forcefields and earn extra coins!
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowHowToPlay(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm transition-colors"
            >
              Got It!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
