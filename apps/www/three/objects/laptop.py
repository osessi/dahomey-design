"""Laptop: satin shell in the theme's colour, a keyboard, a screen with a small interface. The lid opens wider on hover."""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lib"))
import dh3d as d
from mathutils import Vector

META = {
    "slug": "laptop",
    "title": "Ordinateur portable",
    "family": "tech",
    "description": "Un ordinateur portable à la coque satinée aux couleurs du thème, clavier et écran allumé : l'écran s'ouvre davantage au survol.",
    "hover": "L'écran s'ouvre",
    "tags": ["ordinateur", "laptop", "portable", "travail", "code", "tech", "écran"],
    "yaw": -24,
}

W, D, T = 1.5, 1.02, 0.055  # base width, depth, thickness
LT = 0.034  # lid thickness
LH = 0.98  # lid height


def build(root):
    d.box("base", (W, D, T), loc=(0, 0, T / 2), radius=0.026, segments=5, material="dh_primary", parent=root)
    # Keyboard well and keys.
    top = T
    d.box("well", (W - 0.18, 0.44, 0.01), loc=(0, 0.17, top - 0.002), radius=0.012, material="dh_ink", parent=root)
    kw, gap = 0.083, 0.012
    rows = [13, 13, 12, 11]
    for r, count in enumerate(rows):
        width = count * kw + (count - 1) * gap
        x0 = -width / 2 + kw / 2
        y = 0.34 - r * (kw + gap)
        for c in range(count):
            d.box(f"key_{r}_{c}", (kw, kw * 0.9, 0.014), loc=(x0 + c * (kw + gap), y, top + 0.004), radius=0.012, segments=3, material="dh_graphite_key", parent=root)
    # Space row: modifiers and a long space bar.
    y = 0.34 - 4 * (kw + gap)
    d.box("space", (kw * 5 + gap * 4, kw * 0.9, 0.014), loc=(0, y, top + 0.004), radius=0.012, segments=3, material="dh_graphite_key", parent=root)
    for side in (-1, 1):
        for k in range(3):
            d.box(f"mod_{side}_{k}", (kw, kw * 0.9, 0.014), loc=(side * (kw * 3 + gap * 3 + k * (kw + gap)), y, top + 0.004), radius=0.012, segments=3, material="dh_graphite_key", parent=root)
    # Trackpad, slightly sunk.
    d.box("trackpad", (0.5, 0.27, 0.006), loc=(0, -0.3, top - 0.001), radius=0.03, material="dh_primary_soft", parent=root)

    # The lid turns around the back edge.
    hinge = d.empty("lid", loc=(0, D / 2 - 0.02, T + 0.004), parent=root)
    hinge.rotation_euler = (math.radians(-14), 0, 0)
    d.hover(hinge, "rotate", -0.32, axis=(1, 0, 0))
    d.box("lid_shell", (W, LT, LH), loc=(0, LT / 2, LH / 2), radius=0.024, segments=5, material="dh_primary", parent=hinge)
    d.box("bezel", (W - 0.03, 0.004, LH - 0.03), loc=(0, -0.001, LH / 2), radius=0.03, material="dh_ink", parent=hinge)
    sw, sh = W - 0.1, LH - 0.12
    sz = LH / 2 + 0.015
    d.box("screen", (sw, 0.004, sh), loc=(0, -0.004, sz), radius=0.012, material="dh_screen", parent=hinge)
    # A small interface: a sidebar, a header bar, three cards.
    y = -0.0068
    left = -sw / 2 + 0.05
    d.box("ui_side", (0.24, 0.002, sh - 0.08), loc=(left + 0.12, y, sz), radius=0.014, material="dh_ui_panel", parent=hinge)
    for i in range(5):
        d.box(f"ui_side_{i}", (0.15 if i else 0.1, 0.002, 0.024), loc=(left + 0.1 + (0 if i else -0.025), y - 0.0015, sz + sh / 2 - 0.1 - i * 0.07), radius=0.01, material="dh_primary_glow" if i == 1 else "dh_ui_line", parent=hinge)
    x0 = left + 0.3
    cw = (sw / 2 - 0.05 - x0 - 0.04) / 3
    d.box("ui_title", (0.42, 0.002, 0.05), loc=(x0 + 0.21, y, sz + sh / 2 - 0.1), radius=0.012, material="dh_ui_line", parent=hinge)
    for i, m in enumerate(("dh_primary_glow", "dh_brand2_glow", "dh_brand3_glow")):
        cx = x0 + cw / 2 + i * (cw + 0.02)
        d.box(f"ui_card_{i}", (cw, 0.002, 0.26), loc=(cx, y, sz + 0.07), radius=0.022, material=m, parent=hinge)
    d.box("ui_wide", (3 * cw + 0.04, 0.002, 0.22), loc=(x0 + (3 * cw + 0.04) / 2, y, sz - 0.24), radius=0.022, material="dh_ui_panel", parent=hinge)
    for i in range(3):
        d.box(f"ui_row_{i}", ((3 * cw) * (0.8 - i * 0.18), 0.002, 0.022), loc=(x0 + 0.04 + (3 * cw) * (0.8 - i * 0.18) / 2, y - 0.0015, sz - 0.18 - i * 0.055), radius=0.01, material="dh_ui_line", parent=hinge)
    # The camera dot.
    d.cylinder("camera", 0.008, 0.004, loc=(0, -0.004, LH - 0.03), rot=(90, 0, 0), bevel=0.001, material="dh_ink_gloss", parent=hinge)
    # Feet.
    for sx in (-1, 1):
        for sy in (-1, 1):
            d.cylinder(f"foot_{sx}_{sy}", 0.04, 0.012, loc=(sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), -0.004), bevel=0.005, material="dh_rubber", parent=root)


if __name__ == "__main__":
    d.run(build, META)
