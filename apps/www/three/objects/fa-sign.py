"""A sign of Fa traced on a carved divination tray. The marks rise on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "fa-sign",
    "title": "Signe du Fa",
    "family": "marque",
    "description": "Un signe du Fa tracé sur un plateau de divination sculpté : deux colonnes de quatre marques, simples ou doubles. Les marques se lèvent au survol.",
    "hover": "Les marques se lèvent",
    "tags": ["fa", "ifa", "signe", "divination", "plateau", "bénin", "du"],
    "yaw": -10,
}

# Left column then right, top to bottom: 1 = single mark (I), 2 = double mark (II).
PATTERN = ([1, 2, 2, 1], [2, 1, 1, 2])


def build(scene_root):
    root = d.empty("tray", parent=scene_root)
    root.rotation_euler = (math.radians(58), 0, 0)
    R = 0.92
    # The tray: a flat wooden disc with a raised, carved rim.
    d.lathe("board", [(0.0, 0.0), (R, 0.0), (R + 0.02, 0.02), (R + 0.02, 0.1), (R - 0.01, 0.12), (R - 0.12, 0.12), (R - 0.15, 0.1),
                      (R - 0.16, 0.06), (0.0, 0.06)], material="dh_wood_dark", parent=root, segments=128)
    for i in range(24):
        a = math.tau * i / 24
        d.box(f"notch_{i}", (0.05, 0.05, 0.03), loc=((R - 0.06) * math.cos(a), (R - 0.06) * math.sin(a), 0.125), rot=(0, 0, math.degrees(a) + 45),
              radius=0.012, material="dh_wood", parent=root)
    marks = d.empty("marks", loc=(0, 0, 0.06), parent=root)
    d.hover(marks, "translate", 0.09, axis=(0, 0, 1))
    for col, column in enumerate(PATTERN):
        x = -0.24 if col == 0 else 0.24
        for row, kind in enumerate(column):
            y = 0.45 - row * 0.3
            offsets = [0.0] if kind == 1 else [-0.065, 0.065]
            for k, dx in enumerate(offsets):
                d.box(f"mark_{col}_{row}_{k}", (0.085, 0.2, 0.055), loc=(x + dx, y, 0.012), radius=0.034, segments=4, material="dh_primary", parent=marks)


if __name__ == "__main__":
    d.run(build, META)
