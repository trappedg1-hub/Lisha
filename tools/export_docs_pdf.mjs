// Docs → single PDF bundle (out-of-band export, NOT part of the web build).
//
// Path contract (see docs/DEPLOY_VERCEL.md §PDF):
//  - `npm run build` emits only dist/index.html + dist/assets/* — docs PDFs are
//    never deployed to Vercel/GitHub Pages and are not reachable at any URL.
//  - This tool writes docs/pdf/LIVE_BLUSH_docs.html (+ .pdf with deps installed).
//    docs/pdf/ is gitignored: generated artifacts stay out of git.
//  - A PDF that IS meant to be served by the site belongs in public/ (Vite copies
//    it verbatim to dist/) and is then validated by tools/check_refs.mjs.
//
// Usage:
//   node tools/export_docs_pdf.mjs --html-only     # bundle HTML only, no deps needed
//   npm i --no-save puppeteer-core @sparticuz/chromium && node tools/export_docs_pdf.mjs
//   (sandbox note: may need LD_LIBRARY_PATH=/tmp/al2023/lib — see README)

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'docs', 'pdf');
const HTML_ONLY = process.argv.includes('--html-only');

const PREFERRED = [
  'README.md', 'ROADMAP.md', 'docs/INDEX.md', 'docs/MASTER_BRIEF.md', 'docs/STATE.md',
  'docs/DECISIONS.md', 'docs/BACKLOG.md', 'docs/CHANGELOG.md', 'docs/QA.md',
  'docs/COMPLIANCE_CHECKLIST.md', 'docs/DEPLOY_VERCEL.md', 'docs/CREDITS.md',
  'docs/fabric_rendering.md', 'docs/balance.csv',
];

function collectFiles() {
  const files = PREFERRED.filter((f) => existsSync(join(ROOT, f)));
  const extra = readdirSync(join(ROOT, 'docs'))
    .filter((n) => n.endsWith('.md') && !files.includes(`docs/${n}`))
    .sort()
    .map((n) => `docs/${n}`);
  return [...files, ...extra];
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  let out = esc(s);
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '[image: $1 — $2]');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return out;
}

// Minimal markdown subset renderer: headings, paragraphs, lists, tables,
// fenced code, blockquotes, hr. Enough for this repo's docs; no deps.
function renderMd(md) {
  const lines = md.split('\n');
  const html = [];
  let i = 0;
  const isTableSep = (l) => /^\s*\|?[\s:|-]+\|?\s*$/.test(l) && l.includes('-');
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html.push(`<pre>${esc(buf.join('\n'))}</pre>`);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^#+/)[0].length;
      html.push(`<h${level}>${inline(line.replace(/^#+\s*/, ''))}</h${level}>`);
      i++;
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      html.push('<hr/>');
      i++;
    } else if (/^\s*\|/.test(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      html.push(
        `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>` +
        `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
      );
    } else if (/^\s*[-*]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s*/, ''));
      html.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
    } else if (/^\s*\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s*/, ''));
      html.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`);
    } else if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      html.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
    } else if (/^\s*$/.test(line)) {
      i++;
    } else {
      const buf = [line];
      i++;
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,6}\s|```|\s*[-*]\s|\s*\d+\.\s|\s*>|\s*\|)/.test(lines[i])) buf.push(lines[i++]);
      html.push(`<p>${inline(buf.join(' '))}</p>`);
    }
  }
  return html.join('\n');
}

const files = collectFiles();
const sections = files.map((f) => {
  const text = readFileSync(join(ROOT, f), 'utf8');
  const body = f.endsWith('.csv') ? `<pre>${esc(text)}</pre>` : renderMd(text);
  return `<section data-source="${esc(f)}">${body}</section>`;
});

const doc = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<title>LIVE BLUSH — docs bundle</title>
<style>
  body { font-family: Rubik, system-ui, sans-serif; color: #1a1426; max-width: 820px; margin: 24px auto; padding: 0 16px; line-height: 1.5; }
  h1 { font-size: 24px; } h2 { font-size: 19px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
  code { background: #f3eefc; padding: 1px 5px; border-radius: 4px; font-size: .92em; }
  pre { background: #171221; color: #f5f0ff; padding: 12px; border-radius: 8px; overflow-x: auto; font-size: 12px; }
  pre code { background: transparent; padding: 0; }
  table { border-collapse: collapse; margin: 12px 0; font-size: 14px; }
  th, td { border: 1px solid #ccc; padding: 5px 9px; text-align: left; }
  section { page-break-before: always; } section:first-of-type { page-break-before: avoid; }
  blockquote { border-left: 3px solid #ff5da2; margin-left: 0; padding-left: 12px; color: #444; }
</style></head><body>
<h1>LIVE BLUSH — documentation bundle</h1>
<p>Sources: ${files.map(esc).join(', ')}</p>
${sections.join('\n')}
</body></html>`;

mkdirSync(OUT_DIR, { recursive: true });
const htmlPath = join(OUT_DIR, 'LIVE_BLUSH_docs.html');
writeFileSync(htmlPath, doc);
console.log(`wrote ${htmlPath} (${files.length} source files)`);

if (HTML_ONLY) process.exit(0);

let puppeteer, chromium;
try {
  puppeteer = (await import('puppeteer-core')).default;
  chromium = (await import('@sparticuz/chromium')).default;
} catch {
  console.error('PDF deps missing. Install like tools/screenshots.mjs: npm i --no-save puppeteer-core @sparticuz/chromium');
  console.error('HTML bundle was still written. Re-run without --html-only once deps are installed.');
  process.exit(1);
}

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(doc, { waitUntil: 'networkidle0' });
  const pdfPath = join(OUT_DIR, 'LIVE_BLUSH_docs.pdf');
  await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  console.log(`wrote ${pdfPath}`);
} finally {
  await browser.close();
}
