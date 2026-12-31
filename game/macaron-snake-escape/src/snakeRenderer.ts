import Phaser from 'phaser';
import { MACARON_COLORS, OUTLINE_COLOR } from './constants';
import { dirDelta } from './levelGenerator';
import { Direction, GridPoint, SkinId, SnakeEntity, SnakeExpression } from './types';

export interface SnakeVisualState {
  entity: SnakeEntity;
  slideProgress: number; // in grid cells; <0 anticipation, >0 sliding forward
  squashX: number;
  squashY: number;
  expression: SnakeExpression;
  blinkTimer: number;
  isBlinking: boolean;
  tongueTimer: number;
  isTongueOut: boolean;
  wigglePhase: number;
  dizzyPhase: number;
  hinted: boolean;
  scanned: boolean;
  opacity: number;
  swirlAngle: number;
  swirlScale: number;
}

function sampleExtendedPolyline(
  extended: GridPoint[],
  dist: number
): { x: number; y: number; angle: number } {
  const maxIdx = extended.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, dist));
  const idx = Math.min(maxIdx - 1, Math.floor(clamped));
  const frac = clamped - idx;
  const a = extended[idx];
  const b = extended[idx + 1];
  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}

function dirToAngle(dir: Direction): number {
  switch (dir) {
    case 'right':
      return 0;
    case 'down':
      return Math.PI / 2;
    case 'left':
      return Math.PI;
    case 'up':
      return -Math.PI / 2;
  }
}

export class SnakeVisual {
  public readonly id: number;
  public state: SnakeVisualState;
  public container: Phaser.GameObjects.Container;
  private gfx: Phaser.GameObjects.Graphics;
  private badgeIcon: Phaser.GameObjects.Image | null = null;
  private alarmText: Phaser.GameObjects.Text | null = null;
  private iceText: Phaser.GameObjects.Text | null = null;
  private currentBadgeKey = '';

