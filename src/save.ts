import { GameState, SAVE_VERSION, initialState } from './economy';

const KEY = 'liveblush_save_v1';

export function serialize(state: GameState): string {
  return JSON.stringify({ ...state, version: SAVE_VERSION, savedAt: Date.now() });
}

export function deserialize(raw: string | null): GameState {
  if (!raw) return initialState();
  try {
    const parsed = JSON.parse(raw) as Partial<GameState> & { savedAt?: number };
    // Versioned migration stub: v0/v1 → current. Unknown fields dropped.
    const base = initialState();
    const merged: GameState = { ...base, ...parsed, version: SAVE_VERSION };
    // Sanitize numbers
    (Object.keys(base) as (keyof GameState)[]).forEach((k) => {
      const v = merged[k];
      if (typeof v !== 'number' || !Number.isFinite(v)) merged[k] = base[k] as never;
    });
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
