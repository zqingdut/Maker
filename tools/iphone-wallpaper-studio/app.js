(function(NS){
'use strict';
const { DEVICES, FINISHES, MOCKUP_ASPECTS, getDevice, getFinish, computeGeometry, squirclePath } = NS;
const { sampleCutoutColors, composeWallpaperCanvas, renderPresetCanvas, renderCalibrationTargetCanvas } = NS;
const { buildZipBlob, canvasToUint8Array, triggerDownload, renderNativeWallpaperCanvas, renderMockupCanvas } = NS;

const PRESETS = [
  { id: "white-clay", name: "纯白白模", light: true },
  { id: "portal-green", name: "能量传送门" },
  { id: "alpine", name: "雪山暮光" },
  { id: "silk", name: "曜夜丝绸" }
];

function loadSavedNumber(key, fallback, min, max) {
  try {
    const v = parseFloat(localStorage.getItem(key));
    if (!Number.isNaN(v) && v >= min && v <= max) return v;
  } catch (_) {}
  return fallback;
}

function loadSavedOffsets() {
  try {
    const raw = localStorage.getItem("truescale_device_offsets_v2");
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {};
}

const state = {
  deviceId: "iphone-air",
  compareId: "iphone-18-pro-max",
  stageMode: "single",   // single | compare | multi
  finishId: "desert",
  viewMode: "lock",      // lock | home | clean
  scaleMode: "fit",      // fit | true
  cadMode: "off",
  tiltMode: "subtle",        // off | safe | full
  pxPerMm: loadSavedNumber("truescale_px_per_mm", 3.78, 2.0, 7.0),
  batchIds: new Set(DEVICES.filter(d => d.batchDefault).map(d => d.id)),
  deviceOffsets: loadSavedOffsets(),

  wallpaperType: "preset",
  presetId: "white-clay",
  wallpaperImg: null,
  wallpaperName: "内置 · 纯白白模 (1320×2868)",
  wallpaperW: 1320,
  wallpaperH: 2868,
  zoom: 1.0,
  offX: 0,
  offY: 0,
  extendTop: false,
  topVignette: 0,

  glowStyle: "titanium",     // neon | portal | glass | aura | none
  autoColor: true,
  glowColor1: "#38BDF8",
  glowColor2: "#818CF8",
  glowIntensity: 105,
  glowRadius: 24,
  glowSafetyPad: 3,
  glowBlend: "source-over",

  clockColor: "rgba(255,255,255,0.92)",
  mockupAspect: "xhs-3-4"
};

// DOM References
const $ = (id) => document.getElementById(id);
const deviceListEl = $("deviceList");
const batchCountMeta = $("batchCountMeta");
const comparePickerWrap = $("comparePickerWrap");
const compareSelect = $("compareSelect");
const finishSwatchesEl = $("finishSwatches");
const finishNameEl = $("finishName");
const specGridEl = $("specGrid");
const specYearEl = $("specYear");
const stageWrap = $("stageWrap");
const phonesRow = $("phonesRow");
const scaleBadgeText = $("scaleBadgeText");
const cutoutBadgeText = $("cutoutBadgeText");
const presetGrid = $("presetGrid");
const auditCard = $("auditCard");
const fileInput = $("fileInput");
const uploadZone = $("uploadZone");

const toggleAutoColor = $("toggleAutoColor");
const glowColor1Input = $("glowColor1");
const glowColor2Input = $("glowColor2");
const glowHex1 = $("glowHex1");
const glowHex2 = $("glowHex2");
const glowIntSlider = $("glowIntSlider");
const glowRadSlider = $("glowRadSlider");
const glowPadSlider = $("glowPadSlider");
const cutoutYSlider = $("cutoutYSlider");
const vigSlider = $("vigSlider");
const zoomSlider = $("zoomSlider");
const offXSlider = $("offXSlider");
const offYSlider = $("offYSlider");
const toggleExtend = $("toggleExtend");
const mockupAspectSelect = $("mockupAspectSelect");

const calModal = $("calModal");
const pxPerMmSlider = $("pxPerMmSlider");
const pxPerMmVal = $("pxPerMmVal");
const creditCardRef = $("creditCardRef");
const cardPxReadout = $("cardPxReadout");
const toastEl = $("toast");

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function saveOffsets() {
  try {
    localStorage.setItem("truescale_device_offsets_v2", JSON.stringify(state.deviceOffsets));
  } catch (_) {}
}

function runAutoColorSample() {
  if (!state.wallpaperImg) return;
  const probe = document.createElement("canvas");
  probe.width = 240;
  probe.height = 520;
  composeWallpaperCanvas(probe, getDevice(state.deviceId), state, { includeGlow: false });
  const sampled = sampleCutoutColors(probe);
  state.glowColor1 = sampled.primary;
  state.glowColor2 = sampled.secondary;
  syncControlReadouts();
}

function syncControlReadouts() {
  glowColor1Input.value = state.glowColor1;
  glowColor2Input.value = state.glowColor2;
  glowHex1.textContent = state.glowColor1;
  glowHex2.textContent = state.glowColor2;
  toggleAutoColor.classList.toggle("on", state.autoColor);

  glowIntSlider.value = state.glowIntensity;
  $("glowIntVal").textContent = `${state.glowIntensity}%`;
  glowRadSlider.value = state.glowRadius;
  $("glowRadVal").textContent = `${state.glowRadius} pt`;
  glowPadSlider.value = state.glowSafetyPad;
  $("glowPadVal").textContent = `${state.glowSafetyPad >= 0 ? "+" : ""}${state.glowSafetyPad} px`;

  const curOff = state.deviceOffsets[state.deviceId] || 0;
  cutoutYSlider.value = curOff;
  $("cutoutYVal").textContent = `${curOff >= 0 ? "+" : ""}${curOff} px`;

  vigSlider.value = state.topVignette;
  $("vigVal").textContent = `${state.topVignette}%`;

  zoomSlider.value = state.zoom.toFixed(2);
  $("zoomVal").textContent = `${state.zoom.toFixed(2)}×`;
  offXSlider.value = Math.round(state.offX);
  offYSlider.value = Math.round(state.offY);
  $("offXYVal").textContent = `${Math.round(state.offX)}% / ${Math.round(state.offY)}%`;
}

function computeEffectivePxPerMm() {
  if (state.stageMode === "multi") {
    const availW = stageWrap.clientWidth ? stageWrap.clientWidth - 60 : 720;
    return Math.max(1.55, Math.min(2.25, availW / 320));
  }
  if (state.scaleMode === "true") {
    return state.pxPerMm;
  }
  const primary = getDevice(state.deviceId);
  const maxBodyH = state.stageMode === "compare"
    ? Math.max(primary.bodyH, getDevice(state.compareId).bodyH)
    : primary.bodyH;
  const availH = Math.max(360, Math.min(540, window.innerHeight - 255));
  const availW = stageWrap.clientWidth ? stageWrap.clientWidth - 80 : 600;
  const targetH = availH / maxBodyH;
  if (state.stageMode === "compare") {
    const totalMmW = primary.bodyW + getDevice(state.compareId).bodyW + 18;
    return Math.min(targetH, availW / totalMmW);
  }
  return Math.min(targetH, (availW * 0.72) / primary.bodyW);
}

function redrawVisibleCanvases() {
  phonesRow.querySelectorAll("canvas[data-wp-canvas='1']").forEach(c => {
    composeWallpaperCanvas(c, getDevice(c.dataset.deviceId), state, {
      includeGlow: true,
      includeHardwareMask: false,
      viewMode: state.viewMode
    });
  });
}

function createPhoneUnit(device, pxPerMm, suffix) {
  const customOff = state.deviceOffsets[device.id] || 0;
  const g = computeGeometry(device, customOff);
  const fin = getFinish(state.finishId);
  const uid = `ph_${device.id}_${suffix}`;

  const outerW = device.bodyW * pxPerMm;
  const outerH = device.bodyH * pxPerMm;
  const scrX = g.bezelXmm * pxPerMm;
  const scrY = g.bezelYmm * pxPerMm;
  const scrW = g.screenWmm * pxPerMm;
  const scrH = g.screenHmm * pxPerMm;
  const ptToCss = scrW / device.ptW;

  const outerR = g.outerRadiusMm * pxPerMm;
  const scrR = g.displayRadiusMm * pxPerMm;

  const effectiveTilt = state.scaleMode === "true" ? "flat" : (state.tiltMode || "subtle");
  const unit = document.createElement("div");
  unit.className = `phone-unit is-tilt-${effectiveTilt}`;

  const stage3d = document.createElement("div");
  stage3d.className = `phone-stage-3d tilt-${effectiveTilt}`;

  const shell = document.createElement("div");
  shell.className = "phone-shell";
  shell.style.width = `${outerW.toFixed(2)}px`;
  shell.style.height = `${outerH.toFixed(2)}px`;

  // Apple Continuous Squircle Chassis & Screen ClipPath
  const outerPath = squirclePath(1, 1, outerW - 2, outerH - 2, outerR);
  const chamferPath = squirclePath(2.2, 2.2, outerW - 4.4, outerH - 4.4, Math.max(4, outerR - 1.2));
  const innerBezelPath = squirclePath(Math.max(1.5, scrX - 1), Math.max(1.5, scrY - 1), scrW + 2, scrH + 2, scrR + 1);
  const screenClipPath = squirclePath(0, 0, scrW, scrH, scrR);

  // 3D Extruded Machined Titanium Side-Wall Thickness (scaled to real device.bodyD mm!)
  const bodyDepthPx = Math.max(6, Math.min(20, (device.bodyD || 8.25) * pxPerMm * 0.65));
  const depthSteps = 8;
  for (let i = depthSteps; i >= 1; i--) {
    const z = -(bodyDepthPx * (i / depthSteps));
    const layer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    layer.setAttribute("class", "phone-depth-layer");
    layer.setAttribute("width", outerW.toFixed(2));
    layer.setAttribute("height", outerH.toFixed(2));
    layer.setAttribute("viewBox", `0 0 ${outerW.toFixed(2)} ${outerH.toFixed(2)}`);
    layer.style.transform = `translateZ(${z.toFixed(2)}px)`;
    const shade = i === depthSteps ? fin.rimLo : (i % 2 === 0 ? fin.frame : fin.rimHi);
    layer.innerHTML = `<path d="${outerPath}" fill="${fin.rimLo}" stroke="${shade}" stroke-opacity="0.96" stroke-width="${Math.max(2.6, 1.65 * pxPerMm).toFixed(2)}" />`;
    shell.appendChild(layer);
  }

  // Sculpted 3D Side Hardware Buttons (with metallic bevel & depth)
  const btnThick = Math.max(2.4, 1.05 * pxPerMm);
  const sideBtns = [
    { side: "left", topPct: 16.2, hMm: 6.8 },
    { side: "left", topPct: 24.5, hMm: 11.4 },
    { side: "left", topPct: 33.8, hMm: 11.4 },
    { side: "right", topPct: 27.5, hMm: 16.5 }
  ];
  if (device.hasCameraControl) {
    sideBtns.push({ side: "right", topPct: 58.0, hMm: 12.0 });
  }
  sideBtns.forEach(b => {
    const el = document.createElement("div");
    el.style.position = "absolute";
    el.style.top = `${b.topPct}%`;
    el.style.height = `${(b.hMm * pxPerMm).toFixed(1)}px`;
    el.style.width = `${btnThick.toFixed(1)}px`;
    el.style[b.side] = `-${(btnThick - 0.5).toFixed(1)}px`;
    el.style.background = `linear-gradient(180deg, ${fin.rimHi} 0%, ${fin.frame} 42%, ${fin.rimLo} 100%)`;
    el.style.borderRadius = b.side === "left" ? "3px 0 0 3px" : "0 3px 3px 0";
    el.style.boxShadow = b.side === "left"
      ? "inset 1px 0 0 rgba(255,255,255,0.45), -1px 2px 4px rgba(0,0,0,0.6)"
      : "inset -1px 0 0 rgba(255,255,255,0.45), 1px 2px 4px rgba(0,0,0,0.6)";
    el.style.transform = `translateZ(${(-bodyDepthPx * 0.35).toFixed(1)}px)`;
    shell.appendChild(el);
  });

  // Multi-stop Brushed Titanium Front Chassis + Chamfered Bevel + Antenna Bands
  const antW = Math.max(2.2, 1.5 * pxPerMm);
  const antH = Math.max(2.2, 1.2 * pxPerMm);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", outerW.toFixed(2));
  svg.setAttribute("height", outerH.toFixed(2));
  svg.setAttribute("viewBox", `0 0 ${outerW.toFixed(2)} ${outerH.toFixed(2)}`);
  svg.style.position = "absolute";
  svg.style.inset = "0";
  svg.style.pointerEvents = "none";
  svg.style.transform = "translateZ(0.5px)";
  svg.innerHTML = `
    <defs>
      <linearGradient id="${uid}_frame" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${fin.rimHi}" />
        <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.72" />
        <stop offset="36%" stop-color="${fin.frame}" />
        <stop offset="68%" stop-color="${fin.rimLo}" />
        <stop offset="88%" stop-color="${fin.frame}" />
        <stop offset="100%" stop-color="${fin.rimHi}" />
      </linearGradient>
      <linearGradient id="${uid}_chamfer" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0.52)" />
        <stop offset="30%" stop-color="rgba(255,255,255,0.08)" />
        <stop offset="70%" stop-color="rgba(0,0,0,0.42)" />
        <stop offset="100%" stop-color="rgba(255,255,255,0.22)" />
      </linearGradient>
      <clipPath id="${uid}_clip">
        <path d="${screenClipPath}" />
      </clipPath>
    </defs>
    <path d="${outerPath}" fill="#050608" stroke="url(#${uid}_frame)" stroke-width="${Math.max(2.6, 1.65 * pxPerMm).toFixed(2)}" />
    <path d="${chamferPath}" fill="none" stroke="url(#${uid}_chamfer)" stroke-width="1.1" />
    <path d="${innerBezelPath}" fill="#020305" stroke="rgba(255,255,255,0.12)" stroke-width="0.75" />
    <rect x="0" y="${(outerH * 0.11).toFixed(1)}" width="${antW.toFixed(1)}" height="${antH.toFixed(1)}" fill="rgba(255,255,255,0.22)" />
    <rect x="${(outerW - antW).toFixed(1)}" y="${(outerH * 0.11).toFixed(1)}" width="${antW.toFixed(1)}" height="${antH.toFixed(1)}" fill="rgba(255,255,255,0.18)" />
    <rect x="0" y="${(outerH * 0.88).toFixed(1)}" width="${antW.toFixed(1)}" height="${antH.toFixed(1)}" fill="rgba(255,255,255,0.18)" />
    <rect x="${(outerW - antW).toFixed(1)}" y="${(outerH * 0.88).toFixed(1)}" width="${antW.toFixed(1)}" height="${antH.toFixed(1)}" fill="rgba(255,255,255,0.22)" />
  `;
  shell.appendChild(svg);

  // OLED Screen
  const screen = document.createElement("div");
  screen.style.position = "absolute";
  screen.style.left = `${scrX.toFixed(2)}px`;
  screen.style.top = `${scrY.toFixed(2)}px`;
  screen.style.width = `${scrW.toFixed(2)}px`;
  screen.style.height = `${scrH.toFixed(2)}px`;
  screen.style.clipPath = `url(#${uid}_clip)`;
  screen.style.webkitClipPath = `url(#${uid}_clip)`;
  screen.style.overflow = "hidden";
  screen.style.background = "#000";

  const wpCanvas = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  wpCanvas.width = Math.max(120, Math.round(scrW * dpr));
  wpCanvas.height = Math.max(240, Math.round(scrH * dpr));
  wpCanvas.style.width = "100%";
  wpCanvas.style.height = "100%";
  wpCanvas.style.display = "block";
  wpCanvas.dataset.wpCanvas = "1";
  wpCanvas.dataset.deviceId = device.id;
  composeWallpaperCanvas(wpCanvas, device, state, {
    includeGlow: true,
    includeHardwareMask: false,
    viewMode: state.viewMode
  });
  screen.appendChild(wpCanvas);

  // iOS System UI Layer
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const dateStr = `${now.getMonth() + 1}月${now.getDate()}日 星期${"日一二三四五六"[now.getDay()]}`;

  if (state.viewMode !== "clean") {
    const sb = document.createElement("div");
    const sbTop = device.cutoutType === "narrow-notch"
      ? 11 * ptToCss
      : (g.effectiveTopInsetPt + device.cutoutH / 2 - 7) * ptToCss;
    sb.style.position = "absolute";
    sb.style.top = `${sbTop.toFixed(1)}px`;
    sb.style.left = `${(24 * ptToCss).toFixed(1)}px`;
    sb.style.right = `${(22 * ptToCss).toFixed(1)}px`;
    sb.style.display = "flex";
    sb.style.justifyContent = "space-between";
    sb.style.alignItems = "center";
    sb.style.fontSize = `${Math.max(7, 14 * ptToCss).toFixed(1)}px`;
    sb.style.fontWeight = "600";
    const isDarkInk = state.clockColor && (state.clockColor.startsWith("rgba(20") || state.clockColor.startsWith("#1") || state.clockColor.startsWith("#0"));
    sb.style.color = isDarkInk ? "#181C22" : "#fff";
    sb.style.textShadow = isDarkInk ? "none" : "0 1px 3px rgba(0,0,0,0.5)";
    sb.style.pointerEvents = "none";
    sb.innerHTML = `<span class="tabular">${state.viewMode === "home" ? `${hh}:${mm}` : "5G"}</span><span style="font-size:0.85em;opacity:0.92;">100%</span>`;
    screen.appendChild(sb);
  }

  if (state.viewMode === "lock") {
    const clockTop = (g.effectiveTopInsetPt + device.cutoutH + 34) * ptToCss;
    const clockWrap = document.createElement("div");
    clockWrap.style.position = "absolute";
    clockWrap.style.top = `${clockTop.toFixed(1)}px`;
    clockWrap.style.left = "0";
    clockWrap.style.right = "0";
    clockWrap.style.textAlign = "center";
    clockWrap.style.color = state.clockColor;
    clockWrap.style.pointerEvents = "none";
    clockWrap.innerHTML = `
      <div style="font-size:${Math.max(7.5, 16.5 * ptToCss).toFixed(1)}px;font-weight:500;text-shadow:0 1px 8px rgba(0,0,0,0.35);">${dateStr}</div>
      <div class="tabular" style="font-family:'SF Pro Rounded',-apple-system,BlinkMacSystemFont,sans-serif;font-size:${Math.max(24, 84 * ptToCss).toFixed(1)}px;font-weight:700;line-height:0.96;letter-spacing:-0.035em;margin-top:${(2 * ptToCss).toFixed(1)}px;text-shadow:0 4px 18px rgba(0,0,0,0.28);">${hh}:${mm}</div>
    `;
    screen.appendChild(clockWrap);

    if (state.stageMode !== "multi") {
      const btnSize = 46 * ptToCss;
      const botWrap = document.createElement("div");
      botWrap.style.position = "absolute";
      botWrap.style.bottom = `${(42 * ptToCss).toFixed(1)}px`;
      botWrap.style.left = `${(40 * ptToCss).toFixed(1)}px`;
      botWrap.style.right = `${(40 * ptToCss).toFixed(1)}px`;
      botWrap.style.display = "flex";
      botWrap.style.justifyContent = "space-between";
      botWrap.style.pointerEvents = "none";
      const s = `width:${btnSize.toFixed(1)}px;height:${btnSize.toFixed(1)}px;border-radius:999px;background:rgba(20,24,30,0.42);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.16);`;
      botWrap.innerHTML = `<div style="${s}"></div><div style="${s}"></div>`;
      screen.appendChild(botWrap);
    }
  } else if (state.viewMode === "home") {
    const gridTop = (g.effectiveTopInsetPt + device.cutoutH + 24) * ptToCss;
    const padX = 24 * ptToCss;
    const gapX = 16 * ptToCss;
    const iconW = (scrW - padX * 2 - gapX * 3) / 4;
    const iconR = iconW * 0.225;
    const grid = document.createElement("div");
    grid.style.position = "absolute";
    grid.style.top = `${gridTop.toFixed(1)}px`;
    grid.style.left = `${padX.toFixed(1)}px`;
    grid.style.right = `${padX.toFixed(1)}px`;
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(4, 1fr)";
    grid.style.gap = `${(14 * ptToCss).toFixed(1)}px ${gapX.toFixed(1)}px`;
    grid.style.pointerEvents = "none";
    ["#34C759","#007AFF","#FF9500","#FF3B30","#5856D6","#00C7BE","#AF52DE","#636366","#FF2D55","#32ADE6","#30B0C7","#FFCC00"].forEach(col => {
      const cell = document.createElement("div");
      cell.style.width = `${iconW.toFixed(1)}px`;
      cell.style.height = `${iconW.toFixed(1)}px`;
      cell.style.borderRadius = `${iconR.toFixed(1)}px`;
      cell.style.background = `linear-gradient(150deg, ${col}, color-mix(in oklab, ${col} 60%, #000))`;
      cell.style.border = "1px solid rgba(255,255,255,0.22)";
      grid.appendChild(cell);
    });
    screen.appendChild(grid);
  }

  if (state.viewMode !== "clean") {
    const hi = document.createElement("div");
    hi.style.position = "absolute";
    hi.style.bottom = `${(8 * ptToCss).toFixed(1)}px`;
    hi.style.left = "50%";
    hi.style.transform = "translateX(-50%)";
    hi.style.width = `${(134 * ptToCss).toFixed(1)}px`;
    hi.style.height = `${Math.max(2, 5 * ptToCss).toFixed(1)}px`;
    hi.style.borderRadius = "999px";
    const isDarkHi = state.clockColor && (state.clockColor.startsWith("rgba(20") || state.clockColor.startsWith("#1") || state.clockColor.startsWith("#0"));
    hi.style.background = isDarkHi ? "rgba(24,28,34,0.82)" : "rgba(255,255,255,0.88)";
    hi.style.pointerEvents = "none";
    screen.appendChild(hi);
  }

  // Hardware Cutout Overlay (exact device topInsetPt + optical lens)
  const cutW = device.cutoutW * ptToCss;
  const cutH = device.cutoutH * ptToCss;
  const cutTop = g.effectiveTopInsetPt * ptToCss;
  const cutout = document.createElement("div");
  cutout.style.position = "absolute";
  cutout.style.left = "50%";
  cutout.style.transform = "translateX(-50%)";
  cutout.style.width = `${cutW.toFixed(2)}px`;
  cutout.style.height = `${cutH.toFixed(2)}px`;
  cutout.style.top = `${cutTop.toFixed(2)}px`;
  cutout.style.background = "#040507";
  cutout.style.pointerEvents = "none";
  cutout.style.zIndex = "5";

  if (device.cutoutType === "narrow-notch") {
    cutout.style.borderRadius = `0 0 ${(18 * ptToCss).toFixed(1)}px ${(18 * ptToCss).toFixed(1)}px`;
  } else {
    cutout.style.borderRadius = "999px";
    const lensSize = Math.max(4.5, 11.5 * ptToCss);
    const lensRight = (device.cutoutType === "narrow-island" ? 13 : 16) * ptToCss;
    cutout.style.boxShadow = "inset 0 1px 1.5px rgba(255,255,255,0.14), inset 0 -1px 2px rgba(0,0,0,0.85), 0 0 0 0.6px rgba(255,255,255,0.06)";
    cutout.innerHTML = `<div style="position:absolute;top:50%;right:${lensRight.toFixed(1)}px;transform:translateY(-50%);width:${lensSize.toFixed(1)}px;height:${lensSize.toFixed(1)}px;border-radius:999px;background:radial-gradient(circle at 32% 32%, #4A85D6 0%, #162B4E 42%, #050912 78%, #020305 100%);box-shadow:inset 0 0 2px rgba(120,190,255,0.45);"></div>`;
  }
  screen.appendChild(cutout);

  // Subtle 2.5D Ceramic Shield Glass Sheen (softbox reflection)
  const glassSheen = document.createElement("div");
  glassSheen.className = "phone-glass-sheen";
  screen.appendChild(glassSheen);

  // CAD Precision Overlay
  if (state.cadMode !== "off") {
    const cad = document.createElement("div");
    cad.style.position = "absolute";
    cad.style.inset = "0";
    cad.style.pointerEvents = "none";
    cad.style.zIndex = "8";
    const safeTop = device.safeTopPt * ptToCss;
    cad.innerHTML = `
      <div style="position:absolute;left:50%;transform:translateX(-50%);top:${cutTop.toFixed(1)}px;width:${cutW.toFixed(1)}px;height:${cutH.toFixed(1)}px;outline:1.5px dashed var(--accent-focal);outline-offset:2px;border-radius:${device.cutoutType === "narrow-notch" ? "0 0 8px 8px" : "999px"};"></div>
      <div style="position:absolute;left:0;right:0;top:${safeTop.toFixed(1)}px;border-top:1px dashed var(--brand-primary);"></div>
      ${state.cadMode === "full" ? `
        <div style="position:absolute;left:50%;top:0;bottom:0;border-left:1px dotted rgba(74,226,225,0.45);"></div>
        <div style="position:absolute;left:6px;top:${(cutTop + cutH + 4).toFixed(1)}px;font-size:9px;color:var(--accent-focal);background:rgba(8,13,18,0.88);padding:2px 5px;border-radius:4px;">
          ${device.cutoutW}×${device.cutoutH}pt · 顶距 ${g.effectiveTopInsetPt.toFixed(1)}pt (${g.topInsetMm.toFixed(2)}mm)
        </div>
      ` : ""}
    `;
    screen.appendChild(cad);
  }

  // Pointer drag to pan wallpaper
  let dragging = false, sx = 0, sy = 0, bX = 0, bY = 0;
  shell.addEventListener("pointerdown", (e) => {
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    bX = state.offX; bY = state.offY;
    shell.setPointerCapture(e.pointerId);
  });
  shell.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    state.offX = Math.max(-100, Math.min(100, bX + ((e.clientX - sx) / scrW) * 180));
    state.offY = Math.max(-100, Math.min(100, bY + ((e.clientY - sy) / scrH) * 180));
    syncControlReadouts();
    redrawVisibleCanvases();
  });
  shell.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    try { shell.releasePointerCapture(e.pointerId); } catch (_) {}
  });

  screen.style.transform = "translateZ(1px)";
  shell.appendChild(screen);
  stage3d.appendChild(shell);
  unit.appendChild(stage3d);

  const floorShadow = document.createElement("div");
  floorShadow.className = "phone-floor-shadow";
  unit.appendChild(floorShadow);

  const cap = document.createElement("div");
  cap.className = "phone-caption tabular";
  cap.innerHTML = `
    <strong>${state.stageMode === "multi" ? device.shortName : device.name}</strong> · ${device.diagIn}"
    <span class="cap-sub">${device.pxW}×${device.pxH} · 顶距 ${g.effectiveTopInsetPt.toFixed(1)}pt</span>
  `;
  unit.appendChild(cap);
  return unit;
}

