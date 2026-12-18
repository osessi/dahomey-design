"""Coffee cup on a saucer, with a curl of steam. The cup lifts on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "cup",
    "title": "Tasse de café",
    "family": "objets",
    "description": "Une tasse en céramique émaillée aux couleurs du thème sur sa soucoupe, café fumant : elle se soulève au survol.",
    "hover": "La tasse se soulève",
    "tags": ["tasse", "café", "pause", "thé", "boisson", "cup"],
    "yaw": -30,
}


def build(root):
    d.lathe("saucer", [(0.0, 0.0), (0.3, 0.0), (0.5, 0.03), (0.62, 0.075), (0.64, 0.09), (0.6, 0.095), (0.48, 0.06), (0.26, 0.05), (0.0, 0.05)],
            material="dh_ceramic", parent=root, segments=112)
    cup = d.empty("cup", loc=(0, 0, 0.05), parent=root)
    d.hover(cup, "translate", 0.14, axis=(0, 0, 1))
    d.lathe("body", [(0.0, 0.0), (0.2, 0.0), (0.24, 0.03), (0.33, 0.2), (0.38, 0.46), (0.385, 0.5), (0.36, 0.5), (0.35, 0.47), (0.31, 0.24),
                     (0.0, 0.24)], material="dh_primary", parent=cup, segments=112)
    d.lathe("coffee", [(0.0, 0.43), (0.352, 0.43), (0.352, 0.42), (0.0, 0.42)], material="dh_coffee", parent=cup, segments=96)
    d.torus("handle", 0.13, 0.035, loc=(0.42, 0, 0.29), rot=(90, 0, 0), material="dh_primary", parent=cup, arc=0.62)
    steam = d.empty("steam", loc=(0, 0, 0.5), parent=cup)
    d.idle(steam, "sway", 0.8, axis=(0, 0, 1), amount=0.25)
    pts = [(0.0, 0.0, 0.0), (0.06, 0.0, 0.12), (-0.04, 0.0, 0.26), (0.05, 0.0, 0.4)]
    d.tube("curl", pts, 0.022, material="dh_white_soft", parent=steam)


if __name__ == "__main__":
    d.run(build, META)
