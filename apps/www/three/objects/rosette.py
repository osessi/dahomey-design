"""The Dahomey rosette: a scalloped badge with a silver ring and two ribbon tails. It turns on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "rosette",
    "title": "Rosette Dahomey",
    "family": "marque",
    "description": "La rosette de Dahomey Design : un insigne festonné cerclé d'argent, une étoile au cœur et deux rubans. Elle tourne au survol.",
    "hover": "La rosette tourne",
    "tags": ["rosette", "badge", "insigne", "vérifié", "récompense", "dahomey", "marque"],
    "yaw": -16,
}


def scallop(r, bumps=16, depth=0.06, n=192):
    pts = []
    for i in range(n):
        a = math.tau * i / n
        k = r + depth * (0.5 + 0.5 * math.cos(a * bumps))
        pts.append((k * math.cos(a), k * math.sin(a)))
    return pts


def star(r_out, r_in, points=8):
    pts = []
    for i in range(points * 2):
        a = math.pi / 2 + math.pi * i / points
        r = r_out if i % 2 == 0 else r_in
        pts.append((r * math.cos(a), r * math.sin(a)))
    return pts


def build(scene_root):
    root = d.empty("stand", parent=scene_root)
    root.rotation_euler = (math.radians(90), 0, 0)  # the badge faces the viewer (-Y)
    # Ribbon tails behind the badge, hanging down with a notch at the end.
    for side in (-1, 1):
        pts = [(side * 0.1, -0.1, -0.05), (side * 0.22, -0.55, -0.06), (side * 0.32, -1.0, -0.05)]
        d.strip(f"tail_{side}", [(x, y, z) for x, y, z in pts], 0.26, 0.03, side=(1, 0, 0), material="dh_brand2", parent=root, steps=8,
                widths=lambda t: 1 - 0.1 * t)
    badge = d.empty("badge", parent=root)
    d.hover(badge, "rotate", 0.75, axis=(0, 0, 1))
    d.shape("disc", scallop(0.62), 0.12, bevel=0.035, material="dh_primary", parent=badge, resolution=2)
    d.torus("ring", 0.47, 0.035, loc=(0, 0, 0.065), material="dh_silver", parent=badge, segments=128, ring=20)
    d.shape("face", [(0.42 * math.cos(math.tau * i / 96), 0.42 * math.sin(math.tau * i / 96)) for i in range(96)], 0.05, bevel=0.02,
            loc=(0, 0, 0.06), material="dh_primary", parent=badge)
    d.shape("star", star(0.3, 0.14), 0.06, bevel=0.022, loc=(0, 0, 0.1), material="dh_silver", parent=badge)


if __name__ == "__main__":
    d.run(build, META)
