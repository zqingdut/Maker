import { describe, expect, it } from 'vitest';
import {
  findClearableSnakes,
  generateLevel,
  getBoardSpec,
  isSnakeClearable,
  verifyLevelSolvable,
} from '../src/levelGenerator';

describe('DAG Level Generator & Solvability', () => {
  it('generates valid tutorial levels 1-3 with 6x8 boards', () => {
    for (let lv = 1; lv <= 3; lv++) {
      const level = generateLevel(lv);
      expect(level.width).toBe(6);
      expect(level.height).toBe(8);
      expect(level.snakes.length).toBeGreaterThanOrEqual(4);
      expect(verifyLevelSolvable(level)).toBe(true);
      expect(findClearableSnakes(level.snakes, level.width, level.height).length).toBeGreaterThan(0);
    }
  });

  it('verifies 100% solvability across levels 1..100 and all board scales', () => {
    for (let lv = 1; lv <= 100; lv++) {
      const level = generateLevel(lv);
      const spec = getBoardSpec(lv);
      expect(level.width).toBe(spec.width);
      expect(level.height).toBe(spec.height);
      expect(level.isBoss).toBe(lv >= 4 && lv % 5 === 0);
      expect(verifyLevelSolvable(level)).toBe(true);
    }
  });

  it('provides challenging handcrafted Boss Level 5 with limited initial exits', () => {
    const lv5 = generateLevel(5);
    expect(lv5.isBoss).toBe(true);
    expect(lv5.snakes.length).toBe(9);
    const initialClear = findClearableSnakes(lv5.snakes, lv5.width, lv5.height);
    expect(initialClear.length).toBeLessThanOrEqual(2);
    expect(verifyLevelSolvable(lv5)).toBe(true);
  });

  it('introduces Frozen Snakes at Level 8 and scales through Level 10 Boss', () => {
    const lv8 = generateLevel(8);
    expect(lv8.width).toBe(8);
    expect(lv8.height).toBe(12);
    const frozen8 = lv8.snakes.filter((s) => s.iceCount > 0);
    expect(frozen8.length).toBe(1);
    expect(frozen8[0].iceCount).toBe(2);
    expect(isSnakeClearable(frozen8[0], lv8.snakes, lv8.width, lv8.height)).toBe(false);
    expect(verifyLevelSolvable(lv8)).toBe(true);

    const lv10 = generateLevel(10);
    expect(lv10.width).toBe(8);
    expect(lv10.height).toBe(12);
    expect(lv10.isBoss).toBe(true);
    expect(lv10.snakes.filter((s) => s.iceCount > 0).length).toBeGreaterThanOrEqual(2);
    expect(verifyLevelSolvable(lv10)).toBe(true);
  });

  it('introduces Keys & Locks at Level 16 and combines with Frozen Snakes at Lv 20 & 25', () => {
    const lv16 = generateLevel(16);
    expect(lv16.width).toBe(8);
    expect(lv16.height).toBe(12);
    const key16 = lv16.snakes.find((s) => s.isKey);
    const locked16 = lv16.snakes.find((s) => s.isLocked);
    expect(key16).toBeDefined();
    expect(locked16).toBeDefined();
    // Neither key (guarded behind blockers) nor locked snake is immediately clearable
    expect(isSnakeClearable(key16!, lv16.snakes, lv16.width, lv16.height)).toBe(false);
    expect(isSnakeClearable(locked16!, lv16.snakes, lv16.width, lv16.height)).toBe(false);
    expect(verifyLevelSolvable(lv16)).toBe(true);

    const lv20 = generateLevel(20);
    expect(lv20.width).toBe(10);
    expect(lv20.height).toBe(14);
    expect(lv20.isBoss).toBe(true);
    expect(lv20.snakes.some((s) => s.iceCount > 0)).toBe(true);
    expect(lv20.snakes.some((s) => s.isKey)).toBe(true);
    expect(lv20.snakes.some((s) => s.isLocked)).toBe(true);

    const lv25 = generateLevel(25);
    expect(lv25.width).toBe(10);
    expect(lv25.height).toBe(14);
    expect(lv25.snakes.some((s) => s.isKey)).toBe(true);
    expect(lv25.snakes.some((s) => s.isLocked)).toBe(true);
    expect(lv25.snakes.some((s) => s.iceCount > 0)).toBe(true);
  });

  it('introduces Mystery Box and Timed Alarm mechanics at later milestone levels', () => {
    const lv32 = generateLevel(32);
    expect(lv32.snakes.some((s) => s.isMystery)).toBe(true);

    const lv40 = generateLevel(40);
    expect(lv40.width).toBe(10);
    expect(lv40.height).toBe(14);
    expect(lv40.snakes.some((s) => s.isMystery)).toBe(true);

    const lv50 = generateLevel(50);
    expect(lv50.snakes.some((s) => s.alarmSteps !== null && s.alarmSteps > 0)).toBe(true);

    const lv60 = generateLevel(60);
    expect(lv60.width).toBe(12);
    expect(lv60.height).toBe(16);
    expect(lv60.snakes.some((s) => s.alarmSteps !== null && s.alarmSteps > 0)).toBe(true);
  });

  it('produces valid 12x16 boards at high levels without overlap', () => {
    const lv65 = generateLevel(65);
    expect(lv65.width).toBe(12);
    expect(lv65.height).toBe(16);
    expect(lv65.isBoss).toBe(true);
    expect(verifyLevelSolvable(lv65)).toBe(true);
  });
});
