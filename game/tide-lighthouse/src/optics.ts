import { BeamSegment, GridCoord, LensItem } from './types';

export const GRID_SIZE = 7;

export const DIR_VECTORS: ReadonlyArray<{ dc: number; dr: number; angleRad: number; label: string }> = [
  { dc: 1, dr: 0, angleRad: 0, label: '东' },
  { dc: 1, dr: 1, angleRad: Math.PI * 0.25, label: '东南' },
  { dc: 0, dr: 1, angleRad: Math.PI * 0.5, label: '南' },
  { dc: -1, dr: 1, angleRad: Math.PI * 0.75, label: '西南' },
  { dc: -1, dr: 0, angleRad: Math.PI, label: '西' },
  { dc: -1, dr: -1, angleRad: -Math.PI * 0.75, label: '西北' },
  { dc: 0, dr: -1, angleRad: -Math.PI * 0.5, label: '北' },
  { dc: 1, dr: -1, angleRad: -Math.PI * 0.25, label: '东北' },
];

export interface OpticsParams {
  lighthousePos: GridCoord;
  lighthouseDir: number;
  lenses: LensItem[];
  shadowTiles: Set<string>;
  maxEnergy: number;
  baseDamageMultiplier: number;
  splitterRetention: number;
  splitterExtraBranches?: boolean;
  amplifierBoost: number;
  pierceShadowTiles: boolean;
}

export function tileKey(col: number, row: number): string {
  return `${col},${row}`;
}

