"""Trophy: a polished silver cup with two handles on a base in the theme colour. It turns on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "trophy",
    "title": "Trophée",
    "family": "objets",
    "description": "Une coupe en argent poli à deux anses sur un socle aux couleurs du thème : elle tourne au survol.",
    "hover": "La coupe tourne",
    "tags": ["trophée", "coupe", "victoire", "succès", "récompense", "objectif"],
    "yaw": -10,
}


def build(root):
    d.box("base", (0.62, 0.62, 0.16), loc=(0, 0, 0.08), radius=0.04, material="dh_primary", parent=root)
    d.box("base_2", (0.48, 0.48, 0.1), loc=(0, 0, 0.2), radius=0.03, material="dh_primary", parent=root)
    d.box("plate", (0.3, 0.01, 0.06), loc=(0, -0.31, 0.08), radius=0.01, material="dh_silver", parent=root)
    cup = d.empty("cup", loc=(0, 0, 0.25), parent=root)
    d.hover(cup, "rotate", 1.2, axis=(0, 0, 1))
    d.lathe("stem", [(0.0, 0.0), (0.16, 0.0), (0.16, 0.03), (0.06, 0.08), (0.045, 0.2), (0.07, 0.26), (0.0, 0.27)], material="dh_silver", parent=cup,
            segments=80, subsurf=1)
    d.lathe("bowl", [(0.0, 0.24), (0.12, 0.25), (0.26, 0.33), (0.34, 0.48), (0.37, 0.7), (0.38, 0.8), (0.35, 0.81), (0.34, 0.72), (0.3, 0.5), (0.0, 0.42)],
            material="dh_silver", parent=cup, segments=96)
    for side in (-1, 1):
        d.torus(f"handle_{side}", 0.15, 0.028, loc=(side * 0.36, 0, 0.6), rot=(90, 0, 90 - side * 90), material="dh_silver", parent=cup, arc=0.6)
    d.torus("band", 0.352, 0.016, loc=(0, 0, 0.56), material="dh_primary", parent=cup, segments=96)


if __name__ == "__main__":
    d.run(build, META)
