// Upgrade catalog. Pure data — no runtime deps.
// cost(level) = baseCost * growth^level. Effects aggregate in economy.mods().

export type Category = 'gear' | 'chat' | 'charm' | 'wardrobe' | 'marketing';

export type EffectKind =
  | 'tap'
  | 'passive'
  | 'viewers'
  | 'hype'
  | 'heat'
  | 'heatDecay'
  | 'risk'
  | 'riskDecay'
  | 'global'
  | 'offline'
  | 'subRate';

export interface UpgradeDef {
  id: string;
  name: string;
  blurb: string;
  category: Category;
  baseCost: number;
  growth: number;
  maxLevel: number;
  kind: EffectKind;
  value: number;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  gear: 'Gear',
  chat: 'Chat',
  charm: 'Charm',
  wardrobe: 'Wardrobe',
  marketing: 'Marketing',
};

export const UPGRADES: UpgradeDef[] = [
  // ── GEAR ────────────────────────────────────────────────────────────────
  {
    id: 'ringLight',
    name: 'Ring Light',
    blurb: '+25% tip power per level. Start here — it pays for itself.',
    category: 'gear',
    baseCost: 15,
    growth: 1.18,
    maxLevel: 40,
    kind: 'tap',
    value: 0.25,
  },
  {
    id: 'conMic',
    name: 'Condenser Mic',
    blurb: '+18% tip power per level. Every gasp lands cleaner.',
    category: 'gear',
    baseCost: 260,
    growth: 1.20,
    maxLevel: 30,
    kind: 'tap',
    value: 0.18,
  },
  {
    id: 'fullFrame',
    name: 'Full-Frame Cam',
    blurb: '+12% all tips per level. 4K skin, no lie.',
    category: 'gear',
    baseCost: 2400,
    growth: 1.24,
    maxLevel: 25,
    kind: 'global',
    value: 0.12,
  },
  {
    id: 'softbox',
    name: 'Softbox Pair',
    blurb: 'Hype fades 20% slower per level.',
    category: 'gear',
    baseCost: 180,
    growth: 1.22,
    maxLevel: 12,
    kind: 'hype',
    value: 0.20,
  },
  {
    id: 'captureCard',
    name: 'Capture Rig',
    blurb: '+0.25 tips/sec per sub per level while you are live.',
    category: 'gear',
    baseCost: 1400,
    growth: 1.26,
    maxLevel: 20,
    kind: 'passive',
    value: 0.25,
  },

  // ── CHAT ────────────────────────────────────────────────────────────────
  {
    id: 'nightMod',
    name: 'Night Mod',
    blurb: 'Ban risk cools 45% faster per level. She keeps a level head on cam.',
    category: 'chat',
    baseCost: 120,
    growth: 1.21,
    maxLevel: 15,
    kind: 'riskDecay',
    value: 0.45,
  },
  {
    id: 'hypeBot',
    name: 'Hype Bot',
    blurb: '+10% crowd growth per level. The bot spams the right words.',
    category: 'chat',
    baseCost: 90,
    growth: 1.19,
    maxLevel: 25,
    kind: 'viewers',
    value: 0.10,
  },
  {
    id: 'clipBot',
    name: 'Clip Bot',
    blurb: '+8% crowd per level. Ten-second clips, out of context.',
    category: 'chat',
    baseCost: 420,
    growth: 1.22,
    maxLevel: 25,
    kind: 'viewers',
    value: 0.08,
  },
  {
    id: 'supaChat',
    name: 'Superchat Filter',
    blurb: '+8% all tips per level. The good requests float to the top.',
    category: 'chat',
    baseCost: 1100,
    growth: 1.23,
    maxLevel: 25,
    kind: 'global',
    value: 0.08,
  },

  // ── CHARM ───────────────────────────────────────────────────────────────
  {
    id: 'lipBalm',
    name: 'Lip Balm',
    blurb: '+12% heat per accepted dare per level. Keeps the mouth glossy.',
    category: 'charm',
    baseCost: 60,
    growth: 1.20,
    maxLevel: 20,
    kind: 'heat',
    value: 0.12,
  },
  {
    id: 'eyeContact',
    name: 'Eye Contact',
    blurb: '+22% tip power per level. She looks down the lens and does not blink.',
    category: 'charm',
    baseCost: 500,
    growth: 1.22,
    maxLevel: 25,
    kind: 'tap',
    value: 0.22,
  },
  {
    id: 'dirtyTalk',
    name: 'Dirty Talk',
    blurb: '-14% ban risk from dares per level. Says it soft, says it safe.',
    category: 'charm',
    baseCost: 700,
    growth: 1.24,
    maxLevel: 12,
    kind: 'risk',
    value: 0.14,
  },
  {
    id: 'afterglow',
    name: 'Afterglow',
    blurb: 'Heat fades 18% slower per level. She stays warm between shows.',
    category: 'charm',
    baseCost: 2600,
    growth: 1.28,
    maxLevel: 10,
    kind: 'heatDecay',
    value: 0.18,
  },

  // ── WARDROBE ────────────────────────────────────────────────────────────
  {
    id: 'laceSet',
    name: 'Lace Set',
    blurb: '+15% all tips per level. Black, thin, already half off.',
    category: 'wardrobe',
    baseCost: 200,
    growth: 1.23,
    maxLevel: 20,
    kind: 'global',
    value: 0.15,
  },
  {
    id: 'thighHighs',
    name: 'Thigh Highs',
    blurb: '+30% tip power per level. The gap does the work.',
    category: 'wardrobe',
    baseCost: 800,
    growth: 1.25,
    maxLevel: 20,
    kind: 'tap',
    value: 0.30,
  },
  {
    id: 'collar',
    name: 'Locked Collar',
    blurb: '+16% heat per accepted dare per level.',
    category: 'wardrobe',
    baseCost: 1800,
    growth: 1.27,
    maxLevel: 15,
    kind: 'heat',
    value: 0.16,
  },
  {
    id: 'plugTail',
    name: 'Plug & Tail',
    blurb: '+28% all tips per level. Full stream. Nobody sees the base.',
    category: 'wardrobe',
    baseCost: 6000,
    growth: 1.30,
    maxLevel: 15,
    kind: 'global',
    value: 0.28,
  },

  // ── MARKETING ───────────────────────────────────────────────────────────
  {
    id: 'shortClips',
    name: 'Short Clips',
    blurb: '+18% crowd cap per level. One clip hits at 3am and the room floods.',
    category: 'marketing',
    baseCost: 110,
    growth: 1.19,
    maxLevel: 30,
    kind: 'viewers',
    value: 0.18,
  },
  {
    id: 'collab',
    name: 'Collab Stream',
    blurb: '+40% crowd cap per level. She borrows someone else\'s audience.',
    category: 'marketing',
    baseCost: 1500,
    growth: 1.24,
    maxLevel: 20,
    kind: 'viewers',
    value: 0.40,
  },
  {
    id: 'newsletter',
    name: 'Private List',
    blurb: '+2% of viewers convert to subs per level.',
    category: 'marketing',
    baseCost: 900,
    growth: 1.22,
    maxLevel: 15,
    kind: 'subRate',
    value: 0.02,
  },
  {
    id: 'billboard',
    name: 'City Billboard',
    blurb: '+35% all tips per level. Her mouth, four stories tall.',
    category: 'marketing',
    baseCost: 24000,
    growth: 1.30,
    maxLevel: 15,
    kind: 'global',
    value: 0.35,
  },
];

export const UPGRADE_BY_ID: Record<string, UpgradeDef> = Object.fromEntries(
  UPGRADES.map((u) => [u.id, u]),
);

export function upgradeCost(def: UpgradeDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.growth, level));
}
