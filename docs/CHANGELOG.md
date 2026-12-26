# Changelog — LIVE BLUSH

## 2026-12-22 — Phase 0 (placeholder shell)
- Repo structure, Vite+TS scaffold, GitHub Pages CI.
- Age gate (18+), noindex meta, tap-to-earn core loop, coins/hype, localStorage save, RU/EN toggle, fake chat placeholder, tab bar placeholders.
- Docs: MASTER_BRIEF, STATE, COMPLIANCE_CHECKLIST, fabric_rendering (material-rendering reference for anime illustration, non-explicit).
- Tests: economy + save migration (Vitest).
- No heroine art generated (per brief, art starts P1). Placeholder silhouette only.

## 2026-12-22 — Owner conditional-acceptance items (1–6)
- INDEX.md created: priority Section 1 > OPERATING_PROTOCOL > newer addendum > older addendum > MASTER_BRIEF; ADDENDA v1.1–v1.8 listed MISSING.
- HikaPon draft removed from code/UI → neutral placeholder "Streamer-01"; P1 split 1A→STOP→1B→STOP→1C→STOP recorded.
- v1.4 gaps added: DECISIONS.md, BACKLOG.md, `npm run check`, PR CI (`.github/workflows/check.yml`).
- node_modules in history reported (948 objects, .git ≈18 MB); NO history rewrite without owner OK.
- PR to main opened with 390x844 + 1280x720 screenshots and `npm run check` output.
- Image pipeline smoke test on a neutral mug: generation + reference-edit; edit quality degradation confirmed and logged (see DECISIONS.md).

## 2026-12-26 — P2 systems slice + Vercel (branch arena/1d97b029-lisha)
- Economy: data-driven upgrades (`UPGRADES` in `src/economy.ts`): Gear/Chat/Charm/Wardrobe/Marketing × 3 = 15 defs, cost `ceil(base × 1.15^level)`, per-level effects folded into `derivedStats()` (tap power, $/sub·s, viewers/subs per tap, hype per tap, hype decay scale). `buyUpgrade` is a no-op when unaffordable/maxed.
- Loop fix: taps now grow viewers and accumulate fractional subs (`subProgress`), so subs passive income (already in `passivePerSecond`/offline) is actually reachable — it was stuck at 0 in P0.
- Hype Mode: spend 50 hype → x3 tap income for 10s (`activateHypeMode`/`isHypeModeActive`), hype bar + button with live countdown on Stream panel.
- UI: functional tabs (Stream/Upgrades/Settings; Wardrobe/Story/Gallery/Shop stay phase-gated toasts), upgrades shop with derived-stat summary and affordability states, settings panel — fan-service level (Mild/Normal/Spicy: hype/tap + chat pool, Section-1-safe), reduce motion, streamer-safe palette, Boss key (B / Esc), language; save tools (export → textarea+clipboard, validated import, two-tap reset); 60s onboarding hints (tap → first purchase → Hype Mode, dismissible, persisted).
- Save v2: `upgrades`, `subProgress`, `hypeModeUntil`; v1 saves migrate over defaults; unknown ids / corrupt levels sanitized, levels clamped to caps.
- Bug fix: P0 re-rendered the game on every language toggle without clearing intervals (duplicated ticks/chats) — loops are now singletons cleared in `renderGame`; save also fires on `visibilitychange`.
- Deploy: Vercel project `lisha` git-linked to this repo + `vercel.json` (Vite, `npm ci`, build `npm run build`, output `dist`, SPA fallback rewrite, nosniff/referrer headers). `main` → production, branches/PRs → previews. GitHub Pages workflow retained as fallback. `.vercel/` gitignored.
- Tests: `tests/p2.test.ts` (14) — cost curve, buy/no-op/max, derived effects, audience growth, hype-mode window/mult, save v2 migration + sanitization, export/import round-trip. `npm run check` green (20 tests).
- Still gated: P1 heroine art (1A/1B/1C STOPs), addenda v1.1–v1.8 missing, Phase 0.5 (v1.3) UNVERIFIED. No merge to `main` without explicit owner confirmation.
