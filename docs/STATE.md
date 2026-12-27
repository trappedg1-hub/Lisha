# STATE — LIVE BLUSH

- Current phase: P0 shell on `main` (PR #1 merged `d5425d1`). P1 NOT started (per owner instruction).
- Branch: `arena/db82abf1-lisha` — deploy/PDF/image-path rework (no `src/` changes): `vercel.json` headers (no middleware), `tools/check_refs.mjs` in `npm run check`, `tools/export_docs_pdf.mjs`, `docs/DEPLOY_VERCEL.md`. See CHANGELOG 2026-12-27.
- Parallel open PRs (not this branch): #2 P2 systems slice + Vercel, #3 P0.1 Vercel hardening + first-paint polish. Both carry their own `vercel.json` — land order matters; this branch's `vercel.json` is the minimal superset-compatible config (headers/cache, no `src/` churn), so it merges cleanly either order. Do not merge any of them without owner OK after preview testing.
- Vercel: project `lisha` (`prj_sxsgLOdlzV46Nd0SVxeeX4F2ibJJ`) git-linked to this repo; `main` → production (READY, `d5425d1`), branches → preview. Deployment Protection (SSO) is ON for `*.vercel.app` — dashboard-only, see `docs/DEPLOY_VERCEL.md` §3.
- Build: `npm run check` (tsc + vitest + vite build + check_refs) — must be green; CI runs it on PRs. `dist/` = `index.html` + `assets/index-<hash>.{js,css}` only (verified).
- Screenshots: `docs/screenshots/p0-mobile-390x844.png`, `docs/screenshots/p0-desktop-1280x720.png` (via `tools/screenshots.mjs`). Repo-only evidence — never referenced from runtime code (checker-enforced).
- Heroine name: neutral placeholder "Streamer-01" (HikaPon draft is NOT canon).
- Art: placeholders only. P1 split 1A → STOP → 1B → STOP → 1C → STOP.
- Addenda v1.1–v1.8: MISSING in /docs (see INDEX.md). Phase 0.5 (v1.3): UNVERIFIED.
- Git history: node_modules present in early commits (948 objects, .git ≈18 MB). No rewrite without owner OK.
- Content guardrail: Section 1 of MASTER_BRIEF is binding.
