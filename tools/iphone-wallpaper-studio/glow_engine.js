(function(NS){
'use strict';
// Smart Cutout Glow & Wallpaper Compositor Engine
// Supports color-aware sampling around the cutout, 4 glow styles, OLED safety padding, and 1px calibration ruler.

function hexToRgb(hex) {
  const clean = (hex || "#4AE2E1").replace("#", "");
  const full = clean.length === 3
    ? clean.split("").map(c => c + c).join("")
    : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  const toH = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${toH(r)}${toH(g)}${toH(b)}`.toUpperCase();
}

function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

// Deterministic pseudo-random for consistent sparks/arcs across preview & native export
function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Sample vibrant colors around the top cutout zone of the rendered wallpaper
function sampleCutoutColors(canvas) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  const sx = Math.floor(w * 0.14);
  const sw = Math.max(16, Math.floor(w * 0.72));
  const sh = Math.max(16, Math.floor(h * 0.22));
  const data = ctx.getImageData(sx, 0, sw, sh).data;

  // 12 hue buckets weighted by saturation & brightness (so black backgrounds still find neon highlights)
  const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  let fallR = 0, fallG = 0, fallB = 0, fallN = 0;

  for (let i = 0; i < data.length; i += 16) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    const lum = (max + min) / 510;
    fallR += r; fallG += g; fallB += b; fallN++;

    if (max < 28 || delta < 14) continue;
    const sat = delta / (max || 1);
    let hue = 0;
    if (delta > 0) {
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue = (hue * 60 + 360) % 360;
    }
    const idx = Math.floor(hue / 30) % 12;
    const weight = sat * sat * (0.35 + lum * 0.65) * (max / 255);
    buckets[idx].w += weight;
    buckets[idx].r += r * weight;
    buckets[idx].g += g * weight;
    buckets[idx].b += b * weight;
  }

  const ranked = buckets.filter(bk => bk.w > 0.01).sort((a, b) => b.w - a.w);
  if (ranked.length === 0) {
    const avgL = fallN ? (fallR + fallG + fallB) / (fallN * 3) : 128;
    return avgL < 90
      ? { primary: "#4AE2E1", secondary: "#7AA8FF" }
      : { primary: "#FFFFFF", secondary: "#FFD48A" };
  }

  const pick = (bk) => {
    let r = bk.r / bk.w, g = bk.g / bk.w, b = bk.b / bk.w;
    // Lift luminance slightly so glow reads crisply on OLED
    const m = Math.max(r, g, b, 1);
    const boost = m < 195 ? 225 / m : 1.08;
    return rgbToHex(r * boost, g * boost, b * boost);
  };

  const primary = pick(ranked[0]);
  const secondary = ranked.length > 1 ? pick(ranked[1]) : pick(ranked[0]);
  return { primary, secondary };
}

function traceCutoutPath(ctx, cx, cy, cw, ch, isNotch, notchRadius) {
  ctx.beginPath();
  if (isNotch) {
    ctx.roundRect(cx, cy, cw, ch, [0, 0, notchRadius, notchRadius]);
  } else {
    ctx.roundRect(cx, cy, cw, ch, ch / 2);
  }
}

// Draw wallpaper + framing + optional top extend blur + cutout glow fusion onto any target canvas
function composeWallpaperCanvas(canvas, device, state, options = {}) {
  const ctx = canvas.getContext("2d");
  const cw = canvas.width;
  const ch = canvas.height;
  const includeGlow = options.includeGlow !== false;
  const includeHardwareMask = options.includeHardwareMask === true;
  const customOffsetYpx = (state.deviceOffsets && state.deviceOffsets[device.id]) || 0;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, cw, ch);

  const img = state.wallpaperImg;
  if (img) {
    const iw = state.wallpaperW || 1;
    const ih = state.wallpaperH || 1;
    const baseScale = Math.max(cw / iw, ch / ih);
    const drawW = iw * baseScale * state.zoom;
    const drawH = ih * baseScale * state.zoom;
    const maxShiftX = Math.max(0, (drawW - cw) / 2);
    const maxShiftY = Math.max(0, (drawH - ch) / 2);
    const dx = (cw - drawW) / 2 + (state.offX / 100) * maxShiftX;
    const dy = (ch - drawH) / 2 + (state.offY / 100) * maxShiftY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  // Optional iOS Extend Wallpaper top blur
  if (state.extendTop) {
    const topH = ch * 0.24;
    ctx.save();
    ctx.filter = `blur(${Math.max(12, cw * 0.022)}px)`;
    ctx.globalAlpha = 0.72;
    ctx.drawImage(canvas, 0, 0, cw, topH, -cw * 0.02, -cw * 0.02, cw * 1.04, topH + cw * 0.04);
    ctx.restore();
  }

  // Optional Top Vignette to make bright wallpapers pop around the glowing island
  if (state.topVignette > 0) {
    const vigH = ch * 0.26;
    const vg = ctx.createLinearGradient(0, 0, 0, vigH);
    vg.addColorStop(0, `rgba(0, 0, 0, ${(state.topVignette / 100) * 0.88})`);
    vg.addColorStop(0.55, `rgba(0, 0, 0, ${(state.topVignette / 100) * 0.35})`);
    vg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, cw, vigH);
  }

  // Compute exact cutout coordinates in canvas pixels
  const ptToPx = cw / device.ptW;
  const padPx = (state.glowSafetyPad / device.scale) * ptToPx; // safety OLED black expansion
  const effectiveTopPt = Math.max(0, device.topInsetPt + customOffsetYpx / device.scale);
  const isNotch = device.cutoutType === "narrow-notch";

  const cutW = device.cutoutW * ptToPx + padPx * 2;
  const cutH = device.cutoutH * ptToPx + (isNotch ? padPx : padPx * 2);
  const cutX = (cw - cutW) / 2;
  const cutY = isNotch ? 0 : Math.max(0, effectiveTopPt * ptToPx - padPx);
  const notchR = 18 * ptToPx;

  // Render Cutout Glow Effect (fused directly into exported native wallpaper!)
  if (includeGlow && state.glowStyle !== "none") {
    const c1 = state.glowColor1;
    const c2 = state.glowColor2;
    const intensity = state.glowIntensity / 100; // 0..1.5
    const radiusPx = state.glowRadius * ptToPx;
    const blend = state.glowBlend || "screen";
    const centerX = cw / 2;
    const centerY = cutY + cutH / 2;

    ctx.save();
    ctx.globalCompositeOperation = blend;

    if (state.glowStyle === "neon") {
      // Multi-layer outer atmospheric aura
      for (let layer = 3; layer >= 1; layer--) {
        ctx.save();
        const blur = radiusPx * (layer * 0.42);
        ctx.shadowColor = layer === 3 ? c2 : c1;
        ctx.shadowBlur = blur;
        ctx.lineWidth = Math.max(1.5, (2.2 + layer * 1.4) * ptToPx);
        const grad = ctx.createLinearGradient(cutX, cutY, cutX + cutW, cutY + cutH);
        grad.addColorStop(0, rgba(c1, Math.min(1, 0.55 * intensity)));
        grad.addColorStop(0.5, rgba(c2, Math.min(1, 0.65 * intensity)));
        grad.addColorStop(1, rgba(c1, Math.min(1, 0.55 * intensity)));
        ctx.strokeStyle = grad;
        traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
        ctx.stroke();
        ctx.restore();
      }
      // Crisp hot-core neon rim
      ctx.save();
      ctx.shadowColor = c1;
      ctx.shadowBlur = radiusPx * 0.25;
      ctx.lineWidth = Math.max(1.2, 2.2 * ptToPx);
      ctx.strokeStyle = rgba("#FFFFFF", Math.min(0.95, 0.72 * intensity));
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
    } else if (state.glowStyle === "portal") {
      // Radial energy vortex rings + plasma arcs + procedural sparks
      const rx = cutW * 0.5 + radiusPx * 1.35;
      const ry = cutH * 0.5 + radiusPx * 0.95;
      const rg = ctx.createRadialGradient(centerX, centerY, cutH * 0.4, centerX, centerY, Math.max(rx, ry));
      rg.addColorStop(0, rgba(c1, Math.min(0.95, 0.72 * intensity)));
      rg.addColorStop(0.45, rgba(c2, Math.min(0.85, 0.44 * intensity)));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(1.38, 0.72);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.restore();

      // Concentric swirling energy arcs
      const rng = mulberry32(4219 + Math.round(state.glowRadius * 10));
      for (let i = 0; i < 14; i++) {
        const ringScale = 1.06 + (i / 14) * 0.78;
        const a0 = rng() * Math.PI * 2;
        const sweep = 0.5 + rng() * 1.4;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(1.42, 0.62);
        ctx.beginPath();
        ctx.arc(0, 0, (cutW * 0.38 + radiusPx * 0.65) * ringScale, a0, a0 + sweep);
        ctx.lineWidth = Math.max(1, (1.2 + rng() * 2.2) * ptToPx);
        ctx.strokeStyle = i % 3 === 0 ? rgba("#FFFFFF", 0.55 * intensity) : rgba(i % 2 === 0 ? c1 : c2, 0.68 * intensity);
        ctx.shadowColor = c1;
        ctx.shadowBlur = radiusPx * 0.3;
        ctx.stroke();
        ctx.restore();
      }

      // Floating glowing energy sparks
      for (let i = 0; i < 36; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = 0.55 + rng() * 1.15;
        const px = centerX + Math.cos(ang) * (cutW * 0.55 + radiusPx * dist);
        const py = centerY + Math.sin(ang) * (cutH * 0.6 + radiusPx * 0.85 * dist);
        const r = Math.max(0.9, (0.9 + rng() * 2.1) * ptToPx);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 4 === 0 ? rgba("#FFFFFF", 0.85 * intensity) : rgba(c1, 0.75 * intensity);
        ctx.shadowColor = c1;
        ctx.shadowBlur = r * 4;
        ctx.fill();
      }

      // Crisp inner portal edge
      ctx.save();
      ctx.shadowColor = c1;
      ctx.shadowBlur = radiusPx * 0.4;
      ctx.lineWidth = Math.max(1.5, 2.6 * ptToPx);
      ctx.strokeStyle = rgba("#FFFFFF", Math.min(0.96, 0.82 * intensity));
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
    } else if (state.glowStyle === "glass") {
      // Liquid Glass / Frosted Optical Refraction Bezel
      ctx.globalCompositeOperation = "source-over";
      // Soft frosted halo behind glass rim
      ctx.save();
      ctx.shadowColor = rgba(c1, Math.min(0.75, 0.52 * intensity));
      ctx.shadowBlur = radiusPx * 0.55;
      ctx.lineWidth = Math.max(2.5, 4.2 * ptToPx);
      ctx.strokeStyle = rgba(c1, Math.min(0.42, 0.28 * intensity));
      traceCutoutPath(ctx, cutX - 1.2 * ptToPx, cutY - 1.2 * ptToPx, cutW + 2.4 * ptToPx, cutH + 2.4 * ptToPx, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Multi-stop liquid glass specular edge
      const grad = ctx.createLinearGradient(cutX, cutY, cutX + cutW, cutY + cutH);
      grad.addColorStop(0, rgba("#FFFFFF", Math.min(0.98, 0.9 * intensity)));
      grad.addColorStop(0.24, rgba(c1, Math.min(0.85, 0.58 * intensity)));
      grad.addColorStop(0.52, rgba("#FFFFFF", Math.min(0.35, 0.25 * intensity)));
      grad.addColorStop(0.76, rgba(c2, Math.min(0.8, 0.52 * intensity)));
      grad.addColorStop(1, rgba("#FFFFFF", Math.min(0.92, 0.82 * intensity)));
      ctx.save();
      ctx.lineWidth = Math.max(1.5, 2.2 * ptToPx);
      ctx.strokeStyle = grad;
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
    } else if (state.glowStyle === "aura") {
      // Soft Borderless Ambient Glow
      const rx = cutW * 0.55 + radiusPx * 1.4;
      const ry = cutH * 0.55 + radiusPx * 1.1;
      const rg = ctx.createRadialGradient(centerX, centerY, cutH * 0.35, centerX, centerY, Math.max(rx, ry));
      rg.addColorStop(0, rgba(c1, Math.min(0.9, 0.62 * intensity)));
      rg.addColorStop(0.55, rgba(c2, Math.min(0.65, 0.32 * intensity)));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(1.3, 0.78);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.restore();
    } else if (state.glowStyle === "prism") {
      // Optical Prismatic Dispersion: sub-pixel RGB chromatic caustics + crystal star glints
      const shift = Math.max(1.2, 2.0 * ptToPx);
      const bands = [
        { dx: -shift, dy: -shift * 0.4, col: "#4AF2FF", w: 3.6, b: 0.52, a: 0.65 },
        { dx: shift, dy: shift * 0.4, col: "#FF6EE6", w: 3.6, b: 0.52, a: 0.62 },
        { dx: 0, dy: shift * 0.75, col: c1, w: 4.4, b: 0.72, a: 0.7 },
        { dx: 0, dy: -shift * 0.5, col: c2, w: 3.2, b: 0.45, a: 0.55 }
      ];
      bands.forEach(s => {
        ctx.save();
        ctx.shadowColor = s.col;
        ctx.shadowBlur = radiusPx * s.b;
        ctx.lineWidth = Math.max(1.4, s.w * ptToPx);
        ctx.strokeStyle = rgba(s.col, Math.min(0.95, s.a * intensity));
        traceCutoutPath(ctx, cutX + s.dx, cutY + s.dy, cutW, cutH, isNotch, notchR);
        ctx.stroke();
        ctx.restore();
      });
      // Iridescent crystal razor rim
      const irid = ctx.createLinearGradient(cutX, cutY, cutX + cutW, cutY + cutH);
      irid.addColorStop(0, rgba("#FFFFFF", Math.min(0.98, 0.92 * intensity)));
      irid.addColorStop(0.25, rgba("#67F2FF", Math.min(0.95, 0.85 * intensity)));
      irid.addColorStop(0.5, rgba(c1, Math.min(0.95, 0.9 * intensity)));
      irid.addColorStop(0.75, rgba("#FF7AE5", Math.min(0.95, 0.82 * intensity)));
      irid.addColorStop(1, rgba("#FFFFFF", Math.min(0.98, 0.92 * intensity)));
      ctx.save();
      ctx.lineWidth = Math.max(1.3, 2.0 * ptToPx);
      ctx.strokeStyle = irid;
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // 2 crisp 4-point optical star flares at top-left & bottom-right corners
      const flares = [
        { x: cutX + cutH * 0.34, y: cutY + cutH * 0.16, sz: Math.max(6, 13 * ptToPx) },
        { x: cutX + cutW - cutH * 0.34, y: cutY + cutH * 0.84, sz: Math.max(5, 10 * ptToPx) }
      ];
      flares.forEach(f => {
        ctx.save();
        ctx.translate(f.x, f.y);
        for (let arm = 0; arm < 2; arm++) {
          ctx.rotate(arm === 0 ? 0 : Math.PI / 2);
          const fg = ctx.createLinearGradient(-f.sz, 0, f.sz, 0);
          fg.addColorStop(0, "rgba(255,255,255,0)");
          fg.addColorStop(0.5, rgba("#FFFFFF", Math.min(1, 0.95 * intensity)));
          fg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = fg;
          ctx.lineWidth = Math.max(1, 1.5 * ptToPx);
          ctx.beginPath();
          ctx.moveTo(-f.sz, 0);
          ctx.lineTo(f.sz, 0);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.4, 2.4 * ptToPx), 0, Math.PI * 2);
        ctx.fillStyle = rgba("#FFFFFF", Math.min(1, 0.95 * intensity));
        ctx.shadowColor = c1;
        ctx.shadowBlur = f.sz * 0.9;
        ctx.fill();
        ctx.restore();
      });
    } else if (state.glowStyle === "titanium") {
      // Machined Brushed Titanium Jewelry Bezel (recessed groove + anisotropic metal + warm rim)
      ctx.globalCompositeOperation = "source-over";
      const bezelW = Math.max(2.6, 4.4 * ptToPx);
      // Soft metallic ambient reflection under bezel
      ctx.save();
      ctx.shadowColor = rgba(c1, Math.min(0.65, 0.45 * intensity));
      ctx.shadowBlur = radiusPx * 0.6;
      ctx.lineWidth = bezelW * 1.5;
      ctx.strokeStyle = "rgba(8, 10, 14, 0.85)";
      traceCutoutPath(ctx, cutX - bezelW * 0.45, cutY - bezelW * 0.45, cutW + bezelW * 0.9, cutH + bezelW * 0.9, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Anisotropic brushed metal ring
      const metal = ctx.createLinearGradient(cutX, cutY, cutX + cutW, cutY + cutH);
      metal.addColorStop(0, "#F5F7FA");
      metal.addColorStop(0.16, rgba(c1, 0.78));
      metal.addColorStop(0.36, "#4A525C");
      metal.addColorStop(0.54, "#DCE3EA");
      metal.addColorStop(0.74, "#2B3138");
      metal.addColorStop(0.9, rgba(c2, 0.82));
      metal.addColorStop(1, "#EEF2F6");
      ctx.save();
      ctx.lineWidth = bezelW;
      ctx.strokeStyle = metal;
      traceCutoutPath(ctx, cutX - bezelW * 0.3, cutY - bezelW * 0.3, cutW + bezelW * 0.6, cutH + bezelW * 0.6, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Razor inner chamfer highlight
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.lineWidth = Math.max(0.9, 1.2 * ptToPx);
      ctx.strokeStyle = rgba("#FFFFFF", Math.min(0.9, 0.72 * intensity));
      traceCutoutPath(ctx, cutX - bezelW * 0.62, cutY - bezelW * 0.62, cutW + bezelW * 1.24, cutH + bezelW * 1.24, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Subtle warm glow bleeding from outer seam
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.shadowColor = c1;
      ctx.shadowBlur = radiusPx * 0.45;
      ctx.lineWidth = Math.max(1.2, 1.8 * ptToPx);
      ctx.strokeStyle = rgba(c1, Math.min(0.82, 0.56 * intensity));
      traceCutoutPath(ctx, cutX - bezelW * 0.78, cutY - bezelW * 0.78, cutW + bezelW * 1.56, cutH + bezelW * 1.56, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
    } else if (state.glowStyle === "ember") {
      // Molten Gold / Kintsugi Ember Edge + organic gold veins + rising sparks
      const rx = cutW * 0.52 + radiusPx * 1.15;
      const ry = cutH * 0.52 + radiusPx * 0.85;
      const heat = ctx.createRadialGradient(centerX, centerY, cutH * 0.35, centerX, centerY, Math.max(rx, ry));
      heat.addColorStop(0, rgba(c1, Math.min(0.88, 0.66 * intensity)));
      heat.addColorStop(0.5, rgba(c2, Math.min(0.75, 0.36 * intensity)));
      heat.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(1.32, 0.74);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
      ctx.fillStyle = heat;
      ctx.fill();
      ctx.restore();
      // Double-frequency organic molten-gold perimeter strokes
      const rng = mulberry32(8831 + Math.round(state.glowRadius * 13));
      const goldGrad = ctx.createLinearGradient(cutX, cutY, cutX + cutW, cutY + cutH);
      goldGrad.addColorStop(0, "#FFF6D6");
      goldGrad.addColorStop(0.35, c1);
      goldGrad.addColorStop(0.7, c2);
      goldGrad.addColorStop(1, "#FFE39A");
      for (let pass = 0; pass < 3; pass++) {
        ctx.save();
        ctx.shadowColor = pass === 0 ? c2 : c1;
        ctx.shadowBlur = radiusPx * (0.55 - pass * 0.14);
        ctx.lineWidth = Math.max(1.2, (3.6 - pass * 0.9) * ptToPx);
        ctx.strokeStyle = pass === 2 ? rgba("#FFF8DF", Math.min(0.95, 0.82 * intensity)) : goldGrad;
        ctx.setLineDash(pass === 1 ? [14 * ptToPx, 4 * ptToPx, 24 * ptToPx, 3 * ptToPx] : []);
        traceCutoutPath(
          ctx,
          cutX - (1.8 - pass * 0.7) * ptToPx,
          cutY - (1.8 - pass * 0.7) * ptToPx,
          cutW + (3.6 - pass * 1.4) * ptToPx,
          cutH + (3.6 - pass * 1.4) * ptToPx,
          isNotch,
          notchR
        );
        ctx.stroke();
        ctx.restore();
      }
      // Floating molten gold flakes & ember sparks
      for (let i = 0; i < 42; i++) {
        const ang = rng() * Math.PI * 2;
        const spread = 0.42 + rng() * 1.25;
        const px = centerX + Math.cos(ang) * (cutW * 0.52 + radiusPx * spread);
        const py = centerY + Math.sin(ang) * (cutH * 0.58 + radiusPx * 0.85 * spread) + rng() * radiusPx * 0.3;
        const r = Math.max(0.8, (0.75 + rng() * 2.1) * ptToPx);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rng() * Math.PI);
        ctx.fillStyle = i % 3 === 0 ? rgba("#FFF4C2", 0.9 * intensity) : rgba(i % 2 === 0 ? c1 : c2, 0.82 * intensity);
        ctx.shadowColor = c1;
        ctx.shadowBlur = r * 4;
        ctx.fillRect(-r * 1.4, -r * 0.55, r * 2.8, r * 1.1);
        ctx.restore();
      }
    } else if (state.glowStyle === "cyber") {
      // Precision Tech HUD: segmented dual rails + micro-tick arcs + corner reticles
      const gap = Math.max(2.5, 4.2 * ptToPx);
      // Soft technical under-glow
      ctx.save();
      ctx.shadowColor = c1;
      ctx.shadowBlur = radiusPx * 0.45;
      ctx.lineWidth = Math.max(1.2, 1.6 * ptToPx);
      ctx.strokeStyle = rgba(c1, Math.min(0.95, 0.75 * intensity));
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Outer segmented precision rail
      ctx.save();
      ctx.shadowColor = c2;
      ctx.shadowBlur = radiusPx * 0.28;
      ctx.lineWidth = Math.max(1.0, 1.3 * ptToPx);
      ctx.strokeStyle = rgba(c2, Math.min(0.9, 0.7 * intensity));
      ctx.setLineDash([18 * ptToPx, 6 * ptToPx, 6 * ptToPx, 6 * ptToPx]);
      traceCutoutPath(ctx, cutX - gap, cutY - gap, cutW + gap * 2, cutH + gap * 2, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
      // Graduated micro-ticks flanking left & right of Dynamic Island
      ctx.save();
      ctx.strokeStyle = rgba("#FFFFFF", Math.min(0.85, 0.65 * intensity));
      ctx.lineWidth = Math.max(0.8, 1.0 * ptToPx);
      const tickCount = 6;
      for (let i = 0; i < tickCount; i++) {
        const off = gap + (4 + i * 4.5) * ptToPx;
        const hTick = (i % 2 === 0 ? 5.5 : 3.0) * ptToPx;
        // Left ticks
        ctx.beginPath();
        ctx.moveTo(cutX - off, centerY - hTick);
        ctx.lineTo(cutX - off, centerY + hTick);
        // Right ticks
        ctx.moveTo(cutX + cutW + off, centerY - hTick);
        ctx.lineTo(cutX + cutW + off, centerY + hTick);
        ctx.stroke();
      }
      // Corner bracket reticles
      const bx0 = cutX - gap * 1.9;
      const bx1 = cutX + cutW + gap * 1.9;
      const by0 = cutY - gap * 1.2;
      const by1 = cutY + cutH + gap * 1.2;
      const arm = 7 * ptToPx;
      ctx.strokeStyle = rgba(c1, Math.min(0.95, 0.85 * intensity));
      ctx.lineWidth = Math.max(1.1, 1.5 * ptToPx);
      [
        [bx0, by0, 1, 1], [bx1, by0, -1, 1],
        [bx0, by1, 1, -1], [bx1, by1, -1, -1]
      ].forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x + sx * arm, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + sy * arm);
        ctx.stroke();
      });
      ctx.restore();
    } else if (state.glowStyle === "aurora") {
      // Silk Aurora Ribbons: layered flowing translucent curtains hugging the cutout
      const spanW = cutW + radiusPx * 2.8;
      const bands = 6;
      for (let b = 0; b < bands; b++) {
        const t = b / (bands - 1);
        const yOff = (t - 0.35) * radiusPx * 0.95;
        const amp = (4 + b * 2.4) * ptToPx;
        const gAur = ctx.createLinearGradient(centerX - spanW / 2, centerY, centerX + spanW / 2, centerY);
        gAur.addColorStop(0, "rgba(0,0,0,0)");
        gAur.addColorStop(0.24, rgba(b % 2 === 0 ? c1 : c2, Math.min(0.75, (0.48 - t * 0.16) * intensity)));
        gAur.addColorStop(0.5, rgba(b === 1 ? "#FFFFFF" : c1, Math.min(0.85, (0.62 - t * 0.14) * intensity)));
        gAur.addColorStop(0.76, rgba(b % 2 === 0 ? c2 : c1, Math.min(0.75, (0.48 - t * 0.16) * intensity)));
        gAur.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.strokeStyle = gAur;
        ctx.lineWidth = Math.max(3, (7 + b * 2.5) * ptToPx);
        ctx.shadowColor = b % 2 === 0 ? c1 : c2;
        ctx.shadowBlur = radiusPx * 0.55;
        ctx.beginPath();
        for (let step = 0; step <= 28; step++) {
          const u = step / 28;
          const x = centerX - spanW / 2 + u * spanW;
          const env = Math.sin(u * Math.PI);
          const y = centerY + yOff + Math.sin(u * Math.PI * 2.4 + b * 0.9) * amp * env;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      // Pearlescent silk inner rim
      ctx.save();
      ctx.shadowColor = c1;
      ctx.shadowBlur = radiusPx * 0.35;
      ctx.lineWidth = Math.max(1.2, 1.9 * ptToPx);
      ctx.strokeStyle = rgba("#FFFFFF", Math.min(0.92, 0.72 * intensity));
      traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Always punch a pure OLED-black pill interior so glow never bleeds into the camera area
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000000";
    traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, notchR);
    ctx.fill();
    ctx.restore();
  }

  // Optional subtle home screen dim
  if (options.viewMode === "home") {
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.fillRect(0, 0, cw, ch);
  }

  // Optional hardware cutout mask for mockup rendering
  if (includeHardwareMask) {
    ctx.save();
    ctx.fillStyle = "#040507";
    traceCutoutPath(
      ctx,
      (cw - device.cutoutW * ptToPx) / 2,
      isNotch ? 0 : effectiveTopPt * ptToPx,
      device.cutoutW * ptToPx,
      device.cutoutH * ptToPx,
      isNotch,
      notchR
    );
    ctx.fill();
    ctx.restore();
  }
}

// Procedural high-res built-in wallpapers (1320 x 2868)
function renderPresetCanvas(presetId, w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  if (presetId === "white-clay") {
    // Pure white architectural studio clay blank model (白模)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    const soft = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    soft.addColorStop(0, "rgba(255,255,255,1)");
    soft.addColorStop(0.75, "rgba(250,251,253,1)");
    soft.addColorStop(1, "rgba(243,245,248,1)");
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, w, h);
    return c;
  }

  if (presetId === "portal-green") {
    ctx.fillStyle = "#030706";
    ctx.fillRect(0, 0, w, h);
    const topGlow = ctx.createRadialGradient(w * 0.5, h * 0.08, w * 0.04, w * 0.5, h * 0.08, w * 0.65);
    topGlow.addColorStop(0, "rgba(74, 255, 114, 0.62)");
    topGlow.addColorStop(0.45, "rgba(18, 165, 68, 0.24)");
    topGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, h);

    const botGlow = ctx.createRadialGradient(w * 0.5, h * 0.86, w * 0.04, w * 0.5, h * 0.86, w * 0.62);
    botGlow.addColorStop(0, "rgba(255, 198, 72, 0.68)");
    botGlow.addColorStop(0.45, "rgba(218, 112, 32, 0.22)");
    botGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = botGlow;
    ctx.fillRect(0, 0, w, h);

    // Central energy beam clash
    const beam = ctx.createLinearGradient(0, h * 0.1, 0, h * 0.86);
    beam.addColorStop(0, "rgba(80, 255, 120, 0.9)");
    beam.addColorStop(0.5, "rgba(255, 255, 255, 1)");
    beam.addColorStop(1, "rgba(255, 194, 66, 0.9)");
    ctx.strokeStyle = beam;
    ctx.lineWidth = w * 0.012;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.12);
    ctx.bezierCurveTo(w * 0.56, h * 0.35, w * 0.44, h * 0.62, w * 0.5, h * 0.85);
    ctx.stroke();

    const clash = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.01, w * 0.5, h * 0.52, w * 0.22);
    clash.addColorStop(0, "rgba(255,255,255,1)");
    clash.addColorStop(0.3, "rgba(110, 224, 255, 0.65)");
    clash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = clash;
    ctx.fillRect(0, 0, w, h);
  } else if (presetId === "alpine") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0C1829");
    g.addColorStop(0.32, "#1D3B5E");
    g.addColorStop(0.56, "#D8825D");
    g.addColorStop(0.72, "#F6C28B");
    g.addColorStop(1, "#16202C");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.52, h * 0.5, w * 0.02, w * 0.52, h * 0.5, w * 0.55);
    sun.addColorStop(0, "rgba(255, 244, 214, 0.95)");
    sun.addColorStop(0.28, "rgba(254, 176, 76, 0.55)");
    sun.addColorStop(1, "rgba(254, 176, 76, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    const drawRidge = (pts, color) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      pts.forEach(([px, py]) => ctx.lineTo(w * px, h * py));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    drawRidge([[0,0.62],[0.22,0.52],[0.45,0.58],[0.72,0.47],[1,0.57]], "#2D3B52");
    drawRidge([[0,0.70],[0.18,0.64],[0.38,0.56],[0.62,0.66],[0.86,0.59],[1,0.67]], "#192638");
    drawRidge([[0,0.80],[0.30,0.72],[0.55,0.78],[0.82,0.70],[1,0.79]], "#0C141F");
  } else {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#050B11");
    g.addColorStop(0.45, "#0B2532");
    g.addColorStop(0.85, "#07131D");
    g.addColorStop(1, "#04080D");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    [
      [0.25, 0.22, 0.52, "rgba(74, 226, 225, 0.48)"],
      [0.82, 0.44, 0.52, "rgba(42, 128, 255, 0.38)"],
      [0.36, 0.68, 0.58, "rgba(254, 176, 76, 0.36)"]
    ].forEach(([bx, by, br, col]) => {
      const rg = ctx.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, w * br);
      rg.addColorStop(0, col);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
    });
  }
  return c;
}

// Generate a 1px-precision real-device calibration target PNG for the given iPhone
function renderCalibrationTargetCanvas(device, customOffsetYpx = 0) {
  const c = document.createElement("canvas");
  c.width = device.pxW;
  c.height = device.pxH;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#080D12";
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle 30px grid
  ctx.strokeStyle = "rgba(74, 226, 225, 0.12)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= c.width; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke();
  }
  for (let y = 0; y <= c.height; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke();
  }

  const cutW = device.cutoutW * device.scale;
  const cutH = device.cutoutH * device.scale;
  const cutY = Math.max(0, Math.round(device.topInsetPt * device.scale + customOffsetYpx));
  const cutX = Math.round((c.width - cutW) / 2);
  const isNotch = device.cutoutType === "narrow-notch";

  // Target cutout outline in bright cyan
  ctx.strokeStyle = "#4AE2E1";
  ctx.lineWidth = 3;
  traceCutoutPath(ctx, cutX, cutY, cutW, cutH, isNotch, 18 * device.scale);
  ctx.stroke();

  // Horizontal pixel ruler ticks around top edge (-12..+12 px in 3px steps)
  ctx.font = "bold 24px monospace";
  ctx.textBaseline = "middle";
  for (let d = -12; d <= 12; d += 3) {
    const y = cutY + d;
    if (y < 2) continue;
    const isZero = d === 0;
    ctx.strokeStyle = isZero ? "#FEB04C" : "rgba(254, 176, 76, 0.55)";
    ctx.lineWidth = isZero ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(cutX - 24, y);
    ctx.moveTo(cutX + cutW + 24, y);
    ctx.lineTo(c.width - 40, y);
    ctx.stroke();
    if (d % 6 === 0) {
      ctx.fillStyle = isZero ? "#FEB04C" : "#BBC4CB";
      ctx.fillText(`${d >= 0 ? "+" : ""}${d}px`, 48, y - 16);
    }
  }

  // Center calibration instructions
  ctx.fillStyle = "#ECF1F4";
  ctx.textAlign = "center";
  ctx.font = "bold 46px -apple-system, sans-serif";
  ctx.fillText(`TrueScale 1px 真机校准靶标`, c.width / 2, c.height * 0.44);
  ctx.fillStyle = "#4AE2E1";
  ctx.font = "600 34px monospace";
  ctx.fillText(`${device.name} · ${device.pxW}×${device.pxH} px`, c.width / 2, c.height * 0.49);
  ctx.fillStyle = "#BBC4CB";
  ctx.font = "500 28px -apple-system, sans-serif";
  ctx.fillText(`当前顶距: ${cutY} px (${(cutY / device.scale).toFixed(2)} pt)`, c.width / 2, c.height * 0.54);
  ctx.fillText(`设为壁纸时双指缩到最小，观察青色框与真机孔偏差`, c.width / 2, c.height * 0.59);
  ctx.fillText(`回到工具填入“孔位微调 Y (px)”即可实现 0 误差贴合`, c.width / 2, c.height * 0.63);
  return c;
}

Object.assign(NS, { sampleCutoutColors, composeWallpaperCanvas, renderPresetCanvas, renderCalibrationTargetCanvas });
})(window.TrueScale = window.TrueScale || {});
