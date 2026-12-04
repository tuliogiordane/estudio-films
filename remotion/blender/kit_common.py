"""Helpers compartilhados do kit de cenário (peças rígidas em estilo "massinha").
Metros, Z para cima. Uso: from kit_common import *; start("Nome"); ...; finish("nome", views, target)
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import M, lin, OUT
from mathutils import Vector

col = None

def start(name):
    global col
    bpy.ops.wm.read_factory_settings(use_empty=True)
    lib._mats.clear()
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col

def link(o):
    for c in o.users_collection:
        c.objects.unlink(o)
    col.objects.link(o)
    if o.type == 'MESH':
        for p in o.data.polygons:
            p.use_smooth = True
    return o

def rbox(name, c, size, mat, bevel=0.35, sub=2, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    if rot:
        o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    bv = o.modifiers.new("Bevel", 'BEVEL')
    bv.width = min(size) * bevel
    bv.segments = 5
    if sub:
        s = o.modifiers.new("Sub", 'SUBSURF')
        s.levels = s.render_levels = sub
    o.data.materials.append(mat)
    return link(o)

def cyl(name, c, r, depth, mat, rot=None, seg=32, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=c)
    o = bpy.context.active_object
    o.name = name
    if rot:
        o.rotation_euler = rot
    if bevel:
        bv = o.modifiers.new("Bevel", 'BEVEL')
        bv.width = bevel
        bv.segments = 4
    o.data.materials.append(mat)
    return link(o)

def sph(name, c, r, mat, scale=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=c)
    o = bpy.context.active_object
    o.name = name
    if scale:
        o.scale = scale
    o.data.materials.append(mat)
    return link(o)

def tube(name, pts, r, mat, poly=False, cyclic=False):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    if poly:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            p.co = (q[0], q[1], q[2], 1)
    else:
        sp = cu.splines.new('BEZIER')
        sp.bezier_points.add(len(pts) - 1)
        for bp, q in zip(sp.bezier_points, pts):
            bp.co = q
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
        sp.resolution_u = 12
    sp.use_cyclic_u = cyclic
    o = bpy.data.objects.new(name, cu)
    col.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.active_object
    o.data.materials.append(mat)
    return link(o)

def glow(hexc, strength=3.0):
    """Material emissivo (telas, luzes)."""
    m = M(hexc, rough=0.4, emit=hexc)
    m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = strength
    return m

def text(name, s, c, size, mat, bold=0.0, align='CENTER'):
    """Texto voltado para -Y (frente do objeto)."""
    bpy.ops.object.text_add(location=c, rotation=(math.pi / 2, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.data.body = s
    o.data.size = size
    o.data.align_x = align
    o.data.align_y = 'CENTER'
    o.data.extrude = bold
    o.data.materials.append(mat)
    col.objects.link(o)
    for cc in o.users_collection:
        if cc is not col:
            cc.objects.unlink(o)
    return o

def render_setup(res=(1200, 900), floor='#8fa9ad', bg='#cfe3e6', no_floor=False):
    cam = lib.setup_scene(res=res)
    bpy.data.objects.remove(bpy.data.objects["ContactShadow"], do_unlink=True)
    fl = bpy.data.objects["Floor"]
    if no_floor:
        bpy.data.objects.remove(fl, do_unlink=True)
    else:
        fl.data.materials.clear()
        fl.data.materials.append(M(floor, rough=0.9))
    w = bpy.context.scene.world.node_tree.nodes["Background"]
    w.inputs[0].default_value = lin(bg)
    w.inputs[1].default_value = 0.55
    for n_, e_ in (("Key", 0.30), ("Fill", 0.35), ("Rim", 0.35)):
        bpy.data.lights[n_].energy *= e_
    cam.data.lens = 55
    return cam

def finish(fname, views, target, dist=4.2, height=1.9, res=(1200, 900), lens=55, **kw):
    """views: [(nome, azimute_graus)]. Salva out/<fname>.blend e out/<fname>_<nome>.png"""
    cam = render_setup(res=res, **kw)
    cam.data.lens = lens
    paths = []
    for n, az in views:
        a = math.radians(az)
        cam.location = (target[0] + math.sin(a) * dist, target[1] - math.cos(a) * dist, height)
        cam.rotation_euler = (Vector(target) - Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
        p = os.path.join(OUT, f"{fname}_{n}.png")
        bpy.context.scene.render.filepath = p
        bpy.ops.render.render(write_still=True)
        paths.append(p)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{fname}.blend"))
    print("OK", paths)


def clock(cx, wy, cz, r=0.20, h=10, m=10, mat_rim=None, mat_face=None, mat_ink=None, mat_sec=None):
    """Relógio analógico na parede cuja face aponta para -Y (wy = y da parede). Horário padrão 10:10.
    Sentido horário visto de frente: ponto a graus do topo = (sin a, cos a) em (x, z); rotação Y = +a."""
    mat_rim = mat_rim or M('#4a555d', rough=0.5)
    mat_face = mat_face or M('#f4f6f7', rough=0.5)
    mat_ink = mat_ink or M('#26323a', rough=0.5)
    mat_sec = mat_sec or M('#e35f5f', rough=0.5)
    cyl("ClockRim", (cx, wy - 0.025, cz), r, 0.05, mat_rim, rot=(math.pi / 2, 0, 0), bevel=0.008)
    cyl("ClockFace", (cx, wy - 0.052, cz), r * 0.88, 0.006, mat_face, rot=(math.pi / 2, 0, 0))
    for k in range(12):
        a = math.radians(k * 30)
        L = r * (0.16 if k % 3 == 0 else 0.09)
        rr = r * 0.88 - 0.012 - L / 2
        rbox(f"Tick{k}", (cx + math.sin(a) * rr, wy - 0.057, cz + math.cos(a) * rr),
             (0.008 if k % 3 else 0.014, 0.003, L), mat_ink, bevel=0.3, sub=0, rot=(0, a, 0))
    def hand(name, deg, L, w, y, mat):
        a = math.radians(deg)
        rbox(name, (cx + math.sin(a) * L / 2, wy - y, cz + math.cos(a) * L / 2), (w, 0.003, L), mat, bevel=0.4, sub=0, rot=(0, a, 0))
    hand("HourHand", (h % 12 + m / 60) * 30, r * 0.50, 0.016, 0.060, mat_ink)
    hand("MinHand", m * 6, r * 0.76, 0.011, 0.064, mat_ink)
    hand("SecHand", 150, r * 0.80, 0.004, 0.068, mat_sec)
    cyl("ClockPin", (cx, wy - 0.070, cz), r * 0.06, 0.008, mat_sec, rot=(math.pi / 2, 0, 0))
