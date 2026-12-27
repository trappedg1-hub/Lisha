#!/usr/bin/env python3
"""Nyxie nude set — hand-authored vector figures.

Coordinates are tuned by hand, not derived: one front silhouette, one rear
silhouette, poses made by moving joints and re-issuing the same contours.
Renders to SVG + PNG.  Run: python3 tools/nudegen/fig.py
"""

import math
import os
import subprocess
import sys

W, H = 620, 940
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "art", "nude"))

SKIN_L = "#ffeade"
SKIN = "#f3cdbe"
SKIN_S = "#d8a294"
SKIN_D = "#b57b71"
HAIR_L = "#f4eeff"
HAIR = "#cbb9ea"
HAIR_D = "#8b78b4"
LIP = "#c14e67"


def n(v):
    return f"{v:.1f}"


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])


def mul(a, k):
    return (a[0] * k, a[1] * k)


def ln(a):
    return math.hypot(a[0], a[1]) or 1e-6


def nz(a):
    return mul(a, 1 / ln(a))


def perp(a):
    return (-a[1], a[0])


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def qchain(pts, first=True):
    if not pts:
        return ""
    d = (f"M {n(pts[0][0])} {n(pts[0][1])}" if first else f"L {n(pts[0][0])} {n(pts[0][1])}")
    rest = pts[1:]
    for i in range(len(rest) - 1):
        mx = (rest[i][0] + rest[i + 1][0]) / 2
        my = (rest[i][1] + rest[i + 1][1]) / 2
        d += f" Q {n(rest[i][0])} {n(rest[i][1])} {n(mx)} {n(my)}"
    if rest:
        d += f" L {n(rest[-1][0])} {n(rest[-1][1])}"
    return d


def limb(p1, p2, w1, w2, bow=0.0, bulge=0.0, bulge_at=0.32, steps=10):
    d = sub(p2, p1)
    L = ln(d)
    ctrl = add(lerp(p1, p2, 0.5), mul(perp(nz(d)), bow * L))
    center = []
    for i in range(steps + 1):
        t = i / steps
        center.append(add(add(mul(p1, (1 - t) ** 2), mul(ctrl, 2 * (1 - t) * t)), mul(p2, t * t)))
    left, right = [], []
    for i, c in enumerate(center):
        t = i / steps
        r = w1 + (w2 - w1) * t
        if bulge:
            x = t / bulge_at if t < bulge_at else (1 - t) / max(1e-3, 1 - bulge_at)
            r += bulge * math.sin(math.pi * max(0.0, min(1.0, x))) * w1 * 1.5
        tan = sub(center[min(i + 1, steps)], center[max(i - 1, 0)])
        nn = perp(nz(tan))
        left.append(add(c, mul(nn, r)))
        right.append(add(c, mul(nn, -r)))
    out = qchain(left)
    out += f" A {n(w2)} {n(w2)} 0 0 0 {n(right[-1][0])} {n(right[-1][1])}"
    out += " " + qchain(list(reversed(right)))
    out += f" A {n(w1)} {n(w1)} 0 0 0 {n(left[0][0])} {n(left[0][1])} Z"
    return out


def grad(gid, p1, p2, stops):
    s = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{n(p1[0])}" '
            f'y1="{n(p1[1])}" x2="{n(p2[0])}" y2="{n(p2[1])}">{s}</linearGradient>')


def radial(gid, c, r, stops, fx=None, fy=None):
    s = "".join(f'<stop offset="{o}" stop-color="{col}" stop-opacity="{a}"/>' for o, col, a in stops)
    foc = ""
    if fx is not None:
        foc = f' fx="{n(fx)}" fy="{n(fy)}"'
    return (f'<radialGradient id="{gid}" gradientUnits="userSpaceOnUse" cx="{n(c[0])}" '
            f'cy="{n(c[1])}" r="{n(r)}"{foc}>{s}</radialGradient>')


