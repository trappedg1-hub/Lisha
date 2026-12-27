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
Vercel primary, encoded in `vercel.json` (Vite, `npm ci`, `npm run build`, output
`dist`, noindex/cache headers — no middleware, see `docs/DEPLOY_VERCEL.md`):
`main` → production, branches/PRs → preview deployments.
GitHub Pages via `.github/workflows/deploy.yml` on push to `main` kept as fallback
(same `dist/`; `base: './'` makes it valid under the `/Lisha/` subpath).
Feature branches + PRs per phase (see brief §12–13).

Note: `*.vercel.app` URLs sit behind Vercel Deployment Protection (SSO) — disable
it in the project dashboard if public preview links are wanted.

## Docs PDF (out-of-band, not deployed)
```bash
node tools/export_docs_pdf.mjs --html-only   # bundle HTML to docs/pdf/
npm i --no-save puppeteer-core @sparticuz/chromium
node tools/export_docs_pdf.mjs               # + docs/pdf/LIVE_BLUSH_docs.pdf
```

## Status
- P0: placeholder shell (age gate, tap loop, save, RU/EN, fake chat). No heroine art yet — P1 starts with canon sheet + owner approval.
