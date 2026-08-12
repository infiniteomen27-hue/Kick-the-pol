import React, { useState } from 'react';
import {
  ShoppingBag,
  X,
  Hand,
  CircleDot,
  Bomb,
  Zap,
  Egg,
  Armchair,
  Box,
  Footprints,
  Check,
  Lock,
} from 'lucide-react';
import { PropItem, PropId, PropCategory } from '../types';
import { sound } from '../utils/audio';

interface PropShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins: number;
  propsList: PropItem[];
  equippedPropId: PropId;
  onBuyProp: (propId: PropId, cost: number) => boolean;
  onEquipProp: (propId: PropId) => void;
}

export const PropShopModal: React.FC<PropShopModalProps> = ({
  isOpen,
  onClose,
  coins,
  propsList,
  equippedPropId,
  onBuyProp,
  onEquipProp,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PropCategory | 'all'>('all');

  if (!isOpen) return null;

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

  const filteredProps = propsList.filter((item) =>
    selectedCategory === 'all' ? true : item.category === selectedCategory
  );

  const renderStars = (damage: number) => {
    const starCount = Math.min(5, Math.max(1, Math.round(damage / 2)));
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < starCount ? 'text-amber-400' : 'text-slate-700'}>
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-black font-['Fredoka'] text-slate-100">Props & Weapon Shop</h2>
              <p className="text-xs text-slate-400">Unlock tubelights, furniture & weapons to hit Buddy!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Currency & Category Filter Bar */}
        <div className="my-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Balance */}
          <div className="px-3.5 py-1.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase">Coins:</span>
            <span className="text-lg font-black font-['Fredoka'] text-amber-400">🪙 {coins.toLocaleString()}</span>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-2xl border border-slate-800">
            {(['all', 'weapons', 'props', 'tools'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Props Items Grid */}
        <div className="overflow-y-auto pr-1 space-y-3 my-2 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredProps.map((item) => {
              const IconComponent = iconMap[item.iconName] || Box;
              const isEquipped = equippedPropId === item.id;
              const canAfford = coins >= item.cost;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                    isEquipped
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10'
                      : 'bg-slate-800/40 hover:bg-slate-800/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-md shrink-0`}>
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-sm text-slate-100 font-['Fredoka'] truncate">
                          {item.name}
                        </h3>
                        {renderStars(item.damage)}
                      </div>
                      <p className="text-xs text-slate-400 leading-snug mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                    <div className="text-xs font-semibold text-slate-400">
                      Damage: <span className="text-amber-400 font-bold">{item.damage}/10</span>
                    </div>

                    {isEquipped ? (
                      <span className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1 shadow-md font-['Fredoka']">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> EQUIPPED
                      </span>
                    ) : item.unlocked ? (
                      <button
                        onClick={() => {
                          sound.playBounce(1.5);
                          onEquipProp(item.id);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-100 font-bold text-xs transition-all font-['Fredoka']"
                      >
                        EQUIP
                      </button>
                    ) : (
                      <button
                        disabled={!canAfford}
                        onClick={() => {
                          if (onBuyProp(item.id, item.cost)) {
                            sound.playCoin();
                            onEquipProp(item.id);
                          }
                        }}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all font-['Fredoka'] ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 active:scale-95'
                            : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="w-3 h-3" />
                        <span>🪙 {item.cost}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm font-['Fredoka'] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