  constructor(scene: Phaser.Scene, entity: SnakeEntity, seedIndex: number) {
    this.id = entity.id;
    this.state = {
      entity,
      slideProgress: 0,
      squashX: 1,
      squashY: 1,
      expression: 'idle',
      blinkTimer: 1.5 + ((seedIndex * 1.37) % 3.2),
      isBlinking: false,
      tongueTimer: 2.2 + ((seedIndex * 0.91) % 3.5),
      isTongueOut: false,
      wigglePhase: seedIndex * 1.1,
      dizzyPhase: 0,
      hinted: false,
      scanned: false,
      opacity: 1,
      swirlAngle: 0,
      swirlScale: 1,
    };

    this.container = scene.add.container(0, 0);
    this.gfx = scene.add.graphics();
    this.container.add(this.gfx);

    this.badgeIcon = scene.add.image(0, 0, 'prop_gift');
    this.badgeIcon.setVisible(false);
    this.container.add(this.badgeIcon);

    this.iceText = scene.add
      .text(0, 0, '', {
        fontFamily: "'LilitaOne', 'VarelaRound', 'Microsoft YaHei', sans-serif",
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#245B7A',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.iceText.setVisible(false);
    this.container.add(this.iceText);

    this.alarmText = scene.add
      .text(0, 0, '', {
        fontFamily: "'LilitaOne', 'VarelaRound', 'Microsoft YaHei', sans-serif",
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        stroke: '#3A2438',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.alarmText.setVisible(false);
    this.container.add(this.alarmText);
  }

  public updateIdle(dt: number): void {
    const s = this.state;
    s.wigglePhase += dt * 2.4;
    if (s.expression === 'dizzy') {
      s.dizzyPhase += dt * 6.5;
    }

    s.blinkTimer -= dt;
    if (s.blinkTimer <= 0) {
      if (s.isBlinking) {
        s.isBlinking = false;
        s.blinkTimer = 2.6 + Math.random() * 2.4;
      } else {
        s.isBlinking = true;
        s.blinkTimer = 0.13;
      }
    }

    s.tongueTimer -= dt;
    if (s.tongueTimer <= 0) {
      if (s.isTongueOut) {
        s.isTongueOut = false;
        s.tongueTimer = 2.8 + Math.random() * 2.8;
      } else {
        s.isTongueOut = true;
        s.tongueTimer = 0.28;
      }
    }
  }

  public destroy(): void {
    this.container.destroy(true);
  }

  public render(
    cellSize: number,
    boardOriginX: number,
    boardOriginY: number,
    boardWidth: number,
    boardHeight: number,
    skin: SkinId,
    timeSec: number
  ): void {
    const st = this.state;
    const entity = st.entity;
    if (entity.removed && st.opacity <= 0.01) {
      this.container.setVisible(false);
      return;
    }
    this.container.setVisible(true);
    this.container.setAlpha(st.opacity);

    const g = this.gfx;
    g.clear();

    const palette = MACARON_COLORS[entity.color];
    const len = entity.cells.length;
    const bodyWidth = cellSize * 0.56;
    const outlineWidth = Math.max(2.6, cellSize * 0.085);

    // Build extended spine from Tail -> Head -> Ray past board edge
    const { x: dx, y: dy } = dirDelta(entity.dir);
    const reversed = [...entity.cells].reverse();
    const maxExtra = Math.max(boardWidth, boardHeight) + len + 4;
    const headCell = entity.cells[0];
    const extended: GridPoint[] = [...reversed];
    for (let step = 1; step <= maxExtra; step++) {
      extended.push({ x: headCell.x + dx * step, y: headCell.y + dy * step });
    }

    const startDist = Math.max(0, st.slideProgress);
    const endDist = Math.max(startDist + 0.15, st.slideProgress + (len - 1));

    // Convert grid coord to screen space (relative to container at 0,0, or swirl pivot)
    const toPx = (gx: number, gy: number): { x: number; y: number } => ({
      x: boardOriginX + (gx + 0.5) * cellSize,
      y: boardOriginY + (gy + 0.5) * cellSize,
    });

    const tailSample = sampleExtendedPolyline(extended, startDist);
    const headSample = sampleExtendedPolyline(extended, endDist);

    // Build sampled path vertices in pixel coordinates
    const rawPts: { x: number; y: number }[] = [toPx(tailSample.x, tailSample.y)];
    const firstInt = Math.floor(startDist) + 1;
    const lastInt = Math.floor(endDist);
    for (let i = firstInt; i <= lastInt; i++) {
      if (i >= 0 && i < extended.length) {
        rawPts.push(toPx(extended[i].x, extended[i].y));
      }
    }
    rawPts.push(toPx(headSample.x, headSample.y));

    // Subtle idle breathing / squash offset on head
    const wiggle =
      st.slideProgress === 0 && !entity.iceCount && !entity.isLocked
        ? Math.sin(st.wigglePhase) * cellSize * 0.022
        : 0;

    // Apply swirl transform if vacuuming
    if (st.swirlScale < 0.99 || st.swirlAngle !== 0) {
      const headPx = rawPts[rawPts.length - 1];
      this.container.setPosition(headPx.x, headPx.y);
      this.container.setRotation(st.swirlAngle);
      this.container.setScale(st.swirlScale);
      for (const p of rawPts) {
        p.x -= headPx.x;
        p.y -= headPx.y;
      }
    } else {
      this.container.setPosition(0, 0);
      this.container.setRotation(0);
      this.container.setScale(1);
    }

    // Helper to stroke the polyline path AND round every vertex join
    const strokeSpineWithRoundJoins = (
      width: number,
      color: number,
      alpha = 1,
      offsetY = 0
    ) => {
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(rawPts[0].x, rawPts[0].y + offsetY);
      for (let i = 1; i < rawPts.length; i++) {
        g.lineTo(rawPts[i].x, rawPts[i].y + offsetY);
      }
      g.strokePath();
      g.fillStyle(color, alpha);
      for (let i = 0; i < rawPts.length - 1; i++) {
        g.fillCircle(rawPts[i].x, rawPts[i].y + offsetY, width / 2);
      }
    };

    const drawCapCircle = (x: number, y: number, r: number, color: number, alpha = 1) => {
      g.fillStyle(color, alpha);
      g.fillCircle(x, y, r);
    };

    // 1. Scan / Hint glowing aura underneath
    if (st.scanned || st.hinted) {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 7);
      const auraColor = st.hinted ? 0xffd15c : 0x3ef095;
      const auraW = bodyWidth + outlineWidth * 2 + cellSize * (0.16 + 0.06 * pulse);
      strokeSpineWithRoundJoins(auraW, auraColor, 0.55 + 0.25 * pulse);
      drawCapCircle(
        rawPts[rawPts.length - 1].x,
        rawPts[rawPts.length - 1].y,
        (bodyWidth * 1.15 + outlineWidth * 2 + cellSize * 0.18) / 2,
        auraColor,
        0.65
      );
    }

    // 2. Acrylic Drop Shadow
    const shadowOffset = Math.max(3, cellSize * 0.07);
    strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 2, 0x2a1829, 0.2, shadowOffset);

    // 3. Thick Dark Outer Outline (3px+ acrylic look)
    const outerW = bodyWidth + outlineWidth * 2;
    strokeSpineWithRoundJoins(outerW, OUTLINE_COLOR, 1);

    // 4. Main Macaron Body Fill (skin-aware)
    if (skin === 'hotdog') {
      // Toasted bun base + inner sausage
      strokeSpineWithRoundJoins(bodyWidth, 0xf2ba74, 1);
      strokeSpineWithRoundJoins(bodyWidth * 0.62, palette.main, 1);
      // Mustard wave
      strokeSpineWithRoundJoins(bodyWidth * 0.16, 0xffe066, 0.95, -bodyWidth * 0.05);
    } else if (skin === 'neon') {
      strokeSpineWithRoundJoins(bodyWidth, 0x2d2852, 1);
      strokeSpineWithRoundJoins(bodyWidth * 0.78, palette.main, 0.9);
      // Glowing inner circuit line
      strokeSpineWithRoundJoins(bodyWidth * 0.2, 0x9cf8ff, 0.95);
    } else {
      strokeSpineWithRoundJoins(bodyWidth, palette.main, 1);
      // Glossy top specular highlight band
      strokeSpineWithRoundJoins(bodyWidth * 0.34, palette.highlight, 0.72, -bodyWidth * 0.14);
    }

    // Skin segment patterns along body
    if (skin === 'luckycat' || skin === 'dragon' || skin === 'pudding') {
      const segStep = 0.75;
      for (let d = startDist + 0.55; d < endDist - 0.35; d += segStep) {
        const sp = sampleExtendedPolyline(extended, d);
        const px = toPx(sp.x, sp.y);
        const adjX = st.swirlScale < 0.99 ? px.x - rawPts[rawPts.length - 1].x : px.x;
        const adjY = st.swirlScale < 0.99 ? px.y - rawPts[rawPts.length - 1].y : px.y;
        if (skin === 'luckycat') {
          g.fillStyle(palette.dark, 0.45);
          g.fillCircle(adjX, adjY, bodyWidth * 0.16);
        } else if (skin === 'dragon') {
          g.fillStyle(0xffe178, 0.85);
          g.fillCircle(adjX, adjY, bodyWidth * 0.16);
        } else {
          g.fillStyle(0xffffff, 0.42);
          g.fillCircle(adjX - bodyWidth * 0.1, adjY - bodyWidth * 0.18, bodyWidth * 0.08);
        }
      }
    }

    // 5. Rounded Tail Accent
    const tailPx = rawPts[0];
    if (skin === 'luckycat') {
      // Cute curled cat tail tip
      const tipX = tailPx.x - Math.cos(tailSample.angle) * cellSize * 0.18;
      const tipY = tailPx.y - Math.sin(tailSample.angle) * cellSize * 0.18;
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillCircle(tipX, tipY, bodyWidth * 0.36 + outlineWidth);
      g.fillStyle(palette.highlight, 1);
      g.fillCircle(tipX, tipY, bodyWidth * 0.36);
    } else if (skin === 'dragon') {
      const tipX = tailPx.x - Math.cos(tailSample.angle) * cellSize * 0.16;
      const tipY = tailPx.y - Math.sin(tailSample.angle) * cellSize * 0.16;
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillCircle(tipX, tipY, bodyWidth * 0.32 + outlineWidth);
      g.fillStyle(0xffd15c, 1);
      g.fillCircle(tipX, tipY, bodyWidth * 0.32);
    }

    // 6. Locked Chains Overlay (iron chains wrapping segments)
    if (entity.isLocked) {
      for (let d = startDist + 0.35; d < endDist - 0.15; d += 0.65) {
        const sp = sampleExtendedPolyline(extended, d);
        const rawPx = toPx(sp.x, sp.y);
        const px =
          st.swirlScale < 0.99
            ? { x: rawPx.x - rawPts[rawPts.length - 1].x, y: rawPx.y - rawPts[rawPts.length - 1].y }
            : rawPx;
        const perpX = -Math.sin(sp.angle) * bodyWidth * 0.52;
        const perpY = Math.cos(sp.angle) * bodyWidth * 0.52;
        const slantX = Math.cos(sp.angle) * bodyWidth * 0.14;
        const slantY = Math.sin(sp.angle) * bodyWidth * 0.14;
        g.lineStyle(Math.max(3.5, cellSize * 0.095), 0x2c3a4a, 0.98);
        g.beginPath();
        g.moveTo(px.x - perpX - slantX, px.y - perpY - slantY);
        g.lineTo(px.x + perpX + slantX, px.y + perpY + slantY);
        g.strokePath();
        g.lineStyle(Math.max(1.8, cellSize * 0.045), 0xc5d8ea, 0.98);
        g.beginPath();
        g.moveTo(px.x - perpX - slantX, px.y - perpY - slantY);
        g.lineTo(px.x + perpX + slantX, px.y + perpY + slantY);
        g.strokePath();
        // Small chain link stud
        g.fillStyle(0x2c3a4a, 1);
        g.fillCircle(px.x, px.y, Math.max(2.5, cellSize * 0.07));
        g.fillStyle(0xdbe9f6, 1);
        g.fillCircle(px.x, px.y, Math.max(1.3, cellSize * 0.036));
      }
    }

    // 7. Head Rendering (unless hidden by mystery gift box)
    const headPx = rawPts[rawPts.length - 1];
    const headAngle = dirToAngle(entity.dir);
    const headRadius = (bodyWidth * 0.62) * Math.max(st.squashX, 0.85);

    if (!entity.isMystery) {
      this.drawHead(
        g,
        headPx.x + Math.cos(headAngle) * wiggle,
        headPx.y + Math.sin(headAngle) * wiggle,
        headRadius,
        outlineWidth,
        headAngle,
        palette,
        skin,
        st,
        cellSize
      );
    } else {
      // Draw neutral rounded cap under gift box so direction is hidden
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillCircle(headPx.x, headPx.y, headRadius + outlineWidth);
      g.fillStyle(palette.main, 1);
      g.fillCircle(headPx.x, headPx.y, headRadius);
    }

    // 8. Frosted Ice Block Encasement (drawn over both body and head!)
    if (entity.iceCount > 0) {
      // Outer icy border
      strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 2.2, 0x2474a6, 0.82);
      drawCapCircle(headPx.x, headPx.y, headRadius + outlineWidth * 1.9, 0x2474a6, 0.82);
      // Translucent cyan ice fill
      strokeSpineWithRoundJoins(bodyWidth + outlineWidth * 0.8, 0x7fe2ff, 0.46);
      drawCapCircle(headPx.x, headPx.y, headRadius + outlineWidth * 0.6, 0x7fe2ff, 0.46);
      // Glossy frosted highlight along spine
      strokeSpineWithRoundJoins(bodyWidth * 0.42, 0xe8fbff, 0.58, -bodyWidth * 0.14);
      // Crisp diagonal ice-crystal shine ticks
      g.lineStyle(Math.max(1.8, cellSize * 0.045), 0xffffff, 0.82);
      for (let d = startDist + 0.4; d < endDist - 0.15; d += 0.85) {
        const sp = sampleExtendedPolyline(extended, d);
        const rawPx = toPx(sp.x, sp.y);
        const px =
          st.swirlScale < 0.99
            ? { x: rawPx.x - headPx.x, y: rawPx.y - headPx.y }
            : rawPx;
        const tick = cellSize * 0.13;
        g.beginPath();
        g.moveTo(px.x - tick, px.y + tick * 0.6);
        g.lineTo(px.x + tick * 0.6, px.y - tick);
        g.strokePath();
      }
    }

    // 9. Hint blinking chevron arrow ahead of head
    if (st.hinted && !entity.removed) {
      const bounce = Math.sin(timeSec * 8) * cellSize * 0.12;
      const ax = headPx.x + dx * (cellSize * 0.72 + bounce);
      const ay = headPx.y + dy * (cellSize * 0.72 + bounce);
      this.drawArrow(g, ax, ay, headAngle, cellSize * 0.28);
    }

    // 10. Floating Raster Badges (Gift, Key, Lock, Alarm Clock) & Ice Counter Pill
    this.updateOverlays(g, rawPts, headPx, cellSize, entity, timeSec, dx, dy);
  }

  private drawArrow(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    size: number
  ): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tipX = x + cos * size;
    const tipY = y + sin * size;
    const leftX = x - cos * size * 0.5 - sin * size * 0.85;
    const leftY = y - sin * size * 0.5 + cos * size * 0.85;
    const rightX = x - cos * size * 0.5 + sin * size * 0.85;
    const rightY = y - sin * size * 0.5 - cos * size * 0.85;

    g.fillStyle(OUTLINE_COLOR, 1);
    g.fillTriangle(tipX + cos * 3, tipY + sin * 3, leftX - sin * 3, leftY + cos * 3, rightX + sin * 3, rightY - cos * 3);
    g.fillStyle(0xffd15c, 1);
    g.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
  }

