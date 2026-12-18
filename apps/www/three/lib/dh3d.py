"""
Procedural modelling helpers for the Dahomey 3D collection (Blender 4.5, headless).

Every object script builds its model from these helpers, then calls `run()`, which
exports a raw .glb (compressed later by build-all.mjs), renders the fallback PNG and
writes a small JSON sidecar with the object's metadata.

Conventions shared with the runtime component (registry/dahomey/ui/model-3d):
- Material names starting with `dh_primary`, `dh_brand2`, `dh_brand3` take the theme's
  colours at runtime; every other `dh_*` material keeps its own look.
- A node's glTF extras drive its interaction:
    d3_hover = "rotate" | "translate" | "scale" | "spin" | "pulse", d3_axis = [x, y, z], d3_amount = n
    d3_idle  = "spin" | "blink" | "float" | "sway", d3_speed = n
    d3_look  = n   (moves toward the pointer, for eyes)
  Axes are given in Blender space and converted to glTF (Y up) here.
"""

import bmesh
import bpy
import json
import math
import os
import sys
from mathutils import Matrix, Vector

TAU = math.tau
# Camera shared with the runtime (model-3d/stage.ts): degrees above the horizon, and the
# distance factor around the unit bounding sphere.
ELEVATION = 16
FRAME_MARGIN = 1.22


# ---------------------------------------------------------------- scene

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for c in (bpy.data.meshes, bpy.data.materials, bpy.data.curves, bpy.data.objects):
        for block in list(c):
            c.remove(block)


def args():
    """Arguments after `--`: `<out_dir> [--no-render] [--size N] [--samples N]`."""
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = argv[0] if argv and not argv[0].startswith("--") else os.path.join(os.path.dirname(__file__), "..", ".out")

    def opt(name, default):
        return int(argv[argv.index(name) + 1]) if name in argv else default

    return os.path.abspath(out), "--no-render" not in argv, opt("--size", 1024), opt("--samples", 160)


# ---------------------------------------------------------------- colour

def srgb(hex_code):
    """`#rrggbb` to linear RGBA (Blender's base colour is linear)."""
    h = hex_code.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


# The default theme (Latérite). The runtime recolours these three from the CSS tokens.
PRIMARY = "#c4521a"
BRAND2 = "#6f60e6"
BRAND3 = "#3d9a8b"

