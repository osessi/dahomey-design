"""Clay water jar: a round earthenware jar with incised rings on a woven ring stand. It tips on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "jar",
    "title": "Canari",
    "family": "afrique",
    "description": "Un canari, la jarre à eau en terre cuite, panse ronde et col évasé, incisée de cercles, sur son anneau tressé : il s'incline au survol.",
    "hover": "Il s'incline",
    "tags": ["canari", "jarre", "poterie", "terre cuite", "eau", "afrique"],
    "yaw": -10,
}


def build(root):
    d.torus("stand", 0.32, 0.07, loc=(0, 0, 0.07), material="dh_straw", parent=root, segments=96, ring=20)
    jar = d.empty("jar", loc=(0, 0, 0.12), parent=root)
    d.hover(jar, "rotate", -0.16, axis=(1, 0, 0))
    prof = [(0.0, 0.0), (0.22, 0.0), (0.4, 0.06), (0.55, 0.22), (0.6, 0.42), (0.56, 0.64), (0.42, 0.8), (0.24, 0.88), (0.2, 0.92), (0.22, 0.98),
            (0.28, 1.03), (0.29, 1.05), (0.26, 1.06), (0.19, 1.0), (0.17, 0.95), (0.0, 0.92)]
    prof = d.smooth_profile(prof)
    d.lathe("body", prof, material="dh_terracotta", parent=jar, segments=112)

    def r_at(z):
        best = min(prof[:len(prof) // 2 + 4], key=lambda p: abs(p[1] - z))
        return best[0]
    for z in (0.5, 0.56, 0.7):
        d.torus(f"ring_{z}", r_at(z) + 0.002, 0.006, loc=(0, 0, z), material="dh_wood_dark", parent=jar, segments=112, ring=6)
    d.torus("paint", r_at(0.3) + 0.004, 0.018, loc=(0, 0, 0.3), material="dh_primary", parent=jar, segments=112, ring=10)


if __name__ == "__main__":
    d.run(build, META)
