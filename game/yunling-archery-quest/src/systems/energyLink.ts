import { ELEMENTS } from '../data/content';
import { GemColor } from '../types';

interface EnergyOrb {
  phase: 'to_skill' | 'to_hero';
  color: GemColor;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  delay: number;
  progress: number;
  duration: number;
  trail: { x: number; y: number }[];
  spawnHeroBeam: boolean;
}

interface LinkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export class EnergyLinkFX {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private orbs: EnergyOrb[] = [];
  private sparks: LinkSpark[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for fx-overlay-canvas');
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const w = Math.max(240, parent?.clientWidth || window.innerWidth);
    const h = Math.max(240, parent?.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public spawnMatchLinks(
    origins: { x: number; y: number; color: GemColor }[],
    boardCanvas: HTMLCanvasElement,
    getSkillTarget: (color: GemColor) => { x: number; y: number } | null,
    getHeroTarget: () => { x: number; y: number },
    onArriveSkill?: (color: GemColor) => void,
    onArriveHero?: (color: GemColor) => void
  ): void {
    const rect = boardCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scaleX = rect.width / (parseFloat(boardCanvas.style.width) || rect.width);
    const scaleY = rect.height / (parseFloat(boardCanvas.style.height) || rect.height);
    const boardCenterX = rect.left + rect.width * 0.5;
    const heroPos = getHeroTarget();

    // Limit hero beam spawns per color so large cascades stay crisp and legible
    const heroBeamQuota = new Map<GemColor, number>();

    origins.forEach((origin, idx) => {
      const sx = rect.left + origin.x * scaleX;
      const sy = rect.top + origin.y * scaleY;
      const skillPos = getSkillTarget(origin.color) ?? heroPos;
      const dx = sx - boardCenterX;
      const cx = (sx + skillPos.x) * 0.5 + dx * 0.25;
      const cy = (sy + skillPos.y) * 0.5 - 28;

      const countForColor = heroBeamQuota.get(origin.color) ?? 0;
      const spawnHeroBeam = countForColor < 2;
      if (spawnHeroBeam) {
        heroBeamQuota.set(origin.color, countForColor + 1);
        const midX = (skillPos.x + heroPos.x) * 0.5 + (skillPos.x < heroPos.x ? -26 : 26);
        const midY = (skillPos.y + heroPos.y) * 0.5 - 12;
        this.orbs.push({
          phase: 'to_hero',
          color: origin.color,
          sx: skillPos.x,
          sy: skillPos.y,
          cx: midX,
          cy: midY,
          tx: heroPos.x,
          ty: heroPos.y,
          delay: 0.08 + idx * 0.03,
          progress: 0,
          duration: 0.22,
          trail: [],
          spawnHeroBeam: false,
        });
      }

      this.orbs.push({
        phase: 'to_skill',
        color: origin.color,
        sx,
        sy,
        cx,
        cy,
        tx: skillPos.x,
        ty: skillPos.y,
        delay: idx * 0.02,
        progress: 0,
        duration: 0.22,
        trail: [],
        spawnHeroBeam: false,
      });
    });

    this.onArriveSkillCb = onArriveSkill;
    this.onArriveHeroCb = onArriveHero;
    this.getHeroTargetFn = getHeroTarget;
  }

  private onArriveSkillCb?: (color: GemColor) => void;
  private onArriveHeroCb?: (color: GemColor) => void;
  private getHeroTargetFn?: () => { x: number; y: number };

  private spawnBurst(x: number, y: number, colorHex: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 45 + Math.random() * 85;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        color: colorHex,
        size: 2.2 + Math.random() * 2.2,
        life: 0.28,
        maxLife: 0.28,
      });
    }
  }

  private evalQuad(orb: EnergyOrb, t: number): { x: number; y: number } {
    const u = 1 - t;
    return {
      x: u * u * orb.sx + 2 * u * t * orb.cx + t * t * orb.tx,
      y: u * u * orb.sy + 2 * u * t * orb.cy + t * t * orb.ty,
    };
  }

  public update(dt: number): void {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      if (orb.delay > 0) {
        orb.delay -= dt;
        continue;
      }

      if (orb.phase === 'to_hero' && this.getHeroTargetFn) {
        const hp = this.getHeroTargetFn();
        orb.tx = hp.x;
        orb.ty = hp.y;
      }

      orb.progress += dt / orb.duration;
      const t = Math.min(1, orb.progress);
      const ease = 1 - Math.pow(1 - t, 2);
      const pos = this.evalQuad(orb, ease);
      orb.trail.push(pos);
      if (orb.trail.length > 9) orb.trail.shift();

      if (orb.progress >= 1) {
        const hex = ELEMENTS[orb.color].glowHex;
        if (orb.phase === 'to_skill') {
          this.spawnBurst(orb.tx, orb.ty, hex, 5);
          this.onArriveSkillCb?.(orb.color);

          if (orb.spawnHeroBeam && this.getHeroTargetFn) {
            const hero = this.getHeroTargetFn();
            const midX = (orb.tx + hero.x) * 0.5 + (orb.tx < hero.x ? -22 : 22);
            const midY = (orb.ty + hero.y) * 0.5;
            this.orbs.push({
              phase: 'to_hero',
              color: orb.color,
              sx: orb.tx,
              sy: orb.ty,
              cx: midX,
              cy: midY,
              tx: hero.x,
              ty: hero.y,
              delay: 0,
              progress: 0,
              duration: 0.19,
              trail: [{ x: orb.tx, y: orb.ty }],
              spawnHeroBeam: false,
            });
          }
        } else {
          this.spawnBurst(orb.tx, orb.ty, hex, 7);
          this.onArriveHeroCb?.(orb.color);
        }
        this.orbs.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.orbs.length === 0 && this.sparks.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const orb of this.orbs) {
      if (orb.delay > 0 || orb.trail.length === 0) continue;
      const meta = ELEMENTS[orb.color];

      // Tapered glowing ribbon trail
      if (orb.trail.length >= 2) {
        for (let i = 1; i < orb.trail.length; i++) {
          const p0 = orb.trail[i - 1];
          const p1 = orb.trail[i];
          const ratio = i / orb.trail.length;
          ctx.strokeStyle = meta.glowHex;
          ctx.globalAlpha = ratio * 0.72;
          ctx.lineWidth = (orb.phase === 'to_hero' ? 6.5 : 5.2) * ratio;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      const head = orb.trail[orb.trail.length - 1];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = meta.glowHex;
      ctx.beginPath();
      ctx.arc(head.x, head.y, orb.phase === 'to_hero' ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(head.x, head.y, orb.phase === 'to_hero' ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
