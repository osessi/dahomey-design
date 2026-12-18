"""Carved stool: a curved seat on a central column and four posts. It turns on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "stool",
    "title": "Tabouret sculpté",
    "family": "afrique",
    "description": "Un tabouret sculpté d'une pièce : assise incurvée, colonne centrale et quatre piliers, une bande peinte aux couleurs du thème. Il tourne au survol.",
    "hover": "Il tourne",
    "tags": ["tabouret", "siège", "sculpture", "bois", "afrique", "artisanat"],
    "yaw": -32,
}


def build(scene_root):
    root = d.empty("stool", parent=scene_root)
    d.hover(root, "rotate", 0.9, axis=(0, 0, 1))
    w, dp = 1.2, 0.56
    d.box("base", (w * 0.86, dp, 0.1), loc=(0, 0, 0.05), radius=0.035, material="dh_wood", parent=root)
    d.box("base_step", (w * 0.74, dp * 0.84, 0.05), loc=(0, 0, 0.12), radius=0.02, material="dh_wood", parent=root)
    d.lathe("column", [(0.0, 0.0), (0.14, 0.0), (0.1, 0.06), (0.09, 0.16), (0.15, 0.24), (0.15, 0.3), (0.09, 0.38), (0.09, 0.46), (0.14, 0.52), (0.0, 0.52)],
            loc=(0, 0, 0.14), material="dh_wood", parent=root, segments=72, subsurf=1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            d.cylinder(f"post_{sx}_{sy}", 0.04, 0.52, loc=(sx * 0.4, sy * 0.17, 0.4), bevel=0.012, material="dh_wood", parent=root)
    # The seat: a crescent in profile (x, z), extruded across y.
    seat = []
    for i in range(41):
        x = -w / 2 + w * i / 40
        seat.append((x, 0.0 + 0.16 * (2 * x / w) ** 2))
    for i in range(40, -1, -1):
        x = -w / 2 + w * i / 40
        seat.append((x, 0.09 + 0.2 * (2 * x / w) ** 2))
    d.shape("seat", seat, dp, bevel=0.03, loc=(0, dp / 2, 0.64), rot=(90, 0, 0), material="dh_wood", parent=root)
    d.box("band", (w * 0.88, dp + 0.012, 0.03), loc=(0, 0, 0.09), radius=0.01, material="dh_primary", parent=root)


if __name__ == "__main__":
    d.run(build, META)
