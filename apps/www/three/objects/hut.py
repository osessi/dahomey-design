"""Round hut: earthen walls with a painted band under a conical thatched roof. The roof lifts on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "hut",
    "title": "Case ronde",
    "family": "afrique",
    "description": "Une case ronde aux murs de terre et à la bande peinte aux couleurs du thème, sous un toit de chaume conique : le toit se soulève au survol.",
    "hover": "Le toit se soulève",
    "tags": ["case", "maison", "habitat", "village", "afrique", "architecture"],
    "yaw": -24,
}


def build(root):
    d.cylinder("ground", 0.86, 0.06, loc=(0, 0, 0.03), bevel=0.02, material="dh_terracotta", parent=root)
    d.lathe("wall", [(0.0, 0.06), (0.6, 0.06), (0.62, 0.1), (0.6, 0.62), (0.58, 0.66), (0.0, 0.66)], material="dh_clay_wall", parent=root, segments=112)
    d.torus("band", 0.607, 0.03, loc=(0, 0, 0.18), material="dh_primary", parent=root, segments=112, ring=10)
    d.torus("band_2", 0.603, 0.016, loc=(0, 0, 0.25), material="dh_brand2", parent=root, segments=112, ring=8)
    door = [(-0.13, 0.0)] + [(0.13 * math.cos(math.pi - math.pi * i / 16), 0.32 + 0.13 * math.sin(math.pi * i / 16)) for i in range(17)] + [(0.13, 0.0)]
    d.shape("door", door, 0.06, bevel=0.01, loc=(0.0, -0.585, 0.07), rot=(90, 0, 0), material="dh_wood_dark", parent=root)
    roof = d.empty("roof", loc=(0, 0, 0.6), parent=root)
    d.hover(roof, "translate", 0.2, axis=(0, 0, 1))
    d.lathe("thatch", [(0.0, 0.0), (0.86, -0.06), (0.88, -0.02), (0.6, 0.22), (0.3, 0.5), (0.1, 0.72), (0.03, 0.8), (0.0, 0.82)], material="dh_straw",
            parent=roof, segments=128, subsurf=1)
    for k in range(3):
        d.torus(f"tie_{k}", 0.62 - k * 0.2, 0.014, loc=(0, 0, 0.2 + k * 0.17), material="dh_cord", parent=roof, segments=96, ring=8)


if __name__ == "__main__":
    d.run(build, META)