function renderDeviceList() {
  deviceListEl.innerHTML = "";
  batchCountMeta.textContent = `已选 ${state.batchIds.size} 款`;
  DEVICES.forEach(d => {
    const card = document.createElement("div");
    card.className = "device-card" + (d.id === state.deviceId ? " active" : "");
    const pillClass = d.cutoutType === "narrow-island" ? "narrow" : d.cutoutType === "narrow-notch" ? "notch" : d.id === "iphone-air" ? "lower" : "";
    card.innerHTML = `
      <div class="device-row-top">
        <div class="device-left-title">
          <input type="checkbox" class="batch-check" data-batch-id="${d.id}" ${state.batchIds.has(d.id) ? "checked" : ""} aria-label="批量选择 ${d.name}" />
          <span class="device-name">${d.name}</span>
        </div>
        <span class="cutout-pill ${pillClass}">${d.cutoutLabel}</span>
      </div>
      <div class="device-meta tabular">
        <span>${d.diagIn}" · ${d.pxW}×${d.pxH}</span>
        <span>${d.bodyW}×${d.bodyH}mm</span>
      </div>
    `;
    const cb = card.querySelector(".batch-check");
    cb.addEventListener("click", (e) => e.stopPropagation());
    cb.addEventListener("change", (e) => {
      if (e.target.checked) state.batchIds.add(d.id);
      else if (state.batchIds.size > 1) state.batchIds.delete(d.id);
      else e.target.checked = true;
      batchCountMeta.textContent = `已选 ${state.batchIds.size} 款`;
      if (state.stageMode === "multi") renderStage();
    });
    card.addEventListener("click", () => {
      state.deviceId = d.id;
      syncControlReadouts();
      renderAll();
    });
    deviceListEl.appendChild(card);
  });

  compareSelect.innerHTML = "";
  DEVICES.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = `${d.name} (${d.diagIn}" · ${d.cutoutLabel})`;
    if (d.id === state.compareId) opt.selected = true;
    compareSelect.appendChild(opt);
  });
  comparePickerWrap.style.display = state.stageMode === "compare" ? "block" : "none";
}

