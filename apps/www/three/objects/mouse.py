"""Computer mouse: a smooth shell, two buttons and a wheel that rolls on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "mouse",
    "title": "Souris",
    "family": "tech",
    "description": "Une souris galbée aux couleurs du thème : la molette roule au survol.",
    "hover": "La molette roule",
    "tags": ["souris", "mouse", "ordinateur", "clic", "bureau", "tech"],
    "yaw": -32,
}


def build(root):
    # The hump sits toward the back, under the palm.
    dome = [(0.0, 0.0)] + [(0.33 * math.cos(math.radians(a)), 0.25 * math.sin(math.radians(a))) for a in range(0, 91, 6)]
    shell = d.lathe("shell", dome, loc=(0, 0.02, 0.012), rot=(-5, 0, 0), material="dh_primary", parent=root, segments=96)
    shell.scale = (1.0, 1.62, 1.0)
    skirt = d.lathe("skirt", [(0.0, -0.02), (0.31, -0.02), (0.335, -0.005), (0.336, 0.03), (0.0, 0.03)], loc=(0, 0.02, 0), material="dh_graphite", parent=root, segments=96)
    skirt.scale = (1.0, 1.62, 1.0)
    wheel = d.empty("wheel", loc=(0, -0.26, 0.2), parent=root)
    d.hover(wheel, "spin", -9.0, axis=(1, 0, 0))
    d.cylinder("wheel_rim", 0.07, 0.05, rot=(0, 90, 0), bevel=0.012, material="dh_brand2", parent=wheel)
    for i in range(12):
        a = math.tau * i / 12
        d.box(f"tread_{i}", (0.054, 0.012, 0.008), loc=(0, 0.07 * math.cos(a), 0.07 * math.sin(a)), rot=(math.degrees(a), 0, 0), radius=0.003, material="dh_brand2", parent=wheel)


if __name__ == "__main__":
    d.run(build, META)
