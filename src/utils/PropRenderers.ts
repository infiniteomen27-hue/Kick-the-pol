import { ComicBurst, SlapEffect, DamageMark, PropId } from '../types';

// Draw 3D Wooden Chair
export function drawChair(ctx: CanvasRenderingContext2D, w: number = 50, h: number = 60) {
  ctx.save();

  // Chair Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, h / 2 - 2, w / 2 + 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chair Legs (Back and Front)
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-w / 2 + 4, -h / 2 + 20, 6, h / 2 - 4);
  ctx.fillRect(w / 2 - 10, -h / 2 + 20, 6, h / 2 - 4);

  // Leg Metallic Caps
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-w / 2 + 4, h / 2 - 8, 6, 4);
  ctx.fillRect(w / 2 - 10, h / 2 - 8, 6, 4);

  // Chair Backrest Slats
  const backGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, -h / 2);
  backGrad.addColorStop(0, '#78350f');
  backGrad.addColorStop(0.5, '#92400e');
  backGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = backGrad;

  // Outer Back Frame
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2, -h / 2, w - 4, 28, 4);
  ctx.fill();

  // Vertical Slats Cutout
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-w / 2 + 8, -h / 2 + 6, 6, 16);
  ctx.fillRect(-w / 2 + 18, -h / 2 + 6, 6, 16);
  ctx.fillRect(w / 2 - 24, -h / 2 + 6, 6, 16);
  ctx.fillRect(w / 2 - 14, -h / 2 + 6, 6, 16);

  // Seat Cushion / Wooden Base
  const seatGrad = ctx.createLinearGradient(0, -5, 0, 15);
  seatGrad.addColorStop(0, '#b45309');
  seatGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = seatGrad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -4, w, 14, 3);
  ctx.fill();

  // Wood Grain Polish Highlights
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, -1);
  ctx.lineTo(w / 2 - 4, -1);
  ctx.stroke();

  // Brass Corner Rivets
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-w / 2 + 4, 3, 2, 0, Math.PI * 2);
  ctx.arc(w / 2 - 4, 3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Executive Wooden Table
export function drawTable(ctx: CanvasRenderingContext2D, w: number = 110, h: number = 45) {
  ctx.save();

  // Table Drop Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, h / 2 - 2, w / 2 + 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Table Legs
  ctx.fillStyle = '#292524';
  ctx.fillRect(-w / 2 + 6, -h / 2 + 12, 10, h - 12);
  ctx.fillRect(w / 2 - 16, -h / 2 + 12, 10, h - 12);

  // Legs Brass Feet
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-w / 2 + 6, h / 2 - 6, 10, 5);
  ctx.fillRect(w / 2 - 16, h / 2 - 6, 10, 5);

  // Main Table Top (Mahogany Wood)
  const topGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  topGrad.addColorStop(0, '#451a03');
  topGrad.addColorStop(0.3, '#78350f');
  topGrad.addColorStop(0.7, '#92400e');
  topGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, 20, 5);
  ctx.fill();

  // Bevel Edge Highlight
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, -h / 2 + 3);
  ctx.lineTo(w / 2 - 4, -h / 2 + 3);
  ctx.stroke();

  // Drawer Panel in Center
  ctx.fillStyle = '#292524';
  ctx.fillRect(-22, -h / 2 + 20, 44, 12);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1;
  ctx.strokeRect(-22, -h / 2 + 20, 44, 12);

  // Drawer Handle
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(-8, -h / 2 + 24, 16, 4, 2);
  ctx.fill();

  ctx.restore();
}

// Draw Glowing Neon Tubelight
export function drawTubelight(ctx: CanvasRenderingContext2D, w: number = 120, h: number = 18) {
  ctx.save();

  // Outer Neon Glow
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 18;

  // Glass Tube Base
  const tubeGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  tubeGrad.addColorStop(0, '#e0f2fe');
  tubeGrad.addColorStop(0.3, '#ffffff');
  tubeGrad.addColorStop(0.7, '#38bdf8');
  tubeGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = tubeGrad;

  ctx.beginPath();
  ctx.roundRect(-w / 2 + 10, -h / 2, w - 20, h, 6);
  ctx.fill();

  ctx.shadowBlur = 0; // Reset blur for sharp caps

  // Metallic End Caps (Silver/Aluminum)
  const capGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  capGrad.addColorStop(0, '#94a3b8');
  capGrad.addColorStop(0.5, '#f8fafc');
  capGrad.addColorStop(1, '#475569');
  ctx.fillStyle = capGrad;

  // Left Cap
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 - 1, 12, h + 2, 3);
  ctx.fill();

  // Right Cap
  ctx.beginPath();
  ctx.roundRect(w / 2 - 12, -h / 2 - 1, 12, h + 2, 3);
  ctx.fill();

  // Dual Contact Pins
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-w / 2 - 4, -4, 4, 3);
  ctx.fillRect(-w / 2 - 4, 1, 4, 3);
  ctx.fillRect(w / 2, -4, 4, 3);
  ctx.fillRect(w / 2, 1, 4, 3);

  // Glass Specular Glare Strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 14, -h / 2 + 2, w - 28, 3, 2);
  ctx.fill();

  ctx.restore();
}

