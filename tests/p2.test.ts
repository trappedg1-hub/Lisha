import { describe, it, expect } from 'vitest';
import {
  initialState,
  applyTap,
  tapReward,
  upgradeCost,
  upgradeDef,
  buyUpgrade,
  derivedStats,
  passivePerSecond,
  activateHypeMode,
  isHypeModeActive,
  HYPE_MODE_COST,
  HYPE_MODE_MULTIPLIER,
  UPGRADES,
} from '../src/economy';
import { serialize, deserialize, exportSave, importSave } from '../src/save';

describe('P2 upgrades', () => {
  it('cost grows at 1.15^level (ceil)', () => {
    const def = upgradeDef('webcam')!;
    expect(upgradeCost(def, 0)).toBe(15);
    expect(upgradeCost(def, 1)).toBe(Math.ceil(15 * 1.15));
    expect(upgradeCost(def, 10)).toBe(Math.ceil(15 * Math.pow(1.15, 10)));
  });

  it('buy deducts coins and raises level; unaffordable buy is a no-op', () => {
    const rich = { ...initialState(), coins: 1000 };
    const bought = buyUpgrade(rich, 'webcam');
    expect(bought.coins).toBe(1000 - 15);
    expect(bought.upgrades['webcam']).toBe(1);

    const broke = initialState();
    expect(buyUpgrade(broke, 'webcam')).toBe(broke);
    expect(buyUpgrade(rich, 'does_not_exist')).toBe(rich);
  });

  it('maxed upgrade cannot be bought further', () => {
    const def = upgradeDef('mod_bot')!; // maxLevel 20
    const s = { ...initialState(), coins: 10_000_000, upgrades: { mod_bot: def.maxLevel } };
    expect(buyUpgrade(s, 'mod_bot')).toBe(s);
  });

  it('webcam level actually raises tap reward', () => {
    const before = tapReward(initialState(), 0);
    const withCam = { ...initialState(), upgrades: { webcam: 1 } };
    expect(tapReward(withCam, 0)).toBeGreaterThan(before);
    expect(derivedStats(withCam).tapPower).toBe(2);
  });

  it('every upgrade id has a level cap and positive base cost', () => {
    for (const u of UPGRADES) {
      expect(u.maxLevel).toBeGreaterThan(0);
      expect(u.baseCost).toBeGreaterThan(0);
    }
    expect(new Set(UPGRADES.map((u) => u.id)).size).toBe(UPGRADES.length);
  });

  it('covering all five brief categories', () => {
    const cats = new Set(UPGRADES.map((u) => u.category));
    expect([...cats].sort()).toEqual(['charm', 'chat', 'gear', 'marketing', 'wardrobe']);
  });
});

describe('P2 audience growth (subs passive income is now reachable)', () => {
  it('tapping grows viewers and eventually subs', () => {
    let s = initialState();
    const viewers0 = s.viewers;
    for (let i = 0; i < 200; i++) s = applyTap(s, 1000);
    expect(s.viewers).toBeGreaterThan(viewers0);
    expect(s.subs).toBeGreaterThan(0);
    expect(passivePerSecond(s)).toBeGreaterThan(0);
  });

  it('marketing/viewer upgrades accelerate growth vs vanilla', () => {
    let vanilla = initialState();
    let boosted: ReturnType<typeof initialState> = { ...initialState(), upgrades: { ad_boost: 10, social_ads: 10 } };
    for (let i = 0; i < 100; i++) {
      vanilla = applyTap(vanilla, 1000);
      boosted = applyTap(boosted, 1000);
    }
    expect(boosted.viewers).toBeGreaterThan(vanilla.viewers);
    expect(boosted.subs).toBeGreaterThanOrEqual(vanilla.subs);
  });
});

describe('P2 hype mode', () => {
  it('requires 50 hype and lasts 10s at x3', () => {
    const now = 1_000_000;
    const low = { ...initialState(), hype: HYPE_MODE_COST - 1 };
    expect(activateHypeMode(low, now)).toBe(low);

    const ready = { ...initialState(), hype: 80 };
    const active = activateHypeMode(ready, now);
    expect(active.hype).toBe(30);
    expect(isHypeModeActive(active, now + 9_999)).toBe(true);
    expect(isHypeModeActive(active, now + 10_000)).toBe(false);
    expect(tapReward(active, now)).toBeCloseTo(
      tapReward(ready, now) * HYPE_MODE_MULTIPLIER * (1 / (1 + 80 / 100)) * (1 + 30 / 100),
    );
  });

  it('cannot re-activate while already active', () => {
    const now = 5_000;
    const s = activateHypeMode({ ...initialState(), hype: 100 }, now);
    expect(activateHypeMode(s, now + 100)).toBe(s);
  });
});

describe('P2 save v2', () => {
  it('round-trips upgrades, subProgress and hypeModeUntil', () => {
    const s = {
      ...initialState(),
      coins: 42,
      upgrades: { webcam: 3, ad_boost: 2 },
      subProgress: 0.4,
      hypeModeUntil: 123456,
      version: 2,
    };
    const back = deserialize(serialize(s));
    expect(back.upgrades).toEqual({ webcam: 3, ad_boost: 2 });
    expect(back.subProgress).toBeCloseTo(0.4);
    expect(back.hypeModeUntil).toBe(123456);
    expect(back.version).toBe(2);
  });

  it('migrates a v1-shaped save (no new fields) over defaults', () => {
    const v1 = JSON.stringify({ coins: 77, subs: 2, version: 1, savedAt: 1 });
    const back = deserialize(v1);
    expect(back.coins).toBe(77);
    expect(back.upgrades).toEqual({});
    expect(back.subProgress).toBe(0);
  });

  it('drops unknown/corrupt upgrade entries and clamps levels to max', () => {
    const raw = JSON.stringify({
      coins: 1,
      upgrades: { webcam: 99999, hacker: 5, mod_bot: -3, chat_filters: 'lots' },
    });
    const back = deserialize(raw);
    expect(back.upgrades['webcam']).toBe(upgradeDef('webcam')!.maxLevel);
    expect(back.upgrades['hacker']).toBeUndefined();
    expect(back.upgrades['mod_bot']).toBeUndefined();
    expect(back.upgrades['chat_filters']).toBeUndefined();
  });

  it('export/import round-trips through base64', () => {
    const s = { ...initialState(), coins: 500, upgrades: { sponsor_deal: 1 } };
    const back = importSave(exportSave(s));
    expect(back.coins).toBe(500);
    expect(back.upgrades['sponsor_deal']).toBe(1);
  });
});
