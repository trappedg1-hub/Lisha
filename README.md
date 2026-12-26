# LIVE BLUSH — 18+ (fictional adults only)

Browser idle/clicker game. Ecchi / fan-service, non-explicit. All characters are fictional adults (23+).
See `docs/MASTER_BRIEF.md` for the full brief and `docs/COMPLIANCE_CHECKLIST.md` for content rules.

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
```

## Test / build
```bash
npm test
npm run build    # output in dist/
npm run check    # tsc --noEmit && vitest run && vite build (also runs in PR CI)
```

## PR screenshots
```bash
npm run preview  # serves dist/ on :4173
npm i --no-save puppeteer-core @sparticuz/chromium
node tools/screenshots.mjs   # docs/screenshots/ 390x844 + 1280x720
# sandbox note: may need LD_LIBRARY_PATH=/tmp/al2023/lib (libs from @sparticuz/chromium bin/al2023.tar.br)
```

## Deploy
GitHub Pages via `.github/workflows/deploy.yml` on push to `main`.
Feature branches + PRs per phase (see brief §12–13).

## Status
- P0: placeholder shell (age gate, tap loop, save, RU/EN, fake chat). No heroine art yet — P1 starts with canon sheet + owner approval.
- P2 systems slice (2026-12-26, placeholder art per brief §0/§13): data-driven Upgrades UI (Gear/Chat/Charm/Wardrobe/Marketing, 15 upgrades), Hype Mode x3, subs passive income reachable from taps, save export/import/reset UI, settings (fan-service level, reduce motion, streamer-safe mode, Boss key B), 60s onboarding hints, save v2 migration. Vercel project `lisha` git-linked for production-on-`main` + branch/PR previews.
