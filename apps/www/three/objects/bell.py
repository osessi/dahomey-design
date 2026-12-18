"""Notification bell: a bell in the theme colour with a silver clapper. It rings on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "bell",
    "title": "Cloche",
    "family": "objets",
    "description": "Une cloche de notification aux couleurs du thème et son battant d'argent : elle sonne au survol.",
    "hover": "Elle sonne",
    "tags": ["cloche", "notification", "alerte", "rappel", "bell", "nouveau"],
    "yaw": -18,
}


def build(root):
    bell = d.empty("bell", loc=(0, 0, 1.05), parent=root)
    d.hover(bell, "pulse", 0.5, axis=(0, 0.0, 1.0))
    d.torus("loop", 0.07, 0.025, loc=(0, 0, 0.03), rot=(90, 0, 0), material="dh_silver", parent=bell)
    d.lathe("shell", [(0.0, -0.06), (0.1, -0.06), (0.2, -0.12), (0.26, -0.3), (0.3, -0.6), (0.38, -0.78), (0.45, -0.86), (0.46, -0.9), (0.4, -0.9),
                      (0.0, -0.9)], material="dh_primary", parent=bell, segments=112)
    d.torus("lip", 0.43, 0.03, loc=(0, 0, -0.88), material="dh_primary", parent=bell, segments=112)
    d.sphere("clapper", 0.1, loc=(0, 0, -0.97), material="dh_silver", parent=bell)
    badge = d.empty("dot", loc=(0.26, -0.13, -0.22), parent=bell)
    d.sphere("dot_ball", 0.085, material="dh_brand2", parent=badge)


if __name__ == "__main__":
    d.run(build, META)
