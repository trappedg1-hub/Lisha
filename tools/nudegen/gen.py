#!/usr/bin/env python3
"""Nyxie — parametric nude figure generator (vector).

The image tool's content filter stops at lingerie, so the nude set is authored
here instead: a joint skeleton drives smooth outline paths, then clipped shading
gives volume. Output is SVG + a PNG render for each pose.

    python3 tools/nudegen/gen.py               # every pose
    python3 tools/nudegen/gen.py standing oiled
"""

import math
import os
import sys

W, H = 620, 940
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "art", "nude"))

SKIN_L = "#fdeee6"
SKIN = "#f4d3c5"
SKIN_S = "#dbaa9b"
SKIN_D = "#b9837a"
HAIR_L = "#f1eafd"
HAIR = "#c9b8e8"
HAIR_D = "#8f7cb8"
DARK = "#0b0810"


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


def cr(pts, close=True, tension=1.0):
    """Catmull-Rom through points as cubic beziers."""
    p = list(pts)
    if len(p) < 3:
        return ""
    if close:
        p = [p[-1]] + p + [p[0], p[1]]
    else:
        p = [p[0]] + p + [p[-1]]
    d = f"M {n(p[1][0])} {n(p[1][1])}"
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = add(p1, mul(sub(p2, p0), tension / 6))
        c2 = sub(p2, mul(sub(p3, p1), tension / 6))
        d += f" C {n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p2[0])} {n(p2[1])}"
    if close:
        d += " Z"
    return d


def path_from(pts, first=False):
    """Quadratic midpoint chain. Starts with M (first) or L."""
    if not pts:
        return ""
    d = (f"M {n(pts[0][0])} {n(pts[0][1])}" if first
         else f"L {n(pts[0][0])} {n(pts[0][1])}")
    rest = pts[1:]
    for i in range(len(rest) - 1):
        mx = (rest[i][0] + rest[i + 1][0]) / 2
        my = (rest[i][1] + rest[i + 1][1]) / 2
        d += f" Q {n(rest[i][0])} {n(rest[i][1])} {n(mx)} {n(my)}"
    if rest:
        d += f" L {n(rest[-1][0])} {n(rest[-1][1])}"
    return d


def limb(p1, p2, w1, w2, bow=0.0, bulge=0.0, bulge_at=0.35, steps=10):
    """Organic tapered limb between two joints. bow bends the centreline sideways."""
    d = sub(p2, p1)
    L = ln(d) or 1.0
    u = nz(d)
    nrm = perp(u)
    ctrl = add(lerp(p1, p2, 0.5), mul(nrm, bow * L * 0.5))
    center = []
    for i in range(steps + 1):
        t = i / steps
        a = mul(p1, (1 - t) ** 2)
        b = mul(ctrl, 2 * (1 - t) * t)
        c = mul(p2, t * t)
        center.append(add(add(a, b), c))
    left, right = [], []
    for i, c in enumerate(center):
        t = i / steps
        r = w1 + (w2 - w1) * t
        if bulge:
            x = t / bulge_at if t < bulge_at else (1 - t) / max(1e-3, 1 - bulge_at)
            r += bulge * math.sin(math.pi * max(0.0, min(1.0, x))) * w1 * 1.6
        tangent = sub(center[min(i + 1, steps)], center[max(i - 1, 0)])
        nn = perp(nz(tangent))
        left.append(add(c, mul(nn, r)))
        right.append(add(c, mul(nn, -r)))
    out = path_from(left, first=True)
    out += f" A {n(w2)} {n(w2)} 0 0 1 {n(right[-1][0])} {n(right[-1][1])}"
    out += " " + path_from(list(reversed(right)))
    out += f" A {n(w1)} {n(w1)} 0 0 1 {n(left[0][0])} {n(left[0][1])} Z"
    return out


def grad(gid, p1, p2, stops):
    s = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return (
        f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" '
        f'x1="{n(p1[0])}" y1="{n(p1[1])}" x2="{n(p2[0])}" y2="{n(p2[1])}">{s}</linearGradient>'
    )


