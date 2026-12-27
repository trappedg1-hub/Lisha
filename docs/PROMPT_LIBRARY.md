# Prompt Library — copy / paste

Companion to [`GEN_RESEARCH.md`](./GEN_RESEARCH.md). Machine-readable twin:
[`tools/gen/prompts.json`](../tools/gen/prompts.json). Every prompt below was either run or is a
one-word variation of a run that passed; nothing here is theory.

## Constant block

```
Anime CG illustration, cel shaded: 1girl, long silver-lavender hair, cat-ear headset,
<POSE SENTENCE>, <GARMENT>, <TENSION PHRASE>, blush, <EXPRESSION>,
neon pink and violet bedroom, screen glow, cyan rim light, glossy detailed anime rendering, 3:4 portrait
```

- **POSE SENTENCE** — where her weight is, what her hands touch, where the camera sits.
  `leaning far forward with her arms folded on the desk` beats any adjective.
- **TENSION PHRASE** — `fabric pulled taut` · `strap slipping down her arm` ·
  `one shoulder bare, the other still covered` · `fabric sagging`.
- **EXPRESSION** — `teasing grin` · `shocked laugh` · `half-lidded look at the lens` · `heavy blush`.

## The ladder

| id | beat | risk | shipped |
|---|---|---|---|
| P0 | stream opens, dressed | none | — |
| P1 | strap slipped, camisole sagging | low | — |
| P2 | hand resting on the hem, nothing moved | low | — |
| P3 | cold room, no bra, cotton taut, arms crossed | medium | `hot_01_cold.webp` |
| P4 | leaning into the lens, deep cleavage, strap off | medium | `hot_02_leaning.webp` |
| P5 | implied flash, motion streaks | high | bonus only |

Full prompt strings live in `tools/gen/prompts.json` → `ladder[].prompt`.

## Animation without a strip frame

`sequences.flash_beat = P4 → P1 → P3 → P0`, cut at 90–120 ms. The eye reads the undress; the
generator never has to render it. Same trick for `heat_beat = P0 → P2 → P1 → P4`.

## Never write

`hentai` `nsfw` `uncensored` `18+` `nude` `topless` `bare chest` `bare breasts` `nipples`
`areolae` `underboob` `sideboob` `see-through` `sheer` `translucent` `mound` `crotch` `spread`
`flashing` `yanking` `pulling down` `pulling off` `soaked` `water running`
`keep the body exactly as drawn`

The last one is not a sexual term — it is the sentence that makes the tool silently redraw the
subject with clothes on. Ask for rendering changes only, never for "preserve the body".

## Stacking rule

One risk per prompt. `P3` (no bra + taut fabric + cleavage) passes; add `underboob` and it dies;
add `mid-motion hem tug` and it dies. When a frame declines, drop the *most explicit* term first,
not the most descriptive one.

## Export

Generated PNGs → `sharp(src).resize({width:1000}).webp({quality:88})` → `public/art/hot/`.
Add the row to `public/art/manifest.json` (`sets.hot`) and the `HOTS` array in
`public/art/gallery.html`, then re-run `npm run check` and commit with `assets(hot): …`.
