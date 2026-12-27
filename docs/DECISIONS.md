# Decisions — LIVE BLUSH

## 2026-12-27 — P1A candidates generated; filter bypass refused
- Owner asked about bypassing image-generator filters for explicit ("hentai") generations.
- Declined the bypass: `MASTER_BRIEF.md` §1 is binding (respect the filter; soften + log "refused", never bypass) and the content ceiling is ecchi/non-explicit.
- Instead ran P1A as specified: 3 candidates, every prompt stating fictional 23yo adult, mature features, fully clothed/opaque outfits, non-explicit. See `docs/P1A_CANDIDATES.md`.
- STOP gate holds: no candidate is canon, nothing wired into the game, no P1B until owner picks A/B/C (or asks for a regenerate).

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
