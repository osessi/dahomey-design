"""Rocket: a white body, fins in the theme colour and a porthole. It lifts off on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "rocket",
    "title": "Fusée",
    "family": "objets",
    "description": "Une fusée au fuselage blanc, ailerons aux couleurs du thème et hublot cerclé d'argent : elle décolle au survol.",
    "hover": "Elle décolle",
    "tags": ["fusée", "lancement", "startup", "croissance", "rocket", "décollage"],
    "yaw": -26,
}


def build(scene_root):
    root = d.empty("tilt", parent=scene_root)
    root.rotation_euler = (0, math.radians(-18), 0)
    rocket = d.empty("rocket", parent=root)
    d.hover(rocket, "translate", 0.22, axis=(0, 0, 1))
    d.idle(rocket, "float", 1.0, amount=0.03)
    d.lathe("body", [(0.0, 0.0), (0.2, 0.0), (0.27, 0.12), (0.3, 0.4), (0.29, 0.7), (0.24, 0.95), (0.14, 1.15), (0.0, 1.25)], material="dh_white",
            parent=rocket, segments=96, subsurf=1)
    d.lathe("nose", [(0.0, 1.0), (0.215, 1.0), (0.14, 1.15), (0.0, 1.255)], material="dh_primary", parent=rocket, segments=96, subsurf=1)
    d.torus("port_ring", 0.11, 0.025, loc=(0, -0.29, 0.68), rot=(90, 0, 0), material="dh_silver", parent=rocket)
    d.sphere("port", 0.1, loc=(0, -0.27, 0.68), material="dh_brand2_glass", parent=rocket, scale=(1, 0.5, 1))
    for i in range(3):
        a = math.tau * i / 3 + math.pi / 2
        fin = d.shape(f"fin_{i}", [(0.0, 0.0), (0.26, -0.12), (0.28, -0.32), (0.0, 0.18)], 0.05, bevel=0.018, material="dh_primary", parent=rocket)
        fin.rotation_euler = (math.radians(90), 0, a)
        fin.location = (0.26 * math.cos(a), 0.26 * math.sin(a), 0.34)
    d.lathe("nozzle", [(0.0, 0.0), (0.16, 0.0), (0.2, -0.12), (0.12, -0.12), (0.0, -0.04)], material="dh_steel", parent=rocket, segments=64)
    flame = d.empty("flame", loc=(0, 0, -0.14), parent=rocket)
    d.idle(flame, "blink", 3.0)
    d.lathe("fire", [(0.0, 0.0), (0.12, 0.0), (0.1, -0.12), (0.0, -0.3)], material="dh_brand3_glow", parent=flame, segments=48, subsurf=1)


if __name__ == "__main__":
    d.run(build, META)