# ── contour helpers ─────────────────────────────────────────────────────────
def cr(pts, close=True, tension=0.5):
    p = list(pts)
    if close:
        p = [p[-1]] + p + [p[0], p[1]]
    else:
        p = [p[0]] + p + [p[-1]]
    d = f"M {n(p[1][0])} {n(p[1][1])}"
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = add(p1, mul(sub(p2, p0), tension / 3))
        c2 = sub(p2, mul(sub(p3, p1), tension / 3))
        d += f" C {n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p2[0])} {n(p2[1])}"
    if close:
        d += " Z"
    return d


def torso_path(p):
    cx, sh = p["cx"], p["sh_y"]
    sw, ww, hw = p["sh_w"], p["waist_w"], p["hip_w"]
    hy, cy = p["hip_y"], p["crotch_y"]
    right = [
        (cx + sw * 0.44, sh - 12),
        (cx + sw * 0.90, sh + 4),
        (cx + sw * 1.01, sh + 40),
        (cx + sw * 0.86, sh + 78),
        (cx + ww * 1.20, hy - 92),
        (cx + ww * 1.06, hy - 38),
        (cx + hw * 0.98, hy - 4),
        (cx + hw * 0.92, hy + 42),
        (cx + hw * 0.36, cy - 10),
    ]
    left = [(2 * cx - x, y) for (x, y) in right]
    pts = [(cx, sh - 30)] + right + [(cx, cy + 4)] + list(reversed(left))
    return cr(pts, tension=0.42)


def breast_path(p, side):
    cx = p["cx"]
    bx = cx + side * p["bust_span"]
    by = p["bust_y"]
    r = p["bust_r"]
    pts = [
        (bx - side * r * 0.80, by - r * 0.52),
        (bx + side * r * 0.34, by - r * 0.72),
        (bx + side * r * 0.96, by - r * 0.18),
        (bx + side * r * 0.90, by + r * 0.52),
        (bx + side * r * 0.22, by + r * 0.94),
        (bx - side * r * 0.60, by + r * 0.78),
        (bx - side * r * 0.96, by + r * 0.10),
    ]
    return cr(pts, tension=0.55)


def mound_path(p):
    cx = p["cx"]
    top = p["crotch_y"] - 52
    w = p["hip_w"] * 0.40
    pts = [
        (cx - w, top),
        (cx - w * 0.86, top + 30),
        (cx - w * 0.30, top + 56),
        (cx + w * 0.30, top + 56),
        (cx + w * 0.86, top + 30),
        (cx + w, top),
    ]
    return cr(pts, tension=0.6)