_MATS = {
    # name: (base colour, metallic, roughness, extras)
    "dh_primary": (PRIMARY, 0.0, 0.32, {"coat": 0.35}),
    "dh_primary_soft": (PRIMARY, 0.0, 0.55, {}),
    "dh_brand2": (BRAND2, 0.0, 0.32, {"coat": 0.35}),
    "dh_brand3": (BRAND3, 0.0, 0.34, {"coat": 0.3}),
    "dh_silver": ("#e8eaec", 1.0, 0.16, {}),
    "dh_steel": ("#a9adb2", 1.0, 0.36, {}),
    "dh_graphite": ("#2a2c2f", 1.0, 0.42, {}),
    "dh_ceramic": ("#ecebe6", 0.0, 0.22, {"coat": 0.6}),
    "dh_ink": ("#141517", 0.0, 0.42, {}),
    "dh_rubber": ("#1b1c1e", 0.0, 0.82, {}),
    "dh_screen": ("#07080a", 0.0, 0.06, {"coat": 1.0}),
    "dh_glass": ("#f4f7f8", 0.0, 0.04, {"transmission": 1.0, "ior": 1.45}),
    "dh_frost": ("#f4f7f8", 0.0, 0.32, {"transmission": 1.0, "ior": 1.45}),
    "dh_light": ("#fff6e8", 0.0, 0.3, {"emission": 4.0}),
    "dh_wood": ("#7a4322", 0.0, 0.5, {"coat": 0.25}),
    "dh_wood_dark": ("#3a2014", 0.0, 0.5, {}),
    "dh_wood_light": ("#c08a52", 0.0, 0.55, {}),
    "dh_hide": ("#d8c3a0", 0.0, 0.72, {}),
    "dh_gourd": ("#b8742f", 0.0, 0.44, {"coat": 0.25}),
    "dh_cord": ("#e7dcc6", 0.0, 0.85, {}),
    "dh_paper": ("#efeee8", 0.0, 0.8, {}),
    "dh_clay": ("#e6e1d8", 0.0, 0.88, {}),
    "dh_white": ("#f5f6f0", 0.0, 0.35, {}),
    "dh_eye": ("#f7f5f0", 0.0, 0.18, {"coat": 0.8}),
    "dh_pupil": ("#0b0b0d", 0.0, 0.12, {"coat": 1.0}),
    "dh_nebula": ("#16121a", 0.0, 0.12, {"coat": 1.0}),
    "dh_primary_glow": (PRIMARY, 0.0, 0.3, {"emission": 2.0}),
    "dh_brand2_glow": (BRAND2, 0.0, 0.3, {"emission": 2.0}),
    "dh_brand3_glow": (BRAND3, 0.0, 0.3, {"emission": 2.0}),
    "dh_aluminium": ("#c9ccd0", 1.0, 0.3, {}),
    "dh_brand2_soft": (BRAND2, 0.0, 0.6, {}),
    "dh_shell_base": ("#e6dccb", 0.0, 0.3, {"coat": 0.4}),
    "dh_clay_wall": ("#b98a62", 0.0, 0.9, {}),
    "dh_coffee": ("#2b160c", 0.0, 0.08, {"coat": 1.0}),
    "dh_white_soft": ("#f5f6f0", 0.0, 0.9, {}),
    "dh_ui_line_soft": ("#b9bbc2", 0.0, 0.7, {}),
    "dh_brand2_glass": (BRAND2, 0.0, 0.05, {"transmission": 0.85, "ior": 1.45}),
    "dh_terracotta": ("#a4512b", 0.0, 0.78, {}),
    "dh_straw": ("#c9a564", 0.0, 0.85, {}),
    "dh_shell": ("#f2ece0", 0.0, 0.2, {"coat": 0.7}),
    "dh_silver_mesh": ("#d4d7da", 1.0, 0.42, {}),
    "dh_graphite_key": ("#232428", 0.0, 0.55, {}),
    "dh_ink_gloss": ("#101113", 0.0, 0.1, {"coat": 1.0}),
    "dh_ui_panel": ("#17181c", 0.0, 0.4, {"emission": 0.6}),
    "dh_ui_line": ("#5d6068", 0.0, 0.4, {"emission": 0.8}),
    "dh_brand3_soft": (BRAND3, 0.0, 0.6, {}),
}


# Procedural surfaces the runtime reproduces in its shader (model-3d/materials.ts):
# name: (second tone, stretch along the object's Z, scale, contrast).
_GRAIN = {
    "dh_wood": ("#4a2512", 0.12, 7.0, 1.0),
    "dh_wood_dark": ("#22120a", 0.12, 7.0, 1.0),
    "dh_wood_light": ("#9a6a3c", 0.12, 7.0, 1.0),
    "dh_hide": ("#bfa27a", 1.0, 3.0, 0.6),
    "dh_gourd": ("#8a4f1c", 1.0, 2.2, 0.7),
    "dh_straw": ("#9c7a3e", 0.1, 9.0, 1.0),
    "dh_terracotta": ("#7e3a1d", 1.0, 4.0, 0.5),
}


def _grain(m, colour, second, stretch, scale, contrast):
    """Wood grain (noise stretched along Z) or mottling (round noise), between two tones."""
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, scale * stretch)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.55
    noise.inputs["Distortion"].default_value = 1.2 if stretch < 1 else 0.3
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    lo = 0.5 - 0.22 * contrast
    hi = 0.5 + 0.22 * contrast
    els[0].position, els[0].color = lo, srgb(second)
    els[1].position, els[1].color = hi, srgb(colour)
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])