export function traceLightBeams(params: OpticsParams): BeamSegment[] {
  const segments: BeamSegment[] = [];
  const lensMap = new Map<string, LensItem>();
  for (const lens of params.lenses) {
    lensMap.set(tileKey(lens.col, lens.row), lens);
  }

  interface RayJob {
    col: number;
    row: number;
    dir: number;
    energyLeft: number;
    damageMultiplier: number;
    hasFrost: boolean;
    hasBurst: boolean;
    isSplitChild: boolean;
  }

  const queue: RayJob[] = [
    {
      col: params.lighthousePos.col,
      row: params.lighthousePos.row,
      dir: ((params.lighthouseDir % 8) + 8) % 8,
      energyLeft: params.maxEnergy,
      damageMultiplier: params.baseDamageMultiplier,
      hasFrost: false,
      hasBurst: false,
      isSplitChild: false,
    },
  ];

  const visitedOutRays = new Set<string>();
  const maxSegments = 48;

  while (queue.length > 0 && segments.length < maxSegments) {
    const ray = queue.shift()!;
    const outStateKey = `${ray.col},${ray.row},${ray.dir}`;
    if (visitedOutRays.has(outStateKey)) continue;
    visitedOutRays.add(outStateKey);

    const vec = DIR_VECTORS[ray.dir];
    let c = ray.col;
    let r = ray.row;
    let currentMult = ray.damageMultiplier;
    let hitStop = false;

    while (true) {
      const nc = c + vec.dc;
      const nr = r + vec.dr;

      if (nc < 0 || nc >= GRID_SIZE || nr < 0 || nr >= GRID_SIZE) {
        // Extend slightly off-grid into dark sea for visual flair
        segments.push({
          fromCol: ray.col,
          fromRow: ray.row,
          toCol: c + vec.dc * 0.48,
          toRow: r + vec.dr * 0.48,
          dir: ray.dir,
          damageMultiplier: currentMult,
          hasFrost: ray.hasFrost,
          hasBurst: ray.hasBurst,
          energyLeft: ray.energyLeft,
          isSplitChild: ray.isSplitChild,
        });
        hitStop = true;
        break;
      }

      c = nc;
      r = nr;

      const key = tileKey(c, r);

      // Shadow tide dampens beam unless pierced
      if (params.shadowTiles.has(key) && !params.pierceShadowTiles) {
        currentMult = Math.max(0.45, currentMult * 0.62);
      }

      // Returning into Lighthouse stops ray
      if (c === params.lighthousePos.col && r === params.lighthousePos.row) {
        segments.push({
          fromCol: ray.col,
          fromRow: ray.row,
          toCol: c,
          toRow: r,
          dir: ray.dir,
          damageMultiplier: currentMult,
          hasFrost: ray.hasFrost,
          hasBurst: ray.hasBurst,
          energyLeft: ray.energyLeft,
          isSplitChild: ray.isSplitChild,
        });
        hitStop = true;
        break;
      }

      const lens = lensMap.get(key);
      if (lens) {
        segments.push({
          fromCol: ray.col,
          fromRow: ray.row,
          toCol: c,
          toRow: r,
          dir: ray.dir,
          damageMultiplier: currentMult,
          hasFrost: ray.hasFrost,
          hasBurst: ray.hasBurst,
          energyLeft: ray.energyLeft,
          isSplitChild: ray.isSplitChild,
        });

        if (ray.energyLeft > 0) {
          const nextEnergy = ray.energyLeft - 1;
          const baseDir = ((lens.dir % 8) + 8) % 8;

          if (lens.type === 'reflector') {
            queue.push({
              col: c,
              row: r,
              dir: baseDir,
              energyLeft: nextEnergy,
              damageMultiplier: currentMult,
              hasFrost: ray.hasFrost,
              hasBurst: ray.hasBurst,
              isSplitChild: ray.isSplitChild,
            });
          } else if (lens.type === 'splitter') {
            const dirs = params.splitterExtraBranches
              ? [(baseDir + 6) % 8, (baseDir + 7) % 8, baseDir, (baseDir + 1) % 8, (baseDir + 2) % 8]
              : [(baseDir + 7) % 8, baseDir, (baseDir + 1) % 8];
            for (const d of dirs) {
              queue.push({
                col: c,
                row: r,
                dir: d,
                energyLeft: nextEnergy,
                damageMultiplier: currentMult * params.splitterRetention,
                hasFrost: ray.hasFrost,
                hasBurst: ray.hasBurst,
                isSplitChild: true,
              });
            }
          } else if (lens.type === 'amplifier') {
            queue.push({
              col: c,
              row: r,
              dir: baseDir,
              energyLeft: nextEnergy,
              damageMultiplier: currentMult * params.amplifierBoost,
              hasFrost: ray.hasFrost,
              hasBurst: ray.hasBurst,
              isSplitChild: ray.isSplitChild,
            });
          } else if (lens.type === 'frost') {
            queue.push({
              col: c,
              row: r,
              dir: baseDir,
              energyLeft: nextEnergy,
              damageMultiplier: currentMult * 1.15,
              hasFrost: true,
              hasBurst: ray.hasBurst,
              isSplitChild: ray.isSplitChild,
            });
          } else if (lens.type === 'burst') {
            queue.push({
              col: c,
              row: r,
              dir: baseDir,
              energyLeft: nextEnergy,
              damageMultiplier: currentMult * 1.25,
              hasFrost: ray.hasFrost,
              hasBurst: true,
              isSplitChild: ray.isSplitChild,
            });
          }
        }

        hitStop = true;
        break;
      }
    }

    if (!hitStop) {
      segments.push({
        fromCol: ray.col,
        fromRow: ray.row,
        toCol: c,
        toRow: r,
        dir: ray.dir,
        damageMultiplier: currentMult,
        hasFrost: ray.hasFrost,
        hasBurst: ray.hasBurst,
        energyLeft: ray.energyLeft,
        isSplitChild: ray.isSplitChild,
      });
    }
  }

  return segments;
}

export function pointToSegmentDistSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-6) {
    const ex = px - x1;
    const ey = py - y1;
    return ex * ex + ey * ey;
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  const rx = px - projX;
  const ry = py - projY;
  return rx * rx + ry * ry;
}