def head_path(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    return cr([
        (hx - rx * 0.98, hy + ry * 0.02),
        (hx - rx * 0.90, hy - ry * 0.62),
        (hx - rx * 0.36, hy - ry * 1.00),
        (hx + rx * 0.34, hy - ry * 1.00),
        (hx + rx * 0.90, hy - ry * 0.60),
        (hx + rx * 0.98, hy + ry * 0.04),
        (hx + rx * 0.76, hy + ry * 0.58),
        (hx + rx * 0.32, hy + ry * 0.98),
        (hx - rx * 0.02, hy + ry * 1.02),
        (hx - rx * 0.36, hy + ry * 0.96),
        (hx - rx * 0.76, hy + ry * 0.54),
    ], tension=0.5)


def neck_path(p):
    cx, neck = p["cx"], p["neck"]
    hy = p["head"][1] + p["head_ry"] * 0.72
    w1, w2 = p["neck_w"], p["neck_w"] * 1.44
    return cr([
        (cx - w1, hy),
        (cx - w2, neck[1] + 30),
        (cx - w2 * 0.42, neck[1] + 38),
        (cx + w2 * 0.42, neck[1] + 38),
        (cx + w2, neck[1] + 30),
        (cx + w1, hy),
    ], tension=0.45)


def details(p, view):
    cx = p["cx"]
    g = []
    if view == "front":
        by, span, r = p["bust_y"], p["bust_span"], p["bust_r"]
        hard = p["heat"] >= 58
        for s in (-1, 1):
            bx = cx + s * span - s * r * 0.10
            g.append(f'<ellipse cx="{n(bx)}" cy="{n(by + r*0.10)}" rx="{n(r*0.92)}" ry="{n(r*0.86)}" fill="url(#gBust)" opacity="0.85"/>')
            ny = by + r * 0.26
            ar = 15.5 if hard else 13.5
            nr = 8.0 if hard else 6.4
            g.append(f'<circle cx="{n(bx)}" cy="{n(ny)}" r="{n(ar)}" fill="#bf7a72" opacity="0.92"/>')
            g.append(f'<circle cx="{n(bx)}" cy="{n(ny)}" r="{n(nr)}" fill="#a85450"/>')
            g.append(f'<circle cx="{n(bx - 2.6)}" cy="{n(ny - 2.4)}" r="2.1" fill="#e7aba1" opacity="0.85"/>')
        top = p["crotch_y"] - 52
        g.append(f'<path d="M {n(cx)} {n(top + 16)} q -5 24 0 40" fill="none" stroke="{SKIN_D}" stroke-width="2.6" opacity="0.55" stroke-linecap="round"/>')
        g.append(f'<path d="M {n(cx - 14)} {n(top + 34)} q 14 13 28 0" fill="none" stroke="#b0716a" stroke-width="2.8" opacity="0.5" stroke-linecap="round"/>')
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(top + 49)}" rx="8" ry="5" fill="#a35f5a" opacity="0.45"/>')
    else:
        hy = p["hip_y"] + 40
        g.append(f'<path d="M {n(cx)} {n(hy - 60)} q 3 {n(96)} 0 {n(120)}" fill="none" stroke="{SKIN_D}" stroke-width="3.2" opacity="0.4" stroke-linecap="round"/>')
    # clavicles / sternum / navel
    g.append(f'<path d="M {n(cx-40)} {n(p["sh_y"]+16)} q 40 16 80 0" fill="none" stroke="{SKIN_S}" stroke-width="2.6" opacity="0.45" stroke-linecap="round"/>')
    g.append(f'<path d="M {n(cx)} {n(p["sh_y"]+26)} v 26" stroke="{SKIN_S}" stroke-width="2" opacity="0.3"/>')
    g.append(f'<ellipse cx="{n(cx)}" cy="{n(p["hip_y"]-48)}" rx="3.4" ry="4.8" fill="{SKIN_D}" opacity="0.5"/>')
    for s in (-1, 1):
        g.append(
            f'<path d="M {n(cx + s*p["hip_w"]*0.30)} {n(p["crotch_y"]-64)} q {n(s*22)} 14 {n(s*30)} 34" '
            f'fill="none" stroke="{SKIN_S}" stroke-width="3" opacity="0.35" stroke-linecap="round"/>'
        )
    return "".join(g)


