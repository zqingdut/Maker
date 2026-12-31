import { DEFAULT_SAVE, SKINS, THEMES } from './constants';
import { SaveData, SkinId, ThemeId } from './types';

const SAVE_KEY = 'snake_escape_save_v1';
const memoryFallback = new Map<string, string>();

function readLocalFallback(): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(SAVE_KEY);
    }
  } catch {
    // Sandboxed iframe denies localStorage
  }
  return memoryFallback.get(SAVE_KEY) ?? null;
}

function writeLocalFallback(json: string): void {
  memoryFallback.set(SAVE_KEY, json);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SAVE_KEY, json);
    }
  } catch {
    // Sandboxed iframe denies localStorage
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  const validTheme =
    r.selectedTheme === 'auto' || (r.selectedTheme && r.selectedTheme in THEMES)
      ? (r.selectedTheme as ThemeId | 'auto')
      : DEFAULT_SAVE.selectedTheme;
  const validSkin =
    r.selectedSkin && r.selectedSkin in SKINS ? (r.selectedSkin as SkinId) : DEFAULT_SAVE.selectedSkin;

  const props = r.props && typeof r.props === 'object' ? r.props : DEFAULT_SAVE.props;

  return {
    ...structuredClone(DEFAULT_SAVE),
    ...r,
    currentLevel: Number.isFinite(r.currentLevel) && (r.currentLevel as number) >= 1 ? Math.floor(r.currentLevel as number) : 1,
    highestLevel: Number.isFinite(r.highestLevel) && (r.highestLevel as number) >= 1 ? Math.floor(r.highestLevel as number) : 1,
    coins: Number.isFinite(r.coins) && (r.coins as number) >= 0 ? Math.floor(r.coins as number) : DEFAULT_SAVE.coins,
    selectedTheme: validTheme,
    selectedSkin: validSkin,
    props: {
      hint: Number.isFinite(props.hint) ? Math.max(0, Math.floor(props.hint)) : DEFAULT_SAVE.props.hint,
      vacuum: Number.isFinite(props.vacuum) ? Math.max(0, Math.floor(props.vacuum)) : DEFAULT_SAVE.props.vacuum,
      heal: Number.isFinite(props.heal) ? Math.max(0, Math.floor(props.heal)) : DEFAULT_SAVE.props.heal,
      scan: Number.isFinite(props.scan) ? Math.max(0, Math.floor(props.scan)) : DEFAULT_SAVE.props.scan,
    },
    bgmEnabled: typeof r.bgmEnabled === 'boolean' ? r.bgmEnabled : DEFAULT_SAVE.bgmEnabled,
    sfxEnabled: typeof r.sfxEnabled === 'boolean' ? r.sfxEnabled : DEFAULT_SAVE.sfxEnabled,
    vibrateEnabled: typeof r.vibrateEnabled === 'boolean' ? r.vibrateEnabled : DEFAULT_SAVE.vibrateEnabled,
    bestCombo: Number.isFinite(r.bestCombo) ? Math.max(0, Math.floor(r.bestCombo as number)) : 0,
    totalCleared: Number.isFinite(r.totalCleared) ? Math.max(0, Math.floor(r.totalCleared as number)) : 0,
    checkInDay: Number.isFinite(r.checkInDay) ? Math.max(0, Math.floor(r.checkInDay as number)) : 0,
    lastCheckInDate: typeof r.lastCheckInDate === 'string' ? r.lastCheckInDate : '',
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      if (raw) return sanitizeSave(raw);
    } catch {
      // Fallback below
    }
  }
  const localRaw = readLocalFallback();
  if (localRaw) {
    try {
      return sanitizeSave(JSON.parse(localRaw));
    } catch {
      // Ignore malformed JSON
    }
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(save: SaveData): Promise<void> {
  const snapshot = sanitizeSave(save);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, snapshot);
    } catch {
      // Ignore transient errors
    }
  }
  writeLocalFallback(JSON.stringify(snapshot));
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getSave()) }), {
      intervalMs: 10000,
    });
  }
  return () => {};
}

export function triggerHaptic(enabled: boolean, durationMs = 24): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore unsupported environments
  }
}
