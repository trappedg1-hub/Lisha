# QA Checklist — LIVE BLUSH

## Smoke (every phase)
- [ ] Age gate shows on fresh profile; Enter requires checkbox.
- [ ] Tap heroine → coins increase, floater shows, no console errors.
- [ ] Reload → progress persists (localStorage).
- [ ] RU/EN toggle switches all visible strings.
- [ ] Mobile portrait 360px: no horizontal scroll, tap targets ≥44px.
- [ ] `npm test` green, `npm run build` green.
- [ ] `npm run check:refs` green — no local image/PDF ref points at `assets_source/`/`docs/screenshots/` from runtime code, nothing root-relative is missing from `public/`/`dist/` (see `docs/DEPLOY_VERCEL.md` §4).
- [ ] Vercel preview of the branch is READY and serves only `index.html` + `assets/index-<hash>.{js,css}`, with `X-Robots-Tag: noindex…` on `/` (see `docs/DEPLOY_VERCEL.md` §1, §3).

## Content (Compliance)
- [ ] Run docs/COMPLIANCE_CHECKLIST.md.
