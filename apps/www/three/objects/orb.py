"""Ifa's orb as a head: dark glass clouded with the theme's inks, almond eyes, the agumaga ring."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "orb",
    "title": "Orbe Ifa",
    "family": "marque",
    "description": "La tête d'Ifa : une sphère de verre sombre nuageuse aux couleurs du thème, ses yeux en amande et la chaîne d'agumaga qui tourne autour.",
    "hover": "Les yeux sourient",
    "tags": ["ifa", "orbe", "orb", "agent", "ia", "assistant", "tête", "agumaga"],
    "yaw": 0,
}

RING_TILT = 22  # degrees: the front of the ring passes under the eyes


def build(root):
    head = d.empty("head", parent=root)
    d.idle(head, "float", 1.0, amount=0.035)
    d.sphere("shell", 1.0, material="dh_nebula", parent=head, segments=128, rings=64)

    eyes = d.empty("eyes", loc=d.on_sphere(0.96, -3, 0), parent=head)
    d.hover(eyes, "scale", -0.62, axis=(0, 0, 1))
    d.look(eyes, 0.05)
    for side in (-1, 1):
        p = d.on_sphere(1.0, -3, side * 21)
        eye = d.ellipsoid(f"eye_{side}", (0.155, 0.098, 0.045), parent=eyes, material="dh_eye")
        eye.location = p - eyes.location
        d.face_out(eye, p)

    # The agumaga: eight half-seeds on a fine chain, orbiting slowly.
    ring = d.empty("agumaga", parent=root)
    ring.rotation_euler = (math.radians(RING_TILT), 0, 0)
    spin = d.empty("agumaga_spin", parent=ring)
    d.idle(spin, "spin", 0.22, axis=(0, 0, 1))
    r = 1.3
    d.torus("chain", r, 0.011, material="dh_steel", parent=spin, segments=160, ring=10)
    for i in range(8):
        a = math.tau * i / 8
        seed = d.ellipsoid(f"seed_{i}", (0.12, 0.075, 0.06), material="dh_silver", parent=spin, segments=32, rings=16)
        seed.location = (r * math.cos(a), r * math.sin(a), 0)
        seed.rotation_euler = (0, 0, a + math.pi / 2)


if __name__ == "__main__":
    d.run(build, META)
