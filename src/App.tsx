import React, { useState, useEffect, useCallback } from 'react';
import { PropId, PropItem, ArenaTheme } from './types';
import { INITIAL_PROPS } from './data/propsData';
import { ArenaCanvas } from './components/ArenaCanvas';
import { UIOverlay } from './components/UIOverlay';
import { MainMenu } from './components/MainMenu';
import { PropShopModal } from './components/PropShopModal';
import { FaceMaskModal } from './components/FaceMaskModal';
import { sound } from './utils/audio';
import {
  getSavedFaceMask,
  saveFaceMask,
  resetFaceMask,
  DEFAULT_FACE_MASK_DATA_URL,
} from './utils/faceMask';

export default function App() {
  const [gameState, setGameState] = useState<'menu' | 'arena'>('menu');

  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('buddy_coins_v2');
    return saved ? parseInt(saved, 10) : 150;
  });

  const [propsList, setPropsList] = useState<PropItem[]>(() => {
    const saved = localStorage.getItem('buddy_unlocked_props_v2');
    if (saved) {
      try {
        const unlockedIds: string[] = JSON.parse(saved);
        return INITIAL_PROPS.map((p) => ({
          ...p,
          unlocked: p.unlocked || unlockedIds.includes(p.id),
        }));
      } catch {
        return INITIAL_PROPS;
      }
    }
    return INITIAL_PROPS;
  });

  const [activeTool, setActiveTool] = useState<PropId>('hand');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [arenaTheme, setArenaTheme] = useState<ArenaTheme>('chaamber');
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [isFaceMaskModalOpen, setIsFaceMaskModalOpen] = useState<boolean>(false);
  const [lastImpactSpeed, setLastImpactSpeed] = useState<number>(0);

  // Face Mask state
  const [faceMask, setFaceMask] = useState<string>(() => getSavedFaceMask());
  const [isFaceMaskEnabled, setIsFaceMaskEnabled] = useState<boolean>(true);

  const handleUpdateFaceMask = useCallback((dataUrl: string) => {
    setFaceMask(dataUrl);
    saveFaceMask(dataUrl);
  }, []);

  const handleResetFaceMask = useCallback(() => {
    setFaceMask(DEFAULT_FACE_MASK_DATA_URL);
    resetFaceMask();
  }, []);

  // Save coins
  useEffect(() => {
    localStorage.setItem('buddy_coins_v2', coins.toString());
  }, [coins]);

  // Save unlocked props
  useEffect(() => {
    const unlockedIds = propsList.filter((p) => p.unlocked).map((p) => p.id);
    localStorage.setItem('buddy_unlocked_props_v2', JSON.stringify(unlockedIds));
  }, [propsList]);

  // Audio mute state
  useEffect(() => {
    sound.enabled = soundEnabled;
  }, [soundEnabled]);

  const handleAddCoins = useCallback((amount: number) => {
    setCoins((prev) => prev + amount);
  }, []);

  const handleBuyProp = useCallback((propId: PropId, cost: number): boolean => {
    if (coins >= cost) {
      setCoins((prev) => prev - cost);
      setPropsList((prev) =>
        prev.map((p) => (p.id === propId ? { ...p, unlocked: true } : p))
      );
      return true;
    }
    return false;
  }, [coins]);

  const handleEquipProp = useCallback((propId: PropId) => {
    setActiveTool(propId);
  }, []);

  const handleReset = () => {
    setResetSignal((prev) => prev + 1);
  };

  // Map prop damage multipliers
  const propDamageMultipliers = React.useMemo(() => {
    return propsList.reduce((acc, prop) => {
      acc[prop.id] = prop.damage / 3;
      return acc;
    }, {} as Record<PropId, number>);
  }, [propsList]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-['Plus_Jakarta_Sans'] select-none">
      {gameState === 'menu' ? (
        <MainMenu
          coins={coins}
          onStartGame={() => setGameState('arena')}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenCustomDoll={() => setIsFaceMaskModalOpen(true)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          arenaTheme={arenaTheme}
          onChangeTheme={setArenaTheme}
        />
      ) : (
        <>
          {/* Physics Arena */}
          <ArenaCanvas
            activeTool={activeTool}
            onAddCoins={handleAddCoins}
            soundEnabled={soundEnabled}
            arenaTheme={arenaTheme}
            resetSignal={resetSignal}
            ballLimit={15}
            grenadePower={1.2}
            slapPower={1.2}
            onImpactSpeed={setLastImpactSpeed}
            propDamageMultipliers={propDamageMultipliers}
            faceMaskDataUrl={faceMask}
            isFaceMaskEnabled={isFaceMaskEnabled}
          />

          {/* In-Game Overlay */}
          <UIOverlay
            coins={coins}
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            propsList={propsList}
            onReset={handleReset}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            arenaTheme={arenaTheme}
            onChangeTheme={setArenaTheme}
            onOpenShop={() => setIsShopOpen(true)}
            onOpenMainMenu={() => setGameState('menu')}
            onOpenFaceMaskModal={() => setIsFaceMaskModalOpen(true)}
            lastImpactSpeed={lastImpactSpeed}
          />
        </>
      )}

      {/* Shop Modal */}
      <PropShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        coins={coins}
        propsList={propsList}
        equippedPropId={activeTool}
        onBuyProp={handleBuyProp}
        onEquipProp={handleEquipProp}
      />

      {/* Face Mask Customizer Modal */}
      <FaceMaskModal
        isOpen={isFaceMaskModalOpen}
        onClose={() => setIsFaceMaskModalOpen(false)}
        currentFaceMask={faceMask}
        onUpdateFaceMask={handleUpdateFaceMask}
        onResetToDefault={handleResetFaceMask}
        isMaskEnabled={isFaceMaskEnabled}
        onToggleMaskEnabled={() => setIsFaceMaskEnabled((prev) => !prev)}
      />
    </div>
  );
}