function renderFinishes() {
  finishSwatchesEl.innerHTML = "";
  finishNameEl.textContent = getFinish(state.finishId).name;
  FINISHES.forEach(f => {
    const btn = document.createElement("button");
    btn.className = "swatch" + (f.id === state.finishId ? " active" : "");
    btn.style.background = `linear-gradient(135deg, ${f.rimHi}, ${f.frame}, ${f.rimLo})`;
    btn.title = f.name;
    btn.addEventListener("click", () => {
      state.finishId = f.id;
      renderFinishes();
      renderStage();
    });
    finishSwatchesEl.appendChild(btn);
  });
}

function renderSpecs() {
  const d = getDevice(state.deviceId);
  const customOff = state.deviceOffsets[d.id] || 0;
  const g = computeGeometry(d, customOff);
  specYearEl.textContent = `${d.year} · @${d.scale}x`;
  specGridEl.innerHTML = `
    <div class="spec-cell">
      <div class="spec-label">整机物理尺寸</div>
      <div class="spec-val">${d.bodyW}×${d.bodyH} mm</div>
      <div class="spec-sub">厚度 ${d.depth} mm</div>
    </div>
    <div class="spec-cell">
      <div class="spec-label">屏幕物理尺寸</div>
      <div class="spec-val">${g.screenWmm.toFixed(1)}×${g.screenHmm.toFixed(1)} mm</div>
      <div class="spec-sub">边框 ≈ ${g.bezelXmm.toFixed(2)} mm</div>
    </div>
    <div class="spec-cell">
      <div class="spec-label">${d.cutoutLabel}坐标</div>
      <div class="spec-val">${d.cutoutW}×${d.cutoutH} pt</div>
      <div class="spec-sub">顶距 ${g.effectiveTopInsetPt.toFixed(1)}pt (${g.topInsetMm.toFixed(2)}mm)</div>
    </div>
    <div class="spec-cell">
      <div class="spec-label">安全区 / 圆角</div>
      <div class="spec-val">Safe ${d.safeTopPt}pt · R=${d.radiusPt}pt</div>
      <div class="spec-sub">${d.pxW}×${d.pxH} px</div>
    </div>
  `;
}

