"""Game controller: soft grips, a d-pad, four buttons and two sticks that tilt on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "controller",
    "title": "Manette",
    "family": "tech",
    "description": "Une manette de jeu aux poignées arrondies, croix directionnelle et quatre boutons colorés : les joysticks s'inclinent au survol.",
    "hover": "Les joysticks s'inclinent",
    "tags": ["manette", "jeu", "gaming", "console", "controller", "loisir"],
    "yaw": -18,
}


def outline():
    pts = [(0.0, 0.3), (0.38, 0.32), (0.62, 0.26), (0.78, 0.04), (0.86, -0.3), (0.8, -0.5), (0.64, -0.52), (0.48, -0.28), (0.3, -0.16),
           (0.0, -0.15)]
    return pts + [(-x, y) for x, y in reversed(pts[1:-1])]


def build(scene_root):
    # Held up toward the viewer, as in hand.
    root = d.empty("pad", parent=scene_root)
    root.rotation_euler = (math.radians(42), 0, 0)
    body = d.shape("body", outline(), 0.26, bevel=0.1, material="dh_primary", parent=root, smooth=True, resolution=16)
    body.location = (0, 0, 0)
    top = 0.13
    # Controls sit on the top face (z up), seen from the front-above camera.
    d.box("dpad_x", (0.2, 0.065, 0.04), loc=(-0.44, 0.06, top), radius=0.015, material="dh_ink", parent=root)
    d.box("dpad_y", (0.065, 0.2, 0.04), loc=(-0.44, 0.06, top), radius=0.015, material="dh_ink", parent=root)
    for i, (x, y, m) in enumerate(((0.44, 0.15, "dh_brand2"), (0.44, -0.03, "dh_brand3"), (0.35, 0.06, "dh_brand2_soft"), (0.53, 0.06, "dh_white"))):
        d.cylinder(f"btn_{i}", 0.044, 0.05, loc=(x, y, top), bevel=0.016, material=m, parent=root)
    for side in (-1, 1):
        stick = d.empty(f"stick_{side}", loc=(side * 0.2, -0.16, top - 0.02), parent=root)
        d.hover(stick, "rotate", 0.42 * side, axis=(0, 1, 0))
        d.cylinder(f"stick_base_{side}", 0.1, 0.03, loc=(0, 0, 0.0), bevel=0.01, material="dh_graphite", parent=stick)
        d.cylinder(f"stick_post_{side}", 0.03, 0.08, loc=(0, 0, 0.05), bevel=0.0, material="dh_graphite", parent=stick)
        d.cylinder(f"stick_cap_{side}", 0.085, 0.04, loc=(0, 0, 0.1), bevel=0.018, material="dh_ink", parent=stick)
    d.box("center", (0.07, 0.03, 0.02), loc=(-0.07, 0.17, top - 0.005), radius=0.01, material="dh_ink", parent=root)
    d.box("center_2", (0.07, 0.03, 0.02), loc=(0.07, 0.17, top - 0.005), radius=0.01, material="dh_ink", parent=root)
    d.cylinder("home", 0.04, 0.02, loc=(0, 0.04, top - 0.005), bevel=0.008, material="dh_silver", parent=root)
    for side in (-1, 1):
        d.box(f"bumper_{side}", (0.3, 0.1, 0.12), loc=(side * 0.52, 0.29, 0.0), rot=(0, 0, -side * 14), radius=0.045, material="dh_brand2_soft", parent=root)


if __name__ == "__main__":
    d.run(build, META)
