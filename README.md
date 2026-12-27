# Lisha — Valeria stream art

## Art pipeline
    python3 tools/check_assets.py assets    # QA: sizes, duplicates
    python3 tools/build_assets.py           # curated -> assets/frames/*.png (1920x1080) + manifest
    python3 tools/fit_16x9.py               # pad/resize specific non-16:9 sources

- `research/bases/` — every accepted frame, long ids
- `assets/frames/` — game-ready 1920x1080, short ids (`d02.png`, `b12.png`)
- `assets/manifest.json` — id, source, sizes, `is_16_9`, `padded`, scene `beat`, `shot`, `line`
- `assets/scene_stream.json` — cutscene order and dialogue for `stream_night_01`

Anything not 16:9 is blurred-filled rather than cropped, so faces stay in frame.