function renderAudit() {
  const d = getDevice(state.deviceId);
  const iw = state.wallpaperW || 1;
  const ih = state.wallpaperH || 1;
  const targetRatio = d.pxW / d.pxH;
  const imgRatio = iw / ih;
  const effW = (imgRatio > targetRatio ? ih * targetRatio : iw) / state.zoom;
  const effH = (imgRatio > targetRatio ? ih : iw / targetRatio) / state.zoom;
  const cov = Math.min(effW / d.pxW, effH / d.pxH);
  const cropLoss = Math.max(0, (1 - (effW * effH) / (iw * ih)) * 100);

  let cls = "ok", badge = "点对点原生清晰 (1:1+)";
  if (cov < 0.72) { cls = "bad"; badge = "分辨率偏低（放大失真）"; }
  else if (cov < 0.98) { cls = "warn"; badge = "轻度拉伸（建议 ≥ 原生像素）"; }

  auditCard.innerHTML = `
    <span class="audit-badge ${cls}">${badge}</span>
    <div class="audit-line"><span>当前素材</span><span style="max-width:175px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${state.wallpaperName}</span></div>
    <div class="audit-line"><span>原图 / 目标屏</span><span>${iw}×${ih} → ${d.pxW}×${d.pxH}</span></div>
    <div class="audit-line"><span>采样密度 / 裁切</span><span>${(cov * 100).toFixed(0)}% · 裁切 ${cropLoss.toFixed(0)}%</span></div>
  `;
}

