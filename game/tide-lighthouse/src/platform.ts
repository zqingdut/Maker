import { IslandId, SaveRecord } from './types';

const SAVE_KEY = 'tidelight_records_v2';

const DEFAULT_RECORD: SaveRecord = {
  schemaVersion: 2,
  bestScore: 0,
  bestWave: 0,
  victories: 0,
  clearedIslands: [],
  islandBestScores: {},
};

const VALID_ISLANDS = new Set<IslandId>(['shoals', 'reefs', 'altar', 'abyss']);
const memoryFallback = new Map<string, unknown>();

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return memoryFallback.has(key) ? (memoryFallback.get(key) as T) : fallback;
  }
}

function writeLocalFallback<T>(key: string, value: T): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe fallback stays in memory
  }
}

function sanitizeRecord(raw: Partial<SaveRecord> | null | undefined): SaveRecord {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORD, clearedIslands: [], islandBestScores: {} };
  }
  const clearedIslands: IslandId[] = Array.isArray(raw.clearedIslands)
    ? raw.clearedIslands.filter((id): id is IslandId => VALID_ISLANDS.has(id as IslandId))
    : [];
  const islandBestScores: Partial<Record<IslandId, number>> = {};
  if (raw.islandBestScores && typeof raw.islandBestScores === 'object') {
    for (const [k, v] of Object.entries(raw.islandBestScores)) {
      if (VALID_ISLANDS.has(k as IslandId) && Number.isFinite(v)) {
        islandBestScores[k as IslandId] = Math.max(0, Math.floor(Number(v)));
      }
    }
  }
  return {
    schemaVersion: 2,
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(Number(raw.bestScore))) : 0,
    bestWave: Number.isFinite(raw.bestWave) ? Math.max(0, Math.floor(Number(raw.bestWave))) : 0,
    victories: Number.isFinite(raw.victories) ? Math.max(0, Math.floor(Number(raw.victories))) : 0,
    clearedIslands: Array.from(new Set(clearedIslands)),
    islandBestScores,
  };
}

export async function loadRecords(): Promise<SaveRecord> {
  try {
    const storage = window.pillowfort?.storage;
    const raw = storage
      ? await Promise.race([
          storage.get<Partial<SaveRecord> | null>(SAVE_KEY, null),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
        ])
      : readLocalFallback<Partial<SaveRecord> | null>(SAVE_KEY, null);
    return sanitizeRecord(raw);
  } catch {
    return sanitizeRecord(null);
  }
}

export async function saveRecords(record: SaveRecord): Promise<void> {
  const clean = sanitizeRecord(record);
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(SAVE_KEY, clean);
    } else {
      writeLocalFallback(SAVE_KEY, clean);
    }
  } catch {
    writeLocalFallback(SAVE_KEY, clean);
  }
}

export function hideTouchGamepad(): void {
  try {
    window.pillowfort?.gamepad?.setControls(null);
  } catch {
    // No-op when outside platform runtime
  }
}
