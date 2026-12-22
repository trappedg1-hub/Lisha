import { describe, it, expect } from 'vitest';
import { initialState, applyTap, tick, offlineReward, formatNumber } from '../src/economy';
import { serialize, deserialize } from '../src/save';
describe('economy', () => {
    it('tap earns coins and hype', () => {
        const s0 = initialState();
        const s1 = applyTap(s0);
        expect(s1.coins).toBeGreaterThan(s0.coins);
        expect(s1.hype).toBeGreaterThan(s0.hype);
        expect(s1.totalTaps).toBe(1);
    });
    it('hype decays on tick', () => {
        const s = { ...initialState(), hype: 50 };
        const s2 = tick(s, 10);
        expect(s2.hype).toBeLessThan(50);
    });
    it('offline reward capped at 8h', () => {
        const s = { ...initialState(), subs: 10, subValue: 1 };
        const r = offlineReward(s, 100 * 3600);
        expect(r.cappedSeconds).toBe(8 * 3600);
        expect(r.coins).toBe(10 * 8 * 3600 * 0.5);
    });
    it('formatNumber shortens large values', () => {
        expect(formatNumber(500)).toBe('500');
        expect(formatNumber(1500)).toBe('1.5K');
        expect(formatNumber(2500000)).toBe('2.5M');
    });
    it('save round-trips', () => {
        const s = { ...initialState(), coins: 123.5, totalTaps: 7 };
        const back = deserialize(serialize(s));
        expect(back.coins).toBeCloseTo(123.5);
        expect(back.totalTaps).toBe(7);
    });
    it('corrupt save falls back to initial', () => {
        expect(deserialize('not json').coins).toBe(initialState().coins);
    });
});
