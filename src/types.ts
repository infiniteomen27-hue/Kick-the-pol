export type PropCategory = 'weapons' | 'props' | 'tools';

export type ArenaTheme = 'classic' | 'cyber' | 'candy' | 'box' | 'chaamber';

export type PropId = 
  | 'hand' 
  | 'balls' 
  | 'grenade' 
  | 'tubelight' 
  | 'eggs' 
  | 'chair' 
  | 'table' 
  | 'heels';

export interface PropItem {
  id: PropId;
  name: string;
  category: PropCategory;
  description: string;
  iconName: string;
  cost: number;
  unlocked: boolean;
  damage: number; // Base damage rating 1-10
  color: string;
  type: 'drag' | 'projectile' | 'spawn_prop' | 'explosion';
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  opacity: number;
  scale: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vRot: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface EggSplat {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface ComicBurst {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  rotation: number;
}

export interface SlapEffect {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
}

export interface DamageMark {
  partName: string;
  offsetX: number;
  offsetY: number;
  type: 'bruise' | 'slap_print' | 'bandage' | 'crack';
  radius: number;
}
