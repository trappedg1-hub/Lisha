// Pure economy functions — deterministic, unit-tested. No DOM here.
export interface GameState {
  coins: number;
  subs: number;
  viewers: number;
  hype: number; // 0..100
  shyness: number; // 100..0
  desire: number; // 0..100
  banRisk: number; // 0..100
  lifetimeEarned: number;
  tapPower: number;
  subValue: number;
  totalTaps: number;
  version: number;
}

export const SAVE_VERSION = 1;

export function initialState(): GameState {
  return {
    coins: 0,
    subs: 0,
    viewers: 12,
    hype: 0,
    shyness: 100,
    desire: 0,
    banRisk: 0,
    lifetimeEarned: 0,
    tapPower: 1,
    subValue: 0.5,
    totalTaps: 0,
    version: SAVE_VERSION,
  };
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Hype multiplier: 1x at 0, up to 2x at 100. Hype Mode (x3) handled by UI timer. */
export function hypeMultiplier(hype: number): number {
  return 1 + clamp(hype, 0, 100) / 100;
}

/** Coins earned for one tap. Viewers add a small bonus. */
export function tapReward(state: GameState): number {
  const viewerBonus = 1 + Math.min(state.viewers, 500) / 500; // up to +100%
  return state.tapPower * hypeMultiplier(state.hype) * viewerBonus;
}

export function applyTap(state: GameState): GameState {
  const reward = tapReward(state);
  return {
    ...state,
    coins: state.coins + reward,
    lifetimeEarned: state.lifetimeEarned + reward,
    hype: clamp(state.hype + 2, 0, 100),
    totalTaps: state.totalTaps + 1,
  };
}

/** Passive income per second from subs. */
export function passivePerSecond(state: GameState): number {
  return state.subs * state.subValue;
}

export function tick(state: GameState, dtSeconds: number): GameState {
  const passive = passivePerSecond(state) * dtSeconds;
  return {
    ...state,
    coins: state.coins + passive,
    lifetimeEarned: state.lifetimeEarned + passive,
    hype: clamp(state.hype - dtSeconds * 1.5, 0, 100), // decay when idle
  };
}

/** Offline progress, capped at 8h, 50% efficiency in P0 (Marketing upgrades raise it later). */
export function offlineReward(state: GameState, awaySeconds: number): { coins: number; cappedSeconds: number } {
  const capped = Math.min(Math.max(awaySeconds, 0), 8 * 3600);
  return { coins: passivePerSecond(state) * capped * 0.5, cappedSeconds: capped };
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs < 1000) return n % 1 === 0 ? String(Math.floor(n)) : n.toFixed(1);
  const units = ['K', 'M', 'B', 'T'];
  let u = -1;
  let v = abs;
  while (v >= 1000 && u < units.length - 1) {
    v /= 1000;
    u++;
  }
  return `${v.toFixed(v >= 100 ? 0 : 1)}${units[u]}`;
}
