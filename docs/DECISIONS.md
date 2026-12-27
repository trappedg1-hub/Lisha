# Decisions — LIVE BLUSH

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

## 2026-12-27 — Vercel is the primary host, Pages stays as backup
- Project `lisha` (`prj_sxsgLOdlzV46Nd0SVxeeX4F2ibJJ`, team `team_cZY1Fk7Y66kaVzXepbiQyaOn`), framework preset `vite`, Node 26.x build image.
- Why: instant per-branch preview URLs give reviewable builds without merging, which is what the P1A→STOP→P1B→STOP→P1C gates need. Pages only builds `main`, so it can't show a candidate sheet before approval.
- Config lives in `vercel.json`, not in dashboard settings — one source of truth, reviewable in PRs.
- `base: './'` in `vite.config.ts` kept: relative asset paths work identically on Pages, Vercel and `file://` previews, so no host-specific base path.
- Content guard stays server-side too: `X-Robots-Tag: noindex` header in addition to the `<meta name="robots">` tag (crawlers that ignore meta still get the header).
- Production promotion is manual per phase; branch pushes only ever create previews.
