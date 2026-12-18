"""Camera: a compact body, a silver top plate and a zoom lens that extends on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "camera",
    "title": "Appareil photo",
    "family": "tech",
    "description": "Un appareil photo compact au capot argent et à l'objectif cerclé : le zoom sort au survol.",
    "hover": "L'objectif zoome",
    "tags": ["appareil photo", "photo", "caméra", "image", "camera", "objectif"],
    "yaw": -28,
}


def build(root):
    w, dp, h = 1.2, 0.42, 0.72
    d.box("body", (w, dp, h * 0.78), loc=(0, 0, h * 0.39), radius=0.08, segments=6, material="dh_primary", parent=root)
    d.box("top", (w, dp, h * 0.24), loc=(0, 0, h * 0.86), radius=0.07, segments=6, material="dh_silver", parent=root)
    d.box("hump", (0.36, 0.3, 0.14), loc=(0, 0, h + 0.03), radius=0.05, material="dh_silver", parent=root)
    d.box("grip", (0.22, 0.08, h * 0.7), loc=(-w / 2 + 0.16, -dp / 2 - 0.02, h * 0.42), radius=0.04, material="dh_primary_soft", parent=root)
    d.cylinder("shutter", 0.06, 0.05, loc=(-w / 2 + 0.2, 0.02, h + 0.0), bevel=0.012, material="dh_brand2", parent=root)
    d.cylinder("dial", 0.09, 0.06, loc=(w / 2 - 0.24, 0.02, h + 0.0), bevel=0.012, material="dh_steel", parent=root)
    d.box("flash", (0.2, 0.02, 0.07), loc=(w / 2 - 0.22, -dp / 2 - 0.003, h * 0.86), radius=0.02, material="dh_frost", parent=root)
    d.cylinder("viewfinder", 0.035, 0.02, loc=(w / 2 - 0.12, -dp / 2 - 0.004, h * 0.62), rot=(90, 0, 0), bevel=0.006, material="dh_ink_gloss", parent=root)
    # The lens: a fixed mount and a barrel that extends.
    cz = h * 0.42
    d.cylinder("mount", 0.3, 0.06, loc=(0.06, -dp / 2 - 0.02, cz), rot=(90, 0, 0), bevel=0.015, material="dh_steel", parent=root)
    barrel = d.empty("lens", loc=(0.06, -dp / 2 - 0.05, cz), parent=root)
    d.hover(barrel, "translate", 0.16, axis=(0, -1, 0))
    d.cylinder("barrel", 0.26, 0.16, loc=(0, -0.06, 0), rot=(90, 0, 0), bevel=0.02, material="dh_graphite", parent=barrel)
    d.torus("grip_ring", 0.262, 0.012, loc=(0, -0.04, 0), rot=(90, 0, 0), material="dh_rubber", parent=barrel)
    d.torus("grip_ring_2", 0.262, 0.012, loc=(0, -0.08, 0), rot=(90, 0, 0), material="dh_rubber", parent=barrel)
    d.cylinder("front", 0.24, 0.05, loc=(0, -0.15, 0), rot=(90, 0, 0), bevel=0.015, material="dh_silver", parent=barrel)
    d.cylinder("glass", 0.19, 0.03, loc=(0, -0.17, 0), rot=(90, 0, 0), bevel=0.01, material="dh_ink_gloss", parent=barrel)
    d.sphere("element", 0.12, loc=(0, -0.13, 0), material="dh_brand2_glow", parent=barrel, scale=(1, 0.35, 1))


if __name__ == "__main__":
    d.run(build, META)
