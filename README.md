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
Live: **https://lisha-topaz.vercel.app** (Vercel project `lisha`, production branch `main`).

Two targets, same build:
- **Vercel** — `vercel.json` sets framework `vite`, `npm ci`, `npm run build`, output `dist`, plus hard noindex and immutable asset caching. Every branch push builds a preview deployment; `main` promotes to production. No build env vars needed (static site, no backend).
- **GitHub Pages** — `.github/workflows/deploy.yml` on push to `main`.

### Vercel from the CLI
```bash
npx vercel link --yes --project lisha
npx vercel deploy          # preview
npx vercel deploy --prod   # production
```
Checks still gate merges: `npm run check` runs in PR CI.

Feature branches + PRs per phase (see brief §12–13).

## Status
- P0: placeholder shell (age gate, tap loop, save, RU/EN, fake chat). No heroine art yet — P1 starts with canon sheet + owner approval.
