"""Gift box: the lid lifts and tilts open on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Matrix, Vector

META = {
    "slug": "gift",
    "title": "Cadeau",
    "family": "objets",
    "description": "Une boîte cadeau nouée d'un ruban plat : le couvercle se soulève au survol.",
    "hover": "Le couvercle se soulève",
    "tags": ["cadeau", "gift", "offre", "promo", "récompense", "fête"],
    "yaw": -30,
}

W, H = 1.0, 0.74
OVER = 0.035  # lid overhang
LH = 0.22  # lid height
BAND = 0.15


def bow_loop(name, side, top, parent):
    """One flat ribbon loop, out to one side and slightly forward."""
    out = Vector((side * math.cos(math.radians(16)), -math.sin(math.radians(16)), 0))
    up = Matrix.Rotation(math.radians(-side * 14), 3, out) @ Vector((0, 0, 1))
    base = Vector((0, 0, top + 0.035))
    uv = [(0.04, 0.0), (0.16, 0.15), (0.31, 0.25), (0.44, 0.24), (0.5, 0.14), (0.44, 0.05), (0.27, 0.01), (0.11, -0.005)]
    pts = [base + out * u + up * v for u, v in uv]
    across = out.cross(up)
    return d.strip(name, pts, 0.16, 0.016, side=across, material="dh_brand2", parent=parent, closed=True, steps=10,
                   widths=lambda t: 0.78 + 0.22 * math.sin(math.pi * t) ** 0.5)


def tail(name, side, top, parent):
    front = -(W / 2 + OVER)
    pts = [
        (side * 0.02, -0.03, top + 0.03),
        (side * 0.1, -0.16, top + 0.012),
        (side * 0.19, -0.33, top + 0.008),
        (side * 0.25, front + 0.06, top + 0.004),
        (side * 0.27, front - 0.012, top - 0.05),
        (side * 0.28, front - 0.014, top - 0.17),
    ]
    return d.strip(name, pts, 0.11, 0.012, side=(1, 0, 0), material="dh_brand2", parent=parent, steps=10,
                   widths=lambda t: 1.0 - 0.12 * t)


def build(root):
    d.box("base", (W, W, H), loc=(0, 0, H / 2), radius=0.04, segments=5, parent=root)
    d.box("band_x", (W + 0.014, BAND, H + 0.004), loc=(0, 0, H / 2), radius=0.01, material="dh_brand2", parent=root)
    d.box("band_y", (BAND, W + 0.014, H + 0.004), loc=(0, 0, H / 2), radius=0.01, material="dh_brand2", parent=root)

    # The lid turns around its back edge.
    hinge = Vector((0, W / 2 + OVER, H - 0.05))
    lid = d.empty("lid", loc=hinge, parent=root)
    d.hover(lid, "rotate", -0.62, axis=(1, 0, 0))
    lw = W + 2 * OVER
    c = Vector((0, 0, H - 0.05 + LH / 2)) - hinge
    d.box("lid_shell", (lw, lw, LH), loc=c, radius=0.045, segments=5, parent=lid)
    d.box("lid_band_x", (lw + 0.014, BAND, LH + 0.006), loc=c, radius=0.012, material="dh_brand2", parent=lid)
    d.box("lid_band_y", (BAND, lw + 0.014, LH + 0.006), loc=c, radius=0.012, material="dh_brand2", parent=lid)

    top = H - 0.05 + LH + 0.003
    bow = d.empty("bow", loc=Vector((0, 0, top)) - hinge, parent=lid)
    for side in (-1, 1):
        o = bow_loop(f"bow_loop_{side}", side, 0.0, bow)
        o.location = (0, 0, 0)
        t = tail(f"tail_{side}", side, 0.0, bow)
    d.box("knot", (0.17, 0.15, 0.12), loc=(0, -0.01, 0.07), radius=0.05, segments=5, material="dh_brand2", parent=bow)


if __name__ == "__main__":
    d.run(build, META)
