"""Light bulb: frosted glass on a steel screw cap, a filament in the theme colour. It lights up on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "bulb",
    "title": "Ampoule",
    "family": "objets",
    "description": "Une ampoule de verre dépoli sur culot d'acier, au filament aux couleurs du thème : elle s'illumine et vibre au survol.",
    "hover": "Elle s'allume",
    "tags": ["ampoule", "idée", "lumière", "innovation", "bulb", "créativité"],
    "yaw": -10,
}


def build(root):
    bulb = d.empty("bulb", loc=(0, 0, 0.0), parent=root)
    d.hover(bulb, "pulse", 0.06, axis=(0, 0, 1))
    # The bulb's outline: a neck, then a sphere (sampled finely so the glass stays smooth).
    neck = [(0.14, 0.33), (0.16, 0.4), (0.21, 0.5), (0.27, 0.58)]
    c, r = 0.83, 0.36
    a0 = math.asin((0.58 - c) / r)
    ball = [(r * math.cos(a), c + r * math.sin(a)) for a in [a0 + (math.pi / 2 - a0) * i / 40 for i in range(1, 41)]]
    d.lathe("glass", [(0.0, 0.32)] + neck + ball, material="dh_frost", parent=bulb, segments=128)
    # The cap: threads, an insulating ring and the contact.
    prof = [(0.0, 0.02), (0.06, 0.02), (0.09, 0.05)]
    for i in range(5):
        z = 0.07 + i * 0.05
        prof += [(0.145, z), (0.16, z + 0.025)]
    prof += [(0.155, 0.33), (0.0, 0.33)]
    d.lathe("cap", prof, material="dh_steel", parent=bulb, segments=72, subsurf=1)
    d.lathe("contact", [(0.0, -0.02), (0.06, -0.02), (0.08, 0.02), (0.0, 0.02)], material="dh_ink", parent=bulb, segments=48)
    d.tube("stem", [(-0.05, 0, 0.34), (-0.05, 0, 0.62)], 0.012, material="dh_steel", parent=bulb, smooth=False)
    d.tube("stem_2", [(0.05, 0, 0.34), (0.05, 0, 0.62)], 0.012, material="dh_steel", parent=bulb, smooth=False)
    coil = [(-0.05 + 0.1 * t / 40, 0.02 * math.sin(t * 1.6), 0.64 + 0.18 * math.sin(math.pi * t / 40) + 0.02 * math.cos(t * 1.6)) for t in range(41)]
    d.tube("filament", coil, 0.012, material="dh_primary_glow", parent=bulb)


if __name__ == "__main__":
    d.run(build, META)