def _nebula(m):
    """Blender preview of the runtime's nebula shader: dark glass clouded with the theme's two inks."""
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.9
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.5
    noise.inputs["Distortion"].default_value = 0.8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.38, srgb("#060509")
    els[1].position, els[1].color = 0.74, srgb(BRAND2)
    deep = els.new(0.5)
    deep.color = srgb("#3a1408")
    mid = els.new(0.62)
    mid.color = srgb(PRIMARY)
    nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = 0.25
    p.inputs["Coat Roughness"].default_value = 0.14


def mat(name):
    """One of the shared `dh_*` materials, created once per scene."""
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    colour, metal, rough, extra = _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = srgb(colour)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if "coat" in extra:
        p.inputs["Coat Weight"].default_value = extra["coat"]
        p.inputs["Coat Roughness"].default_value = 0.08
    if "transmission" in extra:
        p.inputs["Transmission Weight"].default_value = extra["transmission"]
        p.inputs["IOR"].default_value = extra["ior"]
    if "emission" in extra:
        p.inputs["Emission Color"].default_value = srgb(colour)
        p.inputs["Emission Strength"].default_value = extra["emission"]
    if name == "dh_nebula":
        _nebula(m)
    if name in _GRAIN:
        _grain(m, colour, *_GRAIN[name])
    m.diffuse_color = srgb(colour)
    return m


# ---------------------------------------------------------------- objects

def _link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def empty(name, loc=(0, 0, 0), parent=None):
    """A group node; its origin is the pivot of its hover motion."""
    e = bpy.data.objects.new(name, None)
    e.location = loc
    e.empty_display_size = 0.2
    return _link(e, parent)


def _mesh_object(name, bm, material, parent=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    if material is not None:
        obj.data.materials.append(mat(material) if isinstance(material, str) else material)
    return _link(obj, parent)


def _bevel(obj, width, segments=4, limit="NONE", angle=30):
    if width <= 0:
        return obj
    b = obj.modifiers.new("bevel", "BEVEL")
    b.width = width
    b.segments = segments
    b.limit_method = limit
    if limit == "ANGLE":
        b.angle_limit = math.radians(angle)
    b.harden_normals = False
    b.profile = 0.5
    b.miter_outer = "MITER_ARC"
    return obj


def _subsurf(obj, levels):
    if levels > 0:
        s = obj.modifiers.new("subsurf", "SUBSURF")
        s.levels = levels
        s.render_levels = levels
    return obj


def _weighted(obj):
    w = obj.modifiers.new("weighted", "WEIGHTED_NORMAL")
    w.keep_sharp = True
    return obj


def place(obj, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    obj.location = loc
    obj.rotation_euler = [math.radians(a) for a in rot]
    if scale is not None:
        obj.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
    return obj


def box(name, size, loc=(0, 0, 0), radius=0.02, segments=4, material="dh_primary", parent=None, rot=(0, 0, 0)):
    """A box with soft, rounded edges (`radius` in metres)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    obj = _mesh_object(name, bm, material, parent)
    r = min(radius, min(size) * 0.499)
    _bevel(obj, r, segments)
    _weighted(obj)
    return place(obj, loc, rot)


def cylinder(name, radius, depth, loc=(0, 0, 0), bevel=0.01, segments=3, verts=64, material="dh_primary", parent=None, rot=(0, 0, 0)):
    """An upright cylinder (along Z) with softened rims."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts, radius1=radius, radius2=radius, depth=depth)
    obj = _mesh_object(name, bm, material, parent)
    _bevel(obj, min(bevel, radius * 0.45, depth * 0.45), segments, "ANGLE", 40)
    _weighted(obj)
    return place(obj, loc, rot)


def sphere(name, radius, loc=(0, 0, 0), material="dh_primary", parent=None, segments=48, rings=24, scale=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=rings, radius=radius)
    obj = _mesh_object(name, bm, material, parent)
    return place(obj, loc, scale=scale)


def lathe(name, profile, loc=(0, 0, 0), material="dh_primary", parent=None, segments=72, subsurf=0, rot=(0, 0, 0), smooth=True):
    """
    Revolves a (radius, height) profile around Z. A radius of 0 at either end closes it
    with a pole. UVs: u around, v along the profile.
    """
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    rings = []
    lengths = [0.0]
    for a, b in zip(profile, profile[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))
    total = lengths[-1] or 1.0
    for r, z in profile:
        if r <= 1e-6:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(TAU * i / segments), r * math.sin(TAU * i / segments), z)) for i in range(segments)])
    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        va, vb = lengths[k] / total, lengths[k + 1] / total
        for i in range(segments):
            j = (i + 1) % segments
            ua, ub = i / segments, (i + 1) / segments
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                f = bm.faces.new((a[0], b[i], b[j]))
                coords = [((ua + ub) / 2, va), (ua, vb), (ub, vb)]
            elif len(b) == 1:
                f = bm.faces.new((a[i], b[0], a[j]))
                coords = [(ua, va), ((ua + ub) / 2, vb), (ub, va)]
            else:
                f = bm.faces.new((a[i], b[i], b[j], a[j]))
                coords = [(ua, va), (ua, vb), (ub, vb), (ub, va)]
            for loop, c in zip(f.loops, coords):
                loop[uv].uv = c
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _mesh_object(name, bm, material, parent, smooth)
    _subsurf(obj, subsurf)
    return place(obj, loc, rot)


