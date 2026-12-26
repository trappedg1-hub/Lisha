#!/usr/bin/env python3
"""Quick QA pass over the art folder: size, aspect ratio, duplicates."""
import hashlib, pathlib, sys
try:
    from PIL import Image
except ImportError:
    Image = None

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "assets")

def digest(p):
    return hashlib.md5(p.read_bytes()).hexdigest()[:10]

seen, rows = {}, []
for p in sorted(ROOT.glob("*.png")) + sorted(ROOT.glob("*.jpg")):
    d = digest(p)
    size = ""
    if Image:
        with Image.open(p) as im:
            size = f"{im.width}x{im.height} ({im.width/im.height:.2f})"
    dup = seen.get(d, "")
    seen[d] = p.name
    rows.append((p.name, size, f"{p.stat().st_size//1024}KB", dup))

w = max(len(r[0]) for r in rows) if rows else 4
for name, size, kb, dup in rows:
    tail = f"  == duplicate of {dup}" if dup else ""
    print(f"{name:<{w}}  {size:<18} {kb:>7}{tail}")
print(f"\n{len(rows)} files, {len(set(seen)) if rows else 0} unique")
