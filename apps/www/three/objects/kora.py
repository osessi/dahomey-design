"""Kora: a gourd resonator under a hide, a long neck and a fan of strings. The strings shiver on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "kora",
    "title": "Kora",
    "family": "afrique",
    "description": "Une kora : la grande calebasse tendue de peau, le long manche, le chevalet et l'éventail des vingt et une cordes. Les cordes vibrent au survol.",
    "hover": "Les cordes vibrent",
    "tags": ["kora", "harpe", "musique", "griot", "afrique", "mandingue", "cordes"],
    "yaw": -16,
}


def build(scene_root):
    root = d.empty("kora", parent=scene_root)
    root.rotation_euler = (math.radians(-12), 0, 0)
    R = 0.62
    # Resonator: a half gourd whose open face (the hide) looks at the viewer (-Y).
    half = [(R * math.sin(a), R * math.cos(a)) for a in [math.pi / 2 * i / 24 for i in range(25)]] + [(0.0, 0.0)]
    body = d.lathe("gourd", half, material="dh_gourd", parent=root, segments=112)
    body.rotation_euler = (math.radians(-90), 0, 0)
    d.cylinder("hide", R + 0.01, 0.02, loc=(0, 0.0, 0), rot=(90, 0, 0), bevel=0.008, material="dh_hide", parent=root)
    for i in range(20):
        a = math.tau * i / 20
        d.sphere(f"tack_{i}", 0.016, loc=((R - 0.03) * math.cos(a), -0.012, (R - 0.03) * math.sin(a)), material="dh_steel", parent=root, segments=12, rings=8)
    # The neck runs through the gourd and up; two hand posts cross under the hide.
    d.cylinder("neck", 0.045, 1.9, loc=(0, -0.06, 0.62), bevel=0.012, material="dh_wood", parent=root)
    for side in (-1, 1):
        d.cylinder(f"post_{side}", 0.03, 0.46, loc=(side * 0.26, -0.07, -0.02), rot=(0, 0, 0), bevel=0.01, material="dh_wood", parent=root)
    d.lathe("tail", [(0.0, 0.0), (0.03, 0.0), (0.04, 0.1), (0.0, 0.12)], loc=(0, -0.04, -0.62), material="dh_wood_dark", parent=root, segments=24)
    # The bridge: a tall notched board standing on the hide.
    d.box("bridge", (0.2, 0.045, 0.34), loc=(0, -0.12, 0.06), radius=0.014, material="dh_wood_light", parent=root)
    strings = d.empty("strings", loc=(0, -0.11, 0.1), parent=root)
    d.hover(strings, "pulse", 0.05, axis=(1, 0, 0))
    for side, count in ((-1, 11), (1, 10)):
        for k in range(count):
            zb = -0.08 + k * 0.026
            top = 0.25 + (k / count) * 1.15
            # Fanned out: notches across the bridge, up to their ring on the neck.
            xb = side * (0.025 + 0.007 * k)
            d.tube(f"string_{side}_{k}", [(0, 0.075, -0.66), (xb, -0.01, zb), (side * (0.06 + 0.004 * k), 0.03, top)], 0.0075, material="dh_ink",
                   parent=strings, smooth=False)
            d.torus(f"ring_{side}_{k}", 0.05, 0.012, loc=(0, 0.05, top - 0.1 + 0.1), material="dh_primary", parent=strings, segments=24, ring=8)


if __name__ == "__main__":
    d.run(build, META)
