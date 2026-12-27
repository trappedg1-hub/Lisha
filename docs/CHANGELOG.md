# Changelog — LIVE BLUSH

## 2026-12-27 — Deploy/PDF/image-path rework against the actual Vite build
- Added `vercel.json` (Vite, `npm ci`, `npm run build`, `dist`, cleanUrls): `X-Robots-Tag: noindex, nofollow, noarchive` + security headers on all paths, immutable 1y cache on hashed `/assets/*`, `must-revalidate` on `/index.html`. No middleware (see DECISIONS) and no SPA rewrite (no router).
- Added `tools/check_refs.mjs` (`npm run check:refs`, wired into `npm run check`): fails on broken local image/PDF refs and on runtime refs into repo-only `assets_source/`/`docs/screenshots/`.
- Added `tools/export_docs_pdf.mjs` (`npm run docs:pdf`): docs → `docs/pdf/LIVE_BLUSH_docs.html/.pdf`, gitignored, never deployed. Verified: valid 212 KB PDF generated.
- Fixed `.gitignore` trap: blanket `*.js` would swallow a future `middleware.js` — added `!middleware.js`; `docs/pdf/` ignored as generated output.
- Docs: new `docs/DEPLOY_VERCEL.md` (corrected middleware/PDF/deploy/image sections), README deploy section reworked (Vercel primary, Pages fallback, Deployment Protection note), QA/INDEX updated.
- Verified: `npm run check` green (tsc + vitest + build + check_refs); checker negative probe (runtime ref into `assets_source/`) correctly fails.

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
