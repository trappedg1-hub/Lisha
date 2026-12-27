#!/usr/bin/env python3
"""Build assets/manifest.json from the curated bases: id, file, aspect, notes."""
import json, pathlib, sys
import subprocess

def size(path):
    """ImageMagick identify - no Pillow dependency in the sandbox."""
    try:
        out = subprocess.run(["identify", "-format", "%w %h", str(path)],
                             capture_output=True, text=True).stdout.split()
        return int(out[0]), int(out[1])
    except Exception:
        return 0, 0

BASES = pathlib.Path("research/bases")
OUT = pathlib.Path("assets/manifest.json")

NOTES = {
    "d02_SOFA_SPREAD_LEGS": "sofa, legs along armrest, twisted sheer dress",
    "b12_BACK_BARE_HIPS_SELECTED": "back view over shoulder, bare hips, stockings",
    "d01_ON_ALL_FOURS_SEAT": "on the seat, arched back, side breast",
    "c04_LEAN_FORWARD_STRAPS_DOWN": "desk edge, straps at elbows",
    "c03_WEBCAM_CLOSEUP_CHEST": "close webcam framing, cleavage, city bokeh",
    "b08_KNEEL_SIDE_SEXY": "kneeling sideways, hollow back",
    "b04_CAMISOLE_TRICK_WIN": "seated, bare hips and belly, sheer top",
    "b02_REF_SHEER_STRAPPY": "sheer strappy teddy, bare thighs",
    "z53_STYLELOCK_REF_WIN": "style anchor: premium 2.5D render",
}

rows = []
for p in sorted(BASES.glob("*.png")):
    w, h = size(p)
    rows.append({
        "id": p.stem,
        "file": f"research/bases/{p.name}",
        "width": w, "height": h,
        "aspect": round(w / h, 3) if h else None,
        "is_16_9": bool(h and abs(w / h - 16 / 9) < 0.06),
        "notes": NOTES.get(p.stem, ""),
    })

OUT.write_text(json.dumps({"count": len(rows), "items": rows}, indent=2))
bad = [r["id"] for r in rows if r["aspect"] and not r["is_16_9"]]
print(f"wrote {OUT} ({len(rows)} items); not 16:9 -> {', '.join(bad) if bad else 'none'}")
