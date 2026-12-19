(function(NS){
'use strict';
// Verified Apple iPhone Hardware & Display Geometry Registry
// Sources: Apple Tech Specs (mm, px, ppi), iOS Simulator capabilities.plist (safeAreaInsets.top, displayCornerRadius)
const DEVICES = [
  {
    id: "iphone-18-pro-max",
    name: "iPhone 18 Pro Max",
    shortName: "18 Pro Max",
    year: 2026,
    diagIn: 6.9,
    ptW: 440, ptH: 956,
    pxW: 1320, pxH: 2868,
    scale: 3, ppi: 460,
    bodyW: 78.0, bodyH: 163.4, depth: 8.75,
    radiusPt: 62,
    safeTopPt: 62,
    cutoutType: "narrow-island",
    cutoutLabel: "窄灵动岛",
    cutoutW: 95, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: true
  },
  {
    id: "iphone-18-pro",
    name: "iPhone 18 Pro",
    shortName: "18 Pro",
    year: 2026,
    diagIn: 6.3,
    ptW: 402, ptH: 874,
    pxW: 1206, pxH: 2622,
    scale: 3, ppi: 460,
    bodyW: 71.9, bodyH: 150.0, depth: 8.75,
    radiusPt: 62,
    safeTopPt: 62,
    cutoutType: "narrow-island",
    cutoutLabel: "窄灵动岛",
    cutoutW: 95, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: false
  },
  {
    id: "iphone-17-pro-max",
    name: "iPhone 17 Pro Max",
    shortName: "17 Pro Max",
    year: 2025,
    diagIn: 6.9,
    ptW: 440, ptH: 956,
    pxW: 1320, pxH: 2868,
    scale: 3, ppi: 460,
    bodyW: 78.0, bodyH: 163.4, depth: 8.75,
    radiusPt: 62,
    safeTopPt: 62,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: true
  },
  {
    id: "iphone-17-pro",
    name: "iPhone 17 Pro",
    shortName: "17 Pro",
    year: 2025,
    diagIn: 6.3,
    ptW: 402, ptH: 874,
    pxW: 1206, pxH: 2622,
    scale: 3, ppi: 460,
    bodyW: 71.9, bodyH: 150.0, depth: 8.75,
    radiusPt: 62,
    safeTopPt: 62,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: true
  },
  {
    id: "iphone-air",
    name: "iPhone Air",
    shortName: "iPhone Air",
    year: 2025,
    diagIn: 6.5,
    ptW: 420, ptH: 912,
    pxW: 1260, pxH: 2736,
    scale: 3, ppi: 460,
    bodyW: 74.7, bodyH: 156.2, depth: 5.64,
    radiusPt: 62,
    safeTopPt: 68,
    cutoutType: "wide-island",
    cutoutLabel: "下移灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 20,
    hasCameraControl: true,
    batchDefault: true
  },
  {
    id: "iphone-16-pro-max",
    name: "iPhone 16 Pro Max",
    shortName: "16 Pro Max",
    year: 2024,
    diagIn: 6.9,
    ptW: 440, ptH: 956,
    pxW: 1320, pxH: 2868,
    scale: 3, ppi: 460,
    bodyW: 77.6, bodyH: 163.0, depth: 8.25,
    radiusPt: 62,
    safeTopPt: 62,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: false
  },
  {
    id: "iphone-16-pro",
    name: "iPhone 16 Pro",
    shortName: "16 Pro",
    year: 2024,
    diagIn: 6.3,
    ptW: 402, ptH: 874,
    pxW: 1206, pxH: 2622,
    scale: 3, ppi: 460,
    bodyW: 71.5, bodyH: 149.6, depth: 8.25,
    radiusPt: 55,
    safeTopPt: 62,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 14,
    hasCameraControl: true,
    batchDefault: false
  },
  {
    id: "iphone-15-pro-max",
    name: "iPhone 15 Pro Max / 16 Plus",
    shortName: "15 PM / 16+",
    year: 2023,
    diagIn: 6.7,
    ptW: 430, ptH: 932,
    pxW: 1290, pxH: 2796,
    scale: 3, ppi: 460,
    bodyW: 76.7, bodyH: 159.9, depth: 8.25,
    radiusPt: 55,
    safeTopPt: 59,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 11.33,
    hasCameraControl: false,
    batchDefault: false
  },
  {
    id: "iphone-16",
    name: "iPhone 16 / 15 / 15 Pro",
    shortName: "16 / 15",
    year: 2024,
    diagIn: 6.1,
    ptW: 393, ptH: 852,
    pxW: 1179, pxH: 2556,
    scale: 3, ppi: 460,
    bodyW: 71.6, bodyH: 147.6, depth: 7.80,
    radiusPt: 55,
    safeTopPt: 59,
    cutoutType: "wide-island",
    cutoutLabel: "灵动岛",
    cutoutW: 125, cutoutH: 37, topInsetPt: 11.33,
    hasCameraControl: true,
    batchDefault: true
  },
  {
    id: "iphone-13-mini",
    name: "iPhone 13 mini",
    shortName: "13 mini",
    year: 2021,
    diagIn: 5.4,
    ptW: 375, ptH: 812,
    pxW: 1080, pxH: 2340,
    scale: 3, ppi: 476,
    bodyW: 64.2, bodyH: 131.5, depth: 7.65,
    radiusPt: 47.33,
    safeTopPt: 50,
    cutoutType: "narrow-notch",
    cutoutLabel: "小刘海",
    cutoutW: 162, cutoutH: 34, topInsetPt: 0,
    hasCameraControl: false,
    batchDefault: true
  }
];

const FINISHES = [
  { id: "desert", name: "沙漠钛金属", frame: "#BFA68A", rimHi: "#E8D7C1", rimLo: "#6A5641" },
  { id: "natural", name: "原色钛金属", frame: "#9B9892", rimHi: "#D5D2CC", rimLo: "#52504C" },
  { id: "black", name: "黑色钛金属", frame: "#34383D", rimHi: "#5B6068", rimLo: "#121417" },
  { id: "white", name: "白色钛金属", frame: "#D6D8DC", rimHi: "#F7F8FA", rimLo: "#82868E" },
  { id: "sky", name: "天峰蓝钛金属", frame: "#6D8EB8", rimHi: "#A8C6EA", rimLo: "#2F4768" }
];

const MOCKUP_ASPECTS = [
  { id: "xhs-3-4", label: "小红书 3:4 (1440×1920)", w: 1440, h: 1920 },
  { id: "x-16-9", label: "X / 横版 16:9 (1920×1080)", w: 1920, h: 1080 },
  { id: "sq-1-1", label: "方形 1:1 (1600×1600)", w: 1600, h: 1600 },
  { id: "ig-4-5", label: "竖版 4:5 (1440×1800)", w: 1440, h: 1800 }
];

function getDevice(id) {
  return DEVICES.find(d => d.id === id) || DEVICES[0];
}

function getFinish(id) {
  return FINISHES.find(f => f.id === id) || FINISHES[0];
}

function computeGeometry(d, customOffsetYpx = 0) {
  const screenWmm = (d.pxW / d.ppi) * 25.4;
  const screenHmm = (d.pxH / d.ppi) * 25.4;
  const bezelXmm = Math.max(1.0, (d.bodyW - screenWmm) / 2);
  const bezelYmm = Math.max(1.0, (d.bodyH - screenHmm) / 2);
  const mmPerPt = screenWmm / d.ptW;
  const displayRadiusMm = d.radiusPt * mmPerPt;
  const outerRadiusMm = displayRadiusMm + bezelXmm * 0.92;
  const effectiveTopInsetPt = Math.max(0, d.topInsetPt + customOffsetYpx / d.scale);
  const cutoutWmm = d.cutoutW * mmPerPt;
  const cutoutHmm = d.cutoutH * mmPerPt;
  const topInsetMm = effectiveTopInsetPt * mmPerPt;
  return {
    screenWmm,
    screenHmm,
    bezelXmm,
    bezelYmm,
    mmPerPt,
    displayRadiusMm,
    outerRadiusMm,
    effectiveTopInsetPt,
    cutoutWmm,
    cutoutHmm,
    topInsetMm
  };
}

// Apple G2 continuous superellipse (squircle) SVG path
function squirclePath(x, y, w, h, r) {
  const cr = Math.min(r, w / 2, h / 2);
  const s = cr * 1.28;
  const k = cr * 0.56;
  const sx = Math.min(s, w / 2);
  const sy = Math.min(s, h / 2);
  return [
    `M ${x + sx} ${y}`,
    `L ${x + w - sx} ${y}`,
    `C ${x + w - sx + k} ${y} ${x + w} ${y + sy - k} ${x + w} ${y + sy}`,
    `L ${x + w} ${y + h - sy}`,
    `C ${x + w} ${y + h - sy + k} ${x + w - sx + k} ${y + h} ${x + w - sx} ${y + h}`,
    `L ${x + sx} ${y + h}`,
    `C ${x + sx - k} ${y + h} ${x} ${y + h - sy + k} ${x} ${y + h - sy}`,
    `L ${x} ${y + sy}`,
    `C ${x} ${y + sy - k} ${x + sx - k} ${y} ${x + sx} ${y}`,
    `Z`
  ].join(" ");
}

Object.assign(NS, { DEVICES, FINISHES, MOCKUP_ASPECTS, getDevice, getFinish, computeGeometry, squirclePath });
})(window.TrueScale = window.TrueScale || {});
