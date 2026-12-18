"""Studio microphone: a silver grille on a body in the theme colour, on a small stand. It nods on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "microphone",
    "title": "Micro",
    "family": "tech",
    "description": "Un micro de studio à grille argentée sur pied : il s'incline vers toi au survol.",
    "hover": "Il s'incline",
    "tags": ["micro", "microphone", "podcast", "voix", "audio", "enregistrement"],
    "yaw": -14,
}


def build(root):
    d.cylinder("base", 0.42, 0.07, loc=(0, 0, 0.035), bevel=0.03, segments=5, material="dh_graphite", parent=root)
    d.cylinder("pole", 0.035, 0.5, loc=(0, 0, 0.3), bevel=0.0, material="dh_steel", parent=root)
    head = d.empty("mic", loc=(0, 0, 0.58), parent=root)
    d.hover(head, "rotate", -0.32, axis=(1, 0, 0))
    d.torus("yoke", 0.27, 0.025, loc=(0, 0, 0.12), rot=(-90, 0, 0), material="dh_steel", parent=head, arc=0.5)
    d.cylinder("axle", 0.022, 0.56, loc=(0, 0, 0.12), rot=(0, 90, 0), bevel=0.0, material="dh_steel", parent=head)
    for side in (-1, 1):
        d.cylinder(f"knob_{side}", 0.05, 0.05, loc=(side * 0.29, 0, 0.12), rot=(0, 90, 0), bevel=0.012, material="dh_silver", parent=head)
    d.lathe("body", [(0.0, 0.0), (0.12, 0.0), (0.18, 0.03), (0.2, 0.1), (0.2, 0.42), (0.21, 0.43), (0.21, 0.47), (0.0, 0.47)], loc=(0, 0, 0.02), material="dh_primary", parent=head, segments=80)
    d.lathe("grille", [(0.0, 0.0), (0.205, 0.0), (0.215, 0.08), (0.22, 0.24), (0.2, 0.36), (0.13, 0.44), (0.0, 0.47)], loc=(0, 0, 0.49), material="dh_silver_mesh", parent=head, segments=80, subsurf=1)
    for i in range(1, 6):
        z = 0.49 + i * 0.075
        r = [0.217, 0.221, 0.219, 0.2, 0.15][i - 1]
        d.torus(f"rib_{i}", r, 0.008, loc=(0, 0, z), material="dh_steel", parent=head, segments=96, ring=8)
    d.box("badge", (0.1, 0.02, 0.05), loc=(0, -0.2, 0.32), radius=0.012, material="dh_brand2", parent=head)


if __name__ == "__main__":
    d.run(build, META)
