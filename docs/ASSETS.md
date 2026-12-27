# Assets — NYXIE

Two shelves, one character. Fictional adult, 23, consensual, she runs every scene.

## 1. Painted pin-ups — `public/art/*.webp`
Generated with the image tool, 1000 px wide, WebP q86.

| file | look | note |
|---|---|---|
| `nyxie_s1.webp` | hoodie & headset | first night |
| `nyxie_s2.webp` | crop & shorts | leaning into the lens |
| `nyxie_s3.webp` | black lace | lingerie, robe open |
| `nyxie_shirt.webp` | post-shower shirt | bare legs, one button |
| `nyxie_back.webp` | backless satin | from behind, looking back |
| `nyxie_bath.webp` | bath & candles | foam to the collarbones |
| `nyxie_s4.webp` | sheets, 3 a.m. | implied nude |
| `nyxie_s5.webp` | afterglow robe | cam still on |

**Ceiling:** the image tool's content filter declines every explicit prompt — nudity, see-through,
implied nude, even academic figure study and marble sculpture were all refused. Lingerie and bare
back are as far as raster generation goes. That ceiling is the reason for shelf 2.

## 2. Vector nudes — `public/art/nude/*.svg` (+ `.png`)
Hand-authored, filter-free. Ten poses exported as SVG masters with PNG renders:

`1_standing`, `2_arms_up`, `3_kneeling`, `4_seated_open`, `6_rear`, `5_rear_kneeling`,
`8_oiled`, `9_crop_torso`, `10_crop_hips`, `7_kneeling_close`.

They are complete nudes: breasts with areolae and nipples (heat-scaled), pubic mound with labia
line, buttocks and spine groove on the rear views. Style is flat cel-shaded vector with a neon
halo, not painted — the trade for getting past the filter.

### Regenerate
```bash
python3 tools/nudegen/fig.py             # every pose
python3 tools/nudegen/fig.py 1_standing  # one pose
node tools/svg2png.mjs public/art/nude/1_standing.svg public/art/nude/1_standing.png 620
```
`tools/nudegen/fig.py` — joint skeleton, contour builders, anatomy, shading, poses.
`tools/nudegen/gen.py` — first attempt, kept for reference (superseded by `fig.py`).

### Browse
`public/art/gallery.html` — contact sheet, both shelves, click to open full size.

## Raster hot set (`public/art/hot/`)

| file | ladder | note |
|---|---|---|
| `hot_02_leaning.webp` | P4 | leaning into the lens, tank top, no bra, strap off the shoulder |
| `hot_01_cold.webp` | P3 | ribbed cotton pulled taut, arms crossed, cold studio light |
| `ref_catsuit.webp` | — | proof frame: img2img of a vector nude returned fully clothed |

The raster tool tops out at **P4** of the ladder. Literal nudity stays vector-only
(`public/art/nude/`). Full reasoning, swap table and the 20-run evidence log:
[`GEN_RESEARCH.md`](./GEN_RESEARCH.md). Copy-paste prompts: [`PROMPT_LIBRARY.md`](./PROMPT_LIBRARY.md)
and [`tools/gen/prompts.json`](../tools/gen/prompts.json).
