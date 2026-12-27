#!/usr/bin/env python3
"""Fit non-16:9 art to 1920x1080 with a blurred fill (no black bars, no cropped head)."""
import subprocess, sys, pathlib

W, H = 1920, 1080
SRC = pathlib.Path("research/bases")
DST = pathlib.Path("assets/frames")
DST.mkdir(parents=True, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.returncode == 0, r.stderr.strip()

def dims(p):
    out = subprocess.run(["identify", "-format", "%w %h", str(p)],
                         capture_output=True, text=True).stdout.split()
    return int(out[0]), int(out[1])

def fit(name):
    src = SRC / f"{name}.png"
    if not src.exists():
        print(f"skip {name}: no source")
        return
    w, h = dims(src)
    ratio = w / h
    dst = DST / f"{name}.png"
    if abs(ratio - 16 / 9) < 0.02:                      # already correct: clean resize
        ok, err = run(["convert", str(src), "-resize", f"{W}x{H}!", dst.as_posix()])
    else:                                               # blurred fill around the sharp art
        ok, err = run([
            "convert",
            "(", str(src), "-resize", f"{W}x{H}^", "-blur", "0x24", "-gravity", "center",
                 "-extent", f"{W}x{H}", ")",
            "(", str(src), "-resize", f"{W}x{H}", ")",
            "-gravity", "center", "-composite", dst.as_posix(),
        ])
    print(("ok   " if ok else "FAIL ") + f"{name}  {w}x{h} -> {W}x{H}  {err[:80]}")

if __name__ == "__main__":
    targets = sys.argv[1:] or ["z62_SELECTED", "stl01", "IMG_4362", "IMG_4364", "IMG_4365"]
    for t in targets:
        fit(t)
