// Pure economy functions — deterministic, unit-tested. No DOM here.
// P2 slice: data-driven upgrades (5 categories), subs/viewer growth from taps,
// Hype Mode x3. All owned effects are derived from `upgrades` levels so a
// save only stores levels, never duplicated stats.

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
  upgrades: Record<string, number>;
  subProgress: number; // fractional sub, 0..1 (carries over between taps)
  hypeModeUntil: number; // epoch ms, 0 = never activated
  version: number;
}

export const SAVE_VERSION = 2;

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
    upgrades: {},
    subProgress: 0,
    hypeModeUntil: 0,
    version: SAVE_VERSION,
  };
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Hype multiplier: 1x at 0, up to 2x at 100. Hype Mode multiplies on top. */
export function hypeMultiplier(hype: number): number {
  return 1 + clamp(hype, 0, 100) / 100;
}

// ---------------------------------------------------------------------------
// Upgrades (data-driven, brief §4.6). cost = baseCost * growth^level, ceil.
// Effects are per-level contributions to DerivedStats below.
// ---------------------------------------------------------------------------

export type UpgradeCategory = 'gear' | 'chat' | 'charm' | 'wardrobe' | 'marketing';

export interface UpgradeDef {
  id: string;
  category: UpgradeCategory;
  baseCost: number;
  growth: number;
  maxLevel: number;
  tapPower?: number; // + coins per tap, per level
  subValue?: number; // + coins/sec per sub, per level
  viewersPerTap?: number; // + viewers per tap, per level
  subsPerTap?: number; // + fractional sub per tap, per level
  hypePerTap?: number; // + hype gained per tap, per level
  hypeDecayCut?: number; // fractional reduction of hype decay, per level
}

export const UPGRADES: UpgradeDef[] = [
  // Gear — tap power
  { id: 'webcam', category: 'gear', baseCost: 15, growth: 1.15, maxLevel: 100, tapPower: 1 },
  { id: 'microphone', category: 'gear', baseCost: 60, growth: 1.15, maxLevel: 100, tapPower: 3 },
  { id: 'capture_card', category: 'gear', baseCost: 250, growth: 1.15, maxLevel: 50, tapPower: 8 },
  // Chat — keep the room healthy, grow the audience
  { id: 'mod_bot', category: 'chat', baseCost: 50, growth: 1.15, maxLevel: 20, hypeDecayCut: 0.05 },
  { id: 'emote_pack', category: 'chat', baseCost: 40, growth: 1.15, maxLevel: 100, viewersPerTap: 0.05 },
  { id: 'chat_filters', category: 'chat', baseCost: 120, growth: 1.15, maxLevel: 50, subsPerTap: 0.002 },
  // Charm — hype & presence
  { id: 'voice_training', category: 'charm', baseCost: 40, growth: 1.15, maxLevel: 50, hypePerTap: 0.2 },
  { id: 'confidence_coaching', category: 'charm', baseCost: 90, growth: 1.15, maxLevel: 20, hypePerTap: 0.3 },
  { id: 'stage_presence', category: 'charm', baseCost: 200, growth: 1.15, maxLevel: 50, subValue: 0.05 },
  // Wardrobe — placeholder bonuses until P1 canon art lands (brief §0: never block on art)
  { id: 'cozy_cardigan', category: 'wardrobe', baseCost: 100, growth: 1.15, maxLevel: 20, tapPower: 1 },
  { id: 'stage_outfit', category: 'wardrobe', baseCost: 300, growth: 1.15, maxLevel: 20, subValue: 0.1 },
  { id: 'signature_look', category: 'wardrobe', baseCost: 500, growth: 1.15, maxLevel: 20, viewersPerTap: 0.15 },
  // Marketing — audience & sponsors
  { id: 'ad_boost', category: 'marketing', baseCost: 100, growth: 1.15, maxLevel: 100, viewersPerTap: 0.1 },
  { id: 'social_ads', category: 'marketing', baseCost: 400, growth: 1.15, maxLevel: 50, subsPerTap: 0.003 },
  { id: 'sponsor_deal', category: 'marketing', baseCost: 1000, growth: 1.15, maxLevel: 50, subValue: 0.25 },
];

export const UPGRADE_CATEGORIES: UpgradeCategory[] = ['gear', 'chat', 'charm', 'wardrobe', 'marketing'];

export function upgradeDef(id: string): UpgradeDef | undefined {
  return UPGRADES.find((u) => u.id === id);
}

export function upgradeLevel(state: GameState, id: string): number {
  return state.upgrades?.[id] ?? 0;
}

export function upgradeCost(def: UpgradeDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.growth, level));
}

/** Buy one level. Returns the SAME state object when unaffordable or maxed. */
export function buyUpgrade(state: GameState, id: string): GameState {
  const def = upgradeDef(id);
  if (!def) return state;
  const level = upgradeLevel(state, id);
  if (level >= def.maxLevel) return state;
  const cost = upgradeCost(def, level);
  if (state.coins < cost) return state;
  return {
    ...state,
    coins: state.coins - cost,
    upgrades: { ...state.upgrades, [id]: level + 1 },
  };
}

