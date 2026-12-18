"""Djembe: a carved wooden goblet, a goatskin head, rope tuning in a V weave. It beats on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "djembe",
    "title": "Djembé",
    "family": "afrique",
    "description": "Un djembé sculpté : fût de bois en calice, peau tendue, cordage tressé aux couleurs du thème. Il bat au survol.",
    "hover": "Le tambour bat",
    "tags": ["djembé", "djembe", "tambour", "musique", "afrique", "percussion", "rythme"],
    "yaw": -20,
}

# The body's outer profile (radius, height), foot to lip, with two carved rings at the foot.
BODY = [
    (0.0, 0.0), (0.262, 0.0), (0.282, 0.012), (0.288, 0.04), (0.28, 0.07), (0.268, 0.074), (0.27, 0.09),
    (0.262, 0.11), (0.25, 0.114), (0.252, 0.13), (0.225, 0.2), (0.19, 0.29), (0.163, 0.38), (0.152, 0.46),
    (0.156, 0.53), (0.178, 0.61), (0.215, 0.69), (0.285, 0.77), (0.342, 0.855), (0.374, 0.93), (0.385, 0.98),
    (0.378, 1.01), (0.3, 1.012), (0.0, 1.012),
]


def radius_at(z):
    for (r0, z0), (r1, z1) in zip(BODY, BODY[1:]):
        if z0 <= z <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return 0.0


def build(root):
    drum = d.empty("drum", parent=root)
    d.hover(drum, "pulse", 0.07, axis=(0, 0, 1))
    d.lathe("body", BODY, material="dh_wood", parent=drum, segments=96)

    # The skin: a slightly domed head that folds over the lip.
    d.lathe("skin", [(0.0, 1.034), (0.2, 1.031), (0.35, 1.024), (0.395, 1.012), (0.402, 0.99), (0.398, 0.955), (0.389, 0.948)],
            material="dh_hide", parent=drum, segments=96, subsurf=1)

    # The crown ring under the lip and the lower ring at the waist.
    top_z, low_z = 0.93, 0.62
    d.torus("crown", 0.4, 0.016, loc=(0, 0, top_z), material="dh_steel", parent=drum, segments=128, ring=14)
    d.torus("crown_2", 0.397, 0.012, loc=(0, 0, top_z + 0.034), material="dh_steel", parent=drum, segments=128, ring=12)
    r_low = radius_at(low_z) + 0.016
    d.torus("waist", r_low, 0.016, loc=(0, 0, low_z), material="dh_steel", parent=drum, segments=96, ring=14)

    # Rope tuning: a V weave between the rings, following the body.
    n = 30
    pts = []
    for i in range(n):
        for k in range(2):
            a0 = math.tau * (i + k * 0.5) / n
            a1 = math.tau * (i + (k + 1) * 0.5) / n
            z0, z1 = (top_z, low_z) if k == 0 else (low_z, top_z)
            for s in range(10):
                t = s / 10
                z = z0 + (z1 - z0) * t
                a = a0 + (a1 - a0) * t
                r = radius_at(z) + 0.022
                pts.append((r * math.cos(a), r * math.sin(a), z))
    d.tube("ropes", pts, 0.0085, material="dh_primary", parent=drum, closed=True, smooth=False)
    # The rope wraps the crown ring.
    wrap = []
    for i in range(n * 6):
        a = math.tau * i / (n * 6)
        wrap.append((0.41 * math.cos(a), 0.41 * math.sin(a), top_z + 0.017 * math.sin(a * n * 3)))
    d.tube("crown_rope", wrap, 0.0068, material="dh_primary", parent=drum, closed=True, smooth=False)


if __name__ == "__main__":
    d.run(build, META)