function renderStage() {
  const primary = getDevice(state.deviceId);
  const customOff = state.deviceOffsets[primary.id] || 0;
  const g = computeGeometry(primary, customOff);
  const pxPerMm = computeEffectivePxPerMm();

  scaleBadgeText.textContent = state.stageMode === "multi"
    ? `多机型同步预览 · 已勾选 ${state.batchIds.size} 款 (同比例)`
    : state.scaleMode === "true"
      ? `1:1 实物尺寸 · 1 mm = ${pxPerMm.toFixed(2)} CSS px (${(pxPerMm * 25.4).toFixed(0)} DPI)`
      : `自适应比例 · 1 mm = ${pxPerMm.toFixed(2)} CSS px`;

  cutoutBadgeText.textContent = `${primary.name} · ${primary.cutoutLabel} ${primary.cutoutW}×${primary.cutoutH}pt · 顶距 ${g.effectiveTopInsetPt.toFixed(1)}pt`;

  phonesRow.innerHTML = "";
  phonesRow.classList.toggle("multi-grid", state.stageMode === "multi");

  if (state.stageMode === "multi") {
    const selected = DEVICES.filter(d => state.batchIds.has(d.id));
    selected.forEach((d, idx) => phonesRow.appendChild(createPhoneUnit(d, pxPerMm, `m${idx}`)));
  } else if (state.stageMode === "compare") {
    phonesRow.appendChild(createPhoneUnit(primary, pxPerMm, "a"));
    phonesRow.appendChild(createPhoneUnit(getDevice(state.compareId), pxPerMm, "b"));
  } else {
    phonesRow.appendChild(createPhoneUnit(primary, pxPerMm, "a"));
  }
}

