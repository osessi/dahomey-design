"""Calabash: a round gourd with a carved lid and engraved bands. The lid lifts on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "calabash",
    "title": "Calebasse",
    "family": "afrique",
    "description": "Une calebasse ronde à couvercle, gravée de bandes et de chevrons aux couleurs du thème : le couvercle se soulève au survol.",
    "hover": "Le couvercle se soulève",
    "tags": ["calebasse", "gourde", "afrique", "bénin", "artisanat", "récipient"],
    "yaw": -20,
}

R = 0.62
CUT = 0.62  # height of the cut, from the bottom


def dome(z0, z1, r, n=24):
    return [(r * math.sin(math.pi * t), z0 + (z1 - z0) * (1 - math.cos(math.pi * t)) / 2) for t in [i / n for i in range(n + 1)]]


def build(root):
    # The bowl: the lower part of a sphere with a slightly flattened base, cut level.
    pts = [(0.0, 0.0)]
    for i in range(1, 31):
        a = -math.pi / 2 + (math.pi / 2 + math.asin((CUT - R) / R)) * i / 30
        pts.append((R * math.cos(a), R + R * math.sin(a)))
    pts += [(pts[-1][0] - 0.025, CUT), (0.0, CUT - 0.04)]
    d.lathe("bowl", [(max(0.0, r), z) for r, z in pts], material="dh_gourd", parent=root, segments=112)
    # Engraved bands: two dark rings and a chevron line between them.
    for z in (0.3, 0.46):
        r = math.sqrt(max(0.0, R * R - (z - R) ** 2)) + 0.004
        d.torus(f"band_{z}", r, 0.008, loc=(0, 0, z), material="dh_wood_dark", parent=root, segments=112, ring=8)
    chev = []
    for i in range(18 * 8 + 1):
        a = math.tau * i / (18 * 8)
        z = 0.38 + 0.05 * (1 - 2 * abs(((i / 8) % 1) - 0.5) * 2)
        r = math.sqrt(max(0.0, R * R - (z - R) ** 2)) + 0.004
        chev.append((r * math.cos(a), r * math.sin(a), z))
    d.tube("chevrons", chev, 0.011, material="dh_primary", parent=root, smooth=False)
    lid = d.empty("lid", loc=(0, 0, CUT), parent=root)
    d.hover(lid, "translate", 0.2, axis=(0, 0, 1))
    a0 = math.asin((CUT + 0.004 - R) / R)
    prof = [(R * math.cos(a), R + R * math.sin(a) - CUT) for a in [a0 + (math.pi / 2 - a0) * k / 30 for k in range(31)]]
    prof = [(r, z) for r, z in prof]
    d.lathe("lid_shell", [(0.0, 0.0)] + prof[:-1] + [(0.0, prof[-1][1])], material="dh_gourd", parent=lid, segments=112)
    d.torus("lid_band", math.sqrt(R * R - (CUT + 0.12 - R) ** 2) + 0.004, 0.008, loc=(0, 0, 0.12), material="dh_wood_dark", parent=lid, segments=112, ring=8)
    d.lathe("knob", [(0.0, 0.0), (0.06, 0.0), (0.05, 0.06), (0.08, 0.1), (0.0, 0.12)], loc=(0, 0, R * 2 - CUT - 0.02), material="dh_wood_dark", parent=lid,
            segments=48, subsurf=1)


if __name__ == "__main__":
    d.run(build, META)
