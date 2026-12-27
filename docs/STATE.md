# STATE — LIVE BLUSH

- Current phase: P0 complete. P0.1 (Vercel deploy target) done. P1 NOT started (per owner instruction).
- Branch: arena/ea080eec-lisha (branched from `main` @ d5425d1). PR #3 open: deploy hardening + first-paint polish, CI green.
- Open PR #2 (branch arena/1d97b029-lisha) carries the P2 systems slice + a bare vercel.json — land order matters, see PR #3 body.
- Deployment Protection: project `lisha` is on team SSO, so every `*.vercel.app` URL (preview AND production) returns the Vercel login wall to anonymous visitors. Public play requires dashboard → Settings → Deployment Protection → Vercel Authentication = Disabled, or a custom domain.
- Hosting: Vercel project `lisha` → production https://lisha-topaz.vercel.app ; GitHub Pages workflow still wired as backup.
- Deploy config: `vercel.json` (framework `vite`, `npm ci`, `npm run build`, output `dist`, noindex + cache headers). Branch pushes → preview deployments; production promotion is manual.
- Build: `npm run check` (tsc + vitest + vite build) — must be green; CI runs it on PRs.
- Screenshots: `docs/screenshots/p0-mobile-390x844.png`, `docs/screenshots/p0-desktop-1280x720.png` (via `tools/screenshots.mjs`).
- Heroine name: neutral placeholder "Streamer-01" (HikaPon draft is NOT canon).
- Art: placeholders only. P1 split 1A → STOP → 1B → STOP → 1C → STOP.
- Addenda v1.1–v1.8: MISSING in /docs (see INDEX.md). Phase 0.5 (v1.3): UNVERIFIED.
- Git history: node_modules present in early commits (948 objects, .git ≈18 MB). No rewrite without owner OK.
- Content guardrail: Section 1 of MASTER_BRIEF is binding, enforced in markup (`robots` meta) and at the edge (`X-Robots-Tag`).