function renderPresets() {
  presetGrid.innerHTML = "";
  PRESETS.forEach(p => {
    const btn = document.createElement("button");
    btn.className = "preset-thumb" + (p.light ? " is-light" : "") + (state.wallpaperType === "preset" && state.presetId === p.id ? " active" : "");
    btn.appendChild(renderPresetCanvas(p.id, 110, 196));
    const lbl = document.createElement("span");
    lbl.className = "preset-label";
    lbl.textContent = p.name;
    btn.appendChild(lbl);
    btn.addEventListener("click", () => loadPreset(p.id));
    presetGrid.appendChild(btn);
  });
}

function renderAll() {
  renderDeviceList();
  renderFinishes();
  renderSpecs();
  renderAudit();
  renderStage();
  renderPresets();
}

function loadPreset(presetId) {
  const c = renderPresetCanvas(presetId, 1320, 2868);
  state.wallpaperType = "preset";
  state.presetId = presetId;
  state.wallpaperImg = c;
  state.wallpaperW = c.width;
  state.wallpaperH = c.height;
  const p = PRESETS.find(x => x.id === presetId);
  state.wallpaperName = `内置 · ${p ? p.name : presetId} (1320×2868)`;
  state.zoom = 1.0; state.offX = 0; state.offY = 0;
  if (presetId === "white-clay") {
    state.topVignette = 0;
    state.glowBlend = "source-over";
    state.clockColor = "rgba(20,24,30,0.92)";
    state.glowColor1 = "#38BDF8";
    state.glowColor2 = "#818CF8";
  } else {
    state.topVignette = 18;
    state.glowBlend = "screen";
    state.clockColor = "rgba(255,255,255,0.92)";
    if (state.autoColor) runAutoColorSample();
  }
  syncControlReadouts();
  renderAll();
}

// Bulletproof File Upload (ObjectURL + FileReader fallback + empty-MIME tolerance + Clipboard Paste)
let currentObjectUrl = null;
function applyLoadedImage(img, fileName) {
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (!w || !h) {
    showToast("图片解析失败，请换一张 PNG / JPG / WebP 图片");
    return;
  }
  state.wallpaperType = "upload";
  state.wallpaperImg = img;
  state.wallpaperW = w;
  state.wallpaperH = h;
  state.wallpaperName = fileName || "已上传壁纸";
  state.zoom = 1.0; state.offX = 0; state.offY = 0;
  state.glowBlend = "screen";
  state.clockColor = "rgba(255,255,255,0.92)";
  if (state.autoColor) runAutoColorSample();
  syncControlReadouts();
  renderAll();
  showToast(`已载入壁纸 ${w}×${h} px，已自动匹配孔洞发光主色 ${state.glowColor1}`);
}