  private drawSnowflakeIcon(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
    g.lineStyle(Math.max(1.6, r * 0.28), 0x1b6ca8, 1);
    for (let k = 0; k < 3; k++) {
      const a = (Math.PI / 3) * k;
      const cos = Math.cos(a) * r;
      const sin = Math.sin(a) * r;
      g.beginPath();
      g.moveTo(cx - cos, cy - sin);
      g.lineTo(cx + cos, cy + sin);
      g.strokePath();
    }
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx, cy, Math.max(1.5, r * 0.26));
  }

  private drawHead(
    g: Phaser.GameObjects.Graphics,
    hx: number,
    hy: number,
    r: number,
    outline: number,
    angle: number,
    palette: (typeof MACARON_COLORS)['pink'],
    skin: SkinId,
    st: SnakeVisualState,
    cellSize: number
  ): void {
    const fwdX = Math.cos(angle);
    const fwdY = Math.sin(angle);
    const sideX = -fwdY;
    const sideY = fwdX;

    // Skin appendages behind head (ears / horns)
    if (skin === 'luckycat') {
      for (const s of [-1, 1]) {
        const earBaseX = hx - fwdX * r * 0.1 + sideX * s * r * 0.78;
        const earBaseY = hy - fwdY * r * 0.1 + sideY * s * r * 0.78;
        const earTipX = earBaseX - fwdX * r * 0.35 + sideX * s * r * 0.45;
        const earTipY = earBaseY - fwdY * r * 0.35 + sideY * s * r * 0.45;
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(earTipX, earTipY, r * 0.34 + outline);
        g.fillStyle(palette.main, 1);
        g.fillCircle(earTipX, earTipY, r * 0.34);
        g.fillStyle(0xffa8c2, 1);
        g.fillCircle(earTipX, earTipY, r * 0.18);
      }
    } else if (skin === 'dragon') {
      for (const s of [-1, 1]) {
        const hornX = hx - fwdX * r * 0.25 + sideX * s * r * 0.72;
        const hornY = hy - fwdY * r * 0.25 + sideY * s * r * 0.72;
        const tipX = hornX - fwdX * r * 0.45 + sideX * s * r * 0.28;
        const tipY = hornY - fwdY * r * 0.45 + sideY * s * r * 0.28;
        g.lineStyle(r * 0.26 + outline * 1.4, OUTLINE_COLOR, 1);
        g.beginPath();
        g.moveTo(hornX, hornY);
        g.lineTo(tipX, tipY);
        g.strokePath();
        g.lineStyle(r * 0.26, 0xffd15c, 1);
        g.beginPath();
        g.moveTo(hornX, hornY);
        g.lineTo(tipX, tipY);
        g.strokePath();
      }
    }

    // Tongue flick (idle / happy)
    if ((st.isTongueOut && st.expression === 'idle') || st.expression === 'happy') {
      const tLen = r * 0.55;
      const tx = hx + fwdX * (r + tLen);
      const ty = hy + fwdY * (r + tLen);
      g.lineStyle(Math.max(2.5, r * 0.18), 0xff4c7e, 1);
      g.beginPath();
      g.moveTo(hx + fwdX * r * 0.7, hy + fwdY * r * 0.7);
      g.lineTo(tx, ty);
      g.strokePath();
    }

    // Head outline & base
    const rx = r * st.squashX;
    const ry = r * st.squashY;
    const headR = (rx + ry) * 0.5;
    g.fillStyle(OUTLINE_COLOR, 1);
    g.fillCircle(hx, hy, headR + outline);

    const headFill = skin === 'neon' ? 0x3b356b : palette.main;
    g.fillStyle(headFill, 1);
    g.fillCircle(hx, hy, headR);

    // Top acrylic shine on head
    g.fillStyle(skin === 'neon' ? 0x8ef9ff : palette.highlight, skin === 'neon' ? 0.55 : 0.75);
    g.fillCircle(hx - fwdX * headR * 0.22 - sideX * headR * 0.15, hy - fwdY * headR * 0.22 - sideY * headR * 0.15, headR * 0.34);

    // Hotdog bun crown or LuckyCat golden bell collar
    if (skin === 'luckycat') {
      const bellX = hx - fwdX * headR * 0.75;
      const bellY = hy - fwdY * headR * 0.75;
      g.fillStyle(OUTLINE_COLOR, 1);
      g.fillCircle(bellX, bellY, headR * 0.26 + 2);
      g.fillStyle(0xffd15c, 1);
      g.fillCircle(bellX, bellY, headR * 0.26);
    }

    // Rosy cheeks
    for (const s of [-1, 1]) {
      const cx = hx + fwdX * headR * 0.08 + sideX * s * headR * 0.58;
      const cy = hy + fwdY * headR * 0.08 + sideY * s * headR * 0.58;
      g.fillStyle(palette.cheek, 0.72);
      g.fillCircle(cx, cy, headR * 0.2);
    }

    // Eyes (4 expressions)
    const eyeFwd = headR * 0.26;
    const eyeSpread = headR * 0.42;
    const eyeR = Math.max(2.6, headR * 0.22);

    for (const s of [-1, 1]) {
      const ex = hx + fwdX * eyeFwd + sideX * s * eyeSpread;
      const ey = hy + fwdY * eyeFwd + sideY * s * eyeSpread;

      if (st.expression === 'happy') {
        // Happy ^ ^ arch
        g.lineStyle(Math.max(2.2, eyeR * 0.65), OUTLINE_COLOR, 1);
        g.beginPath();
        g.arc(ex, ey + eyeR * 0.2, eyeR * 0.9, Math.PI * 1.15, Math.PI * 1.85);
        g.strokePath();
      } else if (st.expression === 'dizzy') {
        // X / dizzy eye + tear drop
        const sz = eyeR * 0.85;
        g.lineStyle(Math.max(2.2, eyeR * 0.6), OUTLINE_COLOR, 1);
        g.beginPath();
        g.moveTo(ex - sz, ey - sz);
        g.lineTo(ex + sz, ey + sz);
        g.moveTo(ex + sz, ey - sz);
        g.lineTo(ex - sz, ey + sz);
        g.strokePath();

        // Tear drop
        g.fillStyle(0x6ad6ff, 0.95);
        g.fillCircle(ex + sideX * s * eyeR * 0.7, ey + sideY * s * eyeR * 0.7 + 2, eyeR * 0.45);
      } else if (st.expression === 'starry' || st.hinted) {
        // Starry golden eyes!
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(ex, ey, eyeR * 1.25);
        g.fillStyle(0xffe15c, 1);
        g.fillCircle(ex, ey, eyeR * 0.88);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(ex - eyeR * 0.25, ey - eyeR * 0.25, eyeR * 0.35);
      } else if (st.isBlinking) {
        g.lineStyle(Math.max(2, eyeR * 0.55), OUTLINE_COLOR, 1);
        g.beginPath();
        g.moveTo(ex - sideX * eyeR, ey - sideY * eyeR);
        g.lineTo(ex + sideX * eyeR, ey + sideY * eyeR);
        g.strokePath();
      } else {
        // Normal glossy eye
        const eyeBg = skin === 'neon' ? 0x4ef8ff : OUTLINE_COLOR;
        g.fillStyle(eyeBg, 1);
        g.fillCircle(ex, ey, eyeR);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(ex - eyeR * 0.28 + fwdX * eyeR * 0.2, ey - eyeR * 0.28 + fwdY * eyeR * 0.2, eyeR * 0.38);
      }
    }

    // Little directional nose / chevron indicator on snout so heading is crystal clear
    const noseX = hx + fwdX * headR * 0.68;
    const noseY = hy + fwdY * headR * 0.68;
    g.fillStyle(0xffffff, 0.82);
    g.fillCircle(noseX, noseY, Math.max(2, cellSize * 0.045));

    // Orbiting dizzy stars when knocked!
    if (st.expression === 'dizzy') {
      for (let k = 0; k < 3; k++) {
        const a = st.dizzyPhase + (k * Math.PI * 2) / 3;
        const sx = hx + Math.cos(a) * headR * 0.95;
        const sy = hy - headR * 0.75 + Math.sin(a) * headR * 0.3;
        g.fillStyle(OUTLINE_COLOR, 1);
        g.fillCircle(sx, sy, Math.max(4, cellSize * 0.095));
        g.fillStyle(0xffe15c, 1);
        g.fillCircle(sx, sy, Math.max(2.8, cellSize * 0.068));
      }
    }
  }

  private updateOverlays(
    g: Phaser.GameObjects.Graphics,
    rawPts: { x: number; y: number }[],
    headPx: { x: number; y: number },
    cellSize: number,
    entity: SnakeEntity,
    timeSec: number,
    dx: number,
    dy: number
  ): void {
    const midPt = rawPts[Math.floor(rawPts.length / 2)];
    const bob = Math.sin(timeSec * 4 + entity.id) * cellSize * 0.06;

    // Determine primary raster badge icon
    let badgeKey = '';
    let bx = headPx.x;
    let by = headPx.y;
    let bSize = cellSize * 0.66;

    if (entity.isMystery) {
      badgeKey = 'prop_gift';
      bx = headPx.x;
      by = headPx.y + bob * 0.5;
      bSize = cellSize * 0.84;
    } else if (entity.isLocked) {
      badgeKey = 'prop_lock';
      bx = midPt.x;
      by = midPt.y + bob * 0.4;
      bSize = cellSize * 0.64;
      // Crisp steel badge plate so padlock pops clearly
      g.fillStyle(OUTLINE_COLOR, 0.9);
      g.fillCircle(bx, by, bSize * 0.46 + 2);
      g.fillStyle(0xffffff, 0.92);
      g.fillCircle(bx, by, bSize * 0.46);
    } else if (entity.isKey) {
      badgeKey = 'prop_key';
      bx = midPt.x;
      by = midPt.y - cellSize * 0.14 + bob;
      bSize = cellSize * 0.72;
      // Soft pulsing golden aura + crisp cream badge plate so key pops on yellow/orange snakes
      const halo = 0.55 + 0.35 * Math.sin(timeSec * 5 + entity.id);
      g.fillStyle(0xffe47a, halo * 0.65);
      g.fillCircle(bx, by, bSize * 0.58);
      g.fillStyle(OUTLINE_COLOR, 0.9);
      g.fillCircle(bx, by, bSize * 0.42 + 2);
      g.fillStyle(0xfff9e6, 0.95);
      g.fillCircle(bx, by, bSize * 0.42);
    } else if (entity.alarmSteps !== null) {
      badgeKey = 'prop_clock';
      bx = headPx.x - dx * cellSize * 0.08;
      by = headPx.y - dy * cellSize * 0.08 - cellSize * 0.45 + bob;
      bSize = cellSize * 0.56;
    }

    if (this.badgeIcon) {
      if (badgeKey) {
        if (this.currentBadgeKey !== badgeKey) {
          this.badgeIcon.setTexture(badgeKey);
          this.currentBadgeKey = badgeKey;
        }
        this.badgeIcon.setVisible(true);
        this.badgeIcon.setPosition(bx, by);
        this.badgeIcon.setDisplaySize(bSize, bSize);
      } else {
        this.badgeIcon.setVisible(false);
      }
    }

    // Ice countdown pill (drawn with vector snowflake + numeric label, avoiding emoji glyph gaps)
    if (this.iceText) {
      if (entity.iceCount > 0) {
        const iceAnchor = badgeKey ? headPx : midPt;
        const pillW = Math.max(28, cellSize * 0.74);
        const pillH = Math.max(18, cellSize * 0.44);
        const px = iceAnchor.x;
        const py = iceAnchor.y;

        g.fillStyle(0x1b5e86, 1);
        g.fillRoundedRect(px - pillW / 2 - 2, py - pillH / 2 - 2, pillW + 4, pillH + 4, pillH / 2 + 2);
        g.fillStyle(0xdcf6ff, 0.96);
        g.fillRoundedRect(px - pillW / 2, py - pillH / 2, pillW, pillH, pillH / 2);

        this.drawSnowflakeIcon(g, px - pillW * 0.22, py, pillH * 0.28);

        this.iceText.setVisible(true);
        this.iceText.setPosition(px + pillW * 0.18, py);
        this.iceText.setText(`${entity.iceCount}`);
        this.iceText.setColor('#124C73');
        this.iceText.setStroke('#FFFFFF', 3);
        this.iceText.setFontSize(Math.max(12, Math.round(cellSize * 0.32)));
      } else {
        this.iceText.setVisible(false);
      }
    }

    // Alarm countdown text
    if (this.alarmText) {
      if (entity.alarmSteps !== null && !entity.removed) {
        this.alarmText.setVisible(true);
        this.alarmText.setPosition(bx + cellSize * 0.24, by + cellSize * 0.14);
        this.alarmText.setText(`${entity.alarmSteps}`);
        this.alarmText.setColor(entity.alarmSteps <= 2 ? '#FF4769' : '#FFF8D6');
        this.alarmText.setFontSize(Math.max(12, Math.round(cellSize * 0.32)));
      } else {
        this.alarmText.setVisible(false);
      }
    }
  }
}