export interface DerivedStats {
  tapPower: number;
  subValueBonus: number;
  viewersPerTap: number;
  subsPerTap: number;
  hypePerTap: number;
  hypeDecayScale: number; // 0.3..1, multiplies idle hype decay
}

export function derivedStats(state: GameState): DerivedStats {
  const d: DerivedStats = {
    tapPower: 1,
    subValueBonus: 0,
    viewersPerTap: 0,
    subsPerTap: 0,
    hypePerTap: 0,
    hypeDecayScale: 1,
  };
  let decayCut = 0;
  for (const def of UPGRADES) {
    const lv = upgradeLevel(state, def.id);
    if (lv <= 0) continue;
    d.tapPower += (def.tapPower ?? 0) * lv;
    d.subValueBonus += (def.subValue ?? 0) * lv;
    d.viewersPerTap += (def.viewersPerTap ?? 0) * lv;
    d.subsPerTap += (def.subsPerTap ?? 0) * lv;
    d.hypePerTap += (def.hypePerTap ?? 0) * lv;
    decayCut += (def.hypeDecayCut ?? 0) * lv;
  }
  d.hypeDecayScale = clamp(1 - decayCut, 0.3, 1);
  return d;
}

export function effectiveSubValue(state: GameState): number {
  return state.subValue + derivedStats(state).subValueBonus;
}

// ---------------------------------------------------------------------------
// Hype Mode (brief §4.2): spend 50 hype for x3 tap income for 10 seconds.
// ---------------------------------------------------------------------------

export const HYPE_MODE_COST = 50;
export const HYPE_MODE_DURATION_MS = 10_000;
export const HYPE_MODE_MULTIPLIER = 3;

export function isHypeModeActive(state: GameState, nowMs: number): boolean {
  return state.hypeModeUntil > nowMs;
}

/** Returns the SAME state object when not allowed (already active / not enough hype). */
export function activateHypeMode(state: GameState, nowMs: number): GameState {
  if (isHypeModeActive(state, nowMs) || state.hype < HYPE_MODE_COST) return state;
  return {
    ...state,
    hype: state.hype - HYPE_MODE_COST,
    hypeModeUntil: nowMs + HYPE_MODE_DURATION_MS,
  };
}

// ---------------------------------------------------------------------------
// Core loop
// ---------------------------------------------------------------------------

/** Base viewers gained per tap before upgrade bonuses (P2 pacing). */
export const BASE_VIEWERS_PER_TAP = 0.05;
/** Base fractional sub gained per tap before upgrade bonuses. */
export const BASE_SUBS_PER_TAP = 0.01;
/** Taps also convert a trickle of the current audience into subs. */
export const VIEWER_SUB_RATE = 0.0002;

export function tapReward(state: GameState, nowMs: number): number {
  const d = derivedStats(state);
  const viewerBonus = 1 + Math.min(state.viewers, 500) / 500; // up to +100%
  const mode = isHypeModeActive(state, nowMs) ? HYPE_MODE_MULTIPLIER : 1;
  return d.tapPower * hypeMultiplier(state.hype) * viewerBonus * mode;
}

/**
 * One tap. `hypeBase` is the fan-service setting's base hype/tap (UI layer),
 * defaulting to the normal setting so pure-economy callers stay simple.
 */
export function applyTap(state: GameState, nowMs: number = Date.now(), hypeBase = 2): GameState {
  const d = derivedStats(state);
  const reward = tapReward(state, nowMs);
  const viewers = state.viewers + BASE_VIEWERS_PER_TAP + d.viewersPerTap;
  let subProgress = state.subProgress + BASE_SUBS_PER_TAP + d.subsPerTap + viewers * VIEWER_SUB_RATE;
  let subs = state.subs;
  while (subProgress >= 1) {
    subProgress -= 1;
    subs += 1;
  }
  return {
    ...state,
    coins: state.coins + reward,
    lifetimeEarned: state.lifetimeEarned + reward,
    viewers,
    subs,
    subProgress,
    hype: clamp(state.hype + hypeBase + d.hypePerTap, 0, 100),
    totalTaps: state.totalTaps + 1,
  };
}

/** Passive income per second from subs. */
export function passivePerSecond(state: GameState): number {
  return state.subs * effectiveSubValue(state);
}

export function tick(state: GameState, dtSeconds: number): GameState {
  const d = derivedStats(state);
  const passive = passivePerSecond(state) * dtSeconds;
  return {
    ...state,
    coins: state.coins + passive,
    lifetimeEarned: state.lifetimeEarned + passive,
    hype: clamp(state.hype - dtSeconds * 1.5 * d.hypeDecayScale, 0, 100), // decay when idle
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
