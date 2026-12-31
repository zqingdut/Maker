import Phaser from 'phaser';
import { BeamSegment, LensType } from './types';

export interface BeamPalette {
  aura: number;
  mid: number;
  core: number;
  spark: number;
}

export function getBeamPalette(seg: BeamSegment, overdrive = false): BeamPalette {
  if (overdrive) {
    return {
      aura: 0xffc63d,
      mid: 0xffe985,
      core: 0xffffff,
      spark: 0xfff8d6,
    };
  }
  if (seg.hasFrost && seg.hasBurst) {
    return {
      aura: 0xc26bff,
      mid: 0xe39cff,
      core: 0xffffff,
      spark: 0xf4d6ff,
    };
  }
  if (seg.hasFrost) {
    return {
      aura: 0x2fb8f0,
      mid: 0x6ee7ff,
      core: 0xebfcff,
      spark: 0xb6f5ff,
    };
  }
  if (seg.hasBurst) {
    return {
      aura: 0xe84a35,
      mid: 0xff7b54,
      core: 0xfff0d4,
      spark: 0xffbe88,
    };
  }
  if (seg.damageMultiplier >= 1.5) {
    return {
      aura: 0xffa629,
      mid: 0xffd55c,
      core: 0xffffff,
      spark: 0xfff3b8,
    };
  }
  if (seg.isSplitChild) {
    return {
      aura: 0xf2a538,
      mid: 0xffdc7d,
      core: 0xfff8dc,
      spark: 0xffe9a6,
    };
  }
  return {
    aura: 0xf09c2b,
    mid: 0xffcc59,
    core: 0xfff6d6,
    spark: 0xffe89e,
  };
}

export function getLensGlowColor(type: LensType): number {
  switch (type) {
    case 'frost':
      return 0x6ee7ff;
    case 'burst':
      return 0xff7052;
    case 'amplifier':
      return 0xffb338;
    case 'splitter':
      return 0xffe896;
    case 'reflector':
    default:
      return 0xffd36e;
  }
}

export type ParticleKind = 'mote' | 'dust' | 'bokeh' | 'star';

export interface LightParticle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  color: number;
  coreColor: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
  phase: number;
}

/**
 * Draw a delicate 4-point (or N-point) paper-cut diamond starburst onto a Phaser Graphics layer.
 */
export function drawStarburst(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  rotation: number,
  color: number,
  alpha: number
): void {
  if (alpha <= 0.01 || outerR <= 0.5) return;
  const total = points * 2;
  g.fillStyle(color, alpha);
  g.beginPath();
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fillPath();
}

/**
 * Lightweight pooled particle system for lighthouse beams, lens refraction nodes,
 * and ambient crystal dust. Renders in a single Graphics pass for smooth mobile/desktop FPS.
 */
export class LightParticleSystem {
  private particles: LightParticle[] = [];
  private maxParticles = 110;
  private moteAccum = 0;
  private nodeAccum = 0;
  private crystalAccum = 0;

  public setCompactMode(compact: boolean): void {
    this.maxParticles = compact ? 72 : 115;
    if (this.particles.length > this.maxParticles) {
      this.particles.length = this.maxParticles;
    }
  }

  public clear(): void {
    this.particles = [];
    this.moteAccum = 0;
    this.nodeAccum = 0;
    this.crystalAccum = 0;
  }

  public count(): number {
    return this.particles.length;
  }

  private push(p: LightParticle): void {
    if (this.particles.length >= this.maxParticles) {
      // Replace the oldest particle closest to expiring
      let replaceIdx = 0;
      let minRatio = 2;
      for (let i = 0; i < this.particles.length; i++) {
        const ratio = this.particles[i].life / this.particles[i].maxLife;
        if (ratio < minRatio) {
          minRatio = ratio;
          replaceIdx = i;
        }
      }
      this.particles[replaceIdx] = p;
      return;
    }
    this.particles.push(p);
  }