def shading(p, view, oil):
    cx = p["cx"]
    top, bot = 0, H
    # hard cel terminator: light from upper-left, shadow across the right third
    edge = cr([(cx + 26, top), (cx + 6, 240), (cx + 30, 420), (cx + 12, 640), (cx + 34, bot)],
              close=False, tension=0.45) + f" L {W} {bot} L {W} {top} Z"
    edge2 = cr([(cx + 78, top), (cx + 62, 300), (cx + 86, 560), (cx + 70, bot)],
               close=False, tension=0.45) + f" L {W} {bot} L {W} {top} Z"
    g = [f'<path d="{edge}" fill="#c08b98" opacity="0.55" filter="url(#soft2)"/>',
         f'<path d="{edge2}" fill="#96626f" opacity="0.5" filter="url(#soft2)"/>',
         f'<path d="{edge}" fill="none" stroke="#8d5b6e" stroke-width="3" opacity="0.3"/>']

    def blob(x, y, rx, ry, op, col=SKIN_S, blur="soft"):
        return (f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{col}" '
                f'opacity="{n(op)}" filter="url(#{blur})"/>')

    g.append(blob(cx, p["head"][1] + p["head_ry"] * 1.00, p["neck_w"] * 2.6, 16, 0.42, SKIN_D, "soft2"))
    for s in (-1, 1):
        g.append(blob(cx + s * p["sh_w"] * 0.86, p["sh_y"] + 56, 20, 26, 0.30))
        g.append(blob(cx + s * p["waist_w"] * 1.25, p["hip_y"] - 80, 20, 44, 0.26))
        g.append(blob(cx + s * p["hip_w"] * 0.70, p["hip_y"] + 54, 24, 30, 0.22))
        knee = (cx + s * p["knee_x"], p["knee_y"])
        g.append(blob(knee[0], knee[1] - 30, 20, 24, 0.20))
        g.append(blob(knee[0], knee[1] + 26, 14, 12, 0.16, SKIN_D, "soft2"))
        g.append(blob(cx + s * p["ankle_x"], p["ankle_y"] - 40, 10, 26, 0.16))
    if view == "front":
        for s in (-1, 1):
            g.append(blob(cx + s * p["bust_span"] * 1.02, p["bust_y"] + p["bust_r"] * 0.74,
                          p["bust_r"] * 0.84, 15, 0.45, SKIN_D, "soft2"))
            g.append(f'<path d="M {n(cx + s*p["bust_span"] - 34)} {n(p["bust_y"] + p["bust_r"]*0.80)} '
                     f'q 34 16 68 0" fill="none" stroke="{SKIN_D}" stroke-width="5" opacity="0.3" filter="url(#soft2)"/>')
        g.append(blob(cx, p["bust_y"] - p["bust_r"] * 0.34, 16, 44, 0.30, SKIN_D, "soft2"))
    g.append(blob(cx, p["crotch_y"] - 18, p["hip_w"] * 0.55, 18, 0.22, SKIN_D, "soft"))

    hl = "url(#gSpec)"
    for s in (-1, 1):
        g.append(f'<ellipse cx="{n(cx + s*p["sh_w"]*0.55)}" cy="{n(p["sh_y"]+14)}" rx="26" ry="13" fill="{hl}" opacity="0.55" filter="url(#soft2)"/>')
        g.append(f'<ellipse cx="{n(cx + s*p["hip_w"]*0.55)}" cy="{n((p["hip_y"]+p["knee_y"])/2 - 20)}" rx="11" ry="46" fill="{hl}" opacity="0.3" filter="url(#soft)"/>')
    if view == "front":
        for s in (-1, 1):
            g.append(f'<ellipse cx="{n(cx + s*p["bust_span"]*0.86)}" cy="{n(p["bust_y"]-p["bust_r"]*0.50)}" rx="12" ry="10" fill="{hl}" opacity="0.5" filter="url(#soft2)"/>')
    if oil:
        for i in range(9):
            yy = p["sh_y"] + 30 + i * 58
            g.append(f'<ellipse cx="{n(cx - 26 + (i % 3) * 26)}" cy="{n(yy)}" rx="6" ry="32" fill="#fff" opacity="0.14" '
                     f'filter="url(#soft2)" transform="rotate(-14 {n(cx)} {n(yy)})"/>')
    return "".join(g)


