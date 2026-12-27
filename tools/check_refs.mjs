// Reference checker — every local image / PDF / asset path named in source or docs
// must exist where the actual build can serve it.
//
// Why this exists: the P0 build emits ONLY dist/index.html + dist/assets/index-*.{js,css}
// (verified with `npm run build`). There is no public/ dir yet, no router, and
// assets_source/ + docs/screenshots/ are repo-only — they are never copied to dist/.
// A reference to either from runtime code (src/, index.html) ships a broken image.
//
// Rules enforced:
//  1. Every local ref (md link, src=/href=, css url(), quoted .png/.jpg/.webp/.svg/.pdf…)
//     resolves on disk: relative to the referencing file, repo-root, or (root-relative)
//     public/, dist/, or src/ for the Vite dev entry (/src/main.ts in index.html).
//  2. Runtime refs must NOT point into assets_source/ or docs/screenshots/ (repo-only).
//  3. Root-relative runtime refs must land in public/ (verbatim → dist/) or in dist/
//     itself when a build is present. A root-relative ref to a file that only exists
//     under src/assets/ is fine in dev-import form only — plain "/foo.png" URLs do
//     not resolve to src/, so they are reported unless public/ or dist/ has them.
//  4. asset_manifest.json "file" entries must exist beside the manifest.
//
// Usage: node tools/check_refs.mjs   (also wired into `npm run check` and `npm run check:refs`)
// Exit 1 on any broken ref. No dependencies — node builtins only.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXT_RE = /\.(png|jpe?g|webp|avif|svg|gif|ico|pdf)$/i;
const REF_EXT_RE = /\.(png|jpe?g|webp|avif|svg|gif|ico|pdf)(\?.*)?$/i;

let checked = 0;
const errors = [];
const seen = new Set();

function walk(dir, exts) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, exts));
    else if (exts.includes(extname(name).toLowerCase())) out.push(p);
  }
  return out;
}

function isRuntime(file) {
  const rel = relative(ROOT, file).split(sep).join('/');
  return rel.startsWith('src/') || rel === 'index.html';
}

function resolveRef(fromFile, ref) {
  const clean = ref.split('#')[0].split('?')[0];
  if (clean.startsWith('/')) {
    const path = clean.slice(1);
    const candidates = [
      join(ROOT, 'public', path), // verbatim copy -> dist/<path>
      join(ROOT, 'dist', path), // present after `vite build`
      join(ROOT, path), // dev entry e.g. /src/main.ts, or root file
    ];
    return { clean, candidates, rootRelative: true, path };
  }
  return {
    clean,
    candidates: [resolve(dirname(fromFile), clean), join(ROOT, clean)],
    rootRelative: false,
    path: clean,
  };
}

function checkRef(fromFile, rawRef) {
  const ref = rawRef.trim();
  if (!ref || /^(https?:|data:|mailto:|#|\/\/)/.test(ref)) return;
  const key = `${fromFile}::${ref}`;
  if (seen.has(key)) return; // src=/href= and quoted-string patterns overlap
  seen.add(key);
  if (ref.includes('${') || ref.includes('*') || ref.includes('<')) return; // template / docs placeholder
  // Generated output dirs are not in git (docs/pdf/ from export_docs_pdf.mjs,
  // dist/ from vite build) — naming them in docs is not a broken ref, and a
  // fresh CI checkout must not fail check:refs over a file nothing committed.
  const generatedProbe = ref.split(/[?#]/)[0].replace(/^\.\//, '').replace(/^\//, '');
  if (generatedProbe.startsWith('docs/pdf/') || generatedProbe.startsWith('dist/')) return;
  if (!REF_EXT_RE.test(ref) && !ref.startsWith('/src/')) return; // only asset refs + dev entry

  checked++;
  const relFrom = relative(ROOT, fromFile).split(sep).join('/');
  const { candidates, rootRelative, clean, path } = resolveRef(fromFile, ref);
  const hit = candidates.find((c) => existsSync(c));

  // Rule 2: runtime code must never lazy-resolve repo-only trees.
  if (isRuntime(fromFile)) {
    const probe = (rootRelative ? path : clean).replace(/^\.\//, '');
    if (probe.startsWith('assets_source/') || probe.startsWith('docs/screenshots/') || probe.includes('/assets_source/')) {
      errors.push(`${relFrom}: runtime ref "${ref}" points at a repo-only path — not present in dist/ (build emits index.html + assets/* only)`);
      return;
    }
    // Rule 3: a root-relative URL in runtime code is served from public/ (or dist/),
    // never from src/. The one allowed exception is the Vite dev entry in index.html.
    if (rootRelative && !(relFrom === 'index.html' && path.startsWith('src/'))) {
      const served = [join(ROOT, 'public', path), join(ROOT, 'dist', path)];
      if (!served.some((c) => existsSync(c))) {
        errors.push(`${relFrom}: root-relative ref "${ref}" has no file in public/ or dist/ — Vite will not serve it from src/`);
        return;
      }
    }
  }

  if (!hit) {
    errors.push(`${relFrom}: broken ref "${ref}" — looked in ${candidates.map((c) => relative(ROOT, c)).join(', ')}`);
  }
}

function scanText(file, text) {
  // This checker quotes example bad refs in its own comments — never scan itself.
  if (file.endsWith(join('tools', 'check_refs.mjs'))) return;
  const patterns = [
    /\]\(([^)\s]+)\)/g, // markdown links/images
    /(?:src|href)=["']([^"']+)["']/g, // html attributes
    /url\(\s*['"]?([^'")]+)['"]?\s*\)/g, // css url()
    // Quoted/backtick asset paths must contain a '/' — a bare basename is a
    // constructed filename (e.g. join(outDir, 'bundle.pdf')), not a ref.
    // Manifest basenames are validated separately via checkRef() below.
    /["'`]([^"'`]*\/[^"'`]+\.(?:png|jpe?g|webp|avif|svg|gif|ico|pdf))["'`]/gi,
    /`([^`]*\/[^`]*\.(?:png|jpe?g|webp|avif|svg|gif|ico|pdf))`/gi, // backtick paths in docs
  ];
  for (const re of patterns) {
    for (const m of text.matchAll(re)) checkRef(file, m[1]);
  }
}

// --- scan sources + docs -------------------------------------------------------
const textFiles = [
  join(ROOT, 'index.html'),
  join(ROOT, 'README.md'),
  join(ROOT, 'ROADMAP.md'),
  ...walk(join(ROOT, 'src'), ['.ts', '.css', '.html']),
  ...walk(join(ROOT, 'docs'), ['.md']),
  ...walk(join(ROOT, 'tools'), ['.mjs']),
].filter((f) => existsSync(f));

for (const file of textFiles) scanText(file, readFileSync(file, 'utf8'));

// --- asset manifest: file entries must exist beside the manifest --------------
const manifestPath = join(ROOT, 'assets_source', 'asset_manifest.json');
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  for (const asset of manifest.assets ?? []) {
    if (asset.file) checkRef(manifestPath, asset.file);
    if (asset.reference_input) checkRef(manifestPath, asset.reference_input);
  }
}

// --- report --------------------------------------------------------------------
if (errors.length) {
  console.error(`check_refs: ${errors.length} broken/path-invalid ref(s) (${checked} checked):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check_refs: OK — ${checked} local asset ref(s) resolve; dist has ${existsSync(join(ROOT, 'dist')) ? 'a build' : 'no build yet (run npm run build)'}.`);