def torus(name, major, minor, loc=(0, 0, 0), material="dh_primary", parent=None, rot=(0, 0, 0), segments=96, ring=32, arc=1.0):
    """A torus around Z; `arc` < 1 leaves it open (with round caps)."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    closed = arc >= 0.999
    steps = segments if closed else max(8, int(segments * arc))
    grid = []
    for i in range(steps if closed else steps + 1):
        t = TAU * arc * i / steps
        c = Vector((math.cos(t), math.sin(t), 0))
        grid.append([bm.verts.new(c * (major + minor * math.cos(TAU * k / ring)) + Vector((0, 0, minor * math.sin(TAU * k / ring)))) for k in range(ring)])
    n = len(grid)
    for i in range(n if closed else n - 1):
        a, b = grid[i], grid[(i + 1) % n]
        for k in range(ring):
            m = (k + 1) % ring
            f = bm.faces.new((a[k], b[k], b[m], a[m]))
            for loop, c in zip(f.loops, [(i / n, k / ring), ((i + 1) / n, k / ring), ((i + 1) / n, (k + 1) / ring), (i / n, (k + 1) / ring)]):
                loop[uv].uv = c
    if not closed:
        for end in (0.0, arc):
            t = TAU * end
            centre = Vector((major * math.cos(t), major * math.sin(t), 0))
            bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=minor, matrix=Matrix.Translation(centre), calc_uvs=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _mesh_object(name, bm, material, parent)
    return place(obj, loc, rot)


def tube(name, points, radius, material="dh_steel", parent=None, closed=False, smooth=True, resolution=12, taper=None):
    """A round tube along 3D points (a bezier through them when `smooth`)."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    cu.resolution_u = resolution
    if smooth:
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(len(points) - 1)
        for bp, p in zip(sp.bezier_points, points):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = "AUTO"
    else:
        sp = cu.splines.new("POLY")
        sp.points.add(len(points) - 1)
        for pt, p in zip(sp.points, points):
            pt.co = (*p, 1)
    sp.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, cu)
    if material:
        obj.data.materials.append(mat(material))
    _link(obj, parent)
    return obj


def catmull(points, steps=12, closed=False):
    """A smooth Catmull-Rom path through 3D points."""
    pts = [Vector(p) for p in points]
    n = len(pts)
    out = []
    count = n if closed else n - 1
    for i in range(count):
        p0 = pts[(i - 1) % n] if closed else pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed else pts[min(i + 2, n - 1)]
        for k in range(steps):
            t = k / steps
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    if not closed:
        out.append(pts[-1])
    return out