def face(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    heat = p["heat"]
    ey = hy + ry * 0.10
    ex = rx * 0.42
    g = []
    for s in (-1, 1):
        cx = hx + s * ex
        g.append(f'<path d="{cr([(cx-18,ey-2),(cx-10,ey-17),(cx+8,ey-18),(cx+18,ey-2),(cx+7,ey+15),(cx-8,ey+14)], tension=0.55)}" fill="#fffbfd"/>')
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(ey+1)}" rx="11.4" ry="13.6" fill="url(#gIris)"/>')
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(ey+2.6)}" rx="4.8" ry="6.6" fill="#22112f"/>')
        g.append(f'<circle cx="{n(cx+3.6)}" cy="{n(ey-5)}" r="4" fill="#fff" opacity="0.97"/>')
        g.append(f'<circle cx="{n(cx-3.8)}" cy="{n(ey+5)}" r="2" fill="#fff" opacity="0.6"/>')
        g.append(f'<path d="M {n(cx-19)} {n(ey-3)} Q {n(cx-4)} {n(ey-19)} {n(cx+18)} {n(ey-4)}" fill="none" stroke="#2b1c3c" stroke-width="5" stroke-linecap="round"/>')
        g.append(f'<path d="M {n(cx+s*17)} {n(ey-5)} l {n(s*7)} -5" stroke="#2b1c3c" stroke-width="3.2" stroke-linecap="round"/>')
        g.append(f'<path d="M {n(cx-15)} {n(ey+9)} Q {n(cx)} {n(ey+19)} {n(cx+15)} {n(ey+8)}" fill="none" stroke="#5c4574" stroke-width="2.2" opacity="0.5" stroke-linecap="round"/>')
        g.append(f'<path d="M {n(cx-18)} {n(ey-27)} Q {n(cx)} {n(ey-36)} {n(cx+17)} {n(ey-25)}" fill="none" stroke="#6b5886" stroke-width="3.6" stroke-linecap="round" opacity="0.95"/>')
    g.append(f'<path d="M {n(hx+3)} {n(hy+ry*0.22)} q 5 8 -4 9" fill="none" stroke="{SKIN_D}" stroke-width="2.2" opacity="0.55" stroke-linecap="round"/>')
    my = hy + ry * 0.58
    if heat >= 58:
        g.append(f'<path d="{cr([(hx-13,my),(hx-5,my-7),(hx+5,my-7),(hx+13,my),(hx+4,my+13),(hx-4,my+13)], tension=0.5)}" fill="#a63e56"/>')
        g.append(f'<path d="M {n(hx-7)} {n(my+4)} q 7 7 14 0" fill="none" stroke="#e88ba0" stroke-width="2.6" opacity="0.8" stroke-linecap="round"/>')
    else:
        g.append(f'<path d="M {n(hx-13)} {n(my)} q 13 13 26 0" fill="none" stroke="{LIP}" stroke-width="3.4" stroke-linecap="round"/>')
    blush = 0.16 + heat / 100 * 0.44
    for s in (-1, 1):
        g.append(f'<ellipse cx="{n(hx+s*rx*0.60)}" cy="{n(hy+ry*0.34)}" rx="17" ry="9" fill="#ff6f9c" opacity="{n(blush)}"/>')
    g.append(f'<circle cx="{n(hx+rx*0.30)}" cy="{n(hy+ry*0.42)}" r="2.7" fill="#7d5549"/>')
    return "".join(g)


def hair(p, layer):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    if layer == "back":
        return cr([
            (hx - rx * 1.06, hy - ry * 0.30),
            (hx - rx * 1.50, hy + ry * 1.10),
            (hx - rx * 1.40, hy + ry * 3.20),
            (hx - rx * 1.05, hy + ry * 4.40),
            (hx - rx * 0.10, hy + ry * 3.30),
            (hx + rx * 1.02, hy + ry * 4.50),
            (hx + rx * 1.42, hy + ry * 3.10),
            (hx + rx * 1.50, hy + ry * 1.00),
            (hx + rx * 1.06, hy - ry * 0.34),
            (hx, hy - ry * 1.24),
        ], tension=0.45)
    bangs = cr([
        (hx - rx * 1.08, hy - ry * 0.06),
        (hx - rx * 1.12, hy - ry * 1.06),
        (hx - rx * 0.20, hy - ry * 1.30),
        (hx + rx * 0.96, hy - ry * 1.10),
        (hx + rx * 1.10, hy - ry * 0.02),
        (hx + rx * 0.74, hy - ry * 0.54),
        (hx + rx * 0.18, hy - ry * 0.20),
        (hx - rx * 0.30, hy - ry * 0.62),
        (hx - rx * 0.72, hy - ry * 0.16),
    ], tension=0.55)
    lock_l = cr([
        (hx - rx * 1.04, hy - ry * 0.20),
        (hx - rx * 1.34, hy + ry * 0.90),
        (hx - rx * 1.18, hy + ry * 2.30),
        (hx - rx * 0.92, hy + ry * 2.60),
        (hx - rx * 0.86, hy + ry * 1.10),
        (hx - rx * 0.92, hy + ry * 0.10),
    ], tension=0.5)
    lock_r = cr([(2 * hx - x, y) for (x, y) in
                 [(hx - rx * 1.04, hy - ry * 0.20), (hx - rx * 1.34, hy + ry * 0.90),
                  (hx - rx * 1.18, hy + ry * 2.30), (hx - rx * 0.92, hy + ry * 2.60),
                  (hx - rx * 0.86, hy + ry * 1.10), (hx - rx * 0.92, hy + ry * 0.10)]], tension=0.5)
    return bangs, lock_l, lock_r


