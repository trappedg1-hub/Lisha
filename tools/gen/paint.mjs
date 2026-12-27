#!/usr/bin/env node
/**
 * paint.mjs — drive the repo's own render farm.
 *
 *   node tools/gen/paint.mjs --prompt "…" [--model …] [--steps 24] [--count 2] [--out name]
 *
 * Dispatches .github/workflows/paint.yml on the current branch, waits for the run, and pulls the
 * artifact into public/art/hot/_raw/<out>/. No dependencies: git + gh + node only.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULTS = {
  model: 'stablediffusionapi/anything-v5',
  lora: '',
  negative:
    'lowres, bad anatomy, bad hands, extra digits, worst quality, low quality, jpeg artifacts, watermark, signature, text',
  steps: '24',
  guidance: '6.5',
  width: '640',
  height: '960',
  seed: '0',
  count: '1',
};

function parse(argv) {
  const out = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    if (key === 'no-wait') {
      out.wait = false;
      continue;
    }
    const val = argv[i + 1];
    if (val === undefined || val.startsWith('--')) continue;
    out[key] = val;
    i += 1;
  }
  return out;
}

const gh = (args, opts = {}) => execFileSync('gh', args, { encoding: 'utf8', ...opts });

const args = parse(process.argv.slice(2));
if (!args.prompt) {
  console.error('usage: node tools/gen/paint.mjs --prompt "…" [--model …] [--steps 24] [--count 2]');
  process.exit(2);
}

const branch = args.branch || gh(['branch', '--show-current']).trim();
const outName = args.out || `paint_${Date.now().toString(36)}`;
const dest = args.dest || join('public', 'art', 'hot', '_raw', outName);

const inputs = { ...DEFAULTS, ...args, out: outName };
delete inputs.branch;
delete inputs.out;
delete inputs.wait;
delete inputs.dest;

const fields = [];
for (const [k, v] of Object.entries(inputs)) {
  if (v === undefined || v === null) continue;
  fields.push('-f', `${k}=${v}`);
}

console.log(`[paint] dispatch ${inputs.model} → ${outName} on ${branch}`);
gh(['workflow', 'run', 'paint.yml', '--ref', branch, ...fields]);

// The dispatch endpoint returns nothing useful, so find the run we just created.
let runId = null;
for (let attempt = 0; attempt < 20 && !runId; attempt += 1) {
  const list = JSON.parse(
    gh([
      'run',
      'list',
      '--workflow',
      'paint.yml',
      '--branch',
      branch,
      '--limit',
      '10',
      '--json',
      'databaseId,createdAt,status',
    ])
  );
  const newest = list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
  if (newest) runId = newest.databaseId;
  else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
}

if (!runId) {
  console.error('[paint] could not locate the dispatched run');
  process.exit(1);
}
console.log(`[paint] run https://github.com/${gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner']).trim()}/actions/runs/${runId}`);

if (args.wait === false) process.exit(0);

let status = 'in_progress';
let conclusion = null;
const started = Date.now();
while (status !== 'completed') {
  const view = JSON.parse(gh(['run', 'view', String(runId), '--json', 'status,conclusion']));
  status = view.status;
  conclusion = view.conclusion;
  const mins = ((Date.now() - started) / 60000).toFixed(1);
  console.log(`[paint] ${status}${conclusion ? ` / ${conclusion}` : ''} (${mins}m)`);
  if (status !== 'completed') Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20000);
}

if (conclusion !== 'success') {
  console.error(`[paint] run finished as ${conclusion}; logs: gh run view ${runId} --log-failed`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
gh(['run', 'download', String(runId), '--name', outName, '--dir', dest]);
const files = existsSync(dest) ? readdirSync(dest) : [];
console.log(`[paint] ${files.length} file(s) in ${dest}`);
for (const f of files) console.log(`  ${join(dest, f)}`);
console.log(`[paint] promote: node tools/gen/promote.mjs ${dest}`);
