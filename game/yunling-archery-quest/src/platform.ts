const memoryFallback = new Map<string, string>();

export interface LifetimeSave {
  schemaVersion: number;
  bestScore: number;
  victories: number;
  muted: boolean;
}

const DEFAULT_LIFETIME: LifetimeSave = {
  schemaVersion: 1,
  bestScore: 0,
  victories: 0,
  muted: false,
};

const STORAGE_KEY = 'yunling_match3_lifetime_v1';

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memoryFallback.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Sandboxed iframe ignores localStorage safely
  }
}

export async function loadLifetimeSave(): Promise<LifetimeSave> {
  let raw: unknown = null;
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      raw = await Promise.race([
        pf.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } catch {
      raw = null;
    }
  } else {
    raw = readLocalFallback(STORAGE_KEY);
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LIFETIME };
  }
  const obj = raw as Partial<LifetimeSave>;
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
    victories: Number.isFinite(obj.victories) ? Math.max(0, Number(obj.victories)) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function saveLifetimeSave(data: LifetimeSave): Promise<void> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      await pf.set(STORAGE_KEY, data);
      return;
    } catch {
      // fall through to memory
    }
  }
  writeLocalFallback(STORAGE_KEY, data);
}

export function registerAutoSave(getSnapshot: () => LifetimeSave): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    try {
      return pf.onAutoSave(
        () => ({
          [STORAGE_KEY]: getSnapshot(),
        }),
        { intervalMs: 10000 }
      );
    } catch {
      return () => {};
    }
  }
  return () => {};
}