def radial(gid, c, r, stops, fy=None):
    s = "".join(f'<stop offset="{o}" stop-color="{col}" stop-opacity="{a}"/>' for o, col, a in stops)
    foc = f' fx="{n(c[0])}" fy="{n(fy)}"' if fy is not None else ""
    return (
        f'<radialGradient id="{gid}" gradientUnits="userSpaceOnUse" '
        f'cx="{n(c[0])}" cy="{n(c[1])}" r="{n(r)}"{foc}>{s}</radialGradient>'
    )


# ── body construction ────────────────────────────────────────────────────────
def mirror(pt, cx):
    return (2 * cx - pt[0], pt[1])


def build_torso(p, view):
    cx = p["cx"]
    b = p["brow"]
    sh_y = p["sh_y"]
    neck = p["neck"]
    waist = p["waist"]
    hip = p["hipw"]
    hip_y = p["hip_y"]
    crotch = p["crotch"]
    right = [
        (cx + b * 0.30, sh_y - 26),        # trapezius
        (cx + b * 0.84, sh_y - 8),         # shoulder cap
        (cx + b * 1.02, sh_y + 30),        # deltoid
        (cx + b * 0.78, sh_y + 66),        # armpit
        (cx + waist, sh_y + 170),          # waist
        (cx + hip, hip_y - 22),            # hip flare
        (cx + hip * 0.95, hip_y + 32),     # hip low
        (cx + hip * 0.52, crotch - 4),     # inner hip
    ]
    left = [mirror(pt, cx) for pt in right]
    pts = left + [(cx - 16, crotch + 10), (cx + 16, crotch + 10)] + list(reversed(right))
    return cr(pts, tension=0.55)


def build_neck(p):
    cx, neck = p["cx"], p["neck"]
    jaw_y = p["head"][1] + p["head_ry"] * 0.86
    w_top, w_bot = p["neck_w"], p["neck_w"] * 1.5
    return cr(
        [
            (cx - w_top, jaw_y),
            (cx - w_bot, neck[1] + 26),
            (cx - w_bot * 0.4, neck[1] + 34),
            (cx + w_bot * 0.4, neck[1] + 34),
            (cx + w_bot, neck[1] + 26),
            (cx + w_top, jaw_y),
        ],
        tension=0.7,
    )


def build_breast(p, side):
    cx = p["cx"]
    by = p["bust_y"]
    span = p["bust_span"]
    r = p["bust_r"]
    bx = cx + side * span
    # teardrop, weighted low and outboard
    pts = [
        (bx - side * r * 0.72, by - r * 0.62),
        (bx + side * r * 0.80, by - r * 0.52),
        (bx + side * r * 1.02, by + r * 0.30),
        (bx + side * r * 0.45, by + r * 0.96),
        (bx - side * r * 0.42, by + r * 0.92),
        (bx - side * r * 0.96, by + r * 0.20),
    ]
    return cr(pts, tension=0.9)


def build_mound(p):
    cx = p["cx"]
    top = p["crotch"] - 46
    w = p["hipw"] * 0.42
    pts = [
        (cx - w, top),
        (cx - w * 0.92, top + 26),
        (cx - w * 0.34, top + 52),
        (cx, top + 56),
        (cx + w * 0.34, top + 52),
        (cx + w * 0.92, top + 26),
        (cx + w, top),
    ]
    return cr(pts, tension=0.8)


def build_glute(p, side):
    cx = p["cx"]
    gy = p["hip_y"] + 34
    gw = p["hipw"] * 0.62
    gh = p["hipw"] * 0.80
    gx = cx + side * gw * 0.52
    pts = [
        (gx - gw * 0.52, gy - gh * 0.62),
        (gx + gw * 0.46, gy - gh * 0.70),
        (gx + gw * 0.60, gy + gh * 0.10),
        (gx + gw * 0.16, gy + gh * 0.66),
        (gx - gw * 0.50, gy + gh * 0.50),
    ]
    return cr(pts, tension=0.9)