def headset(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    return (
        f'<path d="M {n(hx-rx*1.02)} {n(hy-ry*0.20)} Q {n(hx)} {n(hy-ry*1.52)} {n(hx+rx*1.02)} {n(hy-ry*0.20)}" fill="none" stroke="#1d1528" stroke-width="15" stroke-linecap="round"/>'
        f'<path d="M {n(hx-rx*1.02)} {n(hy-ry*0.20)} Q {n(hx)} {n(hy-ry*1.52)} {n(hx+rx*1.02)} {n(hy-ry*0.20)}" fill="none" stroke="url(#gNeon)" stroke-width="3.4" stroke-linecap="round"/>'
        f'<ellipse cx="{n(hx-rx*1.12)}" cy="{n(hy+ry*0.10)}" rx="19" ry="23" fill="#1d1528"/>'
        f'<ellipse cx="{n(hx+rx*1.12)}" cy="{n(hy+ry*0.10)}" rx="19" ry="23" fill="#1d1528"/>'
        f'<circle cx="{n(hx-rx*1.12)}" cy="{n(hy+ry*0.10)}" r="8" fill="none" stroke="url(#gNeon)" stroke-width="2.6"/>'
        f'<circle cx="{n(hx+rx*1.12)}" cy="{n(hy+ry*0.10)}" r="8" fill="none" stroke="url(#gNeon)" stroke-width="2.6"/>'
        f'<path d="M {n(hx-rx*1.26)} {n(hy-ry*0.50)} l -4 -27 l 25 13z" fill="#1d1528"/>'
        f'<path d="M {n(hx+rx*1.26)} {n(hy-ry*0.50)} l 4 -27 l -25 13z" fill="#1d1528"/>'
    )


def defs(p):
    cx = p["cx"]
    return ("<defs>"
            + grad("gSkin", (cx - 110, 160), (cx + 110, 620),
                   [(0, SKIN_L, 1), (0.45, SKIN, 1), (1, SKIN_S, 1)])
            + grad("gShadeR", (cx - 40, 0), (cx + 130, 0), [(0, SKIN_S, 0), (1, "#8c5d56", 0.6)])
            + grad("gLightL", (cx - 150, 0), (cx - 20, 0), [(0, "#fff8f2", 0.5), (1, "#fff8f2", 0)])
            + radial("gSpec", (0, 0), 44, [(0, "#ffffff", 0.55), (1, "#ffffff", 0)])
            + radial("gBust", (cx - 30, p["bust_y"] - 22), p["bust_r"] * 1.7,
                     [(0, "#fff3ea", 0.55), (0.45, "#f6d3c4", 0.1), (1, "#b57f8c", 0.55)])
            + grad("gHair", (cx - 70, 90), (cx + 70, 460), [(0, HAIR_L, 1), (0.42, HAIR, 1), (1, HAIR_D, 1)])
            + grad("gNeon", (0, 0), (130, 0), [(0, "#ff5da2", 1), (1, "#8b5cf6", 1)])
            + radial("gIris", (0, 0), 14, [(0, "#d3b6ff", 1), (0.5, "#8b5cf6", 1), (1, "#421f8e", 1)])
            + radial("gHalo", (W / 2, H * 0.42), W * 0.70,
                     [(0, "#ff5da2", 0.34), (0.45, "#8b5cf6", 0.16), (1, "#8b5cf6", 0)])
            + '<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter>'
            + '<filter id="soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>'
            + "</defs>")


def glute_path(p, side):
    cx = p["cx"]
    gw = p["hip_w"] * 0.62
    gy = p["hip_y"] + 44
    gh = p["hip_w"] * 0.86
    gx = cx + side * gw * 0.54
    return cr([
        (gx - gw * 0.56, gy - gh * 0.52),
        (gx + gw * 0.40, gy - gh * 0.62),
        (gx + gw * 0.62, gy + gh * 0.08),
        (gx + gw * 0.20, gy + gh * 0.60),
        (gx - gw * 0.46, gy + gh * 0.46),
    ], tension=0.5)


def figure(p):
    cx, view = p["cx"], p["view"]
    shapes, raw = [], []

    for s in (-1, 1):
        hip = (cx + s * p["hip_joint"], p["hip_y"] + 6)
        knee = (cx + s * p["knee_x"], p["knee_y"])
        ankle = (cx + s * p["ankle_x"], p["ankle_y"])
        shapes.append(limb(hip, knee, p["thigh_w"], p["knee_w"], bow=s * 0.018, bulge=0.05, bulge_at=0.22))
        shapes.append(limb(knee, ankle, p["knee_w"], 11, bow=s * 0.026, bulge=0.20, bulge_at=0.28))
        fx, fy = ankle[0] + s * 5, ankle[1] + 14
        raw.append(f'<ellipse cx="{n(fx)}" cy="{n(fy)}" rx="16" ry="25" fill="url(#gSkin)" transform="rotate({n(s*8)} {n(fx)} {n(fy)})"/>')

    for s in (-1, 1):
        sh = (cx + s * p["sh_w"] * 0.78, p["sh_y"] + 34)
        el = (cx + s * p["elbow_dx"], p["elbow_y"])
        wr = (cx + s * p["wrist_dx"], p["wrist_y"])
        shapes.append(limb(sh, el, 21, 15, bow=s * 0.03, bulge=0.09, bulge_at=0.3))
        shapes.append(limb(el, wr, 15, 10, bow=-s * 0.02, bulge=0.13, bulge_at=0.35))
        hx, hy = wr
        raw.append(f'<path d="{cr([(hx-10,hy+2),(hx-13,hy+22),(hx-5,hy+36),(hx+6,hy+35),(hx+12,hy+17),(hx+9,hy+2)], tension=0.55)}" fill="url(#gSkin)"/>')

    shapes += [torso_path(p), neck_path(p), head_path(p)]
    if view == "front":
        shapes += [breast_path(p, -1), breast_path(p, 1), mound_path(p)]
    else:
        shapes += [glute_path(p, -1), glute_path(p, 1)]

    sil = "".join(f'<path d="{d}" fill="url(#gSkin)"/>' for d in shapes) + "".join(raw)
    clip = '<clipPath id="clipBody">' + "".join(f'<path d="{d}"/>' for d in shapes) + "</clipPath>"

    bangs, lock_l, lock_r = hair(p, "front")
    body = (
        f'<path d="{hair(p, "back")}" fill="url(#gHair)"/>'
        f'<g>{sil}</g>'
        f'<g clip-path="url(#clipBody)">{shading(p, view, p.get("oil", False))}</g>'
        + details(p, view)
        + (face(p) if view == "front" else "")
        + (f'<path d="{hair(p, "back")}" fill="url(#gHair)" transform="translate(0,6) scale(1.02) " />' if view == "back" else "")
        + f'<path d="{bangs}" fill="url(#gHair)"/>'
        f'<path d="{lock_l}" fill="{HAIR}" opacity="0.97"/>'
        f'<path d="{lock_r}" fill="{HAIR}" opacity="0.97"/>'
        + (headset(p) if p.get("headset", True) else "")
    )
    rot = p.get("rotate", 0)
    if rot:
        body = f'<g transform="rotate({n(rot)} {n(cx)} {n(p["hip_y"] - 60)})">{body}</g>'
    return clip, body


def scene(p):
    clip, body = figure(p)
    vb = p.get("viewbox", (0, 0, W, H))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]}" height="{vb[3]}">'
        + defs(p) + clip
        + f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="#0b0810"/>'
        + f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="url(#gHalo)"/>'
        + body + "</svg>"
    )


