import { GameState, SAVE_VERSION, UPGRADES, initialState } from './economy';

const KEY = 'liveblush_save_v1';

export function serialize(state: GameState): string {
  return JSON.stringify({ ...state, version: SAVE_VERSION, savedAt: Date.now() });
}

export function deserialize(raw: string | null): GameState {
  if (!raw) return initialState();
  try {
    const parsed = JSON.parse(raw) as Partial<GameState> & { savedAt?: number };
    // Versioned migration: older saves are merged over current defaults, so
    // fields added after v1 (upgrades, subProgress, hypeModeUntil) fill in.
    const base = initialState();
    const merged: GameState = { ...base, ...parsed, version: SAVE_VERSION };
    // Sanitize numeric fields against the default shape
    (Object.keys(base) as (keyof GameState)[]).forEach((k) => {
      if (k === 'upgrades') return; // handled below
      const v = merged[k];
      if (typeof v !== 'number' || !Number.isFinite(v)) merged[k] = base[k] as never;
    });
    // Sanitize the upgrades record: known ids only, finite non-negative levels
    const known = new Set(UPGRADES.map((u) => u.id));
    const clean: Record<string, number> = {};
    const rawUpgrades = (parsed as { upgrades?: unknown }).upgrades;
    if (rawUpgrades && typeof rawUpgrades === 'object' && !Array.isArray(rawUpgrades)) {
      for (const [id, lv] of Object.entries(rawUpgrades as Record<string, unknown>)) {
        if (!known.has(id)) continue;
        const n = typeof lv === 'number' && Number.isFinite(lv) ? Math.floor(lv) : 0;
        if (n > 0) clean[id] = Math.min(n, UPGRADES.find((u) => u.id === id)!.maxLevel);
      }
    }
    merged.upgrades = clean;
    merged.subProgress = Math.min(Math.max(merged.subProgress, 0), 0.999999);
    return merged;
  } catch {
    return initialState();
  }
}

export function load(): GameState {
  try {
    return deserialize(localStorage.getItem(KEY));
  } catch {
    return initialState();
  }
}

export function save(state: GameState): void {
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    /* storage full/blocked — game continues in-memory */
  }
}

export function exportSave(state: GameState): string {
  return btoa(unescape(encodeURIComponent(serialize(state))));
}

export function importSave(encoded: string): GameState {
  try {
    const raw = decodeURIComponent(escape(atob(encoded.trim())));
    return deserialize(raw);
  } catch {
    return initialState();
  }
}