  /**
   * Emit flowing luminous motes along active light beam segments.
   */
  public emitBeamMotes(
    dt: number,
    segments: ReadonlyArray<{ x1: number; y1: number; x2: number; y2: number; palette: BeamPalette; power: number }>
  ): void {
    if (segments.length === 0) return;
    const rate = Math.min(28, 7 + segments.length * 3.6);
    this.moteAccum += dt * rate;
    while (this.moteAccum >= 1) {
      this.moteAccum -= 1;
      const seg = segments[Math.floor(Math.random() * segments.length)];
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy);
      if (len < 6) continue;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const t = Math.random() * 0.88;
      const lateral = (Math.random() - 0.5) * 9;
      const speed = (28 + Math.random() * 34) * Math.min(1.4, 0.85 + seg.power * 0.25);

      this.push({
        kind: 'mote',
        x: seg.x1 + dx * t + nx * lateral,
        y: seg.y1 + dy * t + ny * lateral,
        vx: ux * speed + nx * (Math.random() - 0.5) * 10,
        vy: uy * speed + ny * (Math.random() - 0.5) * 10,
        drag: 0.985,
        color: seg.palette.mid,
        coreColor: seg.palette.core,
        size: 1.8 + Math.random() * 2.1,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        rot: Math.atan2(dy, dx),
        vRot: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  /**
   * Emit subtle continuous refraction dust, bokeh, and twinkle stars at active lens nodes.
   */
  public emitRefractionAmbient(
    dt: number,
    nodes: ReadonlyArray<{ x: number; y: number; color: number; intensity: number; isSplitter: boolean }>
  ): void {
    if (nodes.length === 0) return;
    const rate = Math.min(22, nodes.length * 4.5);
    this.nodeAccum += dt * rate;
    while (this.nodeAccum >= 1) {
      this.nodeAccum -= 1;
      const node = nodes[Math.floor(Math.random() * nodes.length)];
      const roll = Math.random();
      const ang = Math.random() * Math.PI * 2;
      if (roll < 0.42) {
        // Crystal dust splash
        const spd = (18 + Math.random() * 32) * node.intensity;
        const maxLife = 0.38 + Math.random() * 0.34;
        this.push({
          kind: 'dust',
          x: node.x + Math.cos(ang) * 4,
          y: node.y + Math.sin(ang) * 4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          drag: 0.92,
          color: node.color,
          coreColor: 0xfffaf0,
          size: 2.2 + Math.random() * 2.0,
          life: maxLife,
          maxLife,
          rot: ang,
          vRot: (Math.random() - 0.5) * 5,
          phase: Math.random() * Math.PI * 2,
        });
      } else if (roll < 0.74) {
        // Soft fading bokeh light orb
        const spd = 8 + Math.random() * 14;
        const maxLife = 0.75 + Math.random() * 0.55;
        this.push({
          kind: 'bokeh',
          x: node.x + (Math.random() - 0.5) * 14,
          y: node.y + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd * 0.7,
          vy: -8 - Math.random() * 12,
          drag: 0.96,
          color: node.color,
          coreColor: 0xfff5d6,
          size: 4.5 + Math.random() * 4.5,
          life: maxLife,
          maxLife,
          rot: 0,
          vRot: 0,
          phase: Math.random() * Math.PI * 2,
        });
      } else {
        // Delicate twinkle starburst
        const r = 6 + Math.random() * 14;
        const maxLife = 0.42 + Math.random() * 0.35;
        this.push({
          kind: 'star',
          x: node.x + Math.cos(ang) * r,
          y: node.y + Math.sin(ang) * r,
          vx: Math.cos(ang) * 6,
          vy: Math.sin(ang) * 6 - 5,
          drag: 0.94,
          color: node.color,
          coreColor: 0xffffff,
          size: (node.isSplitter ? 5.8 : 4.6) + Math.random() * 2.5,
          life: maxLife,
          maxLife,
          rot: Math.random() * Math.PI * 0.5,
          vRot: (Math.random() - 0.5) * 2.4,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  /**
   * Emit warm resonance sparkles when a light beam strikes an ambient crystal.
   */
  public emitCrystalResonance(
    dt: number,
    crystals: ReadonlyArray<{ x: number; y: number; charge: number }>
  ): void {
    if (crystals.length === 0) return;
    this.crystalAccum += dt * (8 + crystals.length * 5);
    while (this.crystalAccum >= 1) {
      this.crystalAccum -= 1;
      const c = crystals[Math.floor(Math.random() * crystals.length)];
      const ang = Math.random() * Math.PI * 2;
      const isStar = Math.random() < 0.45;
      const spd = 16 + Math.random() * 28 + c.charge * 18;
      const maxLife = 0.45 + Math.random() * 0.45;
      this.push({
        kind: isStar ? 'star' : 'dust',
        x: c.x + Math.cos(ang) * 6,
        y: c.y + Math.sin(ang) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 6,
        drag: 0.93,
        color: 0xffd970,
        coreColor: 0xffffff,
        size: isStar ? 5.2 + c.charge * 2.5 : 2.4 + Math.random() * 2.2,
        life: maxLife,
        maxLife,
        rot: ang,
        vRot: (Math.random() - 0.5) * 4,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  /**
   * One-shot burst of crystal dust & starbursts on lens rotation, placement, or crystal shockwave.
   */
  public spawnRefractionBurst(x: number, y: number, color: number, count = 10): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const isBokeh = i % 4 === 0;
      const isStar = i % 3 === 1;
      const spd = isBokeh ? 14 + Math.random() * 18 : 28 + Math.random() * 48;
      const maxLife = isBokeh ? 0.55 + Math.random() * 0.35 : 0.32 + Math.random() * 0.28;
      this.push({
        kind: isBokeh ? 'bokeh' : isStar ? 'star' : 'dust',
        x: x + Math.cos(ang) * 3,
        y: y + Math.sin(ang) * 3,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        drag: isBokeh ? 0.94 : 0.9,
        color,
        coreColor: 0xffffff,
        size: isBokeh ? 5.5 + Math.random() * 3.5 : isStar ? 5.5 + Math.random() * 2.5 : 2.5 + Math.random() * 2.2,
        life: maxLife,
        maxLife,
        rot: ang,
        vRot: (Math.random() - 0.5) * 6,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public updateAndRender(dt: number, elapsedTime: number, g: Phaser.GameObjects.Graphics): void {
    g.clear();
    const dragPow = dt * 60;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      const damp = Math.pow(p.drag, dragPow);
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;

      const t = 1 - p.life / p.maxLife; // 0 -> 1
      // Smooth bell-shaped envelope: quick fade-in, gentle fade-out
      const fadeIn = Math.min(1, t / 0.18);
      const fadeOut = Math.min(1, (1 - t) / 0.55);
      const alpha = fadeIn * fadeOut;

      if (p.kind === 'mote') {
        const wobble = Math.sin(elapsedTime * 8 + p.phase) * 0.25 + 0.85;
        const r = p.size * wobble;
        // Soft outer halo + crisp bright center
        g.fillStyle(p.color, alpha * 0.32);
        g.fillCircle(p.x, p.y, r * 2.1);
        g.fillStyle(p.coreColor, alpha * 0.88);
        g.fillCircle(p.x, p.y, r * 0.72);
      } else if (p.kind === 'dust') {
        // Tiny faceted crystal diamond shard
        const s = p.size * (1 - t * 0.35);
        const ca = Math.cos(p.rot);
        const sa = Math.sin(p.rot);
        const lx = ca * s * 1.45;
        const ly = sa * s * 1.45;
        const wx = -sa * s * 0.65;
        const wy = ca * s * 0.65;

        g.fillStyle(p.color, alpha * 0.42);
        g.fillCircle(p.x, p.y, s * 1.5);

        g.fillStyle(p.coreColor, alpha * 0.92);
        g.beginPath();
        g.moveTo(p.x + lx, p.y + ly);
        g.lineTo(p.x + wx, p.y + wy);
        g.lineTo(p.x - lx, p.y - ly);
        g.lineTo(p.x - wx, p.y - wy);
        g.closePath();
        g.fillPath();
      } else if (p.kind === 'bokeh') {
        // Dreamy fading circular bokeh orb with subtle rim
        const r = p.size * (0.75 + t * 0.45);
        g.fillStyle(p.color, alpha * 0.14);
        g.fillCircle(p.x, p.y, r);
        g.lineStyle(1, p.coreColor, alpha * 0.26);
        g.strokeCircle(p.x, p.y, r * 0.82);
        g.fillStyle(p.coreColor, alpha * 0.22);
        g.fillCircle(p.x - r * 0.2, p.y - r * 0.2, r * 0.32);
      } else if (p.kind === 'star') {
        // Delicate 4-point twinkling starburst
        const scale = Math.sin(t * Math.PI);
        const outerR = p.size * (0.55 + scale * 0.75);
        const innerR = outerR * 0.22;
        g.fillStyle(p.color, alpha * 0.25);
        g.fillCircle(p.x, p.y, outerR * 0.65);
        drawStarburst(g, p.x, p.y, outerR, innerR, 4, p.rot, p.coreColor, alpha * 0.9);
      }
    }
  }
}
