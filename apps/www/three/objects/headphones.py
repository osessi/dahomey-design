"""Headphones: cushioned cups on a padded band. The cups open on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "headphones",
    "title": "Casque audio",
    "family": "tech",
    "description": "Un casque à arceau rembourré et coussinets moelleux : les écouteurs s'écartent au survol.",
    "hover": "Les écouteurs s'écartent",
    "tags": ["casque", "audio", "musique", "son", "podcast", "headphones"],
    "yaw": -30,
}


def build(root):
    R = 0.62
    # The band: a steel slider inside, a padded strip in the theme colour on top.
    arc = [(R * math.cos(a), 0, 0.28 + R * 1.08 * math.sin(a)) for a in [math.radians(x) for x in range(8, 173, 8)]]
    d.strip("band", arc, 0.15, 0.06, side=(0, 1, 0), material="dh_primary", parent=root, steps=6)
    inner = [(p[0] * 0.95, p[1], 0.28 + (p[2] - 0.28) * 0.95 - 0.012) for p in arc[2:-2]]
    d.strip("cushion", inner, 0.11, 0.045, side=(0, 1, 0), material="dh_brand2_soft", parent=root, steps=6)
    for side in (-1, 1):
        cup = d.empty(f"cup_{'l' if side < 0 else 'r'}", loc=(side * 0.66, 0, 0.06), parent=root)
        d.hover(cup, "translate", 0.09, axis=(side, 0, 0))
        d.box(f"yoke_{side}", (0.03, 0.05, 0.34), loc=(side * 0.02, 0, 0.2), radius=0.014, material="dh_steel", parent=cup)
        d.cylinder(f"shell_{side}", 0.27, 0.16, loc=(side * 0.06, 0, -0.04), rot=(0, 90, 0), bevel=0.05, segments=5, material="dh_primary", parent=cup)
        d.cylinder(f"cap_{side}", 0.19, 0.03, loc=(side * 0.145, 0, -0.04), rot=(0, 90, 0), bevel=0.012, material="dh_silver", parent=cup)
        d.torus(f"pad_{side}", 0.2, 0.075, loc=(-side * 0.04, 0, -0.04), rot=(0, 90, 0), material="dh_brand2_soft", parent=cup)
        d.cylinder(f"mesh_{side}", 0.15, 0.02, loc=(-side * 0.03, 0, -0.04), rot=(0, 90, 0), bevel=0.005, material="dh_ink", parent=cup)


if __name__ == "__main__":
    d.run(build, META)
