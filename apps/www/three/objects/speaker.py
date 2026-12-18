"""Smart speaker: a fabric-clad cylinder with a ring of light. It beats on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "speaker",
    "title": "Enceinte",
    "family": "tech",
    "description": "Une enceinte connectée habillée de tissu, anneau lumineux et touches d'argent : elle bat la mesure au survol.",
    "hover": "Elle bat la mesure",
    "tags": ["enceinte", "speaker", "musique", "son", "assistant vocal", "audio"],
    "yaw": -10,
}


def build(root):
    sp = d.empty("speaker", parent=root)
    d.hover(sp, "pulse", 0.06, axis=(0, 0, 1))
    # A soft column with rounded shoulders, a silver base band, a light ring and a status light.
    body = d.smooth_profile([(0.0, 0.0), (0.33, 0.0), (0.4, 0.04), (0.42, 0.14), (0.42, 0.78), (0.4, 0.88), (0.33, 0.93), (0.0, 0.935)], 5)
    d.lathe("fabric", body, material="dh_primary_soft", parent=sp, segments=112)
    for i in range(36):
        a = math.tau * i / 36
        d.box(f"rib_{i}", (0.012, 0.01, 0.6), loc=(0.423 * math.cos(a), 0.423 * math.sin(a), 0.46), rot=(0, 0, math.degrees(a)), radius=0.004,
              material="dh_primary_soft", parent=sp)
    d.lathe("band", [(0.0, 0.03), (0.405, 0.03), (0.428, 0.05), (0.428, 0.13), (0.405, 0.15), (0.0, 0.15)], material="dh_silver", parent=sp, segments=112)
    d.lathe("top", [(0.0, 0.92), (0.33, 0.92), (0.335, 0.945), (0.0, 0.95)], material="dh_graphite", parent=sp, segments=112)
    d.torus("light", 0.27, 0.02, loc=(0, 0, 0.948), material="dh_brand2_glow", parent=sp, segments=112, ring=12)
    for i, x in enumerate((-0.1, 0.0, 0.1)):
        d.cylinder(f"key_{i}", 0.032, 0.014, loc=(x, 0.0, 0.952), bevel=0.005, material="dh_silver", parent=sp)
    d.box("status", (0.05, 0.02, 0.2), loc=(0, -0.43, 0.56), radius=0.024, material="dh_brand3_glow", parent=sp)
    d.lathe("foot", [(0.0, -0.03), (0.3, -0.03), (0.33, 0.0), (0.0, 0.0)], material="dh_rubber", parent=sp, segments=96)


if __name__ == "__main__":
    d.run(build, META)