BASE = dict(
    cx=310, view="front", heat=74, oil=False, headset=True, rotate=0,
    head=(310, 136), head_rx=51, head_ry=61, neck=(310, 208), neck_w=20,
    sh_y=250, sh_w=96, waist_w=33, hip_w=84, hip_y=520, crotch_y=594,
    bust_y=348, bust_span=30, bust_r=54,
    elbow_dx=104, elbow_y=456, wrist_dx=108, wrist_y=612,
    hip_joint=33, knee_x=50, knee_y=744, ankle_x=52, ankle_y=896,
    thigh_w=34, knee_w=20,
    viewbox=(0, 0, W, H),
)


def pose(**kw):
    p = dict(BASE)
    p.update(kw)
    return p


POSES = {
    "1_standing": pose(),
    "2_arms_up": pose(elbow_dx=150, elbow_y=352, wrist_dx=118, wrist_y=200, heat=82),
    "3_kneeling": pose(head=(310, 178), neck=(310, 250), sh_y=296, hip_y=572, crotch_y=650,
                       bust_y=392, knee_x=60, knee_y=806, ankle_x=64, ankle_y=904,
                       elbow_dx=112, elbow_y=506, wrist_dx=118, wrist_y=650, heat=86),
    "4_seated_open": pose(head=(310, 214), neck=(310, 288), sh_y=334, hip_y=616, crotch_y=694,
                          bust_y=430, knee_x=146, knee_y=800, ankle_x=176, ankle_y=908,
                          elbow_dx=120, elbow_y=548, wrist_dx=96, wrist_y=690, heat=90),
    "5_rear_kneeling": pose(view="back", head=(310, 186), neck=(310, 258), sh_y=304,
                            hip_y=580, crotch_y=658, bust_y=400, knee_x=62, knee_y=812,
                            ankle_x=66, ankle_y=908, elbow_dx=110, elbow_y=512,
                            wrist_dx=116, wrist_y=656, heat=80),
    "6_rear": pose(view="back", heat=72),
    "7_kneeling_close": pose(head=(310, 150), neck=(310, 222), sh_y=268, hip_y=546,
                             crotch_y=624, bust_y=362, knee_x=58, knee_y=780,
                             ankle_x=62, ankle_y=888, viewbox=(110, 130, 400, 470), heat=92),
    "8_oiled": pose(oil=True, heat=92),
    "9_crop_torso": pose(viewbox=(120, 170, 380, 440), oil=True, heat=94),
    "10_crop_hips": pose(viewbox=(120, 430, 380, 440), heat=90),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or list(POSES)
    for name in names:
        if name not in POSES:
            print("no pose", name)
            continue
        svg = scene(POSES[name])
        path = os.path.join(OUT, f"{name}.svg")
        with open(path, "w") as f:
            f.write(svg)
        png = os.path.join(OUT, f"{name}.png")
        subprocess.run(["node", os.path.join(OUT, "..", "..", "..", "tools", "svg2png.mjs"), path, png, "620"],
                       check=False, stdout=subprocess.DEVNULL)
        print("wrote", name)


if __name__ == "__main__":
    main()
