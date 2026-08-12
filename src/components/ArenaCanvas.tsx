import React, { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import { PropId, FloatingText, Particle, Shard, EggSplat, ComicBurst, SlapEffect, DamageMark, ArenaTheme } from '../types';
import { sound } from '../utils/audio';
import {
  drawChair,
  drawTable,
  drawTubelight,
  drawHighHeels,
  drawEgg,
  drawBouncyBall,
  drawGrenade,
  drawSlapHand,
  drawComicBurst,
  drawHeldToolCursor,
} from '../utils/PropRenderers';

interface ArenaCanvasProps {
  activeTool: PropId;
  onAddCoins: (amount: number) => void;
  soundEnabled: boolean;
  arenaTheme: ArenaTheme;
  resetSignal: number;
  ballLimit: number;
  grenadePower: number;
  slapPower: number;
  onImpactSpeed: (speed: number) => void;
  propDamageMultipliers: Record<PropId, number>;
  faceMaskDataUrl?: string;
  isFaceMaskEnabled?: boolean;
}

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({
  activeTool,
  onAddCoins,
  arenaTheme,
  resetSignal,
  ballLimit,
  grenadePower,
  slapPower,
  onImpactSpeed,
  propDamageMultipliers,
  faceMaskDataUrl,
  isFaceMaskEnabled = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceImageRef = useRef<HTMLImageElement | null>(null);

  // Load custom face image
  useEffect(() => {
    if (faceMaskDataUrl && isFaceMaskEnabled) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        faceImageRef.current = img;
      };
      img.src = faceMaskDataUrl;
    } else {
      faceImageRef.current = null;
    }
  }, [faceMaskDataUrl, isFaceMaskEnabled]);

  // Load Chamber Background Image
  const chaamberBgImgRef = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      chaamberBgImgRef.current = img;
    };
    img.src = '/chaamber_bg.svg';
  }, []);

  // Matter Engine & World Refs
  const engineRef = useRef<Matter.Engine | null>(null);
  const ragdollPartsRef = useRef<{ [key: string]: Matter.Body }>({});
  const ragdollConstraintsRef = useRef<Matter.Constraint[]>([]);
  const centerChairRef = useRef<Matter.Body | null>(null);
  const ropeConstraintsRef = useRef<Matter.Constraint[]>([]);
  const mouseConstraintRef = useRef<Matter.MouseConstraint | null>(null);
  const spawnedObjectsRef = useRef<{ body: Matter.Body; type: string }[]>([]);

  // State & Visual FX
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const shardsRef = useRef<Shard[]>([]);
  const eggSplatsRef = useRef<EggSplat[]>([]);
  const comicBurstsRef = useRef<ComicBurst[]>([]);
  const slapEffectsRef = useRef<SlapEffect[]>([]);
  const damageMarksRef = useRef<DamageMark[]>([]);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });
  const isDraggingRef = useRef<boolean>(false);
  const mouseDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const shakeRef = useRef<number>(0);
  const impactStateRef = useRef<{ isDizzy: boolean; dizzyTimer: number }>({ isDizzy: false, dizzyTimer: 0 });

  // Refs to decouple dynamic props from Matter Engine lifecycle
  const onAddCoinsRef = useRef(onAddCoins);
  const onImpactSpeedRef = useRef(onImpactSpeed);
  const propDamageMultipliersRef = useRef(propDamageMultipliers);
  const activeToolRef = useRef(activeTool);
  const arenaThemeRef = useRef(arenaTheme);

  useEffect(() => { onAddCoinsRef.current = onAddCoins; }, [onAddCoins]);
  useEffect(() => { onImpactSpeedRef.current = onImpactSpeed; }, [onImpactSpeed]);
  useEffect(() => { propDamageMultipliersRef.current = propDamageMultipliers; }, [propDamageMultipliers]);
  useEffect(() => { activeToolRef.current = activeTool; }, [activeTool]);
  useEffect(() => { arenaThemeRef.current = arenaTheme; }, [arenaTheme]);

  const lastComicBurstTimeRef = useRef<number>(0);

  // Spawn Comic Burst Effect (Throttled & reserved for heavy hits)
  const spawnComicBurst = useCallback((x: number, y: number, text: string, color: string = '#ef4444', scale: number = 1) => {
    const now = Date.now();
    if (now - lastComicBurstTimeRef.current < 750) return; // Throttle to prevent text spam
    lastComicBurstTimeRef.current = now;

    comicBurstsRef.current.push({
      id: Math.random().toString(),
      x,
      y,
      text,
      color,
      scale: Math.min(1.1, scale),
      life: 0,
      maxLife: 20, // Shorter burst life
      rotation: (Math.random() - 0.5) * 0.3,
    });
  }, []);

  // Add Persistent Damage Mark to Buddy
  const addDamageMark = useCallback((partName: string, type: 'bruise' | 'slap_print' | 'bandage' | 'crack' = 'bruise') => {
    if (damageMarksRef.current.length > 30) {
      damageMarksRef.current.shift();
    }
    damageMarksRef.current.push({
      partName,
      offsetX: (Math.random() - 0.5) * 16,
      offsetY: (Math.random() - 0.5) * 20,
      type,
      radius: type === 'slap_print' ? 12 : Math.random() * 6 + 6,
    });
  }, []);

  // Floating text helper (Subtle, clean coin popups)
  const addFloatingText = useCallback((x: number, y: number, text: string, color: string = '#fbbf24') => {
    const id = Math.random().toString();
    setFloatingTexts((prev) => [
      ...prev.slice(-2),
      { id, x, y: y - 8, text, color, opacity: 1, scale: 0.9 },
    ]);
  }, []);

  // Spawn visual particle effect
  const spawnParticles = useCallback((x: number, y: number, color: string, count: number = 12, speed: number = 5) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (Math.random() * 0.8 + 0.2) * speed;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        radius: Math.random() * 4 + 3,
        color,
        life: 0,
        maxLife: Math.random() * 20 + 20,
      });
    }
  }, []);

  // Spawn Glass Shards for Tubelight Shatter
  const spawnGlassShards = useCallback((x: number, y: number, count: number = 20) => {
    sound.playGlassShatter();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = Math.random() * 8 + 2;
      shardsRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 2,
        size: Math.random() * 8 + 4,
        angle: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.3,
        color: Math.random() > 0.3 ? '#67e8f9' : '#ffffff',
        life: 0,
        maxLife: Math.random() * 30 + 30,
      });
    }
  }, []);

  // Spawn Egg Yolk Splatter
  const spawnEggSplat = useCallback((x: number, y: number) => {
    sound.playEggSplat();
    eggSplatsRef.current.push({
      x,
      y,
      radius: Math.random() * 16 + 20,
      life: 0,
      maxLife: 200,
    });
    // Add yolk particles
    spawnParticles(x, y, '#f59e0b', 10, 6);
    spawnParticles(x, y, '#fef08a', 8, 4);
  }, [spawnParticles]);

  // Trigger Explosion
  const triggerExplosion = useCallback((x: number, y: number, customPower: number = 1) => {
    const engine = engineRef.current;
    if (!engine) return;

    sound.playExplosion();
    shakeRef.current = 25 * customPower;

    // Visual Explosion Particles
    spawnParticles(x, y, '#ef4444', 35, 14 * customPower);
    spawnParticles(x, y, '#f59e0b', 30, 10 * customPower);
    spawnParticles(x, y, '#fbbf24', 25, 6 * customPower);

    const radius = 300 * customPower;
    const forceMagnitude = 0.45 * customPower;

    const allBodies = Matter.Composite.allBodies(engine.world);
    let totalHitForce = 0;

    allBodies.forEach((body) => {
      if (body.isStatic) return;

      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius && dist > 1) {
        const factor = (1 - dist / radius) * forceMagnitude;
        const normX = dx / dist;
        const normY = dy / dist;

        Matter.Body.applyForce(body, body.position, {
          x: normX * factor * body.mass,
          y: normY * factor * body.mass,
        });

        totalHitForce += factor * 120;
      }
    });

    if (totalHitForce > 0) {
      const dmgMult = propDamageMultipliersRef.current['grenade'] || 1;
      const coinsEarned = Math.min(250, Math.floor(totalHitForce * 15 * dmgMult));
      if (coinsEarned > 0) {
        onAddCoinsRef.current(coinsEarned);
        addFloatingText(x, y - 25, `💥 +${coinsEarned} COINS!`, '#f59e0b');
      }
    }
  }, [spawnParticles, addFloatingText]);

  // Helper to calculate throwing velocity towards Buddy
  const getThrowVelocity = useCallback((clickX: number, clickY: number, speed: number = 22) => {
    const torso = ragdollPartsRef.current.torso;
    const targetX = torso ? torso.position.x : clickX;
    const targetY = torso ? torso.position.y : clickY;

    const dx = targetX - clickX;
    const dy = targetY - clickY;
    const dist = Math.hypot(dx, dy);

    if (dist > 15) {
      return {
        x: (dx / dist) * speed,
        y: (dy / dist) * speed,
      };
    }
    return {
      x: (Math.random() - 0.5) * 10,
      y: (Math.random() - 0.5) * 10,
    };
  }, []);

  // Create Ragdoll Dummy Tied to Central Wooden Chair
  const createRagdoll = useCallback((world: Matter.World, centerX: number, centerY: number) => {
    // 1. Central Tied Wooden Chair Body
    const chairY = centerY + 10;
    const centerChair = Matter.Bodies.rectangle(centerX, chairY + 15, 56, 68, {
      isStatic: true,
      label: 'center_chair',
      friction: 0.9,
      restitution: 0.1,
      collisionFilter: {
        category: 0x0008,
        mask: 0xFFFFFFFF ^ 0x0002, // Collide with props and environment, BUT NOT ragdoll
      },
    });
    centerChairRef.current = centerChair;
    Matter.Composite.add(world, centerChair);

    const group = Matter.Body.nextGroup(true);
    const collisionFilter = { group, category: 0x0002, mask: 0xFFFFFFFF };

    // Seated Pose Ragdoll Buddy (Stiffer upright posture parameters)
    const head = Matter.Bodies.circle(centerX, centerY - 76, 26, {
      collisionFilter,
      density: 0.005,
      friction: 0.8,
      frictionAir: 0.025,
      restitution: 0.15,
      label: 'ragdoll_head',
    });

    const torso = Matter.Bodies.rectangle(centerX, centerY - 25, 38, 54, {
      collisionFilter,
      density: 0.008,
      friction: 0.8,
      frictionAir: 0.025,
      chamfer: { radius: 6 },
      label: 'ragdoll_torso',
    });

    const leftUpperArm = Matter.Bodies.rectangle(centerX - 28, centerY - 22, 14, 32, {
      collisionFilter,
      density: 0.004,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const leftLowerArm = Matter.Bodies.rectangle(centerX - 28, centerY + 8, 12, 28, {
      collisionFilter,
      density: 0.004,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const rightUpperArm = Matter.Bodies.rectangle(centerX + 28, centerY - 22, 14, 32, {
      collisionFilter,
      density: 0.004,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const rightLowerArm = Matter.Bodies.rectangle(centerX + 28, centerY + 8, 12, 28, {
      collisionFilter,
      density: 0.004,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const leftUpperLeg = Matter.Bodies.rectangle(centerX - 13, centerY + 16, 16, 34, {
      collisionFilter,
      density: 0.005,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const leftLowerLeg = Matter.Bodies.rectangle(centerX - 13, centerY + 48, 14, 32, {
      collisionFilter,
      density: 0.005,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const rightUpperLeg = Matter.Bodies.rectangle(centerX + 13, centerY + 16, 16, 34, {
      collisionFilter,
      density: 0.005,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    const rightLowerLeg = Matter.Bodies.rectangle(centerX + 13, centerY + 48, 14, 32, {
      collisionFilter,
      density: 0.005,
      friction: 0.8,
      frictionAir: 0.02,
      label: 'ragdoll_limb',
    });

    // Ragdoll Skeleton Constraints (High Stiffness)
    const skeletonConstraints = [
      Matter.Constraint.create({ bodyA: head, bodyB: torso, pointA: { x: 0, y: 22 }, pointB: { x: 0, y: -25 }, stiffness: 0.99, damping: 0.4, length: 3 }),
      Matter.Constraint.create({ bodyA: torso, bodyB: leftUpperArm, pointA: { x: -18, y: -18 }, pointB: { x: 0, y: -12 }, stiffness: 0.98, damping: 0.35, length: 1 }),
      Matter.Constraint.create({ bodyA: leftUpperArm, bodyB: leftLowerArm, pointA: { x: 0, y: 12 }, pointB: { x: 0, y: -10 }, stiffness: 0.98, damping: 0.35, length: 1 }),
      Matter.Constraint.create({ bodyA: torso, bodyB: rightUpperArm, pointA: { x: 18, y: -18 }, pointB: { x: 0, y: -12 }, stiffness: 0.98, damping: 0.35, length: 1 }),
      Matter.Constraint.create({ bodyA: rightUpperArm, bodyB: rightLowerArm, pointA: { x: 0, y: 12 }, pointB: { x: 0, y: -10 }, stiffness: 0.98, damping: 0.35, length: 1 }),
      Matter.Constraint.create({ bodyA: torso, bodyB: leftUpperLeg, pointA: { x: -10, y: 24 }, pointB: { x: 0, y: -14 }, stiffness: 0.99, damping: 0.4, length: 1 }),
      Matter.Constraint.create({ bodyA: leftUpperLeg, bodyB: leftLowerLeg, pointA: { x: 0, y: 14 }, pointB: { x: 0, y: -12 }, stiffness: 0.99, damping: 0.4, length: 1 }),
      Matter.Constraint.create({ bodyA: torso, bodyB: rightUpperLeg, pointA: { x: 10, y: 24 }, pointB: { x: 0, y: -14 }, stiffness: 0.99, damping: 0.4, length: 1 }),
      Matter.Constraint.create({ bodyA: rightUpperLeg, bodyB: rightLowerLeg, pointA: { x: 0, y: 14 }, pointB: { x: 0, y: -12 }, stiffness: 0.99, damping: 0.4, length: 1 }),
      // Upright spine alignment spring to hold doll straight on chair
      Matter.Constraint.create({ bodyA: head, bodyB: centerChair, pointA: { x: 0, y: 0 }, pointB: { x: 0, y: -101 }, stiffness: 0.95, damping: 0.5, length: 0 }),
    ];

    // Ropes & Spine Anchors tying Buddy firmly upright to the Chair!
    const ropeUpperSpine = Matter.Constraint.create({
      bodyA: torso,
      bodyB: centerChair,
      pointA: { x: 0, y: -15 },
      pointB: { x: 0, y: -65 },
      stiffness: 0.99,
      damping: 0.4,
      length: 0,
    });

    const ropeLowerSpine = Matter.Constraint.create({
      bodyA: torso,
      bodyB: centerChair,
      pointA: { x: 0, y: 15 },
      pointB: { x: 0, y: -35 },
      stiffness: 0.99,
      damping: 0.4,
      length: 0,
    });

    const ropeLegL = Matter.Constraint.create({
      bodyA: leftUpperLeg,
      bodyB: centerChair,
      pointA: { x: 0, y: -8 },
      pointB: { x: -13, y: -17 },
      stiffness: 0.98,
      damping: 0.4,
      length: 0,
    });

    const ropeLegR = Matter.Constraint.create({
      bodyA: rightUpperLeg,
      bodyB: centerChair,
      pointA: { x: 0, y: -8 },
      pointB: { x: 13, y: -17 },
      stiffness: 0.98,
      damping: 0.4,
      length: 0,
    });

    const ropeArmL = Matter.Constraint.create({
      bodyA: leftUpperArm,
      bodyB: torso,
      pointA: { x: 0, y: 10 },
      pointB: { x: -18, y: 10 },
      stiffness: 0.98,
      damping: 0.4,
      length: 0,
    });

    const ropeArmR = Matter.Constraint.create({
      bodyA: rightUpperArm,
      bodyB: torso,
      pointA: { x: 0, y: 10 },
      pointB: { x: 18, y: 10 },
      stiffness: 0.98,
      damping: 0.4,
      length: 0,
    });

    const ropeConstraints = [ropeUpperSpine, ropeLowerSpine, ropeLegL, ropeLegR, ropeArmL, ropeArmR];
    ropeConstraintsRef.current = ropeConstraints;

    const composite = Matter.Composite.create();
    Matter.Composite.add(composite, [
      head, torso, leftUpperArm, leftLowerArm, rightUpperArm, rightLowerArm, leftUpperLeg, leftLowerLeg, rightUpperLeg, rightLowerLeg, ...skeletonConstraints, ...ropeConstraints,
    ]);

    Matter.Composite.add(world, composite);

    ragdollPartsRef.current = {
      head, torso, leftUpperArm, leftLowerArm, rightUpperArm, rightLowerArm, leftUpperLeg, leftLowerLeg, rightUpperLeg, rightLowerLeg,
    };
    ragdollConstraintsRef.current = skeletonConstraints;
  }, []);

  // Spawn Bouncy Ball
  const spawnBouncyBall = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    if (spawnedObjectsRef.current.length >= ballLimit) {
      const oldest = spawnedObjectsRef.current.shift();
      if (oldest) Matter.Composite.remove(engine.world, oldest.body);
    }

    const radius = Math.random() * 8 + 14;
    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#a855f7', '#eab308', '#06b6d4'];
    const ballColor = colors[Math.floor(Math.random() * colors.length)];

    const ball = Matter.Bodies.circle(x, y, radius, {
      restitution: 0.96,
      friction: 0.002,
      density: 0.005,
      render: { fillStyle: ballColor },
      label: 'bouncy_ball',
    });

    const vel = getThrowVelocity(x, y, 24);
    Matter.Body.setVelocity(ball, vel);

    Matter.Composite.add(engine.world, ball);
    spawnedObjectsRef.current.push({ body: ball, type: 'bouncy_ball' });

    sound.playBounce(1.2);
    spawnParticles(x, y, ballColor, 8, 4);
  }, [ballLimit, spawnParticles, getThrowVelocity]);

  // Spawn Tubelight Prop
  const spawnTubelight = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const tubelight = Matter.Bodies.rectangle(x, y, 120, 18, {
      restitution: 0.2,
      density: 0.003,
      chamfer: { radius: 6 },
      label: 'tubelight',
    });

    const vel = getThrowVelocity(x, y, 20);
    Matter.Body.setVelocity(tubelight, vel);
    Matter.Body.setAngularVelocity(tubelight, (Math.random() - 0.5) * 0.4);

    Matter.Composite.add(engine.world, tubelight);
    spawnedObjectsRef.current.push({ body: tubelight, type: 'tubelight' });

    sound.playBounce(0.8);
    spawnParticles(x, y, '#67e8f9', 10, 5);
  }, [spawnParticles, getThrowVelocity]);

  // Spawn Egg Projectile
  const spawnEgg = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const egg = Matter.Bodies.circle(x, y, 12, {
      restitution: 0.2,
      density: 0.004,
      label: 'egg',
    });

    const vel = getThrowVelocity(x, y, 22);
    Matter.Body.setVelocity(egg, vel);

    Matter.Composite.add(engine.world, egg);
    spawnedObjectsRef.current.push({ body: egg, type: 'egg' });

    sound.playBounce(1.4);
  }, [getThrowVelocity]);

  // Spawn Chair Prop
  const spawnChair = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const chair = Matter.Bodies.rectangle(x, y, 50, 60, {
      restitution: 0.3,
      density: 0.008,
      chamfer: { radius: 4 },
      label: 'chair',
    });

    const vel = getThrowVelocity(x, y, 20);
    Matter.Body.setVelocity(chair, vel);
    Matter.Body.setAngularVelocity(chair, (Math.random() - 0.5) * 0.3);

    Matter.Composite.add(engine.world, chair);
    spawnedObjectsRef.current.push({ body: chair, type: 'chair' });

    sound.playWoodThud();
    spawnParticles(x, y, '#78350f', 8, 4);
  }, [spawnParticles, getThrowVelocity]);

  // Spawn Table Prop
  const spawnTable = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const table = Matter.Bodies.rectangle(x, y, 110, 45, {
      restitution: 0.2,
      density: 0.012,
      chamfer: { radius: 4 },
      label: 'table',
    });

    const vel = getThrowVelocity(x, y, 18);
    Matter.Body.setVelocity(table, vel);
    Matter.Body.setAngularVelocity(table, (Math.random() - 0.5) * 0.2);

    Matter.Composite.add(engine.world, table);
    spawnedObjectsRef.current.push({ body: table, type: 'table' });

    sound.playWoodThud();
    spawnParticles(x, y, '#451a03', 10, 5);
  }, [spawnParticles, getThrowVelocity]);

  // Spawn High Heels Prop
  const spawnHeels = useCallback((x: number, y: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const heels = Matter.Bodies.rectangle(x, y, 36, 40, {
      restitution: 0.5,
      density: 0.006,
      label: 'heels',
    });

    const vel = getThrowVelocity(x, y, 24);
    Matter.Body.setVelocity(heels, vel);
    Matter.Body.setAngularVelocity(heels, (Math.random() - 0.5) * 0.5);

    Matter.Composite.add(engine.world, heels);
    spawnedObjectsRef.current.push({ body: heels, type: 'heels' });

    sound.playHeelStab();
    spawnParticles(x, y, '#ec4899', 8, 5);
  }, [spawnParticles, getThrowVelocity]);

  // Handle active tool updates for MouseConstraint (Allow dragging in 'hand' mode)
  useEffect(() => {
    const mc = mouseConstraintRef.current;
    if (mc) {
      if (activeTool === 'hand') {
        mc.collisionFilter.mask = 0xFFFFFFFF; // Allow grabbing all bodies
      } else {
        mc.collisionFilter.mask = 0x00000000; // Disable grabbing bodies during weapon clicks
      }
    }
  }, [activeTool]);

  // Main Matter.js Setup
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 600;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1, scale: 0.001 },
      enableSleeping: false, // Ensure ragdoll bodies NEVER sleep or freeze on the ground!
    });
    engineRef.current = engine;

    const wallThick = 60;
    const wallOptions = { isStatic: true, friction: 0.5, restitution: 0.6, label: 'wall' };

    const ground = Matter.Bodies.rectangle(width / 2, height + wallThick / 2 - 10, width * 2, wallThick, wallOptions);
    const ceiling = Matter.Bodies.rectangle(width / 2, -wallThick / 2 + 10, width * 2, wallThick, wallOptions);
    const leftWall = Matter.Bodies.rectangle(-wallThick / 2 + 10, height / 2, wallThick, height * 2, wallOptions);
    const rightWall = Matter.Bodies.rectangle(width + wallThick / 2 - 10, height / 2, wallThick, height * 2, wallOptions);

    Matter.Composite.add(engine.world, [ground, ceiling, leftWall, rightWall]);

    // Create Buddy
    createRagdoll(engine.world, width / 2, height / 2);

    // Continuous Upright Posture Stabilizer (Keeps doll's whole body straight in sitting position)
    Matter.Events.on(engine, 'beforeUpdate', () => {
      const parts = ragdollPartsRef.current;
      if (!parts) return;

      const bodyPartNames: Array<keyof typeof parts> = [
        'head',
        'torso',
        'leftUpperArm',
        'leftLowerArm',
        'rightUpperArm',
        'rightLowerArm',
        'leftUpperLeg',
        'leftLowerLeg',
        'rightUpperLeg',
        'rightLowerLeg',
      ];

      bodyPartNames.forEach((partKey) => {
        const bodyPart = parts[partKey];
        if (bodyPart) {
          // Restorative upright torque on every body part to maintain straight posture
          bodyPart.torque += (0 - bodyPart.angle) * 0.22 - bodyPart.angularVelocity * 0.09;
        }
      });
    });

    // Mouse Constraint setup with springy stiffness for elastic slingshot physics
    const canvas = canvasRef.current;
    const mouse = Matter.Mouse.create(canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.35, // Elastic spring stiffness for responsive slingshot stretch!
        damping: 0.05,
        render: { visible: false },
      },
    });

    Matter.Events.on(mouseConstraint, 'startdrag', () => {
      isDraggingRef.current = true;
    });

    Matter.Events.on(mouseConstraint, 'enddrag', (event: any) => {
      const body = event.body;
      if (body) {
        const posA = mouse.position;
        const offset = mouseConstraint.constraint.pointB || { x: 0, y: 0 };
        const posB = Matter.Vector.add(body.position, offset);
        const dx = posA.x - posB.x;
        const dy = posA.y - posB.y;
        const stretchDist = Math.hypot(dx, dy);

        // Apply slingshot launch impulse proportional to stretch distance
        if (stretchDist > 15) {
          const launchForce = Math.min(0.45, stretchDist * 0.0035);
          const angle = Math.atan2(dy, dx);
          Matter.Body.applyForce(body, body.position, {
            x: Math.cos(angle) * launchForce,
            y: Math.sin(angle) * launchForce,
          });

          if (stretchDist > 60) {
            sound.playSlap(2.2);
            spawnComicBurst(body.position.x, body.position.y, 'SLING!', '#f59e0b', 1.3);
            spawnParticles(body.position.x, body.position.y, '#f59e0b', 12, 6);
            onAddCoinsRef.current(25);
            addFloatingText(body.position.x, body.position.y - 20, 'SLINGSHOT! +25 🪙', '#f59e0b');
          } else {
            sound.playSlap(1.2);
            spawnComicBurst(body.position.x, body.position.y, 'WHOOSH!', '#38bdf8', 1.0);
          }
        } else {
          const spd = Math.hypot(body.velocity.x, body.velocity.y);
          if (spd > 4) {
            sound.playSlap(Math.min(2, spd / 6));
            spawnComicBurst(body.position.x, body.position.y, 'WHOOSH!', '#38bdf8', 1.1);
          }
        }
      }
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 150);
    });

    mouseConstraintRef.current = mouseConstraint;
    Matter.Composite.add(engine.world, mouseConstraint);

    // Collision listener
    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair;

        // Ignore collisions involving the central tied chair
        if (bodyA.label === 'center_chair' || bodyB.label === 'center_chair') {
          return;
        }

        const isRagdollA = bodyA.label.startsWith('ragdoll');
        const isRagdollB = bodyB.label.startsWith('ragdoll');

        const speedA = Math.hypot(bodyA.velocity.x, bodyA.velocity.y);
        const speedB = Math.hypot(bodyB.velocity.x, bodyB.velocity.y);
        const impactSpeed = Math.max(speedA, speedB);

        onImpactSpeedRef.current(impactSpeed);

        // Tubelight Shatter
        if (bodyA.label === 'tubelight' || bodyB.label === 'tubelight') {
          const tubelightBody = bodyA.label === 'tubelight' ? bodyA : bodyB;
          if (impactSpeed > 2.2) {
            spawnGlassShards(tubelightBody.position.x, tubelightBody.position.y, 28);
            Matter.Composite.remove(engine.world, tubelightBody);
            spawnedObjectsRef.current = spawnedObjectsRef.current.filter((o) => o.body !== tubelightBody);
            onAddCoinsRef.current(35);
            addFloatingText(tubelightBody.position.x, tubelightBody.position.y, '+35 🪙', '#06b6d4');
          }
        }

        // Egg Splatter
        if (bodyA.label === 'egg' || bodyB.label === 'egg') {
          const eggBody = bodyA.label === 'egg' ? bodyA : bodyB;
          spawnEggSplat(eggBody.position.x, eggBody.position.y);
          Matter.Composite.remove(engine.world, eggBody);
          spawnedObjectsRef.current = spawnedObjectsRef.current.filter((o) => o.body !== eggBody);
          onAddCoinsRef.current(15);
          addFloatingText(eggBody.position.x, eggBody.position.y, '+15 🪙', '#f59e0b');
        }

        // Ragdoll Impact Logic
        if (isRagdollA || isRagdollB) {
          const ragdollBody = isRagdollA ? bodyA : bodyB;
          const otherBody = isRagdollA ? bodyB : bodyA;

          if (impactSpeed > 4.5) {
            sound.playSlap(Math.min(2.5, impactSpeed / 8));

            let mult = 1;
            let hitText = 'POW!';
            let hitColor = '#ef4444';

            const dmgMults = propDamageMultipliersRef.current;

            if (otherBody.label === 'chair') {
              mult = dmgMults['chair'] || 2.5;
              hitText = 'CRASH!';
              hitColor = '#d97706';
              spawnParticles(ragdollBody.position.x, ragdollBody.position.y, '#78350f', 8, 4);
              addDamageMark(ragdollBody.label, 'bruise');
            } else if (otherBody.label === 'table') {
              mult = dmgMults['table'] || 3.0;
              hitText = 'WHAM!';
              hitColor = '#92400e';
              spawnParticles(ragdollBody.position.x, ragdollBody.position.y, '#451a03', 10, 5);
              addDamageMark(ragdollBody.label, 'bandage');
            } else if (otherBody.label === 'heels') {
              mult = dmgMults['heels'] || 2.5;
              hitText = 'STAB!';
              hitColor = '#ec4899';
              spawnParticles(ragdollBody.position.x, ragdollBody.position.y, '#f43f5e', 10, 5);
              addDamageMark(ragdollBody.label, 'slap_print');
            } else if (otherBody.label === 'bouncy_ball') {
              mult = dmgMults['balls'] || 1.5;
              hitText = 'BOING!';
              hitColor = '#3b82f6';
              addDamageMark(ragdollBody.label, 'bruise');
            } else if (otherBody.label === 'wall') {
              mult = 1.2;
              hitText = 'BAM!';
              hitColor = '#f59e0b';
              spawnParticles(ragdollBody.position.x, ragdollBody.position.y, '#f59e0b', 6, 3);
              addDamageMark(ragdollBody.label, 'bruise');
            }

            // Only spawn comic burst for extremely heavy hits (speed > 20)
            if (impactSpeed > 20.0) {
              spawnComicBurst(ragdollBody.position.x, ragdollBody.position.y, hitText, hitColor, 1.0);
            }

            const baseCoins = Math.floor((impactSpeed - 3.5) * 4 * mult);
            if (baseCoins > 0) {
              onAddCoinsRef.current(baseCoins);
              sound.playCoin();

              addFloatingText(
                ragdollBody.position.x,
                ragdollBody.position.y - 15,
                `+${baseCoins} 🪙`,
                baseCoins > 40 ? '#f59e0b' : '#3b82f6'
              );
            }

            if (impactSpeed > 10.0) {
              impactStateRef.current.isDizzy = true;
              impactStateRef.current.dizzyTimer = 120;
            }
          }

          if (otherBody.label === 'heels') {
            sound.playHeelStab();
          } else if (otherBody.label === 'chair' || otherBody.label === 'table') {
            sound.playWoodThud();
          }
        }
      });
    });

    // Render loop
    let animationFrameId: number;
    let lastTime = performance.now();

    const renderLoop = (time: number) => {
      const delta = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      Matter.Engine.update(engine, delta * 1000);

      if (impactStateRef.current.dizzyTimer > 0) {
        impactStateRef.current.dizzyTimer--;
        if (impactStateRef.current.dizzyTimer <= 0) {
          impactStateRef.current.isDizzy = false;
        }
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();

        if (shakeRef.current > 0) {
          const shakeX = (Math.random() - 0.5) * shakeRef.current;
          const shakeY = (Math.random() - 0.5) * shakeRef.current;
          ctx.translate(shakeX, shakeY);
          shakeRef.current *= 0.88;
          if (shakeRef.current < 0.1) shakeRef.current = 0;
        }

        const currentWidth = canvas.width;
        const currentHeight = canvas.height;

        // Draw Arena Themes
        const theme = arenaThemeRef.current;
        if (theme === 'chaamber') {
          if (chaamberBgImgRef.current) {
            ctx.drawImage(chaamberBgImgRef.current, 0, 0, currentWidth, currentHeight);
          } else {
            // Warm Tan / Brown Chamber Wall Background Fallback
            ctx.fillStyle = '#ca9860';
            ctx.fillRect(0, 0, currentWidth, currentHeight);
          }
        } else if (theme === 'classic') {
          const bgGrad = ctx.createRadialGradient(currentWidth / 2, currentHeight / 2, 50, currentWidth / 2, currentHeight / 2, currentWidth);
          bgGrad.addColorStop(0, '#3f2e21');
          bgGrad.addColorStop(1, '#1e140d');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, currentWidth, currentHeight);

          const floorY = currentHeight - 30;
          ctx.fillStyle = '#2d1e15';
          ctx.fillRect(0, floorY, currentWidth, 30);
        } else if (arenaTheme === 'cyber') {
          ctx.fillStyle = '#0a0a16';
          ctx.fillRect(0, 0, currentWidth, currentHeight);

          ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.lineWidth = 1;
          for (let x = 0; x < currentWidth; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, currentHeight); ctx.stroke();
          }
          for (let y = 0; y < currentHeight; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(currentWidth, y); ctx.stroke();
          }
        } else if (arenaTheme === 'candy') {
          const bgGrad = ctx.createLinearGradient(0, 0, 0, currentHeight);
          bgGrad.addColorStop(0, '#fce7f3');
          bgGrad.addColorStop(1, '#e0e7ff');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, currentWidth, currentHeight);
        } else {
          ctx.fillStyle = '#b48c68';
          ctx.fillRect(0, 0, currentWidth, currentHeight);
          ctx.strokeStyle = '#8d6848';
          ctx.lineWidth = 4;
          ctx.strokeRect(20, 20, currentWidth - 40, currentHeight - 40);
        }

        // Draw Egg Splatters on surfaces
        for (let i = eggSplatsRef.current.length - 1; i >= 0; i--) {
          const splat = eggSplatsRef.current[i];
          splat.life++;
          if (splat.life >= splat.maxLife) {
            eggSplatsRef.current.splice(i, 1);
            continue;
          }
          const alpha = 1 - splat.life / splat.maxLife;
          ctx.fillStyle = `rgba(245, 158, 11, ${alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(splat.x, splat.y, splat.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(254, 240, 138, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(splat.x - 3, splat.y - 3, splat.radius * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Constraints / Joints
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ragdollConstraintsRef.current.forEach((c) => {
          if (!c.bodyA || !c.bodyB) return;
          const posA = Matter.Vector.add(c.bodyA.position, c.pointA || { x: 0, y: 0 });
          const posB = Matter.Vector.add(c.bodyB.position, c.pointB || { x: 0, y: 0 });
          ctx.beginPath();
          ctx.moveTo(posA.x, posA.y);
          ctx.lineTo(posB.x, posB.y);
          ctx.stroke();
        });

        // Central Tied Wooden Chair
        const centerChair = centerChairRef.current;
        if (centerChair) {
          ctx.save();
          ctx.translate(centerChair.position.x, centerChair.position.y);
          ctx.rotate(centerChair.angle);

          // Backrest Frame
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = '#381602';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(-28, -58, 56, 54, [10, 10, 0, 0]);
          ctx.fill();
          ctx.stroke();

          // Vertical Wood Grain Slats
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2.5;
          for (let sx = -18; sx <= 18; sx += 12) {
            ctx.beginPath();
            ctx.moveTo(sx, -52);
            ctx.lineTo(sx, -8);
            ctx.stroke();
          }

          // Seat Plank
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = '#381602';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(-32, -8, 64, 16, 4);
          ctx.fill();
          ctx.stroke();

          // 4 Wooden Chair Legs
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-28, 8, 10, 36);
          ctx.fillRect(18, 8, 10, 36);
          ctx.fillRect(-20, 8, 8, 28);
          ctx.fillRect(12, 8, 8, 28);
          ctx.strokeRect(-28, 8, 10, 36);
          ctx.strokeRect(18, 8, 10, 36);

          ctx.restore();
        }

        // Ragdoll Body Parts with Burlap Texture & Damage Marks
        const parts = ragdollPartsRef.current;
        if (parts.head && parts.torso) {
          const limbNames = [
            'leftUpperArm', 'leftLowerArm', 'rightUpperArm', 'rightLowerArm',
            'leftUpperLeg', 'leftLowerLeg', 'rightUpperLeg', 'rightLowerLeg', 'torso',
          ];

          limbNames.forEach((name) => {
            const body = parts[name];
            if (!body) return;

            ctx.save();
            ctx.translate(body.position.x, body.position.y);
            ctx.rotate(body.angle);

            const w = body.bounds.max.x - body.bounds.min.x;
            const h = body.bounds.max.y - body.bounds.min.y;

            if (name === 'torso') {
              // Light Grey Suit Jacket / Blazer
              ctx.fillStyle = '#cbd5e1';
              ctx.strokeStyle = '#475569';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(-w / 2, -h / 2, w, h, 6);
              ctx.fill();
              ctx.stroke();

              // Darker Grey Suit Lapels
              ctx.fillStyle = '#94a3b8';
              ctx.beginPath();
              ctx.moveTo(-w / 2, -h / 2);
              ctx.lineTo(-6, 4);
              ctx.lineTo(-w / 2, 8);
              ctx.fill();
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(w / 2, -h / 2);
              ctx.lineTo(6, 4);
              ctx.lineTo(w / 2, 8);
              ctx.fill();
              ctx.stroke();

              // White Collared Shirt V-Neck Opening
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.moveTo(-8, -h / 2);
              ctx.lineTo(8, -h / 2);
              ctx.lineTo(0, 10);
              ctx.closePath();
              ctx.fill();

              // Red Lanyard Straps & ID Badge Card
              ctx.strokeStyle = '#dc2626';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-7, -h / 2 + 2);
              ctx.lineTo(0, 10);
              ctx.lineTo(7, -h / 2 + 2);
              ctx.stroke();

              // ID Badge Card Hanging from Lanyard
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#dc2626';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(-7, 10, 14, 18, 3);
              ctx.fill();
              ctx.stroke();

              // Photo Area on Badge
              ctx.fillStyle = '#2563eb';
              ctx.fillRect(-5, 13, 10, 8);
              // Red Stripe on Badge
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(-5, 23, 10, 3);
            } else if (name.endsWith('Arm')) {
              // Light Grey Suit Sleeves
              ctx.fillStyle = '#cbd5e1';
              ctx.strokeStyle = '#475569';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(-w / 2, -h / 2, w, h, 6);
              ctx.fill();
              ctx.stroke();

              if (name.includes('Lower')) {
                // White Shirt Cuff
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(-w / 2, h / 2 - 8, w, 4);
                // Skin Hand
                ctx.fillStyle = '#e09e6c';
                ctx.beginPath();
                ctx.arc(0, h / 2 - 2, 5, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (name.endsWith('Leg')) {
              // Dark Charcoal Trousers
              ctx.fillStyle = '#334155';
              ctx.strokeStyle = '#1e293b';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(-w / 2, -h / 2, w, h, 6);
              ctx.fill();
              ctx.stroke();

              if (name.includes('Lower')) {
                // Dark Dress Shoes at Feet
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.roundRect(-w / 2 - 2, h / 2 - 8, w + 4, 8, 3);
                ctx.fill();
              }
            } else {
              const limbGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
              limbGrad.addColorStop(0, '#f59e0b');
              limbGrad.addColorStop(0.5, '#d97706');
              limbGrad.addColorStop(1, '#92400e');
              ctx.fillStyle = limbGrad;
              ctx.strokeStyle = '#78350f';
              ctx.lineWidth = 3;

              ctx.beginPath();
              ctx.roundRect(-w / 2, -h / 2, w, h, 8);
              ctx.fill();
              ctx.stroke();
            }

            // Burlap Seam Stitches
            ctx.strokeStyle = '#451a03';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(-w / 2 + 4, -h / 2 + 4);
            ctx.lineTo(-w / 2 + 4, h / 2 - 4);
            ctx.stroke();
            ctx.setLineDash([]);

            // Damage Marks (Bruises, Slap Prints, Bandages)
            damageMarksRef.current
              .filter((dm) => dm.partName === body.label)
              .forEach((dm) => {
                ctx.save();
                ctx.translate(dm.offsetX, dm.offsetY);
                if (dm.type === 'bruise') {
                  ctx.fillStyle = 'rgba(126, 34, 206, 0.45)';
                  ctx.beginPath();
                  ctx.arc(0, 0, dm.radius, 0, Math.PI * 2);
                  ctx.fill();
                } else if (dm.type === 'slap_print') {
                  ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
                  ctx.beginPath();
                  ctx.arc(0, 0, dm.radius, 0, Math.PI * 2);
                  ctx.fill();
                } else if (dm.type === 'bandage') {
                  ctx.fillStyle = '#fef08a';
                  ctx.fillRect(-6, -3, 12, 6);
                  ctx.strokeStyle = '#ca8a04';
                  ctx.lineWidth = 1;
                  ctx.strokeRect(-6, -3, 12, 6);
                }
                ctx.restore();
              });

            ctx.restore();
          });

          // Render Ropes tied across Buddy and Chair
          ctx.save();
          const torsoPos = parts.torso.position;

          const drawRopeBand = (x: number, y: number, angle: number, width: number) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);

            // Dark shadow under rope
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.roundRect(-width / 2 - 2, -5, width + 4, 12, 4);
            ctx.fill();

            // Hemp Rope Body
            ctx.fillStyle = '#d97706';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-width / 2 - 2, -6, width + 4, 12, 4);
            ctx.fill();
            ctx.stroke();

            // Twisted Strand Details
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(-width / 2, 0);
            ctx.lineTo(width / 2, 0);
            ctx.stroke();
            ctx.setLineDash([]);

            // Knot Buckles on sides
            ctx.fillStyle = '#ca8a04';
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(-width / 2 - 1, 0, 5, 0, Math.PI * 2);
            ctx.arc(width / 2 + 1, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.restore();
          };

          // Upper Chest Rope
          drawRopeBand(torsoPos.x, torsoPos.y - 14, parts.torso.angle, 42);
          // Waist Rope
          drawRopeBand(torsoPos.x, torsoPos.y + 12, parts.torso.angle, 44);

          // Thighs Rope
          if (parts.leftUpperLeg && parts.rightUpperLeg) {
            const legX = (parts.leftUpperLeg.position.x + parts.rightUpperLeg.position.x) / 2;
            const legY = (parts.leftUpperLeg.position.y + parts.rightUpperLeg.position.y) / 2;
            drawRopeBand(legX, legY, parts.torso.angle, 38);
          }

          ctx.restore();

          // Draw Buddy Head
          const head = parts.head;
          ctx.save();
          ctx.translate(head.position.x, head.position.y);
          ctx.rotate(head.angle);

          if (isFaceMaskEnabled && faceImageRef.current && faceImageRef.current.complete) {
            // Directly paste the PNG image on the doll face without any modifications, strokes, or cartoon overlays
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, 28, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(faceImageRef.current, -28, -28, 56, 56);
            ctx.restore();
          } else {
            // Natural Warm Skin Tone Base
            const headGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 28);
            headGrad.addColorStop(0, '#f2b383');
            headGrad.addColorStop(0.6, '#e09e6c');
            headGrad.addColorStop(1, '#c8824f');
            ctx.fillStyle = headGrad;
            ctx.strokeStyle = '#854d0e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 26, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Left & Right Ears
            ctx.fillStyle = '#e09e6c';
            ctx.strokeStyle = '#854d0e';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(-26, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(26, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Short Dark Hair
            ctx.fillStyle = '#18181b';
            ctx.beginPath();
            ctx.arc(0, -3, 26.5, Math.PI * 0.92, Math.PI * 2.08);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-26, -5);
            ctx.quadraticCurveTo(-10, -17, 0, -13);
            ctx.quadraticCurveTo(12, -17, 26, -5);
            ctx.quadraticCurveTo(0, -30, -26, -5);
            ctx.fill();
          }

          // Only draw damage marks and expressions when face mask is NOT enabled
          if (!isFaceMaskEnabled) {
            // Head Damage Marks
            damageMarksRef.current
              .filter((dm) => dm.partName === 'ragdoll_head')
              .forEach((dm) => {
                ctx.save();
                ctx.translate(dm.offsetX, dm.offsetY);
                ctx.fillStyle = dm.type === 'slap_print' ? 'rgba(239, 68, 68, 0.65)' : 'rgba(126, 34, 206, 0.5)';
                ctx.beginPath();
                ctx.arc(0, 0, dm.radius * 0.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              });

            const headSpeed = Math.hypot(head.velocity.x, head.velocity.y);
            const isDizzy = impactStateRef.current.isDizzy;

            if (isDizzy) {
              // Dizzy X eyes overlay
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-11, -6); ctx.lineTo(-3, 2); ctx.moveTo(-3, -6); ctx.lineTo(-11, 2);
              ctx.moveTo(3, -6); ctx.lineTo(11, 2); ctx.moveTo(11, -6); ctx.lineTo(3, 2);
              ctx.stroke();

              // Wavy mouth
              ctx.beginPath();
              ctx.moveTo(-8, 10);
              ctx.quadraticCurveTo(0, 16, 8, 10);
              ctx.stroke();
            } else if (headSpeed > 10.0) {
              // Impact expression
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(-8, -2, 5, 0, Math.PI * 2); ctx.arc(8, -2, 5, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#18181b';
              ctx.beginPath();
              ctx.arc(-8, -2, 2.5, 0, Math.PI * 2); ctx.arc(8, -2, 2.5, 0, Math.PI * 2); ctx.fill();

              // Eyebrows raised
              ctx.strokeStyle = '#18181b'; ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-13, -11); ctx.lineTo(-3, -11);
              ctx.moveTo(3, -11); ctx.lineTo(13, -11);
              ctx.stroke();

              // Open mouth
              ctx.fillStyle = '#7f1d1d';
              ctx.beginPath();
              ctx.arc(0, 10, 6, 0, Math.PI * 2); ctx.fill();
            } else {
              // Dark Eyebrows
              ctx.strokeStyle = '#18181b';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-13, -9); ctx.quadraticCurveTo(-8, -12, -3, -9);
              ctx.moveTo(3, -9); ctx.quadraticCurveTo(8, -12, 13, -9);
              ctx.stroke();

              // Expressive Brown Eyes
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(-8, -2, 4.5, 0, Math.PI * 2); ctx.arc(8, -2, 4.5, 0, Math.PI * 2); ctx.fill();

              ctx.fillStyle = '#451a03'; // Brown Iris
              ctx.beginPath();
              ctx.arc(-7.5, -2, 3, 0, Math.PI * 2); ctx.arc(8.5, -2, 3, 0, Math.PI * 2); ctx.fill();

              ctx.fillStyle = '#18181b'; // Dark Pupil
              ctx.beginPath();
              ctx.arc(-7.5, -2, 1.5, 0, Math.PI * 2); ctx.arc(8.5, -2, 1.5, 0, Math.PI * 2); ctx.fill();

              ctx.fillStyle = '#ffffff'; // White catchlight
              ctx.beginPath();
              ctx.arc(-8.5, -3, 1, 0, Math.PI * 2); ctx.arc(7.5, -3, 1, 0, Math.PI * 2); ctx.fill();

              // Nose
              ctx.strokeStyle = '#b45309';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(0, -2);
              ctx.lineTo(0, 4);
              ctx.lineTo(2, 5);
              ctx.stroke();

              // Calm, friendly closed-lip smile
              ctx.strokeStyle = '#78350f';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(0, 5, 8, 0.15 * Math.PI, 0.85 * Math.PI);
              ctx.stroke();
            }
          }

          ctx.restore();

          // Orbiting Dizzy Stars above Head
          if (!isFaceMaskEnabled && impactStateRef.current.isDizzy) {
            ctx.save();
            ctx.translate(head.position.x, head.position.y - 38);
            const timeAngle = Date.now() * 0.006;
            for (let s = 0; s < 3; s++) {
              const sa = timeAngle + (s * Math.PI * 2) / 3;
              const sx = Math.cos(sa) * 22;
              const sy = Math.sin(sa) * 8;
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(sx, sy, 4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        // Render Spawned Objects & Props with PropRenderers
        spawnedObjectsRef.current.forEach((item) => {
          const obj = item.body;
          ctx.save();
          ctx.translate(obj.position.x, obj.position.y);
          ctx.rotate(obj.angle);

          if (item.type === 'bouncy_ball') {
            const r = (obj as unknown as { circleRadius: number }).circleRadius || 16;
            const color = obj.render.fillStyle || '#3b82f6';
            drawBouncyBall(ctx, r, color);
          } else if (item.type === 'tubelight') {
            drawTubelight(ctx, 120, 18);
          } else if (item.type === 'chair') {
            drawChair(ctx, 50, 60);
          } else if (item.type === 'table') {
            drawTable(ctx, 110, 45);
          } else if (item.type === 'heels') {
            drawHighHeels(ctx);
          } else if (item.type === 'egg') {
            drawEgg(ctx, 14);
          } else if (item.type === 'grenade') {
            drawGrenade(ctx, 18);
          }

          ctx.restore();
        });

        // Slingshot & Elastic Drag Rendering
        const mc = mouseConstraintRef.current;
        if (mc && mc.constraint.bodyB) {
          const bodyB = mc.constraint.bodyB;
          const posA = mc.mouse.position;
          const offset = mc.constraint.pointB || { x: 0, y: 0 };
          const posB = Matter.Vector.add(bodyB.position, offset);

          const dx = posA.x - posB.x;
          const dy = posA.y - posB.y;
          const stretchDist = Math.hypot(dx, dy);

          if (stretchDist > 4) {
            ctx.save();

            const tensionRatio = Math.min(1, stretchDist / 160);
            let bandColor = '#22c55e'; // Green when starting pull
            let glowColor = '#4ade80';

            if (tensionRatio > 0.65) {
              bandColor = '#ef4444'; // Red when fully pulled
              glowColor = '#f87171';
            } else if (tensionRatio > 0.3) {
              bandColor = '#f59e0b'; // Amber/Yellow
              glowColor = '#fbbf24';
            }

            ctx.shadowColor = glowColor;
            ctx.shadowBlur = Math.min(18, tensionRatio * 20);

            // Perpendicular vector for dual rubber straps
            const normX = dx / (stretchDist || 1);
            const normY = dy / (stretchDist || 1);
            const perpX = -normY * 7;
            const perpY = normX * 7;

            // Strap 1
            ctx.strokeStyle = bandColor;
            ctx.lineWidth = Math.max(2, 5 - tensionRatio * 2);
            ctx.beginPath();
            ctx.moveTo(posA.x + perpX, posA.y + perpY);
            ctx.lineTo(posB.x + perpX * 0.4, posB.y + perpY * 0.4);
            ctx.stroke();

            // Strap 2
            ctx.beginPath();
            ctx.moveTo(posA.x - perpX, posA.y - perpY);
            ctx.lineTo(posB.x - perpX * 0.4, posB.y - perpY * 0.4);
            ctx.stroke();

            // Leather Grab Pouch on Body Anchor
            ctx.fillStyle = '#78350f';
            ctx.strokeStyle = bandColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(posB.x, posB.y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Pull Handle Knob at Mouse Position
            ctx.fillStyle = bandColor;
            ctx.beginPath();
            ctx.arc(posA.x, posA.y, 7, 0, Math.PI * 2);
            ctx.fill();

            // Trajectory Aiming Dots
            const aimAngle = Math.atan2(dy, dx);
            const numDots = 6;
            for (let i = 1; i <= numDots; i++) {
              const dotDist = i * 20;
              const dotX = posB.x + Math.cos(aimAngle) * dotDist;
              const dotY = posB.y + Math.sin(aimAngle) * dotDist;
              const dotAlpha = 1 - i / (numDots + 1);

              ctx.fillStyle = bandColor;
              ctx.globalAlpha = dotAlpha * 0.85;
              ctx.beginPath();
              ctx.arc(dotX, dotY, Math.max(1.5, 4.5 - i * 0.5), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Power Gauge Badge
            if (stretchDist > 30) {
              const powerPct = Math.min(100, Math.floor(tensionRatio * 100));
              ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
              ctx.beginPath();
              ctx.roundRect(posA.x + 12, posA.y - 24, 82, 22, 6);
              ctx.fill();
              ctx.strokeStyle = bandColor;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.font = 'bold 11px Fredoka, sans-serif';
              ctx.fillStyle = bandColor;
              ctx.fillText(`⚡ ${powerPct}% MAX`, posA.x + 18, posA.y - 10);
            }

            ctx.restore();
          }
        }

        // Render Slap Animations
        for (let i = slapEffectsRef.current.length - 1; i >= 0; i--) {
          const ef = slapEffectsRef.current[i];
          ef.life++;
          if (ef.life >= ef.maxLife) {
            slapEffectsRef.current.splice(i, 1);
            continue;
          }
          drawSlapHand(ctx, ef);
        }

        // Render Comic Impact Starbursts
        for (let i = comicBurstsRef.current.length - 1; i >= 0; i--) {
          const cb = comicBurstsRef.current[i];
          cb.life++;
          if (cb.life >= cb.maxLife) {
            comicBurstsRef.current.splice(i, 1);
            continue;
          }
          drawComicBurst(ctx, cb);
        }

        // Render Held Prop Cursor Preview
        if (mousePosRef.current.x > 0 && mousePosRef.current.y > 0) {
          drawHeldToolCursor(ctx, activeTool, mousePosRef.current.x, mousePosRef.current.y);
        }

        // Render Glass Shards
        for (let i = shardsRef.current.length - 1; i >= 0; i--) {
          const s = shardsRef.current[i];
          s.x += s.vx;
          s.y += s.vy;
          s.angle += s.vRot;
          s.life++;
          const alpha = 1 - s.life / s.maxLife;

          if (s.life >= s.maxLife) {
            shardsRef.current.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.angle);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = alpha;
          ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
          ctx.restore();
        }

        // Render Particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const p = particlesRef.current[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life++;
          const alpha = 1 - p.life / p.maxLife;

          if (p.life >= p.maxLife) {
            particlesRef.current.splice(i, 1);
            continue;
          }

          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * alpha, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Aiming Crosshair & Throw Trajectory Overlay when holding Prop Tool
        if (activeToolRef.current !== 'hand' && mousePosRef.current.x > 0 && parts.torso) {
          const mPos = mousePosRef.current;
          const torsoPos = parts.torso.position;

          ctx.save();

          // Target Crosshair Reticle over Buddy
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(torsoPos.x, torsoPos.y - 10, 26, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(torsoPos.x - 34, torsoPos.y - 10);
          ctx.lineTo(torsoPos.x + 34, torsoPos.y - 10);
          ctx.moveTo(torsoPos.x, torsoPos.y - 44);
          ctx.lineTo(torsoPos.x, torsoPos.y + 24);
          ctx.stroke();
          ctx.setLineDash([]);

          // Throw Line from Mouse to Target
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(mPos.x, mPos.y);
          ctx.lineTo(torsoPos.x, torsoPos.y - 10);
          ctx.stroke();
          ctx.setLineDash([]);

          // Target Point at Cursor
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(mPos.x, mPos.y, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    const handleResize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const newW = containerRef.current.clientWidth;
      const newH = containerRef.current.clientHeight;

      canvasRef.current.width = newW;
      canvasRef.current.height = newH;

      Matter.Body.setPosition(ground, { x: newW / 2, y: newH + wallThick / 2 - 10 });
      Matter.Body.setPosition(ceiling, { x: newW / 2, y: -wallThick / 2 + 10 });
      Matter.Body.setPosition(leftWall, { x: -wallThick / 2 + 10, y: newH / 2 });
      Matter.Body.setPosition(rightWall, { x: newW + wallThick / 2 - 10, y: newH / 2 });

      if (centerChairRef.current) {
        Matter.Body.setPosition(centerChairRef.current, { x: newW / 2, y: newH / 2 + 25 });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      Matter.Engine.clear(engine);
    };
  }, [createRagdoll, spawnGlassShards, spawnEggSplat, spawnComicBurst, addDamageMark, spawnParticles, addFloatingText]);

  // Reset Signal
  useEffect(() => {
    if (resetSignal === 0) return;
    const engine = engineRef.current;
    if (!engine || !containerRef.current) return;

    sound.playReset();

    const w = containerRef.current.clientWidth;
    const h = containerRef.current.clientHeight;

    const parts = ragdollPartsRef.current;
    if (parts.torso) {
      const centerX = w / 2;
      const centerY = h / 2;

      if (centerChairRef.current) {
        Matter.Body.setPosition(centerChairRef.current, { x: centerX, y: centerY + 25 });
        Matter.Body.setAngle(centerChairRef.current, 0);
        Matter.Body.setVelocity(centerChairRef.current, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(centerChairRef.current, 0);
      }

      const offsets: { [key: string]: { x: number; y: number } } = {
        head: { x: 0, y: -85 },
        torso: { x: 0, y: -30 },
        leftUpperArm: { x: -30, y: -45 },
        leftLowerArm: { x: -30, y: -15 },
        rightUpperArm: { x: 30, y: -45 },
        rightLowerArm: { x: 30, y: -15 },
        leftUpperLeg: { x: -14, y: 16 },
        leftLowerLeg: { x: -14, y: 50 },
        rightUpperLeg: { x: 14, y: 16 },
        rightLowerLeg: { x: 14, y: 50 },
      };

      Object.keys(parts).forEach((key) => {
        const body = parts[key];
        const offset = offsets[key] || { x: 0, y: 0 };
        Matter.Body.setPosition(body, { x: centerX + offset.x, y: centerY + offset.y });
        Matter.Body.setAngle(body, 0);
        Matter.Body.setVelocity(body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(body, 0);
      });
    }

    spawnedObjectsRef.current.forEach((obj) => {
      Matter.Composite.remove(engine.world, obj.body);
    });
    spawnedObjectsRef.current = [];

    setFloatingTexts([]);
    particlesRef.current = [];
    shardsRef.current = [];
    eggSplatsRef.current = [];
    comicBurstsRef.current = [];
    slapEffectsRef.current = [];
    damageMarksRef.current = [];
    impactStateRef.current.isDizzy = false;

    addFloatingText(w / 2, h / 2 - 120, 'BUDDY RESTORED!', '#10b981');
  }, [resetSignal, addFloatingText]);

  // Global mouseUp / touchEnd listener to release constraint cleanly if cursor leaves canvas
  useEffect(() => {
    const handleGlobalRelease = () => {
      if (mouseConstraintRef.current && mouseConstraintRef.current.constraint.bodyB) {
        mouseConstraintRef.current.constraint.bodyB = null;
      }
    };
    window.addEventListener('mouseup', handleGlobalRelease);
    window.addEventListener('touchend', handleGlobalRelease);
    return () => {
      window.removeEventListener('mouseup', handleGlobalRelease);
      window.removeEventListener('touchend', handleGlobalRelease);
    };
  }, []);

  const lastActionTimeRef = useRef<number>(0);
  const touchStartPosRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Consolidated Tool Action Dispatcher (Works on both PC Mouse and Phone Touch)
  const executeToolActionAt = useCallback(
    (x: number, y: number) => {
      const now = Date.now();
      if (now - lastActionTimeRef.current < 150) return; // Prevent duplicate triggers
      lastActionTimeRef.current = now;

      const tool = activeToolRef.current;
      if (tool === 'hand') {
        const engine = engineRef.current;
        if (!engine) return;

        const bodies = Object.values(ragdollPartsRef.current) as Matter.Body[];
        const clickedBody = Matter.Query.point(bodies, { x, y })[0];

        if (clickedBody) {
          sound.playSlap(1.5 * slapPower);
          const forceX = (Math.random() - 0.5) * 0.15 * slapPower;
          const forceY = -0.12 * slapPower;

          Matter.Body.applyForce(clickedBody, { x, y }, { x: forceX, y: forceY });

          slapEffectsRef.current.push({
            x,
            y,
            angle: (Math.random() - 0.5) * 0.6,
            life: 0,
            maxLife: 15,
          });

          addDamageMark(clickedBody.label, 'slap_print');
          spawnParticles(x, y, '#f59e0b', 8, 4);
          const slapCoins = Math.floor(10 * slapPower);
          onAddCoinsRef.current(slapCoins);
          sound.playCoin();
          addFloatingText(x, y, `+${slapCoins} 🪙`, '#f59e0b');
        }
      } else if (tool === 'balls') {
        spawnBouncyBall(x, y);
      } else if (tool === 'grenade') {
        triggerExplosion(x, y, grenadePower);
      } else if (tool === 'tubelight') {
        spawnTubelight(x, y);
      } else if (tool === 'eggs') {
        spawnEgg(x, y);
      } else if (tool === 'chair') {
        spawnChair(x, y);
      } else if (tool === 'table') {
        spawnTable(x, y);
      } else if (tool === 'heels') {
        spawnHeels(x, y);
      }
    },
    [slapPower, grenadePower, spawnBouncyBall, triggerExplosion, spawnTubelight, spawnEgg, spawnChair, spawnTable, spawnHeels, addDamageMark, spawnParticles, addFloatingText]
  );

  // Click & Tap Interaction Dispatcher
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ignore click event if player was dragging a body or moved pointer significantly
    if (isDraggingRef.current) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (mouseDownPosRef.current) {
      const dist = Math.hypot(clickX - mouseDownPosRef.current.x, clickY - mouseDownPosRef.current.y);
      if (dist > 12) {
        // Pointer moved more than 12px while pressed -> Treat as drag, ignore click/slap!
        return;
      }
    }

    executeToolActionAt(clickX, clickY);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !touchStartPosRef.current) return;

    if (e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      const rect = canvas.getBoundingClientRect();
      const endX = touch.clientX - rect.left;
      const endY = touch.clientY - rect.top;

      const dx = endX - touchStartPosRef.current.x;
      const dy = endY - touchStartPosRef.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 14 && !isDraggingRef.current) {
        executeToolActionAt(endX, endY);
      }
    }
    touchStartPosRef.current = null;
  };

  // Floating text animation (Subtle, fast fade out)
  useEffect(() => {
    let timer: number;
    const updateTexts = () => {
      setFloatingTexts((prev) =>
        prev
          .map((item) => ({
            ...item,
            y: item.y - 1.5,
            opacity: item.opacity - 0.045,
            scale: item.scale + 0.005,
          }))
          .filter((item) => item.opacity > 0)
      );
      timer = requestAnimationFrame(updateTexts);
    };
    timer = requestAnimationFrame(updateTexts);
    return () => cancelAnimationFrame(timer);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-slate-950">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseDown={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseDownPosRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            const rect = e.currentTarget.getBoundingClientRect();
            const posX = e.touches[0].clientX - rect.left;
            const posY = e.touches[0].clientY - rect.top;
            mouseDownPosRef.current = { x: posX, y: posY };
            touchStartPosRef.current = { x: posX, y: posY, time: Date.now() };
            mousePosRef.current = { x: posX, y: posY };
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length > 0) {
            const rect = e.currentTarget.getBoundingClientRect();
            mousePosRef.current = {
              x: e.touches[0].clientX - rect.left,
              y: e.touches[0].clientY - rect.top,
            };
          }
        }}
        onTouchEnd={handleTouchEnd}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mousePosRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }}
        onMouseLeave={() => {
          mousePosRef.current = { x: -100, y: -100 };
        }}
        className="w-full h-full block cursor-crosshair touch-none"
      />

      {floatingTexts.map((ft) => (
        <div
          key={ft.id}
          style={{
            left: `${ft.x}px`,
            top: `${ft.y}px`,
            opacity: ft.opacity,
            transform: `translate(-50%, -50%) scale(${ft.scale})`,
            color: ft.color,
          }}
          className="absolute pointer-events-none font-bold text-xs md:text-sm drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] font-['Fredoka'] whitespace-nowrap z-20 transition-all duration-75"
        >
          {ft.text}
        </div>
      ))}
    </div>
  );
};

