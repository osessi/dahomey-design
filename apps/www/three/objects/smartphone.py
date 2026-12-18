"""Smartphone: a slim shell in the theme colour and a lit screen. It turns to show its back on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "smartphone",
    "title": "Smartphone",
    "family": "tech",
    "description": "Un smartphone à coque satinée, écran allumé et modules de caméra : il pivote au survol pour montrer son dos.",
    "hover": "Il pivote",
    "tags": ["téléphone", "smartphone", "mobile", "app", "tech", "écran"],
    "yaw": -22,
}


def build(root):
    phone = d.empty("phone", loc=(0, 0, 0), parent=root)
    d.hover(phone, "rotate", 0.9, axis=(0, 0, 1))
    w, t, h = 0.56, 0.065, 1.16
    d.box("shell", (w, t, h), radius=0.07, segments=6, material="dh_primary", parent=phone)
    d.box("glass", (w - 0.012, 0.004, h - 0.012), loc=(0, -t / 2, 0), radius=0.064, material="dh_ink_gloss", parent=phone)
    sw, sh = w - 0.05, h - 0.05
    d.box("screen", (sw, 0.003, sh), loc=(0, -t / 2 - 0.002, 0), radius=0.05, material="dh_screen", parent=phone)
    y = -t / 2 - 0.0045
    d.box("island", (0.12, 0.002, 0.032), loc=(0, y, sh / 2 - 0.045), radius=0.016, material="dh_ink", parent=phone)
    d.box("clock", (0.2, 0.002, 0.06), loc=(0, y, sh / 2 - 0.16), radius=0.012, material="dh_ui_line", parent=phone)
    mats = ["dh_primary_glow", "dh_brand2_glow", "dh_brand3_glow", "dh_ui_panel"]
    tile = 0.095
    for r in range(3):
        for c in range(4):
            d.box(f"app_{r}_{c}", (tile, 0.002, tile), loc=(-0.165 + c * 0.11, y, 0.15 - r * 0.125), radius=0.026,
                  material=mats[(r * 4 + c) % 4], parent=phone)
    d.box("dock", (sw - 0.06, 0.002, 0.13), loc=(0, y, -sh / 2 + 0.11), radius=0.04, material="dh_ui_panel", parent=phone)
    d.box("bar", (0.16, 0.002, 0.01), loc=(0, y - 0.001, -sh / 2 + 0.025), radius=0.005, material="dh_ui_line", parent=phone)
    # Camera plateau on the back.
    d.box("plateau", (0.24, 0.016, 0.24), loc=(-0.11, t / 2 + 0.006, h / 2 - 0.16), radius=0.05, material="dh_primary", parent=phone)
    for i, (x, z) in enumerate(((-0.165, h / 2 - 0.105), (-0.165, h / 2 - 0.215), (-0.06, h / 2 - 0.16))):
        d.cylinder(f"lens_ring_{i}", 0.044, 0.02, loc=(x, t / 2 + 0.018, z), rot=(90, 0, 0), bevel=0.006, material="dh_steel", parent=phone)
        d.cylinder(f"lens_{i}", 0.032, 0.012, loc=(x, t / 2 + 0.026, z), rot=(90, 0, 0), bevel=0.004, material="dh_ink_gloss", parent=phone)
    for i, z in enumerate((0.25, 0.12, -0.02)):
        d.box(f"key_{i}", (0.01, 0.024, 0.09 if i else 0.06), loc=(w / 2 + 0.003, 0, z), radius=0.005, material="dh_primary", parent=phone)


if __name__ == "__main__":
    d.run(build, META)
