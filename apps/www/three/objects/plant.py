"""Potted plant: a glazed pot in the theme colour, broad leaves. The leaves sway on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "plant",
    "title": "Plante",
    "family": "objets",
    "description": "Une plante en pot émaillé aux couleurs du thème, aux larges feuilles : elles se balancent au survol.",
    "hover": "Les feuilles se balancent",
    "tags": ["plante", "pot", "nature", "croissance", "déco", "bureau"],
    "yaw": -20,
}


def leaf(name, angle, lean, length, parent):
    a = math.radians(angle)
    out = Vector((math.cos(a), math.sin(a), 0))
    up = Vector((0, 0, 1))
    pts = [Vector((0, 0, 0)) + out * u * length + up * v * length for u, v in ((0, 0), (0.12, 0.35), (0.35, 0.68), (0.62, 0.86), (0.92, 0.88))]
    pts = [Vector((p.x, p.y, p.z)) for p in pts]
    for p in pts:
        p.rotate(__import__("mathutils").Matrix.Rotation(math.radians(lean), 3, out.cross(up)))
    side = out.cross(up)
    return d.strip(name, pts, 0.2 * length / 0.6, 0.012, side=side, material="dh_brand3", parent=parent, steps=8,
                   widths=lambda t: max(0.08, math.sin(math.pi * min(1.0, t * 1.05)) ** 0.8))


def build(root):
    d.lathe("pot", [(0.0, 0.0), (0.24, 0.0), (0.27, 0.02), (0.33, 0.42), (0.37, 0.46), (0.37, 0.52), (0.33, 0.53), (0.3, 0.47), (0.0, 0.47)],
            material="dh_primary", parent=root, segments=96)
    d.lathe("soil", [(0.0, 0.46), (0.31, 0.46), (0.31, 0.47), (0.0, 0.48)], material="dh_wood_dark", parent=root, segments=64)
    leaves = d.empty("leaves", loc=(0, 0, 0.47), parent=root)
    d.hover(leaves, "rotate", 0.14, axis=(1, 0.3, 0))
    d.idle(leaves, "sway", 0.6, axis=(0, 1, 0), amount=0.04)
    for i, (ang, lean, ln) in enumerate(((10, 0, 0.62), (80, 10, 0.7), (150, 0, 0.6), (215, 15, 0.66), (285, 5, 0.58), (330, -15, 0.5), (45, -30, 0.5),
                                         (190, -30, 0.45))):
        leaf(f"leaf_{i}", ang, lean, ln, leaves)
    d.tube("stalk", [(0, 0, 0), (0, 0, 0.3)], 0.02, material="dh_brand3", parent=leaves, smooth=False)


if __name__ == "__main__":
    d.run(build, META)
