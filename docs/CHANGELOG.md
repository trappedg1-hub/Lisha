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

## 2026-12-27 — Vercel deploy target
- `vercel.json`: framework `vite`, `npm ci` install, `npm run build`, output `dist`, `cleanUrls`, no trailing slash.
- Response headers: `X-Robots-Tag: noindex, nofollow, noarchive` on every path (18+ page, same guard as the `<meta>` robots tag), `nosniff`, `Referrer-Policy: no-referrer`, minimal `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`.
- Caching: `/assets/*` immutable 1y (Vite content hashes), `/index.html` must-revalidate so a new build lands immediately.
- Vercel stays the second target; GitHub Pages workflow untouched. No env vars, no backend, no serverless functions.
- README: deploy section rewritten (live URL + CLI commands). STATE/ROADMAP/DECISIONS updated.
