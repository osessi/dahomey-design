"""Geometric mask: an abstract carved face on a stand, painted bands in the theme colours. It tilts on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "mask",
    "title": "Masque géométrique",
    "family": "afrique",
    "description": "Un masque géométrique sculpté sur son socle, aux bandes peintes aux couleurs du thème : une forme abstraite, sans copier de masque rituel. Il s'incline au survol.",
    "hover": "Il s'incline",
    "tags": ["masque", "sculpture", "art", "afrique", "géométrique", "bois"],
    "yaw": -18,
}


def build(root):
    d.box("plinth", (0.56, 0.4, 0.12), loc=(0, 0, 0.06), radius=0.03, material="dh_wood_dark", parent=root)
    d.cylinder("rod", 0.025, 0.34, loc=(0, 0.04, 0.27), bevel=0.0, material="dh_steel", parent=root)
    mask = d.empty("mask", loc=(0, 0, 0.42), parent=root)
    d.hover(mask, "rotate", 0.22, axis=(0, 1, 0))
    face = d.empty("face", loc=(0, 0, 0.62), parent=mask)
    # The face: the front half of a long ellipsoid.
    half = [(math.sin(a), math.cos(a)) for a in [math.pi / 2 * i / 24 for i in range(25)]] + [(0.0, 0.0)]
    shell = d.lathe("shell", half, material="dh_wood", parent=face, segments=96)
    shell.rotation_euler = (math.radians(90), 0, 0)
    shell.scale = (0.34, 0.62, 0.16)
    y = -0.16
    d.box("brow", (0.5, 0.06, 0.05), loc=(0, y - 0.02, 0.2), radius=0.02, material="dh_wood_dark", parent=face)
    for side in (-1, 1):
        d.box(f"eye_{side}", (0.14, 0.04, 0.035), loc=(side * 0.12, y + 0.025, 0.1), radius=0.016, material="dh_ink", parent=face)
        for k in range(3):
            d.box(f"stripe_{side}_{k}", (0.025, 0.02, 0.16), loc=(side * (0.16 + k * 0.045), y + 0.07 + k * 0.025, -0.14), radius=0.01,
                  material="dh_primary" if k != 1 else "dh_brand2", parent=face)
    d.box("nose", (0.07, 0.08, 0.36), loc=(0, y - 0.03, -0.04), radius=0.03, material="dh_wood", parent=face)
    d.box("mouth", (0.16, 0.04, 0.04), loc=(0, y + 0.03, -0.36), radius=0.018, material="dh_ink", parent=face)
    d.box("crest", (0.08, 0.1, 0.32), loc=(0, 0.06, 0.66), radius=0.035, material="dh_wood_dark", parent=face)
    for k in range(4):
        d.box(f"crest_band_{k}", (0.09, 0.11, 0.025), loc=(0, 0.06, 0.55 + k * 0.07), radius=0.01, material="dh_primary" if k % 2 == 0 else "dh_brand2",
              parent=face)


if __name__ == "__main__":
    d.run(build, META)