// Draw Stiletto High Heel Shoe
export function drawHighHeels(ctx: CanvasRenderingContext2D) {
  ctx.save();

  // Shoe Drop Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sharp Steel Spike Heel
  const heelGrad = ctx.createLinearGradient(0, -5, 0, 22);
  heelGrad.addColorStop(0, '#e2e8f0');
  heelGrad.addColorStop(0.5, '#94a3b8');
  heelGrad.addColorStop(1, '#334155');
  ctx.fillStyle = heelGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(-8, 22);
  ctx.lineTo(-5, 22);
  ctx.lineTo(-8, -2);
  ctx.closePath();
  ctx.fill();

  // Metallic Spike Tip
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-8, 20, 3, 4);

  // Main Crimson Red Shoe Body
  const shoeGrad = ctx.createLinearGradient(-18, -20, 18, 20);
  shoeGrad.addColorStop(0, '#f43f5e');
  shoeGrad.addColorStop(0.5, '#e11d48');
  shoeGrad.addColorStop(1, '#881337');
  ctx.fillStyle = shoeGrad;

  ctx.beginPath();
  ctx.moveTo(-18, -16);
  ctx.bezierCurveTo(-14, -18, -4, -4, 6, 2);
  ctx.bezierCurveTo(14, 6, 22, 12, 18, 16);
  ctx.bezierCurveTo(10, 18, -6, 12, -14, 0);
  ctx.bezierCurveTo(-18, -6, -20, -12, -18, -16);
  ctx.closePath();
  ctx.fill();

  // Gold Inner Lining Accent
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.bezierCurveTo(-10, -14, 0, -2, 12, 8);
  ctx.stroke();

  // Patent Leather Glare
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.ellipse(-8, -8, 4, 1.5, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Realistic Egg
export function drawEgg(ctx: CanvasRenderingContext2D, radius: number = 14) {
  ctx.save();

  // Egg Drop Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, radius, radius * 0.9, radius * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oval Egg Shell Gradient
  const eggGrad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.3, 2, 0, 0, radius * 1.2);
  eggGrad.addColorStop(0, '#ffffff');
  eggGrad.addColorStop(0.3, '#fef08a');
  eggGrad.addColorStop(0.7, '#fde047');
  eggGrad.addColorStop(1, '#ca8a04');
  ctx.fillStyle = eggGrad;

  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.85, radius * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shell Speckles
  ctx.fillStyle = 'rgba(161, 98, 7, 0.2)';
  ctx.beginPath();
  ctx.arc(-3, 2, 1, 0, Math.PI * 2);
  ctx.arc(4, -4, 0.8, 0, Math.PI * 2);
  ctx.arc(2, 6, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Glare Reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.3, -radius * 0.4, 3, 1.5, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw 3D Bouncy Ball
export function drawBouncyBall(ctx: CanvasRenderingContext2D, radius: number = 16, color: string = '#3b82f6') {
  ctx.save();

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, radius - 2, radius * 0.8, radius * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3D Sphere Radial Gradient
  const ballGrad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 2, 0, 0, radius);
  ballGrad.addColorStop(0, '#ffffff');
  ballGrad.addColorStop(0.4, color);
  ballGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = ballGrad;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Rubber Seam Ring Accent
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.7, -0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

// Draw Pineapple Cast-Iron Grenade
export function drawGrenade(ctx: CanvasRenderingContext2D, radius: number = 18) {
  ctx.save();

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, radius + 2, radius * 0.8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grenade Body (Olive Green Cast Iron)
  const bodyGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, radius);
  bodyGrad.addColorStop(0, '#84cc16');
  bodyGrad.addColorStop(0.5, '#4d7c0f');
  bodyGrad.addColorStop(1, '#1a2e05');
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.ellipse(0, 3, radius * 0.85, radius, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ribbed Cast Iron Grid Lines
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 1.5;

  // Horizontal Ribs
  for (let y = -radius + 6; y <= radius; y += 7) {
    ctx.beginPath();
    ctx.moveTo(-radius * 0.7, y);
    ctx.lineTo(radius * 0.7, y);
    ctx.stroke();
  }

  // Vertical Ribs
  ctx.beginPath();
  ctx.moveTo(0, -radius + 4); ctx.lineTo(0, radius + 2);
  ctx.moveTo(-radius * 0.4, -radius + 6); ctx.lineTo(-radius * 0.4, radius);
  ctx.moveTo(radius * 0.4, -radius + 6); ctx.lineTo(radius * 0.4, radius);
  ctx.stroke();

  // Top Metal Fuze Stem & Lever
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-5, -radius - 6, 10, 8);

  // Pull Ring Pin
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-8, -radius - 4, 4, 0, Math.PI * 2);
  ctx.stroke();

  // Safety Lever Handle
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(3, -radius - 6);
  ctx.lineTo(10, -radius);
  ctx.lineTo(8, radius - 4);
  ctx.lineTo(4, radius - 4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Draw Swinging Slap Hand Effect
export function drawSlapHand(ctx: CanvasRenderingContext2D, effect: SlapEffect) {
  const alpha = 1 - effect.life / effect.maxLife;
  const scale = 1 + (1 - alpha) * 0.5;

  ctx.save();
  ctx.translate(effect.x, effect.y);
  ctx.rotate(effect.angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Motion Swoosh Lines
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 45, -0.6 * Math.PI, 0.4 * Math.PI);
  ctx.stroke();

  // Giant Slap Palm Hand
  ctx.fillStyle = '#f87171';
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 3.5;

  // Palm
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fingers
  const fingerOffsets = [
    { x: -16, y: -24, h: 18 },
    { x: -6, y: -28, h: 22 },
    { x: 5, y: -27, h: 21 },
    { x: 15, y: -22, h: 16 },
  ];

  fingerOffsets.forEach((f) => {
    ctx.beginPath();
    ctx.roundRect(f.x, f.y, 8, f.h, 4);
    ctx.fill();
    ctx.stroke();
  });

  // Thumb
  ctx.beginPath();
  ctx.roundRect(-26, -6, 12, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Draw Comic Impact Starburst & Text ("POW!", "WHAM!", "CRASH!", "SLAP!", "BOOM!")
export function drawComicBurst(ctx: CanvasRenderingContext2D, burst: ComicBurst) {
  const alpha = 1 - burst.life / burst.maxLife;
  const currentScale = burst.scale * (1 + (burst.life / burst.maxLife) * 0.3);

  ctx.save();
  ctx.translate(burst.x, burst.y);
  ctx.rotate(burst.rotation);
  ctx.scale(currentScale, currentScale);
  ctx.globalAlpha = alpha;

  // Multi-pointed Starburst Background
  const points = 12;
  const outerR = 38;
  const innerR = 18;

  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  ctx.fillStyle = burst.color || '#ef4444';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner Yellow Star
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 === 0 ? outerR : innerR) * 0.7;
    const a = (i * Math.PI) / points;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#fbbf24';
  ctx.fill();

  // Bold Comic Impact Text
  ctx.font = "900 18px 'Fredoka', 'Arial Black', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.strokeText(burst.text, 0, 0);

  ctx.fillStyle = '#ffffff';
  ctx.fillText(burst.text, 0, 0);

  ctx.restore();
}

// Draw Held Tool Cursor Preview
export function drawHeldToolCursor(ctx: CanvasRenderingContext2D, toolId: PropId, mouseX: number, mouseY: number) {
  if (toolId === 'hand') return;

  ctx.save();
  ctx.translate(mouseX, mouseY);
  ctx.globalAlpha = 0.85;

  // Reticle ring
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Floating Prop Preview
  if (toolId === 'chair') drawChair(ctx, 36, 42);
  else if (toolId === 'table') drawTable(ctx, 70, 30);
  else if (toolId === 'tubelight') drawTubelight(ctx, 80, 14);
  else if (toolId === 'heels') drawHighHeels(ctx);
  else if (toolId === 'eggs') drawEgg(ctx, 12);
  else if (toolId === 'balls') drawBouncyBall(ctx, 14, '#3b82f6');
  else if (toolId === 'grenade') drawGrenade(ctx, 15);

  ctx.restore();
}
