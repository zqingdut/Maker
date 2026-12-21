(function(NS){
'use strict';
// High-Res Native Wallpaper Exporter, Studio Framed Mockup Exporter, and Zero-Dependency Batch ZIP Builder
const { computeGeometry, getFinish, MOCKUP_ASPECTS } = NS;
const { composeWallpaperCanvas } = NS;

// CRC-32 table for valid standard ZIP archives
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

// Build a standard uncompressed (STORE) ZIP Blob from [{ name, data: Uint8Array }]
function buildZipBlob(files) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  files.forEach(({ name, data }) => {
    const nameBytes = enc.encode(name);
    const crc = crc32(data);
    const size = data.length;

    // Local File Header (30 bytes + filename)
    const lh = new ArrayBuffer(30);
    const lv = new DataView(lh);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true);      // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);

    localParts.push(new Uint8Array(lh), nameBytes, data);

    // Central Directory Header (46 bytes + filename)
    const ch = new ArrayBuffer(46);
    const cv = new DataView(ch);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);

    centralParts.push(new Uint8Array(ch), nameBytes);
    offset += 30 + nameBytes.length + size;
  });

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: "application/zip" });
}

function canvasToUint8Array(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("Canvas toBlob failed"));
      blob.arrayBuffer().then(buf => resolve(new Uint8Array(buf))).catch(reject);
    }, "image/png");
  });
}

