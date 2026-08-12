import React from 'react';
import { ShoppingBag, X, Zap, Target, CircleDot, Flame } from 'lucide-react';
import { sound } from '../utils/audio';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins: number;
  onSpendCoins: (amount: number) => boolean;
  slapLevel: number;
  onUpgradeSlap: () => void;
  grenadeLevel: number;
  onUpgradeGrenade: () => void;
  ballLimitLevel: number;
  onUpgradeBallLimit: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  coins,
  onSpendCoins,
  slapLevel,
  onUpgradeSlap,
  grenadeLevel,
  onUpgradeGrenade,
  ballLimitLevel,
  onUpgradeBallLimit,
}) => {
  if (!isOpen) return null;

  const upgrades = [
    {
      id: 'slap',
      name: 'Super Slap Power',
      description: 'Increases slap force & coin earnings per hit!',
      icon: Zap,
      level: slapLevel,
      maxLevel: 5,
      cost: slapLevel * 100,
      onUpgrade: onUpgradeSlap,
      color: 'from-amber-500 to-orange-600',
    },
    {
      id: 'grenade',
      name: 'Mega Explosion',
      description: 'Expands grenade force radius & blast shockwave!',
      icon: Flame,
      level: grenadeLevel,
      maxLevel: 5,
      cost: grenadeLevel * 150,
      onUpgrade: onUpgradeGrenade,
      color: 'from-red-500 to-rose-700',
    },
    {
      id: 'balls',
      name: 'Bouncy Ball Frenzy',
      description: 'Increases maximum bouncy balls allowed in arena!',
      icon: CircleDot,
      level: ballLimitLevel,
      maxLevel: 5,
      cost: ballLimitLevel * 120,
      onUpgrade: onUpgradeBallLimit,
      color: 'from-blue-500 to-cyan-600',
    },
  ];

  const handleBuy = (cost: number, upgradeFn: () => void) => {
    if (onSpendCoins(cost)) {
      sound.playCoin();
      upgradeFn();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Fredoka'] text-slate-100">Buddy Shop</h2>
              <p className="text-xs text-slate-400">Upgrade weapons & abilities</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Coins display */}
        <div className="my-4 p-3 bg-slate-950 rounded-2xl border border-slate-800/80 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Balance</span>
          <div className="flex items-center gap-2">
            <span className="text-xl">🪙</span>
            <span className="text-xl font-extrabold font-['Fredoka'] text-amber-400">{coins.toLocaleString()}</span>
          </div>
        </div>

        {/* Upgrades List */}
        <div className="space-y-3 my-2">
          {upgrades.map((item) => {
            const Icon = item.icon;
            const isMax = item.level >= item.maxLevel;
            const canAfford = coins >= item.cost;

            return (
              <div
                key={item.id}
                className="p-3.5 bg-slate-800/50 hover:bg-slate-800 rounded-2xl border border-slate-700/50 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-md shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-200">{item.name}</h3>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                        Lvl {item.level}/{item.maxLevel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-tight mt-0.5">{item.description}</p>
                  </div>
                </div>

                {isMax ? (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 shrink-0">
                    MAX
                  </span>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => handleBuy(item.cost, item.onUpgrade)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                      canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span>🪙</span>
                    <span>{item.cost}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-5 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm transition-colors"
          >
            Back to Arena
          </button>
        </div>
      </div>
    </div>
  );
};