def smooth_profile(points, steps=6):
    """A (radius, height) profile made smooth (Catmull-Rom), for lathes without subdivision."""
    return [(max(0.0, p.x), p.y) for p in catmull([(r, z, 0) for r, z in points], steps)]


def strip(name, points, width, thickness=0.012, side=(0, 1, 0), material="dh_brand2", parent=None, closed=False, steps=10, widths=None, subsurf=1):
    """
    A flat ribbon along a smooth path: `width` across `side` (or a callable giving the side
    vector at parameter t in 0..1), `thickness` deep, soft edges. `widths` (callable t -> k)
    tapers it. For bows, tails, straps and cables with a flat section.
    """
    path = catmull(points, steps, closed)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    rows = []
    m = len(path)
    for i, p in enumerate(path):
        t = i / (m if closed else max(m - 1, 1))
        sv = Vector(side(t) if callable(side) else side)
        tangent = (path[(i + 1) % m] - path[i - 1]) if (closed or 0 < i < m - 1) else (path[min(i + 1, m - 1)] - path[max(i - 1, 0)])
        tangent.normalize()
        across = (sv - tangent * sv.dot(tangent)).normalized()
        normal = tangent.cross(across).normalized()
        w = width * (widths(t) if widths else 1.0) / 2
        h = thickness / 2
        rows.append([bm.verts.new(p + across * a + normal * b) for a, b in ((-w, -h), (w, -h), (w, h), (-w, h))])
    n = len(rows)
    for i in range(n if closed else n - 1):
        a, b = rows[i], rows[(i + 1) % n]
        for k in range(4):
            j = (k + 1) % 4
            f = bm.faces.new((a[k], b[k], b[j], a[j]))
            for loop, c in zip(f.loops, [(i / n, k / 4), ((i + 1) / n, k / 4), ((i + 1) / n, (k + 1) / 4), (i / n, (k + 1) / 4)]):
                loop[uv].uv = c
    if not closed:
        bm.faces.new(list(reversed(rows[0])))
        bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _mesh_object(name, bm, material, parent)
    # Crease the long edges a little so the section stays flat with rounded corners.
    _bevel(obj, thickness * 0.45, 2, "ANGLE", 50)
    _subsurf(obj, subsurf)
    return obj


def ellipsoid(name, radii, loc=(0, 0, 0), rot=(0, 0, 0), material="dh_white", parent=None, segments=48, rings=24):
    obj = sphere(name, 1.0, loc=loc, material=material, parent=parent, segments=segments, rings=rings, scale=radii)
    obj.rotation_euler = [math.radians(a) for a in rot]
    return obj


def on_sphere(radius, lat, lon):
    """A point on a sphere seen from the front (-Y): `lat` up, `lon` to the right, degrees."""
    la, lo = math.radians(lat), math.radians(lon)
    return Vector((radius * math.cos(la) * math.sin(lo), -radius * math.cos(la) * math.cos(lo), radius * math.sin(la)))


def face_out(obj, direction):
    """Turns an object so its local +Z points along `direction`."""
    obj.rotation_euler = Vector(direction).to_track_quat("Z", "Y").to_euler()
    return obj


def shape(name, loops, depth, bevel=0.01, loc=(0, 0, 0), rot=(0, 0, 0), material="dh_primary", parent=None, smooth=False, resolution=12):
    """
    Extrudes 2D outlines (XY, metres) by `depth` along Z with a round bevel of `bevel`.
    `loops` is one outline or a list of them; inner loops become holes. `smooth` makes
    the outline a bezier through its points (for organic shapes).
    """
    if loops and isinstance(loops[0][0], (int, float)):
        loops = [loops]
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = max(0.0, depth / 2 - bevel)
    cu.bevel_depth = bevel
    cu.bevel_resolution = 4
    cu.resolution_u = resolution
    for loop in loops:
        if smooth:
            sp = cu.splines.new("BEZIER")
            sp.bezier_points.add(len(loop) - 1)
            for bp, p in zip(sp.bezier_points, loop):
                bp.co = (p[0], p[1], 0)
                bp.handle_left_type = bp.handle_right_type = "AUTO"
        else:
            sp = cu.splines.new("POLY")
            sp.points.add(len(loop) - 1)
            for pt, p in zip(sp.points, loop):
                pt.co = (p[0], p[1], 0, 1)
        sp.use_cyclic_u = True
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat(material))
    _link(obj, parent)
    return place(obj, loc, rot)


