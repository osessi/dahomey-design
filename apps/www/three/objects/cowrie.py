"""Cowrie shell: a glossy shell with its toothed opening. It turns on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "cowrie",
    "title": "Cauri",
    "family": "afrique",
    "description": "Un cauri au dos laqué et à l'ouverture dentelée, posé sur un coussin aux couleurs du thème : il tourne au survol.",
    "hover": "Il tourne",
    "tags": ["cauri", "coquillage", "monnaie", "divination", "afrique", "bénin"],
    "yaw": -30,
}


def build(root):
    d.lathe("cushion", [(0.0, 0.0), (0.7, 0.0), (0.76, 0.05), (0.75, 0.12), (0.68, 0.16), (0.0, 0.17)], material="dh_primary_soft", parent=root,
            segments=96, subsurf=1)
    shell = d.empty("shell", loc=(0, 0, 0.52), parent=root)
    d.hover(shell, "rotate", 1.1, axis=(0, 0, 1))
    tilt = d.empty("tilt", parent=shell)
    # Stands on its back edge, the toothed aperture turned toward the viewer.
    tilt.rotation_euler = (math.radians(-72), 0, 0)
    dome = [(math.sin(a), math.cos(a)) for a in [math.pi / 2 * i / 28 for i in range(29)]] + [(0.0, 0.0)]
    back = d.lathe("dorsum", dome, material="dh_shell", parent=tilt, segments=96)
    back.scale = (0.42, 0.64, 0.32)
    oval = [(0.4 * math.cos(math.tau * i / 96), 0.62 * math.sin(math.tau * i / 96)) for i in range(96)]
    d.shape("base", oval, 0.05, bevel=0.022, loc=(0, 0, -0.01), material="dh_shell_base", parent=tilt)
    for side in (-1, 1):
        d.ellipsoid(f"lip_{side}", (0.07, 0.56, 0.045), loc=(side * 0.062, 0, -0.04), material="dh_shell_base", parent=tilt, segments=48, rings=24)
        for k in range(14):
            yk = -0.45 + k * 0.069
            d.box(f"tooth_{side}_{k}", (0.075, 0.02, 0.03), loc=(side * 0.05, yk, -0.072), radius=0.009, material="dh_shell", parent=tilt)
    d.box("slit", (0.028, 1.02, 0.05), loc=(0, 0, -0.06), radius=0.014, material="dh_ink", parent=tilt)


if __name__ == "__main__":
    d.run(build, META)
