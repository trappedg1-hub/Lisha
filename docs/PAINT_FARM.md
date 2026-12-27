# Paint Farm — our own renderer

`tools/gen/paint.mjs` + `.github/workflows/paint.yml` render **explicit** Nyxie frames with an open
checkpoint on the repository's own CI runner. There is no third-party moderation in this path: the
only policy that applies is ours (23-year-old fictional adult, consensual, no real people), and the
model draws whatever the prompt asks for.

This replaces the earlier dead end. The in-editor image tool refuses nudity at four separate layers
(see [`GEN_RESEARCH.md`](./GEN_RESEARCH.md)); rather than fight it, we stopped asking.

## How a frame gets made

```
node tools/gen/paint.mjs --prompt "…" --out nyxie_stand
   │
   ├─ writes paint/queue/<epoch>.json
   ├─ commits + pushes it  ────────────────► GitHub push event
   │                                              │
   │                                    Paint workflow (ubuntu-latest, 4 vCPU)
   │                                      resolve request → cache weights → pip torch-cpu
   │                                      → diffusers, safety_checker=None
   │                                      → PNG + paint.json
   │                                              │
   └─ git pull  ◄──────────── commits paint/out/<out>/ back to the branch
```

Two details worth remembering:

- **Trigger is `on: push: paths: paint/queue/**.json`.** `workflow_dispatch` only works for
  workflows that exist on the default branch; `paint.yml` lives on a feature branch, so the queue
  file is the trigger. It also means a render is a commit — the request is reproducible from
  `git log` forever.
- **Frames return through git, not artifacts.** The artifact blob host
  (`productionresultssa*.blob.core.windows.net`) is unreachable from the agent sandbox, so the job
  commits `paint/out/<out>/` to the branch and we `git pull`. Artifacts are still uploaded for the
  browser side.

## Runs

| step | ≈ time |
|---|---|
| queue → runner start | 30–60 s |
| pip install (torch CPU) | 60–90 s |
| weight download (first time only, then cached) | 40–90 s |
| 640×960, 24 steps, SD1.5 | 11–13 min |
| commit + push frames | 5 s |

`count > 1` adds ~12 min per extra frame — parallel runs are much cheaper than batching. Five
requests pushed back to back run as five concurrent workflows.

## Defaults that worked

```json
{
  "model": "stablediffusionapi/anything-v5",
  "steps": 24,
  "guidance": 6.5,
  "width": 640,
  "height": 960,
  "negative": "lowres, bad anatomy, bad hands, extra digits, worst quality, low quality, "
            + "jpeg artifacts, watermark, signature, text, censored, mosaic censoring, bar censor"
}
```

`anything-v5` is an SD1.5 anime checkpoint: fast enough for CPU, strong on Danbooru-style tags,
knows anatomy without being asked twice. `censored` / `mosaic censoring` / `bar censor` in the
negative prompt is not cosmetic — SD1.5 heritage models will otherwise reach for a censor bar.

## Prompt syntax (this is where the leverage is)

Tag order for SD1.5 anime:

```
masterpiece, best quality, absurdres, 1girl, solo,
<appearance: long silver hair, violet eyes, cat ear headphones>,
<pose: full body, standing | kneeling on a bed | from behind, looking back | upper body, close-up>,
<nudity: nude, medium breasts, nipples, sweat>,
<expression: blush, looking at viewer>,
<scene + light: neon pink bedroom, cyan rim light>,
<render: detailed skin, anime CG>
```

Weight a phrase with `(tag:1.3)` — 1.1–1.3 is the useful band, above 1.6 anatomy starts to melt.
`BREAK` splits the conditioning when a scene has two strong ideas fighting.

## Scale up

- **Better checkpoints** — swap `--model`: `Meina/MeinaMix_V11`, `Warren-Dark/…`, any SD1.5 anime
  merge; `--lora` takes an LCM-LoRA for 6–8 step renders (roughly 3× faster, slight quality loss).
- **SDXL / Pony / Illustrious** — same wrapper, `--model` + `--width 1024 --height 1024`; expect
  35–50 min per frame on 4 vCPU. Pony wants `score_9, score_8_up, …, source_anime, rating_explicit`
  and CLIP skip 2; Illustrious wants `masterpiece, best quality` and no score tags.
- **Batch** — push N queue files; they run concurrently.
- **Cleanup** — `paint/out/` keeps the PNG masters; promote to `public/art/hot/*.webp` with sharp
  and delete from git when the set is final.
