#!/usr/bin/env node
/**
 * paint.mjs — drive the repo's own render farm.
 *
 *   node tools/gen/paint.mjs --prompt "…" [--model …] [--steps 24] [--count 2] [--out name]
 *
 * Mechanism: writes a request json into paint/queue/ and pushes it. The Paint workflow fires on
 * that path (works on any branch — workflow_dispatch needs the file on the default branch, this
 * does not), renders on the runner, and uploads an artifact we pull back with `gh run download`.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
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
  init: '',
  strength: '0.55',
  mask_box: '',
  feather: '26',
};

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function parse(argv) {
  const out = {};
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

const args = parse(process.argv.slice(2));
if (!args.prompt) {
  console.error('usage: node tools/gen/paint.mjs --prompt "…" [--model …] [--count 2] [--out name]');
  process.exit(2);
}

const stamp = Date.now();
const outName = args.out || `paint_${stamp.toString(36)}`;
const request = { ...DEFAULTS, ...args, out: outName, requested_at: new Date(stamp).toISOString() };
// the farm reads `mask_box` (snake_case); accept --mask-box from the CLI and normalise it
if (request['mask-box'] !== undefined) {
  request.mask_box = request['mask-box'];
  delete request['mask-box'];
}
if (request.init && request.strength && !request.mask_box) {
  console.warn('[paint] WARNING: img2img without --mask-box will repaint the WHOLE frame (room drift).');
}
for (const k of ['branch', 'wait', 'dest', 'out']) delete request[k];
request.out = outName;

const branch = args.branch || git(['branch', '--show-current']);
const queuePath = join('paint', 'queue', `${stamp}.json`);
mkdirSync(join('paint', 'queue'), { recursive: true });
writeFileSync(queuePath, `${JSON.stringify(request, null, 2)}\n`);

console.log(`[paint] request → ${queuePath} (artifact ${outName})`);
git(['add', queuePath]);
git(['commit', '-q', '-m', `paint: request ${outName}`]);
git(['push', '-q', 'origin', branch]);
const head = git(['rev-parse', 'HEAD']);
console.log(`[paint] pushed ${head.slice(0, 7)} on ${branch}`);

const repo = gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner']).trim();
let runId = null;
for (let attempt = 0; attempt < 20 && !runId; attempt += 1) {
  // not --workflow: an unregistered (branch-only) workflow 404s on that endpoint
  const list = JSON.parse(
    gh(['run', 'list', '--limit', '20', '--json', 'databaseId,headSha,status,workflowName'])
  );
  const hit = list.find((r) => r.headSha === head && r.workflowName === 'Paint');
  if (hit) runId = hit.databaseId;
  else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
}
if (!runId) {
  console.error('[paint] pushed the request but no run appeared — check Actions is enabled');
  process.exit(1);
}
console.log(`[paint] run https://github.com/${repo}/actions/runs/${runId}`);

if (args.wait === false) process.exit(0);

const dest = args.dest || join('public', 'art', 'hot', '_raw', outName);
let status = 'queued';
let conclusion = null;
const started = Date.now();
while (status !== 'completed') {
  const view = JSON.parse(gh(['run', 'view', String(runId), '--json', 'status,conclusion']));
  status = view.status;
  conclusion = view.conclusion;
  console.log(`[paint] ${status}${conclusion ? ` / ${conclusion}` : ''} (${((Date.now() - started) / 60000).toFixed(1)}m)`);
  if (status !== 'completed') Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20000);
}

if (conclusion !== 'success') {
  console.error(`[paint] ${conclusion} — gh run view ${runId} --log-failed`);
  process.exit(1);
}

// Frames come back through git: the runner commits them to paint/out/<out>/ before it exits.
try {
  git(['pull', '--rebase', '--autostash', 'origin', branch]);
} catch (err) {
  console.error('[paint] pull failed, frames may still be on the remote:', String(err.stderr || err));
}
const fromGit = join('paint', 'out', outName);
if (existsSync(fromGit)) {
  mkdirSync(dest, { recursive: true });
  for (const f of readdirSync(fromGit)) {
    execFileSync('cp', [join(fromGit, f), join(dest, f)]);
  }
}
const files = existsSync(dest) ? readdirSync(dest) : [];
console.log(`[paint] ${files.length} file(s) in ${dest}`);
for (const f of files) console.log(`  ${join(dest, f)}`);
console.log(`[paint] promote: node tools/gen/promote.mjs ${dest}`);