function handleFile(file) {
  if (!file) return;
  const name = file.name || "pasted_wallpaper.png";
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  const isHeic = ext === "heic" || ext === "heif" || file.type === "image/heic" || file.type === "image/heif";
  const isImage = !file.type || file.type.startsWith("image/") || ["png","jpg","jpeg","webp","gif","bmp","avif","svg","heic","heif"].includes(ext);
  if (!isImage) {
    showToast("仅支持图片文件 (PNG / JPG / WebP / AVIF)");
    return;
  }
  const fallback = () => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => applyLoadedImage(img, name);
      img.onerror = () => showToast(isHeic ? "当前浏览器无法直接解码 HEIC，请先转为 JPG/PNG" : "图片解码失败");
      img.src = reader.result;
    };
    reader.onerror = () => showToast("文件读取失败，可尝试 Ctrl+V 粘贴");
    reader.readAsDataURL(file);
  };
  try {
    if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; }
    const u = URL.createObjectURL(file);
    currentObjectUrl = u;
    const img = new Image();
    img.onload = () => applyLoadedImage(img, name);
    img.onerror = () => { URL.revokeObjectURL(u); currentObjectUrl = null; fallback(); };
    img.src = u;
  } catch (_) {
    fallback();
  }
}

// Export Handlers
async function exportSingleNative() {
  const d = getDevice(state.deviceId);
  const c = renderNativeWallpaperCanvas(d, state);
  const bytes = await canvasToUint8Array(c);
  triggerDownload(new Blob([bytes], { type: "image/png" }), `${d.id}_${state.glowStyle}_${d.pxW}x${d.pxH}.png`);
  showToast(`已导出 ${d.name} 融合发光壁纸 (${d.pxW}×${d.pxH} px)`);
}

async function exportSingleMockup() {
  const d = getDevice(state.deviceId);
  const c = renderMockupCanvas(d, state);
  const bytes = await canvasToUint8Array(c);
  triggerDownload(new Blob([bytes], { type: "image/png" }), `${d.id}_mockup_${state.mockupAspect}.png`);
  showToast(`已导出 ${d.name} 带机壳高清样机图`);
}

async function exportBatchZip(kind) {
  const selected = DEVICES.filter(d => state.batchIds.has(d.id));
  if (!selected.length) return;
  showToast(`正在批量渲染 ${selected.length} 款机型高清图...`);
  const entries = [];
  for (const d of selected) {
    const canvas = kind === "wallpapers"
      ? renderNativeWallpaperCanvas(d, state)
      : renderMockupCanvas(d, state);
    const data = await canvasToUint8Array(canvas);
    const fname = kind === "wallpapers"
      ? `wallpapers/${d.id}_${state.glowStyle}_${d.pxW}x${d.pxH}.png`
      : `mockups/${d.id}_mockup_${state.mockupAspect}.png`;
    entries.push({ name: fname, data });
  }
  const zipBlob = buildZipBlob(entries);
  triggerDownload(zipBlob, `truescale_iphone_${kind}_${selected.length}models.zip`);
  showToast(`已完成 ${selected.length} 款机型打包下载 (.zip)`);
}

async function exportCalibrationTarget() {
  const d = getDevice(state.deviceId);
  const c = renderCalibrationTargetCanvas(d, state.deviceOffsets[d.id] || 0);
  const bytes = await canvasToUint8Array(c);
  triggerDownload(new Blob([bytes], { type: "image/png" }), `${d.id}_1px_calibration_target_${d.pxW}x${d.pxH}.png`);
  showToast(`已导出 ${d.name} 1px 真机校准靶标图`);
}

// Init dropdowns & Event Listeners
MOCKUP_ASPECTS.forEach(a => {
  const opt = document.createElement("option");
  opt.value = a.id; opt.textContent = a.label;
  if (a.id === state.mockupAspect) opt.selected = true;
  mockupAspectSelect.appendChild(opt);
});

document.querySelectorAll("[data-stage]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-stage]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.stageMode = btn.dataset.stage;
    comparePickerWrap.style.display = state.stageMode === "compare" ? "block" : "none";
    renderStage();
  });
});

document.querySelectorAll("[data-view]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.viewMode = btn.dataset.view;
    renderStage();
  });
});

document.querySelectorAll("[data-scale]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-scale]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.scaleMode = btn.dataset.scale;
    renderStage();
  });
});

document.querySelectorAll("[data-tilt]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-tilt]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.tiltMode = btn.dataset.tilt;
    if (state.tiltMode !== "flat" && state.scaleMode === "true") {
      state.scaleMode = "fit";
      document.querySelectorAll("[data-scale]").forEach(b => b.classList.toggle("active", b.dataset.scale === "fit"));
    }
    renderStage();
  });
});

document.querySelectorAll("[data-cad]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-cad]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.cadMode = btn.dataset.cad;
    renderStage();
  });
});

document.querySelectorAll("[data-glow]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-glow]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.glowStyle = btn.dataset.glow;
    redrawVisibleCanvases();
  });
});

compareSelect.addEventListener("change", (e) => { state.compareId = e.target.value; renderStage(); });
mockupAspectSelect.addEventListener("change", (e) => { state.mockupAspect = e.target.value; });

toggleAutoColor.addEventListener("click", () => {
  state.autoColor = !state.autoColor;
  if (state.autoColor) runAutoColorSample();
  syncControlReadouts();
  redrawVisibleCanvases();
});

$("btnAutoSample").addEventListener("click", () => {
  state.autoColor = true;
  runAutoColorSample();
  redrawVisibleCanvases();
  showToast(`已提取孔洞周边主色：${state.glowColor1} / ${state.glowColor2}`);
});

glowColor1Input.addEventListener("input", () => {
  state.autoColor = false;
  state.glowColor1 = glowColor1Input.value.toUpperCase();
  syncControlReadouts();
  redrawVisibleCanvases();
});
glowColor2Input.addEventListener("input", () => {
  state.autoColor = false;
  state.glowColor2 = glowColor2Input.value.toUpperCase();
  syncControlReadouts();
  redrawVisibleCanvases();
});

glowIntSlider.addEventListener("input", () => { state.glowIntensity = parseInt(glowIntSlider.value, 10); syncControlReadouts(); redrawVisibleCanvases(); });
glowRadSlider.addEventListener("input", () => { state.glowRadius = parseInt(glowRadSlider.value, 10); syncControlReadouts(); redrawVisibleCanvases(); });
glowPadSlider.addEventListener("input", () => { state.glowSafetyPad = parseInt(glowPadSlider.value, 10); syncControlReadouts(); redrawVisibleCanvases(); });
vigSlider.addEventListener("input", () => { state.topVignette = parseInt(vigSlider.value, 10); syncControlReadouts(); redrawVisibleCanvases(); });