def rounded_rect(w, h, r, steps=6):
    """Outline of a rounded rectangle centred on the origin."""
    r = min(r, w / 2, h / 2)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(steps + 1):
            a = math.radians(a0 + 90 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle(r, n=48, cx=0.0, cy=0.0):
    return [(cx + r * math.cos(TAU * i / n), cy + r * math.sin(TAU * i / n)) for i in range(n)]


def displace(obj, strength, scale, seed=0):
    """Organic, deterministic surface noise (blob, calabash)."""
    tex = bpy.data.textures.new(f"{obj.name}_noise", "CLOUDS")
    tex.noise_scale = scale
    tex.noise_depth = 1
    d = obj.modifiers.new("displace", "DISPLACE")
    d.texture = tex
    d.strength = strength
    d.mid_level = 0.5
    d.texture_coords = "LOCAL"
    if seed:
        obj.location.z += 0  # keep the seed parameter for reproducible variants
    return obj


# ---------------------------------------------------------------- interaction metadata

def _to_gltf(axis):
    x, y, z = axis
    return [x, z, -y]


def hover(obj, kind, amount, axis=(0, 0, 1)):
    """What this node does while the pointer is over the object."""
    obj["d3_hover"] = kind
    obj["d3_axis"] = _to_gltf(axis)
    obj["d3_amount"] = amount
    return obj


def idle(obj, kind, speed=1.0, axis=(0, 0, 1), amount=0.0):
    """What this node does on its own."""
    obj["d3_idle"] = kind
    obj["d3_speed"] = speed
    obj["d3_idle_axis"] = _to_gltf(axis)
    obj["d3_idle_amount"] = amount
    return obj


def look(obj, amount):
    """The node shifts toward the pointer by up to `amount` metres (eyes)."""
    obj["d3_look"] = amount
    return obj


# ---------------------------------------------------------------- finishing

def _apply_all():
    """Curves to meshes, modifiers applied, every mesh UV-unwrapped."""
    for obj in list(bpy.data.objects):
        if obj.type not in ("MESH", "CURVE"):
            continue
        bpy.context.view_layer.objects.active = obj
        for o in bpy.context.selected_objects:
            o.select_set(False)
        obj.select_set(True)
        if obj.type == "CURVE":
            bpy.ops.object.convert(target="MESH")
            obj.data.shade_smooth()
        else:
            for m in list(obj.modifiers):
                bpy.ops.object.modifier_apply(modifier=m.name)
        me = obj.data
        if not me.uv_layers:
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.select_all(action="SELECT")
            bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
            bpy.ops.object.mode_set(mode="OBJECT")
        obj.select_set(False)


def _is_live(obj):
    return any(k.startswith("d3_") for k in obj.keys())


def _join_static(root):
    """Joins the plain meshes under each node into one, so the file has few nodes."""
    groups = {}
    for obj in bpy.data.objects:
        if obj.type != "MESH" or _is_live(obj):
            continue
        groups.setdefault(obj.parent, []).append(obj)
    for parent, objs in groups.items():
        if len(objs) < 2:
            continue
        for o in bpy.context.selected_objects:
            o.select_set(False)
        # Keep children of the meshes being joined attached to the result.
        target = objs[0]
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = target
        bpy.ops.object.join()
        target.name = f"{parent.name if parent else root.name}_body"


def stats():
    tris = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            tris += len(obj.data.loop_triangles)
    return tris


def _fit(root):
    """Centres the model on the origin and scales it to a 2 m bounding sphere."""
    bpy.context.view_layer.update()
    pts = []
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            pts += [obj.matrix_world @ v.co for v in obj.data.vertices]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    centre = (lo + hi) / 2
    radius = max((p - centre).length for p in pts)
    k = 1.0 / radius
    root.location = -centre * k
    root.scale = (k, k, k)
    bpy.context.view_layer.update()
    return radius


def _setup_render(path, size=1024, samples=160):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        scene.cycles.device = "GPU"
    except Exception:
        scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 12
    scene.cycles.transmission_bounces = 12
    scene.cycles.glossy_bounces = 6
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    # The same tone mapping as the runtime (three.js NeutralToneMapping).
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.render.filepath = path

    # A soft, neutral studio: a dim grey world, one large key, a fill, a rim and a top light.
    world = bpy.data.worlds.new("studio")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.62, 0.63, 0.65, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.3
    scene.world = world

    def area(name, loc, energy, size_, shape="DISK"):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy
        light.shape = shape
        light.size = size_
        if shape == "RECTANGLE":
            light.size_y = size_ * 0.6
        obj = bpy.data.objects.new(name, light)
        obj.location = loc
        direction = -Vector(loc)
        obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(obj)

    area("key", (-3.4, -3.6, 4.4), 480, 3.6, "RECTANGLE")
    area("fill", (4.2, -2.4, 1.2), 110, 5.0)
    area("rim", (1.6, 4.4, 2.6), 420, 3.0)
    area("top", (0.0, 0.0, 5.5), 140, 2.6, "RECTANGLE")

    # A shadow catcher under the model: a soft contact shadow, transparent elsewhere.
    bpy.context.view_layer.update()
    lo = min((o.matrix_world @ Vector(c)).z for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, lo))
    floor = bpy.context.active_object
    floor.is_shadow_catcher = True

    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens_unit = "FOV"
    cam_data.angle = math.radians(30)
    cam = bpy.data.objects.new("cam", cam_data)
    # Same view as the runtime: ELEVATION degrees above, the bounding sphere filling the frame.
    elev = math.radians(ELEVATION)
    dist = 1.0 / math.sin(math.radians(15)) * FRAME_MARGIN
    cam.location = (0, -dist * math.cos(elev), dist * math.sin(elev))
    cam.rotation_euler = (math.pi / 2 - elev, 0, 0)
    scene.collection.objects.link(cam)
    scene.camera = cam


