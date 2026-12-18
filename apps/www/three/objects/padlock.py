"""Padlock: a body in the theme colour and a steel shackle that opens on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "padlock",
    "title": "Cadenas",
    "family": "objets",
    "description": "Un cadenas au corps aux couleurs du thème et à l'anse d'acier : il s'ouvre au survol.",
    "hover": "Il s'ouvre",
    "tags": ["cadenas", "sécurité", "confidentialité", "verrou", "mot de passe", "lock"],
    "yaw": -24,
}


def build(root):
    d.box("body", (0.8, 0.34, 0.66), loc=(0, 0, 0.33), radius=0.12, segments=6, material="dh_primary", parent=root)
    d.cylinder("keyhole_ring", 0.075, 0.02, loc=(0, -0.17, 0.38), rot=(90, 0, 0), bevel=0.008, material="dh_silver", parent=root)
    d.cylinder("keyhole", 0.034, 0.03, loc=(0, -0.175, 0.39), rot=(90, 0, 0), bevel=0.006, material="dh_ink", parent=root)
    d.box("slot", (0.03, 0.03, 0.12), loc=(0, -0.175, 0.31), radius=0.012, material="dh_ink", parent=root)
    shackle = d.empty("shackle", loc=(0.2, 0, 0.62), parent=root)
    d.hover(shackle, "translate", 0.16, axis=(0, 0, 1))
    r = 0.2
    pts = [(-2 * r, 0, -0.05), (-2 * r, 0, 0.25)] + [(-r + r * math.cos(math.pi - math.pi * i / 16), 0, 0.25 + r * math.sin(math.pi * i / 16)) for i in range(1, 16)] + [(0, 0, 0.25), (0, 0, 0.06)]
    d.tube("bar", pts, 0.055, material="dh_steel", parent=shackle, smooth=False, resolution=4)


if __name__ == "__main__":
    d.run(build, META)
