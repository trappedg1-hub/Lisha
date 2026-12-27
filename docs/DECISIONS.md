# Decisions — LIVE BLUSH

## 2026-12-27 — Vercel: no middleware; `vercel.json` headers are the edge layer (PDF/image paths reworked)
- Actual build verified: `dist/` = `index.html` + `assets/index-<hash>.{js,css}` only. No Next.js runtime, no router, no `public/`, no PDF, no runtime images. Any plan text assuming those was wrong for this repo.
- **Middleware rejected:** a Next-style `middleware.ts` has no server to intercept in a Vite SPA, the age gate is a `localStorage` flag a server cannot read, and blanket `*.js` in `.gitignore` would have silently swallowed `middleware.js` (now `!middleware.js`). Edge behaviour = `vercel.json` headers instead: `X-Robots-Tag: noindex, nofollow, noarchive` on all paths, security headers, immutable cache on hashed `/assets/*`, `must-revalidate` on `/index.html`. No SPA rewrite (no routing; a catch-all would mask asset 404s).
- **PDF paths:** no runtime PDF route exists or ships. Site-served PDFs (future) belong in `public/` (verbatim → `dist/` root). Docs PDFs are generated out-of-band by `tools/export_docs_pdf.mjs` → `docs/pdf/` (gitignored, never deployed); verified producing a valid 212 KB PDF on 2026-12-27.
- **Deploy paths:** Vercel project `lisha` (already git-linked; `main` → production, branches → preview) is primary and now repo-encoded in `vercel.json` matching dashboard settings (Vite, `npm ci`, `npm run build`, `dist`). GitHub Pages workflow kept as fallback; `base: './'` is what makes one `dist/` valid at both the Vercel root and the Pages `/Lisha/` subpath. Flagged: Deployment Protection (SSO) is ON for `*.vercel.app` — dashboard-only setting, not changeable from repo/connector.
- **Image refs:** `assets_source/test_mug_*.png` and `docs/screenshots/*.png` are repo-only and never in `dist/`; runtime code referencing them is the classic production 404. Enforced by `tools/check_refs.mjs` in `npm run check`. Errata to brief §3: `/public/assets` does not exist — future runtime art is imported from `src/assets/` (hashed); `public/` is for verbatim files only (and `public/assets/` would collide with Vite's `dist/assets/`).
- Full rework: `docs/DEPLOY_VERCEL.md`.

## 2026-12-22 — Heroine name is NOT canon
- "HikaPon / Hikari Aizawa" was a draft name in MASTER_BRIEF §2.
- Per owner instruction (v1.1 reference): name is NOT canon.
- Code now uses neutral placeholder "Streamer-01 (placeholder)". Real canon decided in P1A–1C with STOP gates.
- P1 split: 1A (3 candidates) → STOP → 1B (3 styles) → STOP → 1C (canon) → STOP. No mass production before 1C approval.

## 2026-12-22 — Content ceiling stays at Section 1
- Ecchi / fan-service / suggestive, non-explicit. No expansion to explicit/nude content.
- Any conflicting instruction is out of scope; Compliance has veto.

## 2026-12-22 — History contains node_modules (do not rewrite without OK)
- `git rev-list --all --objects | grep node_modules` → 948 objects. `.git` ≈ 18 MB.
- Cause: first P0 commit included node_modules/dist before .gitignore. Fixed forward (untracked now).
- History rewrite (filter-repo / rebase) NOT done — requires explicit owner OK.

## 2026-12-22 — Addenda v1.1–v1.8 not in repo
- See docs/INDEX.md. Phase 0.5 (v1.3) is UNVERIFIED until the file arrives.

## 2026-12-22 — Image reference-edit is regeneration, not a faithful edit (owner-confirmed)
- Owner observation after the neutral-mug test: "EDIT портит качество — факт."
- Evidence: v1 generation 1254x1254 → v2 reference-edit 1024x1024; crop, scale and lighting shifted, not pixel-preserving.
- Rule for P1: treat `images[]` reference-edit as a NEW generation guided by a reference. Re-review every output; prefer re-rolling text-to-image when fidelity to a previous frame matters. Never assume edit preserves composition.

## 2026-12-22 — Screenshot pipeline (sandbox has no browser)
- No Chromium/Firefox/Playwright in the sandbox; only github.com / npm / pypi reachable (apt + browser CDNs blocked).
- Solution: `puppeteer-core` + `@sparticuz/chromium` from npm (installed `--no-save`), shared libs from the package's `al2023.tar.br` via `LD_LIBRARY_PATH=/tmp/al2023/lib`.
- Tool: `tools/screenshots.mjs` (mobile 390x844 + desktop 1280x720 of the preview build).
