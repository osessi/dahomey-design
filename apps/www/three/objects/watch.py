"""Smartwatch: a rounded case, a strap, and hands that sweep on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "watch",
    "title": "Montre connectée",
    "family": "tech",
    "description": "Une montre connectée au boîtier arrondi, bracelet souple et cadran lumineux : les aiguilles tournent au survol.",
    "hover": "Les aiguilles tournent",
    "tags": ["montre", "watch", "heure", "temps", "santé", "connectée"],
    "yaw": -20,
}


def build(root):
    w, t, h = 0.62, 0.17, 0.74
    d.box("case", (w, t, h), radius=0.15, segments=8, material="dh_silver", parent=root)
    d.box("glass", (w - 0.04, 0.01, h - 0.04), loc=(0, -t / 2, 0), radius=0.13, material="dh_ink_gloss", parent=root)
    y = -t / 2 - 0.007
    d.torus("ring", 0.21, 0.018, loc=(0, y, 0.0), rot=(90, 0, 0), material="dh_primary_glow", parent=root, arc=0.72)
    d.torus("ring_2", 0.16, 0.014, loc=(0, y, 0.0), rot=(90, 0, 0), material="dh_brand2_glow", parent=root, arc=0.5)
    d.torus("ring_3", 0.115, 0.011, loc=(0, y, 0.0), rot=(90, 0, 0), material="dh_brand3_glow", parent=root, arc=0.33)
    hands = d.empty("hands", loc=(0, y - 0.006, 0), parent=root)
    d.hover(hands, "spin", 3.2, axis=(0, -1, 0))
    d.box("hand_h", (0.022, 0.006, 0.12), loc=(0, 0, 0.05), radius=0.009, material="dh_white", parent=hands)
    d.box("hand_m", (0.016, 0.006, 0.17), loc=(0.06, 0, 0.0), rot=(0, 60, 0), radius=0.007, material="dh_white", parent=hands)
    d.cylinder("pin", 0.02, 0.01, loc=(0, -0.004, 0), rot=(90, 0, 0), bevel=0.003, material="dh_white", parent=hands)
    d.cylinder("crown", 0.05, 0.06, loc=(w / 2 + 0.02, 0, 0.1), rot=(0, 90, 0), bevel=0.012, material="dh_steel", parent=root)
    d.box("button", (0.03, 0.06, 0.14), loc=(w / 2 + 0.005, 0, -0.1), radius=0.014, material="dh_steel", parent=root)
    # The strap leaves the case top and bottom and curls back.
    for side in (1, -1):
        pts = [(0, 0.0, side * (h / 2 - 0.08)), (0, 0.04, side * (h / 2 + 0.12)), (0, 0.16, side * (h / 2 + 0.3)), (0, 0.36, side * (h / 2 + 0.38))]
        d.strip(f"strap_{side}", pts, 0.46, 0.05, side=(1, 0, 0), material="dh_primary_soft", parent=root, steps=10)


if __name__ == "__main__":
    d.run(build, META)