def run(build, meta):
    """Builds, exports `<slug>.raw.glb`, renders `<slug>.png`, writes `<slug>.json`."""
    out, render, size, samples = args()
    os.makedirs(out, exist_ok=True)
    reset()
    slug = meta["slug"]
    root = empty(slug)
    build(root)
    _apply_all()
    _join_static(root)
    tris = stats()
    _fit(root)
    # The resting turn the runtime starts from (radians, around the up axis), as in the PNG.
    root["d3_yaw"] = math.radians(meta.get("yaw", -28))

    for o in bpy.context.selected_objects:
        o.select_set(False)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(out, f"{slug}.raw.glb"),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_extras=True,
        export_texcoords=False,
        export_normals=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_materials="EXPORT",
        use_selection=False,
    )

    if render:
        # Turn the model around its centre (the origin, after _fit), as the runtime does.
        turn = empty("turntable")
        root.parent = turn
        turn.rotation_euler = (0, 0, math.radians(meta.get("yaw", -28)))
        bpy.context.view_layer.update()
        _setup_render(os.path.join(out, f"{slug}.png"), size, samples)
        bpy.ops.render.render(write_still=True)

    with open(os.path.join(out, f"{slug}.json"), "w") as f:
        json.dump({**meta, "triangles": tris}, f, ensure_ascii=False, indent=2)
    print(f"[dh3d] {slug}: {tris} triangles")
