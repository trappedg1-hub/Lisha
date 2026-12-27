# P1A — Heroine Candidates (AWAITING APPROVAL)

Date: 2026-12-27
Status: **STOP gate — owner approval required before P1B.**
Phase rule (`docs/DECISIONS.md`, `ROADMAP.md`): P1A (3 candidates) → STOP → P1B (3 styles) → STOP → P1C (canon lock) → STOP. No mass production and no in-game wiring before canon approval.

## Compliance (Section 1 gate)

All three candidates were generated with prompts that state, verbatim in every prompt:

- fictional **23-year-old adult woman**, mature adult facial features and proportions;
- **fully clothed** (opaque hoodie / varsity jacket + t-shirt / knit cardigan + t-shirt);
- wholesome fan-service style, **non-explicit**, no text, no logos, no real people/brands.

No filter-bypass tricks were used or are permitted (`MASTER_BRIEF.md` §1: soften and log as "refused" — never bypass). No candidate is wired into the game yet; the in-game heroine remains the neutral placeholder "Streamer-01 (placeholder)".

## Candidates — left to right in the contact sheet

Contact sheet: `docs/screenshots/p1a-candidates-contact-sheet.jpg`
Sources (full size, in `assets_source/`; ~3 MB PNG each — downscale to WebP ~250 KB in the P5 pipeline per brief §3):

### A — Silver-lavender, pink hoodie
- File: `assets_source/p1a_candidate_a.png` (1145×1374)
- Long silky silver-lavender hair, hair clip, violet-pink eyes, beauty mark under left eye, oversized opaque pastel pink hoodie, glowing cat-ear headset, neon streamer room.
- Closest to the draft look in `MASTER_BRIEF.md` §2 (name still NOT canon — see DECISIONS 2026-12-22).

### B — Brown ponytail, glasses, varsity jacket
- File: `assets_source/p1a_candidate_b.png` (1145×1374)
- Dark brown low side ponytail, amber eyes, round glasses, opaque violet varsity jacket over a plain white t-shirt, over-ear headphones, microphone in frame.

### C — Coral-pink waves, cream cardigan, mug
- File: `assets_source/p1a_candidate_c.png` (1374×1145)
- Coral-pink shoulder-length wavy hair, teal eyes, light freckles, opaque cream knit cardigan over a graphic tee, cat-ear headset, holding a cat mug.

## Prompt template used (identity block)

Every P1A prompt followed this shape (see `assets_source/asset_manifest.json` for the exact per-candidate prompt):

> Modern anime/manhwa illustration, upper-body portrait of a fictional 23-year-old adult woman streamer, mature adult facial features and proportions, \<hair/eyes/markings\>, wearing \<opaque outfit\> and \<headset\>, \<setting\>, soft cel shading, neon pink/violet/cyan accents, clean lineart, fully clothed, wholesome fan-service style, non-explicit, no text, no logos.

## Next step (owner decision needed)

Reply with **A**, **B**, **C**, or "none — regenerate with notes". Only after that pick does P1B (3 styles for the chosen candidate) start. Until then: do not treat any candidate as canon, do not mass-produce poses/outfits.