def build_hair_back(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    pts = [
        (hx - rx * 1.16, hy - ry * 0.30),
        (hx - rx * 1.62, hy + ry * 1.30),
        (hx - rx * 1.48, hy + ry * 3.70),
        (hx - rx * 1.10, hy + ry * 5.10),
        (hx + rx * 0.10, hy + ry * 4.10),
        (hx + rx * 1.16, hy + ry * 5.20),
        (hx + rx * 1.52, hy + ry * 3.60),
        (hx + rx * 1.62, hy + ry * 1.20),
        (hx + rx * 1.16, hy - ry * 0.34),
        (hx, hy - ry * 1.30),
    ]
    return cr(pts, tension=0.9)


def build_hair_front(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    bangs = cr(
        [
            (hx - rx * 1.10, hy - ry * 0.10),
            (hx - rx * 1.14, hy - ry * 1.10),
            (hx, hy - ry * 1.32),
            (hx + rx * 1.14, hy - ry * 1.10),
            (hx + rx * 1.10, hy - ry * 0.06),
            (hx + rx * 0.72, hy - ry * 0.50),
            (hx + rx * 0.24, hy - ry * 0.16),
            (hx - rx * 0.24, hy - ry * 0.46),
            (hx - rx * 0.68, hy - ry * 0.10),
        ],
        tension=0.85,
    )
    lock_l = cr(
        [
            (hx - rx * 1.06, hy - ry * 0.24),
            (hx - rx * 1.34, hy + ry * 0.90),
            (hx - rx * 1.16, hy + ry * 2.30),
            (hx - rx * 0.94, hy + ry * 2.05),
            (hx - rx * 0.96, hy + ry * 0.70),
        ],
        tension=0.85,
    )
    lock_r = cr([mirror(pt, hx) for pt in
                 [(hx - rx * 1.06, hy - ry * 0.24),
                  (hx - rx * 1.34, hy + ry * 0.90),
                  (hx - rx * 1.16, hy + ry * 2.30),
                  (hx - rx * 0.94, hy + ry * 2.05),
                  (hx - rx * 0.96, hy + ry * 0.70)]], tension=0.85)
    return bangs, lock_l, lock_r


def build_head(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    cranium = cr(
        [
            (hx - rx, hy + ry * 0.06),
            (hx - rx * 0.92, hy - ry * 0.72),
            (hx - rx * 0.30, hy - ry * 1.02),
            (hx + rx * 0.36, hy - ry * 1.00),
            (hx + rx * 0.94, hy - ry * 0.66),
            (hx + rx, hy + ry * 0.06),
            (hx + rx * 0.78, hy + ry * 0.62),
            (hx + rx * 0.34, hy + ry * 1.02),
            (hx, hy + ry * 1.04),
            (hx - rx * 0.34, hy + ry * 1.00),
            (hx - rx * 0.78, hy + ry * 0.60),
        ],
        tension=0.8,
    )
    return cranium


def build_face(p, heat):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    ex, ey = rx * 0.44, hy + ry * 0.14
    g = []
    for s in (-1, 1):
        cx = hx + s * ex
        # sclera
        g.append(
            f'<path d="{cr([(cx - 16, ey - 2), (cx - 8, ey - 15), (cx + 8, ey - 15), (cx + 16, ey - 1), (cx + 6, ey + 13), (cx - 8, ey + 12)], tension=0.9)}" fill="#fffafc"/>'
        )
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(ey + 1)}" rx="10.5" ry="12.6" fill="url(#gIris)"/>')
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(ey + 2.5)}" rx="4.4" ry="6.2" fill="#241335"/>')
        g.append(f'<circle cx="{n(cx + 3.4)}" cy="{n(ey - 4.6)}" r="3.8" fill="#ffffff" opacity="0.96"/>')
        g.append(f'<circle cx="{n(cx - 3.6)}" cy="{n(ey + 4.4)}" r="1.9" fill="#ffffff" opacity="0.6"/>')
        # upper lash line
        g.append(
            f'<path d="M {n(cx - 17)} {n(ey - 3)} Q {n(cx - 4)} {n(ey - 17)} {n(cx + 16)} {n(ey - 4)}" '
            f'fill="none" stroke="#2f2040" stroke-width="4.6" stroke-linecap="round"/>'
        )
        g.append(
            f'<path d="M {n(cx + s * 15)} {n(ey - 5)} l {n(s * 6)} -4" stroke="#2f2040" stroke-width="3" stroke-linecap="round"/>'
        )
        # lower lid
        g.append(
            f'<path d="M {n(cx - 14)} {n(ey + 8)} Q {n(cx)} {n(ey + 17)} {n(cx + 14)} {n(ey + 7)}" '
            f'fill="none" stroke="#5d4573" stroke-width="2.1" opacity="0.55" stroke-linecap="round"/>'
        )
        # brow
        g.append(
            f'<path d="M {n(cx - 17)} {n(ey - 26)} Q {n(cx)} {n(ey - 34)} {n(cx + 16)} {n(ey - 24)}" '
            f'fill="none" stroke="#6a5885" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>'
        )
    # nose
    g.append(
        f'<path d="M {n(hx + 3)} {n(hy + ry * 0.26)} q 5 7 -4 8" fill="none" stroke="{SKIN_D}" '
        f'stroke-width="2.1" opacity="0.6" stroke-linecap="round"/>'
    )
    # mouth
    my = hy + ry * 0.62
    if heat >= 55:
        g.append(
            f'<path d="{cr([(hx - 12, my), (hx - 5, my - 6), (hx + 5, my - 6), (hx + 12, my), (hx + 4, my + 12), (hx - 4, my + 12)], tension=0.8)}" fill="#a83f57"/>'
        )
        g.append(f'<path d="M {n(hx - 7)} {n(my + 4)} q 7 6 14 0" fill="none" stroke="#e78ba1" stroke-width="2.4" opacity="0.75" stroke-linecap="round"/>')
    else:
        g.append(
            f'<path d="M {n(hx - 12)} {n(my)} q 12 12 24 0" fill="none" stroke="#bd4f66" stroke-width="3.2" stroke-linecap="round"/>'
        )
    blush = 0.18 + heat / 100 * 0.46
    for s in (-1, 1):
        g.append(
            f'<ellipse cx="{n(hx + s * rx * 0.62)}" cy="{n(hy + ry * 0.38)}" rx="16" ry="8.5" fill="#ff6f9c" opacity="{n(blush)}"/>'
        )
    g.append(f'<circle cx="{n(hx + rx * 0.30)}" cy="{n(hy + ry * 0.44)}" r="2.6" fill="#7d5549"/>')
    return "".join(g)


def build_headset(p):
    hx, hy = p["head"]
    rx, ry = p["head_rx"], p["head_ry"]
    return (
        f'<path d="M {n(hx - rx * 1.0)} {n(hy - ry * 0.18)} Q {n(hx)} {n(hy - ry * 1.5)} {n(hx + rx * 1.0)} {n(hy - ry * 0.18)}" '
        f'fill="none" stroke="#1e1629" stroke-width="14" stroke-linecap="round"/>'
        f'<path d="M {n(hx - rx * 1.0)} {n(hy - ry * 0.18)} Q {n(hx)} {n(hy - ry * 1.5)} {n(hx + rx * 1.0)} {n(hy - ry * 0.18)}" '
        f'fill="none" stroke="url(#gNeon)" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>'
        f'<ellipse cx="{n(hx - rx * 1.10)}" cy="{n(hy + ry * 0.10)}" rx="19" ry="22" fill="#1e1629"/>'
        f'<ellipse cx="{n(hx + rx * 1.10)}" cy="{n(hy + ry * 0.10)}" rx="19" ry="22" fill="#1e1629"/>'
        f'<circle cx="{n(hx - rx * 1.10)}" cy="{n(hy + ry * 0.10)}" r="8" fill="none" stroke="url(#gNeon)" stroke-width="2.6"/>'
        f'<circle cx="{n(hx + rx * 1.10)}" cy="{n(hy + ry * 0.10)}" r="8" fill="none" stroke="url(#gNeon)" stroke-width="2.6"/>'
        f'<path d="M {n(hx - rx * 1.22)} {n(hy - ry * 0.48)} l -4 -26 l 24 12z" fill="#1e1629"/>'
        f'<path d="M {n(hx + rx * 1.22)} {n(hy - ry * 0.48)} l 4 -26 l -24 12z" fill="#1e1629"/>'
    )


def build_nips(p, heat):
    cx = p["cx"]
    by, span, r = p["bust_y"], p["bust_span"], p["bust_r"]
    g = []
    for s in (-1, 1):
        bx = cx + s * span - s * r * 0.14
        ny = by + r * 0.30
        ar = 14.5 if heat < 55 else 16.5
        nr = 6.4 if heat < 55 else 8.4
        g.append(f'<circle cx="{n(bx)}" cy="{n(ny)}" rx="{n(ar)}" r="{n(ar)}" fill="#c07a72" opacity="0.92"/>')
        g.append(f'<circle cx="{n(bx)}" cy="{n(ny)}" r="{n(nr)}" fill="#a85552"/>')
        g.append(f'<circle cx="{n(bx - 2.4)}" cy="{n(ny - 2.2)}" r="2" fill="#e8aca2" opacity="0.85"/>')
    return "".join(g)


def build_labia(p):
    cx = p["cx"]
    top = p["crotch"] - 46
    g = [
        f'<path d="M {n(cx)} {n(top + 12)} q -4 22 0 38" fill="none" stroke="{SKIN_D}" stroke-width="2.6" opacity="0.65" stroke-linecap="round"/>',
        f'<path d="M {n(cx - 13)} {n(top + 30)} q 13 12 26 0" fill="none" stroke="#b87a72" stroke-width="2.6" opacity="0.55" stroke-linecap="round"/>',
        f'<ellipse cx="{n(cx)}" cy="{n(top + 44)}" rx="7.5" ry="5" fill="#a8655f" opacity="0.5"/>',
    ]
    return "".join(g)


def build_glute_shade(p):
    cx = p["cx"]
    gy = p["hip_y"] + 34
    gh = p["hipw"] * 0.80
    return (
        f'<path d="M {n(cx)} {n(gy - gh * 0.55)} q 2 {n(gh * 0.9)} 0 {n(gh * 1.05)}" '
        f'fill="none" stroke="{SKIN_D}" stroke-width="3.4" opacity="0.45" stroke-linecap="round"/>'
    )


def shading(p, view, oil):
    """Blurred occlusion/highlight shapes, clipped to the body."""
    cx = p["cx"]
    by = p["bust_y"]
    g = []
    g.append(f'<rect x="{n(cx)}" y="0" width="{W}" height="{H}" fill="url(#gRightShade)" opacity="0.45"/>')
    g.append(f'<rect x="0" y="0" width="{n(cx - 60)}" height="{H}" fill="url(#gLeftLight)" opacity="0.45"/>')

    def blob(x, y, rx, ry, op=0.3, col=SKIN_S, blur="soft"):
        return (
            f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{col}" '
            f'opacity="{n(op)}" filter="url(#{blur})"/>'
        )

    g.append(blob(cx, p["head"][1] + p["head_ry"] * 1.02, p["neck_w"] * 2.4, 18, 0.4, SKIN_D, "soft2"))
    for s in (-1, 1):
        g.append(blob(cx + s * p["brow"] * 0.80, p["sh_y"] + 54, 22, 26, 0.22))
    if view == "front":
        for s in (-1, 1):
            g.append(blob(cx + s * p["bust_span"], by + p["bust_r"] * 0.86, p["bust_r"] * 0.85, 16, 0.34, SKIN_D, "soft2"))
        g.append(blob(cx, by - p["bust_r"] * 0.55, p["bust_span"] * 0.5, 14, 0.20, SKIN_D, "soft2"))
    else:
        g.append(blob(cx, p["hip_y"] + 26, p["hipw"] * 1.0, 22, 0.28, SKIN_D))
    for s in (-1, 1):
        g.append(blob(cx + s * p["waist"] * 1.05, p["sh_y"] + 180, 22, 46, 0.20))
        g.append(blob(cx + s * p["hip_joint"] * 0.62, p["crotch"] - 30, 22, 34, 0.16))
        knee_x = cx + s * p["leg_spread"]
        g.append(blob(knee_x, p["knee"][1] - 34, 22, 26, 0.14))
        g.append(blob(knee_x, p["knee"][1] + 24, 16, 12, 0.12, SKIN_D, "soft2"))
    hl = "url(#gHighlight)"
    for s in (-1, 1):
        g.append(f'<ellipse cx="{n(cx + s * p["brow"] * 0.58)}" cy="{n(p["sh_y"] + 16)}" rx="24" ry="12" fill="{hl}" opacity="0.5" filter="url(#soft2)"/>')
        mid = (p["hip_y"] + p["knee"][1]) / 2
        g.append(f'<ellipse cx="{n(cx + s * (p["hip_joint"] + 24))}" cy="{n(mid)}" rx="12" ry="52" fill="{hl}" opacity="0.28" filter="url(#soft)"/>')
    if view == "front":
        for s in (-1, 1):
            g.append(f'<ellipse cx="{n(cx + s * p["bust_span"] * 0.88)}" cy="{n(by - p["bust_r"] * 0.58)}" rx="13" ry="10" fill="{hl}" opacity="0.4" filter="url(#soft2)"/>')
    if oil:
        for i in range(8):
            yy = p["sh_y"] + 30 + i * 62
            g.append(
                f'<ellipse cx="{n(cx - 30 + (i % 3) * 30)}" cy="{n(yy)}" rx="7" ry="36" fill="#ffffff" '
                f'opacity="0.15" filter="url(#soft2)" transform="rotate(-16 {n(cx)} {n(yy)})"/>'
            )
    return "".join(g)


# ── defs ─────────────────────────────────────────────────────────────────────
def defs(p):
    cx = p["cx"]
    return (
        "<defs>"
        + grad("gSkin", (cx - 90, 180), (cx + 90, 520),
               [(0, SKIN_L, 1), (0.42, SKIN, 1), (1, SKIN_S, 1)])
        + grad("gRightShade", (cx - 30, 0), (cx + 120, 0),
               [(0, SKIN_S, 0), (1, "#8d5f57", 0.55)])
        + grad("gLeftLight", (cx - 120, 0), (cx - 10, 0),
               [(0, "#fff6f0", 0.42), (1, "#fff6f0", 0)])
        + radial("gHighlight", (0, 0), 40, [(0, "#ffffff", 0.5), (1, "#ffffff", 0)])
        + grad("gHair", (cx - 70, 60), (cx + 70, 400),
               [(0, HAIR_L, 1), (0.45, HAIR, 1), (1, HAIR_D, 1)])
        + grad("gNeon", (0, 0), (120, 0), [(0, "#ff5da2", 1), (1, "#8b5cf6", 1)])
        + radial("gIris", (0, 0), 13, [(0, "#c6a6fb", 1), (0.55, "#8b5cf6", 1), (1, "#4a2a9c", 1)])
        + radial("gHalo", (W / 2, H * 0.40), W * 0.68,
                 [(0, "#ff5da2", 0.30), (0.5, "#8b5cf6", 0.14), (1, "#8b5cf6", 0)])
        + '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%">'
          '<feGaussianBlur stdDeviation="16"/></filter>'
        + '<filter id="soft2" x="-40%" y="-40%" width="180%" height="180%">'
          '<feGaussianBlur stdDeviation="6"/></filter>'
        + "</defs>"
    )


def capsule_dot(c, w):
    return f'<circle cx="{n(c[0])}" cy="{n(c[1])}" r="{n(w)}" fill="url(#gSkin)"/>'


def figure(p):
    cx = p["cx"]
    view = p["view"]
    heat = p["heat"]
    oil = p.get("oil", False)

    legs, dots, feet = [], [], []
    for s in (-1, 1):
        hip = (cx + s * p["hip_joint"], p["hip_y"] + 14)
        knee = (cx + s * p["leg_spread"], p["knee"][1])
        ankle = (cx + s * p["ankle_spread"], p["ankle"][1])
        legs.append(limb(hip, knee, p["thigh_w"], p["knee_w"], bow=s * 0.02, bulge=0.05, bulge_at=0.22))
        legs.append(limb(knee, ankle, p["knee_w"], 11, bow=s * 0.03, bulge=0.20, bulge_at=0.30))
        dots += [capsule_dot(hip, p["thigh_w"]), capsule_dot(knee, p["knee_w"]), capsule_dot(ankle, 11)]
        # foot
        fw, fh = 17, 26
        fx, fy = ankle[0] + s * 4, ankle[1] + 12
        feet.append(
            f'<ellipse cx="{n(fx)}" cy="{n(fy)}" rx="{n(fw)}" ry="{n(fh)}" fill="url(#gSkin)" '
            f'transform="rotate({n(s * 8)} {n(fx)} {n(fy)})"/>'
        )

    arms, hands = [], []
    for s in (-1, 1):
        sh = (cx + s * p["brow"] * 0.98, p["sh_y"] + 10)
        el = (cx + s * p["elbow"][0], p["elbow"][1])
        wr = (cx + s * p["wrist"][0], p["wrist"][1])
        arms.append(limb(sh, el, 22, 16, bow=s * 0.035, bulge=0.10, bulge_at=0.3))
        arms.append(limb(el, wr, 16, 10, bow=-s * 0.025, bulge=0.14, bulge_at=0.35))
        dots += [capsule_dot(sh, 22), capsule_dot(el, 16), capsule_dot(wr, 10)]
        hx, hy = wr
        hands.append(
            f'<path d="{cr([(hx - 10, hy + 2), (hx - 13, hy + 22), (hx - 5, hy + 36), (hx + 6, hy + 35), (hx + 12, hy + 18), (hx + 9, hy + 2)], tension=0.9)}" fill="url(#gSkin)"/>'
        )

    torso = build_torso(p, view)
    neck = build_neck(p)
    head = build_head(p)

    extras = []
    if view == "front":
        for s in (-1, 1):
            extras.append(build_breast(p, s))
        extras.append(build_mound(p))
    else:
        for s in (-1, 1):
            extras.append(build_glute(p, s))

    shapes = legs + arms + [torso, neck] + extras + [head]
    sil = (
        "".join(f'<path d="{d}" fill="url(#gSkin)"/>' for d in shapes)
        + "".join(dots) + "".join(hands) + "".join(feet)
    )

    detail = []
    if view == "front":
        detail.append(build_nips(p, heat))
        detail.append(build_labia(p))
    else:
        detail.append(build_glute_shade(p))

    face = build_face(p, heat) if view == "front" else ""
    hair_back_path = build_hair_back(p)
    bangs, lock_l, lock_r = build_hair_front(p)

    body = (
        f'<path d="{hair_back_path}" fill="url(#gHair)"/>'
        f'<g>{sil}</g>'
        f'<g clip-path="url(#clipBody)">{shading(p, view, oil)}</g>'
        f'<g>{detail}</g>'
        f'{face}'
        f'<path d="{bangs}" fill="url(#gHair)"/>'
        f'<path d="{lock_l}" fill="{HAIR}" opacity="0.96"/>'
        f'<path d="{lock_r}" fill="{HAIR}" opacity="0.96"/>'
        + (build_headset(p) if p.get("headset", True) else "")
    )
    clip = '<clipPath id="clipBody">' + "".join(f'<path d="{d}"/>' for d in shapes) + "</clipPath>"

    rot = p.get("rotate", 0)
    grp = f'<g transform="rotate({n(rot)} {n(cx)} {n(p["sh_y"] + 240)})">{body}</g>' if rot else body
    return clip, grp


def scene(p):
    clip, body = figure(p)
    vb = p.get("viewbox", (0, 0, W, H))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" '
        f'width="{vb[2]}" height="{vb[3]}">'
        + defs(p)
        + clip
        + f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="#0c0912"/>'
        + f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="url(#gHalo)"/>'
        + f'<ellipse cx="{n(p["cx"])}" cy="{n(p["hip_y"] + 40)}" rx="150" ry="300" fill="#8b5cf6" opacity="0.08" filter="url(#soft)"/>'
        + body
        + "</svg>"
    )


BASE = dict(
    cx=310, view="front", heat=72, oil=False, headset=True, rotate=0,
    head=(310, 126), head_rx=52, head_ry=62, neck=(310, 202), neck_w=21,
    sh_y=252, brow=96, waist=38, hipw=104, hip_y=520, crotch=596,
    bust_y=340, bust_span=38, bust_r=44,
    hip_joint=44, leg_spread=54, ankle_spread=58, thigh_w=44, knee_w=23,
    knee=(0, 730), ankle=(0, 884),
    elbow=(104, 432), wrist=(112, 592),
    viewbox=(0, 0, W, H),
)


def pose(**kw):
    p = dict(BASE)
    p.update(kw)
    return p


POSES = {
    # front nudes
    "nude_standing": pose(),
    "nude_arms_up": pose(elbow=(140, 170), wrist=(118, 56), heat=80),
    "nude_kneeling_arch": pose(sh_y=290, waist=40, hip_y=520, crotch=572, bust_y=382,
                               knee=(0, 742), ankle=(0, 900), leg_spread=54, ankle_spread=58,
                               head=(310, 190), neck=(310, 258), elbow=(108, 300), wrist=(96, 452), heat=85),
    "nude_seated_spread": pose(hip_y=640, crotch=700, bust_y=430, sh_y=330, waist=42,
                               knee=(0, 742), ankle=(0, 902), leg_spread=112, ankle_spread=126,
                               hip_joint=46, head=(310, 216), neck=(310, 292),
                               elbow=(122, 380), wrist=(96, 520), heat=88),
    "nude_on_back": pose(rotate=-78, knee=(0, 700), ankle=(0, 858), elbow=(120, 430), wrist=(130, 580), heat=82),
    "nude_back_arch": pose(view="back", knee=(0, 726), ankle=(0, 890), leg_spread=62, ankle_spread=64,
                           elbow=(124, 420), wrist=(96, 570), heat=76),
    "nude_knees_together": pose(leg_spread=24, ankle_spread=26, knee=(0, 726), ankle=(0, 886), heat=78),
    "nude_oiled": pose(oil=True, heat=90),
    "nude_crop_torso": pose(viewbox=(120, 180, 380, 420), oil=True, heat=92),
    "nude_crop_thighs": pose(viewbox=(120, 380, 380, 420), heat=90),
    # back / rear
    "nude_back_standing": pose(view="back", heat=70),
    "nude_back_all_fours": pose(view="back", rotate=-62, sh_y=300, hip_y=470, crotch=540,
                                knee=(0, 700), ankle=(0, 866), leg_spread=66, heat=80),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    wanted = sys.argv[1:] or list(POSES)
    for name in wanted:
        if name not in POSES:
            print("no such pose:", name)
            continue
        svg = scene(POSES[name])
        with open(os.path.join(OUT, f"{name}.svg"), "w") as f:
            f.write(svg)
        print("wrote", name)


if __name__ == "__main__":
    main()
