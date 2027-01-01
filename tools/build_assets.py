#!/usr/bin/env python3
"""Assets build: curated art -> normalized 1920x1080 frames + game-ready manifest.

research/bases/<long_id>.png  ->  assets/frames/<short_id>.png
Blurry-fill padding for anything that is not 16:9, so no head gets cropped off.
"""
import json, pathlib, subprocess, sys

W, H = 1920, 1080
BASES = pathlib.Path("research/bases")
FRAMES = pathlib.Path("assets/frames")
MANIFEST = pathlib.Path("assets/manifest.json")
SCENE = pathlib.Path("assets/scene_stream.json")

CURATED = [
    "s01_BEAT1_SHY_HOODIE", "s02_BEAT2_HUG_KNEES", "s03_BEAT3_HEM_DOWN", "s07_BEAT4_HOODIE_OFF_SHOULDER", "s10_BEAT5_LEGS_TO_CAMERA", "u01_BEAT6_LEGS_CROSSED", "u02_BEAT7_LEG_STRAIGHT_OUT", "u03_BEAT8_LEGS_UP", "x02_BEAT9_LEG_UNROLLED", "y03_BEAT10_LEGS_OVER_ARM", "k01_D2B1_BEHIND_CHAIR", "h08_BEAT_LEG_OVER_ARM", "h06_BEAT_KNEES_UP", "h07_BEAT_CHIN_ON_HAND", "h02_ROOM_ANCHOR", "h03_ROOM_POSE_B",
    "g01_ROOM_WIDE", "f01_CANON_CHARACTER",
    "d02_SOFA_SPREAD_LEGS", "b12_BACK_BARE_HIPS_SELECTED", "b08_KNEEL_SIDE_SEXY",
    "z53_STYLELOCK_REF_WIN",
]

def dims(p):
    out = subprocess.run(["identify", "-format", "%w %h", str(p)],
                         capture_output=True, text=True).stdout.split()
    try:
        return int(out[0]), int(out[1])
    except Exception:
        return 0, 0

def short(name):
    return name.split("_")[0]

def emit(src, dst):
    w, h = dims(src)
    if not w:
        return False
    if abs(w / h - 16 / 9) < 0.02:
        cmd = ["convert", str(src), "-resize", f"{W}x{H}!", dst.as_posix()]
    else:
        cmd = ["convert",
               "(", str(src), "-resize", f"{W}x{H}^", "-blur", "0x24", "-gravity", "center",
                    "-extent", f"{W}x{H}", ")",
               "(", str(src), "-resize", f"{W}x{H}", ")",
               "-gravity", "center", "-composite", dst.as_posix()]
    return subprocess.run(cmd, capture_output=True, text=True).returncode == 0

def main():
    FRAMES.mkdir(parents=True, exist_ok=True)
    beats = {}
    if SCENE.exists():
        for b in json.loads(SCENE.read_text()).get("beats", []):
            beats[pathlib.Path(b["frame"]).stem] = b

    items = []
    for name in CURATED:
        src = BASES / f"{name}.png"
        if not src.exists():
            print(f"missing {name}")
            continue
        sid = short(name)
        dst = FRAMES / f"{sid}.png"
        ok = emit(src, dst)
        w, h = dims(dst) if ok else (0, 0)
        b = beats.get(name, {})
        items.append({
            "id": sid, "source": f"research/bases/{name}.png",
            "frame": f"assets/frames/{sid}.png" if ok else None,
            "source_size": dims(src), "frame_size": [w, h],
            "is_16_9": abs(w / h - 16 / 9) < 0.02 if h else False,
            "padded": abs(dims(src)[0] / dims(src)[1] - 16 / 9) >= 0.02,
            "beat": b.get("id"), "shot": b.get("shot", ""), "line": b.get("line", ""),
            "style_ref": name.startswith("z53"),
        })

    MANIFEST.write_text(json.dumps({"resolution": [W, H], "count": len(items),
                                    "items": items}, indent=2, ensure_ascii=False))
    bad = [i["id"] for i in items if not i["is_16_9"]]
    print(f"built {len(items)} frames -> assets/frames/, manifest -> {MANIFEST}")
    print("not 16:9:", ", ".join(bad) if bad else "none")
    return 0 if not bad else 1

if __name__ == "__main__":
    sys.exit(main())
