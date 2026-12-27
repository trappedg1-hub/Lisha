# Changelog — LIVE BLUSH

## 2026-12-27 — P1A heroine candidates (STOP gate)
- Generated 3 compliant candidates (fictional 23yo adult women, mature features, fully clothed, non-explicit): A silver-lavender/pink hoodie, B brown ponytail/glasses/varsity jacket, C coral-pink/cardigan/mug.
- Files: `assets_source/p1a_candidate_a.png` (1145×1374), `p1a_candidate_b.png` (1145×1374), `p1a_candidate_c.png` (1374×1145); prompts + status logged in `assets_source/asset_manifest.json`; contact sheet `docs/screenshots/p1a-candidates-contact-sheet.jpg`; details in `docs/P1A_CANDIDATES.md`.
- No filter-bypass: prompts were softened to Section 1 wording (opaque clothing, non-explicit) per MASTER_BRIEF §1. No candidate is canon or wired into the game yet — awaiting owner pick before P1B.
- Source PNGs are ~3 MB each; WebP ~250 KB downscale stays a P5 pipeline step (brief §3).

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
