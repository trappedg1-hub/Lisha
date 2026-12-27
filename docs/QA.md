# QA Checklist — LIVE BLUSH

## Smoke (every phase)
- [ ] Age gate shows on fresh profile; Enter requires checkbox.
- [ ] Tap heroine → coins increase, floater shows, no console errors.
- [ ] Reload → progress persists (localStorage).
- [ ] RU/EN toggle switches all visible strings.
- [ ] Mobile portrait 360px: no horizontal scroll, tap targets ≥44px.
- [ ] `npm test` green, `npm run build` green.
- [ ] Vercel preview of the branch renders the age gate; `curl -sI <url>` shows `x-robots-tag: noindex`.

## Content (Compliance)
- [ ] Run docs/COMPLIANCE_CHECKLIST.md.