function triggerDownload(blobOrUrl, filename) {
  const isBlob = blobOrUrl instanceof Blob;
  const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (isBlob) setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Render exact native-pixel fused wallpaper PNG canvas for a device
function renderNativeWallpaperCanvas(device, state) {
  const out = document.createElement("canvas");
  out.width = device.pxW;
  out.height = device.pxH;
  composeWallpaperCanvas(out, device, state, {
    includeGlow: true,
    includeHardwareMask: false,
    viewMode: "clean"
  });
  return out;
}

// Render high-res framed studio mockup PNG canvas with selectable social aspect ratio
function renderMockupCanvas(device, state) {
  const aspect = MOCKUP_ASPECTS.find(a => a.id === state.mockupAspect) || MOCKUP_ASPECTS[0];
  const outW = aspect.w;
  const outH = aspect.h;
  const c = document.createElement("canvas");
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext("2d");

  const customOffsetYpx = (state.deviceOffsets && state.deviceOffsets[device.id]) || 0;
  const g = computeGeometry(device, customOffsetYpx);
  const fin = getFinish(state.finishId);

  // Studio ambient background tinted subtly by glow primary color
  const bg = ctx.createRadialGradient(outW * 0.5, outH * 0.34, outW * 0.05, outW * 0.5, outH * 0.5, Math.max(outW, outH) * 0.78);
  bg.addColorStop(0, "#162431");
  bg.addColorStop(0.58, "#0B1118");
  bg.addColorStop(1, "#06090D");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, outW, outH);

  // Subtle top ambient color wash matching glowColor1
  const tint = ctx.createRadialGradient(outW * 0.5, outH * 0.22, 10, outW * 0.5, outH * 0.22, outW * 0.55);
  tint.addColorStop(0, `${state.glowColor1}28`);
  tint.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, outW, outH);

  // Fit phone cleanly in studio canvas leaving room for clean caption
  const maxPhoneH = outH * 0.78;
  const maxPhoneW = outW * 0.68;
  const pxPerMm = Math.min(maxPhoneH / device.bodyH, maxPhoneW / device.bodyW);

  const bw = device.bodyW * pxPerMm;
  const bh = device.bodyH * pxPerMm;
  const ox = (outW - bw) / 2;
  const oy = (outH - bh) / 2 - outH * 0.025;

  const sx = ox + g.bezelXmm * pxPerMm;
  const sy = oy + g.bezelYmm * pxPerMm;
  const sw = g.screenWmm * pxPerMm;
  const sh = g.screenHmm * pxPerMm;
  const ptToPx = sw / device.ptW;

  const outerRpx = g.outerRadiusMm * pxPerMm;
  const sideDepth = Math.max(8, (device.bodyD || 8.25) * pxPerMm * 0.95);

  // Studio floor contact shadow beneath phone
  ctx.save();
  const floorGrad = ctx.createRadialGradient(outW / 2 + sideDepth * 0.5, oy + bh + sideDepth * 0.85, bw * 0.04, outW / 2 + sideDepth * 0.5, oy + bh + sideDepth * 0.85, bw * 0.56);
  floorGrad.addColorStop(0, "rgba(0,0,0,0.82)");
  floorGrad.addColorStop(0.45, "rgba(0,0,0,0.36)");
  floorGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(outW / 2 + sideDepth * 0.5, oy + bh + sideDepth * 0.85, bw * 0.56, Math.max(18, bh * 0.026), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3D Extruded Titanium Side Wall (right & bottom-right thickness)
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.78)";
  ctx.shadowBlur = Math.max(46, bw * 0.18);
  ctx.shadowOffsetX = sideDepth * 1.4;
  ctx.shadowOffsetY = Math.max(22, bw * 0.08);
  const wallGrad = ctx.createLinearGradient(ox + sideDepth, oy, ox + bw + sideDepth, oy + bh + sideDepth * 0.6);
  wallGrad.addColorStop(0, fin.rimHi);
  wallGrad.addColorStop(0.35, fin.frame);
  wallGrad.addColorStop(0.75, fin.rimLo);
  wallGrad.addColorStop(1, fin.frame);
  ctx.beginPath();
  ctx.roundRect(ox + sideDepth, oy + sideDepth * 0.42, bw, bh, outerRpx);
  ctx.fillStyle = wallGrad;
  ctx.fill();
  ctx.restore();

  // Sculpted 3D Side Hardware Buttons
  const btnW = Math.max(5, 1.15 * pxPerMm);
  const mockBtns = [
    { side: "left", topPct: 0.162, hMm: 6.8 },
    { side: "left", topPct: 0.245, hMm: 11.4 },
    { side: "left", topPct: 0.338, hMm: 11.4 },
    { side: "right", topPct: 0.275, hMm: 16.5 }
  ];
  if (device.hasCameraControl) mockBtns.push({ side: "right", topPct: 0.58, hMm: 12.0 });
  mockBtns.forEach(b => {
    const bx = b.side === "left" ? ox - btnW + 1.5 : ox + bw + sideDepth - 1.5;
    const by = oy + bh * b.topPct + (b.side === "right" ? sideDepth * 0.35 : 0);
    const bhh = b.hMm * pxPerMm;
    const bgBtn = ctx.createLinearGradient(bx, by, bx, by + bhh);
    bgBtn.addColorStop(0, fin.rimHi);
    bgBtn.addColorStop(0.5, fin.frame);
    bgBtn.addColorStop(1, fin.rimLo);
    ctx.fillStyle = bgBtn;
    ctx.beginPath();
    ctx.roundRect(bx, by, btnW, bhh, 3);
    ctx.fill();
  });

  // Main Front Chassis Body
  ctx.beginPath();
  ctx.roundRect(ox, oy, bw, bh, outerRpx);
  ctx.fillStyle = "#040507";
  ctx.fill();

  // Multi-stop Brushed Titanium Outer Rim + Chamfer Highlight
  ctx.beginPath();
  ctx.roundRect(ox, oy, bw, bh, outerRpx);
  const rimGrad = ctx.createLinearGradient(ox, oy, ox + bw, oy + bh);
  rimGrad.addColorStop(0, fin.rimHi);
  rimGrad.addColorStop(0.18, "#FFFFFF");
  rimGrad.addColorStop(0.38, fin.frame);
  rimGrad.addColorStop(0.72, fin.rimLo);
  rimGrad.addColorStop(1, fin.rimHi);
  ctx.lineWidth = Math.max(4, 1.8 * pxPerMm);
  ctx.strokeStyle = rimGrad;
  ctx.stroke();

  // Recessed Inner Glass Bevel Highlight
  ctx.beginPath();
  ctx.roundRect(ox + 2.5, oy + 2.5, bw - 5, bh - 5, Math.max(8, outerRpx - 2.5));
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.stroke();

  // Clipped OLED display + fused glow wallpaper
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, g.displayRadiusMm * pxPerMm);
  ctx.clip();

  const wp = document.createElement("canvas");
  wp.width = Math.round(sw);
  wp.height = Math.round(sh);
  composeWallpaperCanvas(wp, device, state, {
    includeGlow: true,
    includeHardwareMask: true,
    viewMode: state.viewMode
  });
  ctx.drawImage(wp, sx, sy, sw, sh);

  // Optional Lock Screen clock & home indicator in mockup
  if (state.viewMode === "lock") {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const dateStr = `${now.getMonth() + 1}月${now.getDate()}日 星期${"日一二三四五六"[now.getDay()]}`;
    const clockTop = sy + (g.effectiveTopInsetPt + device.cutoutH + 34) * ptToPx;

    ctx.fillStyle = state.clockColor || "rgba(255,255,255,0.92)";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `500 ${Math.round(17 * ptToPx)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText(dateStr, sx + sw / 2, clockTop);
    ctx.font = `700 ${Math.round(86 * ptToPx)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText(`${hh}:${mm}`, sx + sw / 2, clockTop + 22 * ptToPx);

    // Home indicator
    const hiW = 134 * ptToPx;
    const hiH = 5 * ptToPx;
    const isDarkInk = state.clockColor && (state.clockColor.startsWith("rgba(20") || state.clockColor.startsWith("#1") || state.clockColor.startsWith("#0"));
    ctx.fillStyle = isDarkInk ? "rgba(24,28,34,0.82)" : "rgba(255,255,255,0.88)";
    ctx.beginPath();
    ctx.roundRect(sx + (sw - hiW) / 2, sy + sh - 13 * ptToPx, hiW, hiH, hiH / 2);
    ctx.fill();
  }
  // Subtle 2.5D Ceramic Shield studio softbox sheen
  const sheen = ctx.createLinearGradient(sx, sy, sx + sw * 0.72, sy + sh * 0.42);
  sheen.addColorStop(0, "rgba(255,255,255,0.13)");
  sheen.addColorStop(0.38, "rgba(255,255,255,0.03)");
  sheen.addColorStop(0.75, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(sx, sy, sw, sh);

  ctx.restore();

  // Studio model spec footer
  const capY = oy + bh + outH * 0.042;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ECF1F4";
  ctx.font = `600 ${Math.round(outH * 0.022)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(`${device.name} · ${device.diagIn}"`, outW / 2, capY);
  ctx.fillStyle = "#9BA5AC";
  ctx.font = `500 ${Math.round(outH * 0.014)}px monospace`;
  ctx.fillText(`${device.pxW}×${device.pxH} px  |  ${device.bodyW}×${device.bodyH} mm  |  ${device.cutoutLabel}`, outW / 2, capY + outH * 0.028);

  return c;
}

Object.assign(NS, { buildZipBlob, canvasToUint8Array, triggerDownload, renderNativeWallpaperCanvas, renderMockupCanvas });
})(window.TrueScale = window.TrueScale || {});
