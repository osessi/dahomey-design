"""Envelope: a paper envelope sealed in the theme colour. The flap opens and the letter rises on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "envelope",
    "title": "Enveloppe",
    "family": "objets",
    "description": "Une enveloppe fermée d'un cachet aux couleurs du thème : le rabat s'ouvre et la lettre sort au survol.",
    "hover": "La lettre sort",
    "tags": ["enveloppe", "email", "message", "courrier", "newsletter", "contact"],
    "yaw": -18,
}


def build(scene_root):
    root = d.empty("standing", parent=scene_root)
    root.rotation_euler = (math.radians(78), 0, 0)
    w, h = 1.3, 0.84
    letter = d.empty("letter", loc=(0, 0, 0.03), parent=root)
    d.hover(letter, "translate", 0.42, axis=(0, 1, 0))
    d.box("paper", (w - 0.12, h - 0.12, 0.012), loc=(0, 0, 0), radius=0.02, material="dh_paper", parent=letter)
    for i in range(4):
        d.box(f"line_{i}", ((w - 0.4) * (1 - 0.18 * (i == 3)), 0.03, 0.004), loc=(-0.02, h / 2 - 0.2 - i * 0.09, 0.008), radius=0.01,
              material="dh_ui_line_soft", parent=letter)
    d.box("back", (w, h, 0.02), loc=(0, 0, 0.0), radius=0.03, material="dh_primary_soft", parent=root)
    # The pocket: two side flaps and a bottom flap folded over the letter.
    d.shape("pocket", [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2 - 0.02), (0.0, -0.02), (-w / 2, h / 2 - 0.02)], 0.022, bevel=0.008,
            loc=(0, 0, 0.05), material="dh_primary", parent=root)
    flap = d.empty("flap", loc=(0, h / 2, 0.05), parent=root)
    d.hover(flap, "rotate", -2.6, axis=(1, 0, 0))
    d.shape("flap_shell", [(-w / 2, 0.0), (w / 2, 0.0), (0.0, -h * 0.58)], 0.02, bevel=0.008, loc=(0, 0, 0.012), material="dh_primary", parent=flap)
    d.cylinder("seal", 0.09, 0.03, loc=(0, -h * 0.5, 0.035), bevel=0.01, material="dh_brand2", parent=flap)


if __name__ == "__main__":
    d.run(build, META)
