"""Magnifying glass: a glass lens in a silver ring, a handle in the theme colour. It swings on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "magnifier",
    "title": "Loupe",
    "family": "objets",
    "description": "Une loupe à lentille de verre cerclée d'argent et manche aux couleurs du thème : elle se penche au survol.",
    "hover": "Elle se penche",
    "tags": ["loupe", "recherche", "search", "trouver", "zoom", "analyse"],
    "yaw": -8,
}


def build(scene_root):
    root = d.empty("glass", parent=scene_root)
    d.hover(root, "rotate", 0.35, axis=(0, 1, 0))
    tilt = d.empty("tilt", parent=root)
    tilt.rotation_euler = (math.radians(90), math.radians(-38), 0)
    d.torus("rim", 0.44, 0.06, material="dh_silver", parent=tilt, segments=128, ring=28)
    d.cylinder("lens", 0.43, 0.05, bevel=0.024, material="dh_glass", parent=tilt)
    d.cylinder("collar", 0.07, 0.16, loc=(0, -0.53, 0), rot=(90, 0, 0), bevel=0.02, material="dh_silver", parent=tilt)
    d.lathe("handle", [(0.0, 0.0), (0.07, 0.0), (0.09, 0.08), (0.095, 0.5), (0.08, 0.58), (0.0, 0.6)], loc=(0, -0.6, 0), rot=(90, 0, 0),
            material="dh_primary", parent=tilt, segments=64)


if __name__ == "__main__":
    d.run(build, META)
