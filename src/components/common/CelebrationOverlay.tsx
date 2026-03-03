import { useEffect, useRef, useCallback } from 'react';

/** Celebration variant definitions */
type CelebrationType =
  | 'confetti'
  | 'fireworks'
  | 'stars'
  | 'bubbles'
  | 'sparkles'
  | 'hearts'
  | 'emojiRain'
  | 'spiralBurst';

const CELEBRATION_TYPES: CelebrationType[] = [
  'confetti',
  'fireworks',
  'stars',
  'bubbles',
  'sparkles',
  'hearts',
  'emojiRain',
  'spiralBurst',
];

const CONFETTI_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6',
  '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#06b6d4',
];

const PARTY_EMOJIS = ['🎉', '🥳', '🎊', '🎈', '⭐', '🌟', '💪', '🔥', '✨', '🏆', '💫', '🚀'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'rect' | 'circle' | 'star' | 'heart' | 'emoji';
  emoji?: string;
  gravity: number;
  friction: number;
  opacity: number;
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createConfettiParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: randomRange(w * 0.2, w * 0.8),
      y: randomRange(-20, h * 0.3),
      vx: randomRange(-6, 6),
      vy: randomRange(-12, -3),
      life: 0,
      maxLife: randomRange(80, 140),
      color: randomPick(CONFETTI_COLORS),
      size: randomRange(4, 10),
      rotation: randomRange(0, Math.PI * 2),
      rotationSpeed: randomRange(-0.15, 0.15),
      shape: randomPick(['rect', 'circle', 'rect']),
      gravity: 0.12,
      friction: 0.99,
      opacity: 1,
    });
  }
  return particles;
}

function createFireworkParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  const cx = randomRange(w * 0.3, w * 0.7);
  const cy = randomRange(h * 0.2, h * 0.5);
  const burstColor = randomPick(CONFETTI_COLORS);
  const count = 50;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + randomRange(-0.2, 0.2);
    const speed = randomRange(2, 8);
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0, maxLife: randomRange(50, 90),
      color: i % 3 === 0 ? randomPick(CONFETTI_COLORS) : burstColor,
      size: randomRange(2, 5),
      rotation: 0, rotationSpeed: 0,
      shape: 'circle',
      gravity: 0.06,
      friction: 0.97,
      opacity: 1,
    });
  }
  // Add secondary burst
  const cx2 = randomRange(w * 0.2, w * 0.8);
  const cy2 = randomRange(h * 0.15, h * 0.45);
  const burstColor2 = randomPick(CONFETTI_COLORS);
  for (let i = 0; i < 35; i++) {
    const angle = (Math.PI * 2 * i) / 35 + randomRange(-0.2, 0.2);
    const speed = randomRange(1.5, 6);
    particles.push({
      x: cx2, y: cy2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 8, maxLife: randomRange(50, 80),
      color: i % 2 === 0 ? randomPick(CONFETTI_COLORS) : burstColor2,
      size: randomRange(2, 4),
      rotation: 0, rotationSpeed: 0,
      shape: 'circle',
      gravity: 0.05,
      friction: 0.97,
      opacity: 1,
    });
  }
  return particles;
}

function createStarParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  const cx = w / 2;
  const cy = h * 0.4;
  for (let i = 0; i < 40; i++) {
    const angle = randomRange(0, Math.PI * 2);
    const speed = randomRange(2, 9);
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0, maxLife: randomRange(60, 110),
      color: randomPick(['#f59e0b', '#fbbf24', '#fcd34d', '#fef3c7', '#f97316']),
      size: randomRange(6, 14),
      rotation: randomRange(0, Math.PI * 2),
      rotationSpeed: randomRange(-0.1, 0.1),
      shape: 'star',
      gravity: 0.04,
      friction: 0.98,
      opacity: 1,
    });
  }
  return particles;
}

function createBubbleParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: randomRange(w * 0.1, w * 0.9),
      y: h + randomRange(10, 60),
      vx: randomRange(-1, 1),
      vy: randomRange(-5, -2),
      life: 0, maxLife: randomRange(80, 140),
      color: randomPick(['#6366f1', '#ec4899', '#3b82f6', '#14b8a6', '#8b5cf6', '#06b6d4']),
      size: randomRange(8, 24),
      rotation: 0, rotationSpeed: 0,
      shape: 'circle',
      gravity: -0.02,
      friction: 0.995,
      opacity: 0.7,
    });
  }
  return particles;
}

function createSparkleParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 50; i++) {
    particles.push({
      x: randomRange(w * 0.1, w * 0.9),
      y: randomRange(h * 0.1, h * 0.7),
      vx: randomRange(-1, 1),
      vy: randomRange(-1, 1),
      life: randomRange(0, 30),
      maxLife: randomRange(40, 80),
      color: randomPick(['#fbbf24', '#fcd34d', '#ffffff', '#f59e0b', '#fef3c7']),
      size: randomRange(2, 6),
      rotation: randomRange(0, Math.PI * 2),
      rotationSpeed: randomRange(-0.2, 0.2),
      shape: 'star',
      gravity: 0,
      friction: 1,
      opacity: 1,
    });
  }
  return particles;
}

function createHeartParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 25; i++) {
    particles.push({
      x: randomRange(w * 0.2, w * 0.8),
      y: h + randomRange(0, 40),
      vx: randomRange(-2, 2),
      vy: randomRange(-7, -3),
      life: 0, maxLife: randomRange(80, 130),
      color: randomPick(['#ef4444', '#ec4899', '#f43f5e', '#e11d48', '#fb7185']),
      size: randomRange(10, 20),
      rotation: 0, rotationSpeed: randomRange(-0.05, 0.05),
      shape: 'heart',
      gravity: 0.03,
      friction: 0.99,
      opacity: 0.9,
    });
  }
  return particles;
}

function createEmojiRainParticles(w: number, _h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: randomRange(w * 0.05, w * 0.95),
      y: randomRange(-40, -10),
      vx: randomRange(-1, 1),
      vy: randomRange(2, 5),
      life: 0, maxLife: randomRange(80, 130),
      color: '#000',
      size: randomRange(18, 32),
      rotation: randomRange(-0.3, 0.3),
      rotationSpeed: randomRange(-0.05, 0.05),
      shape: 'emoji',
      emoji: randomPick(PARTY_EMOJIS),
      gravity: 0.04,
      friction: 0.995,
      opacity: 1,
    });
  }
  return particles;
}

function createSpiralBurstParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  const cx = w / 2;
  const cy = h * 0.4;
  for (let i = 0; i < 60; i++) {
    const angle = (Math.PI * 2 * i) / 20 + i * 0.15;
    const speed = 2 + i * 0.08;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: i * 0.5, maxLife: randomRange(60, 100),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
      size: randomRange(3, 7),
      rotation: angle, rotationSpeed: 0.1,
      shape: i % 3 === 0 ? 'star' : 'circle',
      gravity: 0.03,
      friction: 0.98,
      opacity: 1,
    });
  }
  return particles;
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rotation: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = rotation + (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const outerX = cx + Math.cos(angle) * r;
    const outerY = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);

    const innerAngle = angle + Math.PI / 5;
    const innerX = cx + Math.cos(innerAngle) * r * 0.4;
    const innerY = cy + Math.sin(innerAngle) * r * 0.4;
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.4);
  ctx.bezierCurveTo(cx - s, cy - s * 0.5, cx - s * 1.5, cy + s * 0.3, cx, cy + s);
  ctx.bezierCurveTo(cx + s * 1.5, cy + s * 0.3, cx + s, cy - s * 0.5, cx, cy + s * 0.4);
  ctx.closePath();
  ctx.fill();
}

interface CelebrationOverlayProps {
  active: boolean;
  onComplete: () => void;
}

let lastCelebrationIndex = -1;

function pickCelebrationType(): CelebrationType {
  let idx: number;
  do {
    idx = Math.floor(Math.random() * CELEBRATION_TYPES.length);
  } while (idx === lastCelebrationIndex && CELEBRATION_TYPES.length > 1);
  lastCelebrationIndex = idx;
  return CELEBRATION_TYPES[idx]!;
}

export function CelebrationOverlay({ active, onComplete }: CelebrationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = 0;
    for (const p of particlesRef.current) {
      p.life++;
      if (p.life < 0) { alive++; continue; }
      if (p.life > p.maxLife) continue;
      alive++;

      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;

      const progress = p.life / p.maxLife;
      const fadeStart = 0.7;
      const alpha = progress > fadeStart
        ? p.opacity * (1 - (progress - fadeStart) / (1 - fadeStart))
        : p.opacity;

      ctx.globalAlpha = Math.max(0, alpha);

      if (p.shape === 'emoji') {
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillText(p.emoji!, 0, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          drawStar(ctx, 0, 0, p.size / 2, 0);
        } else if (p.shape === 'heart') {
          drawHeart(ctx, 0, 0, p.size);
        }
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;

    if (alive > 0) {
      animRef.current = requestAnimationFrame(animate);
    } else {
      onComplete();
    }
  }, [onComplete]);

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(animRef.current);
      particlesRef.current = [];
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const type = pickCelebrationType();
    const w = canvas.width;
    const h = canvas.height;

    switch (type) {
      case 'confetti': particlesRef.current = createConfettiParticles(w, h); break;
      case 'fireworks': particlesRef.current = createFireworkParticles(w, h); break;
      case 'stars': particlesRef.current = createStarParticles(w, h); break;
      case 'bubbles': particlesRef.current = createBubbleParticles(w, h); break;
      case 'sparkles': particlesRef.current = createSparkleParticles(w, h); break;
      case 'hearts': particlesRef.current = createHeartParticles(w, h); break;
      case 'emojiRain': particlesRef.current = createEmojiRainParticles(w, h); break;
      case 'spiralBurst': particlesRef.current = createSpiralBurstParticles(w, h); break;
    }

    animRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animRef.current);
  }, [active, animate]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
