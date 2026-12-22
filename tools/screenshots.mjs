// One-off PR screenshots: mobile 390x844 + desktop 1280x720 of the P0 shell.
// Requires: npm i --no-save puppeteer-core @sparticuz/chromium
// Usage: start `npm run preview` first, then `node tools/screenshots.mjs [baseUrl]`
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const BASE = process.argv[2] || 'http://127.0.0.1:4173/';
const OUT = [
  { file: 'docs/screenshots/p0-mobile-390x844.png', width: 390, height: 844, mobile: true },
  { file: 'docs/screenshots/p0-desktop-1280x720.png', width: 1280, height: 720, mobile: false },
];

const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: chromium.args,
  headless: true,
});

try {
  for (const shot of OUT) {
    const page = await browser.newPage();
    await page.setViewport({ width: shot.width, height: shot.height, isMobile: shot.mobile, deviceScaleFactor: 1 });
    await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 60000 });
    // Pass the 18+ gate and pin EN so both shots show the same screen.
    await page.evaluate(() => {
      localStorage.setItem('liveblush_age_verified', '1');
      localStorage.setItem('liveblush_lang', 'en');
    });
    await page.reload({ waitUntil: 'networkidle0', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 800)); // let chat tick / floaters settle
    await page.screenshot({ path: shot.file });
    console.log('saved', shot.file, `${shot.width}x${shot.height}`);
    await page.close();
  }
} finally {
  await browser.close();
}