cutoutYSlider.addEventListener("input", () => {
  state.deviceOffsets[state.deviceId] = parseInt(cutoutYSlider.value, 10);
  saveOffsets();
  syncControlReadouts();
  renderSpecs();
  renderStage();
});

zoomSlider.addEventListener("input", () => { state.zoom = parseFloat(zoomSlider.value); syncControlReadouts(); renderAudit(); redrawVisibleCanvases(); });
offXSlider.addEventListener("input", () => { state.offX = parseFloat(offXSlider.value); syncControlReadouts(); redrawVisibleCanvases(); });
offYSlider.addEventListener("input", () => { state.offY = parseFloat(offYSlider.value); syncControlReadouts(); redrawVisibleCanvases(); });

$("btnResetFraming").addEventListener("click", () => {
  state.zoom = 1.0; state.offX = 0; state.offY = 0;
  syncControlReadouts(); renderAudit(); redrawVisibleCanvases();
});

toggleExtend.addEventListener("click", () => {
  state.extendTop = !state.extendTop;
  toggleExtend.classList.toggle("on", state.extendTop);
  redrawVisibleCanvases();
});

// Upload, Drag & Drop, Paste
fileInput.addEventListener("change", (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) handleFile(f);
  e.target.value = "";
});

["dragover", "drop"].forEach(evt => window.addEventListener(evt, e => e.preventDefault()));
[stageWrap, uploadZone].forEach(zone => {
  ["dragenter", "dragover"].forEach(evt => zone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); zone.classList.add("drag-over"); }));
  ["dragleave", "drop"].forEach(evt => zone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); zone.classList.remove("drag-over"); }));
  zone.addEventListener("drop", e => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  });
});

window.addEventListener("paste", (e) => {
  const items = e.clipboardData && e.clipboardData.items;
  if (!items) return;
  for (let i = 0; i < items.length; i++) {
    if (items[i].type && items[i].type.startsWith("image/")) {
      const f = items[i].getAsFile();
      if (f) { handleFile(f); break; }
    }
  }
});

// Calibration Modal
function updateCalCard() {
  const pxmm = parseFloat(pxPerMmSlider.value);
  creditCardRef.style.width = `${(85.60 * pxmm).toFixed(1)}px`;
  creditCardRef.style.height = `${(53.98 * pxmm).toFixed(1)}px`;
  cardPxReadout.textContent = `${(85.60 * pxmm).toFixed(1)} px`;
  pxPerMmVal.textContent = `${pxmm.toFixed(2)} px/mm (${(pxmm * 25.4).toFixed(1)} DPI)`;
}

$("btnCalibrate").addEventListener("click", () => { pxPerMmSlider.value = state.pxPerMm.toFixed(2); updateCalCard(); calModal.classList.add("open"); });
pxPerMmSlider.addEventListener("input", updateCalCard);
$("btnCalReset").addEventListener("click", () => { pxPerMmSlider.value = "3.78"; updateCalCard(); });
$("btnCalApply").addEventListener("click", () => {
  state.pxPerMm = parseFloat(pxPerMmSlider.value);
  try { localStorage.setItem("truescale_px_per_mm", String(state.pxPerMm)); } catch (_) {}
  calModal.classList.remove("open");
  state.scaleMode = "true";
  document.querySelectorAll("[data-scale]").forEach(b => b.classList.toggle("active", b.dataset.scale === "true"));
  renderStage();
  showToast(`已锁定 1:1 物理比例 (${state.pxPerMm.toFixed(2)} px/mm)`);
});
calModal.addEventListener("click", (e) => { if (e.target === calModal) calModal.classList.remove("open"); });

// Export Buttons
$("btnExportNativeTop").addEventListener("click", exportSingleNative);
$("btnExportNative").addEventListener("click", exportSingleNative);
$("btnExportMockup").addEventListener("click", exportSingleMockup);
$("btnBatchWallpapers").addEventListener("click", () => exportBatchZip("wallpapers"));
$("btnBatchMockups").addEventListener("click", () => exportBatchZip("mockups"));
$("btnExportCalTarget").addEventListener("click", exportCalibrationTarget);

window.addEventListener("resize", () => { if (state.scaleMode === "fit" || state.stageMode === "multi") renderStage(); });

// Expose deterministic verification hook for automated headless QA
window.__TRUESCALE_QA__ = {
  getState: () => ({
    deviceId: state.deviceId,
    compareId: state.compareId,
    stageMode: state.stageMode,
    viewMode: state.viewMode,
    scaleMode: state.scaleMode,
    tiltMode: state.tiltMode,
    glowStyle: state.glowStyle,
    glowColor1: state.glowColor1,
    glowColor2: state.glowColor2,
    glowIntensity: state.glowIntensity,
    glowRadius: state.glowRadius,
    oledPadPx: state.oledPadPx,
    wallpaperType: state.wallpaperType,
    wallpaperW: state.wallpaperImg ? (state.wallpaperImg.naturalWidth || state.wallpaperImg.width) : 0,
    wallpaperH: state.wallpaperImg ? (state.wallpaperImg.naturalHeight || state.wallpaperImg.height) : 0,
    batchCount: state.batchIds.size,
  }),
  testNativeExport: (id) => {
    const d = getDevice(id || state.deviceId);
    const c = renderNativeWallpaperCanvas(d, state);
    return { id: d.id, width: c.width, height: c.height };
  },
  testMockupExport: (id) => {
    const d = getDevice(id || state.deviceId);
    const c = renderMockupCanvas(d, state);
    return { id: d.id, width: c.width, height: c.height };
  },
  testCalTarget: (id) => {
    const d = getDevice(id || state.deviceId);
    const c = renderCalibrationTargetCanvas(d, state.deviceOffsets[d.id] || 0);
    return { id: d.id, width: c.width, height: c.height };
  },
  testBatchZip: async () => {
    const selected = DEVICES.filter(d => state.batchIds.has(d.id)).slice(0, 2);
    const entries = [];
    for (const d of selected) {
      const data = await canvasToUint8Array(renderNativeWallpaperCanvas(d, state));
      entries.push({ name: `${d.id}.png`, data });
    }
    const blob = buildZipBlob(entries);
    const buf = new Uint8Array(await blob.arrayBuffer());
    return { size: buf.length, magic: `${buf[0]},${buf[1]},${buf[2]},${buf[3]}`, count: entries.length };
  }
};

// Boot
loadPreset("white-clay");

})(window.TrueScale = window.TrueScale || {});
