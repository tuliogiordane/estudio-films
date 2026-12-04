"""Kit de cenário, peça 1: maca hospitalar (estilo "massinha": quinas arredondadas, cores suaves).
Rodar: blender -b -P blender/kit_maca.py   -> out/kit_maca.blend + out/kit_maca_*.png
Metros, Z para cima, cabeceira em -Y... aqui: comprimento ao longo de X, cabeceira em +X.
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import M, lin, OUT
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
lib._mats.clear()
col = bpy.data.collections.new("Maca")
bpy.context.scene.collection.children.link(col)

def link(o):
    for c in o.users_collection:
        c.objects.unlink(o)
    col.objects.link(o)
    for p in o.data.polygons if o.type == 'MESH' else []:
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

def sph(name, c, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=c)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    return link(o)

def rail(name, y, x0, x1, z0, z1, mat, r=0.016):
    """Grade lateral: 2 barras horizontais + 3 montantes, arredondadas."""
    for z in (z0, z1):
        cyl(f"{name}_h{z:.2f}", ((x0 + x1) / 2, y, z), r, abs(x1 - x0), mat, rot=(0, math.pi / 2, 0), seg=20)
    for i, x in enumerate((x0, (x0 + x1) / 2, x1)):
        cyl(f"{name}_v{i}", (x, y, (z0 + z1) / 2), r, abs(z1 - z0), mat, seg=20)
        sph(f"{name}_c{i}a", (x, y, z0), r * 1.05, mat)
        sph(f"{name}_c{i}b", (x, y, z1), r * 1.05, mat)
    for z in (z0, z1):
        for x in (x0, x1):
            sph(f"{name}_k{z:.2f}_{x:.2f}", (x, y, z), r * 1.05, mat)

# ---------- materiais ----------
mat_frame = M('#dfe6ea', rough=0.45)            # estrutura cinza claro
mat_metal = M('#b9c4cc', rough=0.3, metal=0.5)   # barras
mat_mattress = M('#3f9fb0', rough=0.7, sss=0.1)  # colchão azul-petróleo
mat_pillow = M('#f4f1e6', rough=0.8)
mat_accent = M('#5fe3b5', rough=0.5)             # menta da marca
mat_rubber = M('#2b3238', rough=0.8)
mat_dark = M('#4a555d', rough=0.5)

L, W = 1.95, 0.72          # comprimento (X) e largura (Y) do colchão
ZT = 0.80                  # altura do topo do colchão

# ---------- base com rodízios ----------
rbox("BaseBar_A", (0, 0.27, 0.20), (1.30, 0.07, 0.07), mat_frame, bevel=0.45)
rbox("BaseBar_B", (0, -0.27, 0.20), (1.30, 0.07, 0.07), mat_frame, bevel=0.45)
rbox("CrossBar_H", (0.62, 0, 0.20), (0.07, 0.62, 0.07), mat_frame, bevel=0.45)
rbox("CrossBar_F", (-0.62, 0, 0.20), (0.07, 0.62, 0.07), mat_frame, bevel=0.45)
for i, (x, y) in enumerate(((0.62, 0.30), (0.62, -0.30), (-0.62, 0.30), (-0.62, -0.30))):
    cyl(f"Fork{i}", (x, y, 0.13), 0.018, 0.12, mat_dark)
    cyl(f"Wheel{i}", (x, y, 0.085), 0.085, 0.045, mat_rubber, rot=(math.pi / 2, 0, 0), seg=36, bevel=0.012)
    cyl(f"Hub{i}", (x, y + (0.027 if y > 0 else -0.027), 0.085), 0.035, 0.012, mat_metal, rot=(math.pi / 2, 0, 0))
# coluna central + chassi superior
rbox("Column", (0, 0, 0.45), (0.16, 0.16, 0.50), mat_metal, bevel=0.3)
rbox("ChassisMain", (-0.05, 0, 0.68), (1.85, 0.50, 0.07), mat_frame, bevel=0.4)
rbox("ChassisSide_A", (-0.05, 0.33, 0.69), (1.90, 0.05, 0.08), mat_frame, bevel=0.45)
rbox("ChassisSide_B", (-0.05, -0.33, 0.69), (1.90, 0.05, 0.08), mat_frame, bevel=0.45)

# ---------- colchão (corpo + encosto articulado) ----------
tilt = math.radians(28)
dirv = (math.cos(tilt), 0, math.sin(tilt))
HX = 0.25                       # dobradiça do encosto
BL = 0.70                       # comprimento do encosto
rbox("Mattress_Body", (-0.35, 0, ZT - 0.05), (1.20, W, 0.11), mat_mattress, bevel=0.45, sub=2)
cb = (HX + dirv[0] * BL / 2, 0, ZT - 0.05 + dirv[2] * BL / 2)
rbox("Mattress_Back", cb, (BL, W, 0.11), mat_mattress, bevel=0.45, sub=2, rot=(0, -tilt, 0))
rbox("BackFrame", (cb[0], 0, cb[2] - 0.075), (BL, W - 0.10, 0.04), mat_frame, bevel=0.45, rot=(0, -tilt, 0))
nrm = (-math.sin(tilt), 0, math.cos(tilt))
pc = (HX + dirv[0] * 0.58 + nrm[0] * 0.10, 0, ZT - 0.05 + dirv[2] * 0.58 + nrm[2] * 0.10)
rbox("Pillow", pc, (0.34, 0.46, 0.11), mat_pillow, bevel=0.45, sub=2, rot=(0, -tilt, 0))
rbox("Sheet", (-0.45, 0, ZT + 0.015), (0.90, W + 0.02, 0.05), mat_pillow, bevel=0.45, sub=2)
rbox("SheetFold", (0.0, 0, ZT + 0.035), (0.10, W + 0.03, 0.06), mat_accent, bevel=0.45, sub=2)

# ---------- grades laterais (subidas) ----------
for sgn, nm in ((1, "L"), (-1, "R")):
    rail(f"Rail{nm}", sgn * (W / 2 + 0.05), -0.80, 0.20, ZT + 0.16, ZT + 0.32, mat_metal)
    rbox(f"RailKnob{nm}", (0.20, sgn * (W / 2 + 0.05), ZT + 0.24), (0.05, 0.05, 0.10), mat_accent, bevel=0.45)
    # suportes: poste desce de cada ponta da grade e prende no chassi (sem flutuar)
    yr = sgn * (W / 2 + 0.05)
    for i, px in enumerate((-0.80, 0.20)):
        cyl(f"RailPost{nm}{i}", (px, yr, (ZT + 0.16 + 0.73) / 2), 0.016, ZT + 0.16 - 0.73, mat_metal, seg=20)
        rbox(f"RailBracket{nm}{i}", (px, sgn * 0.37, 0.70), (0.08, 0.10, 0.07), mat_metal, bevel=0.4)
    rbox(f"RailPlate{nm}", (-0.30, yr, 0.725), (1.12, 0.04, 0.02), mat_metal, bevel=0.4)

# ---------- cabeceira/peseira ----------
rbox("FootBoard", (-0.99, 0, ZT - 0.03), (0.05, W + 0.04, 0.16), mat_frame, bevel=0.4)
# pedal de freio
rbox("BrakePedal", (-0.62, -0.36, 0.17), (0.12, 0.06, 0.04), mat_accent, bevel=0.45)
# suporte de soro encaixado (haste)
rbox("IVBracket", (-0.93, 0.375, 0.69), (0.09, 0.09, 0.07), mat_metal, bevel=0.4)
cyl("IVPoleSocket", (-0.93, 0.40, 0.88), 0.020, 0.40, mat_metal)
cyl("IVPole", (-0.93, 0.40, 1.65), 0.011, 1.60, mat_metal)
rbox("IVHook", (-0.93, 0.40, 2.45), (0.20, 0.025, 0.025), mat_metal, bevel=0.45)
for hx in (-0.09, 0.09):
    sph(f"IVHookTip{hx}", (-0.93 + hx, 0.40, 2.45), 0.022, mat_metal)

# ---------- cena de render ----------
cam = lib.setup_scene(res=(1200, 900))
for n in ("Floor", "ContactShadow"):
    bpy.data.objects[n].select_set(False)
bpy.data.objects.remove(bpy.data.objects["ContactShadow"], do_unlink=True)
fl = bpy.data.objects["Floor"]
fl.data.materials.clear()
fl.data.materials.append(M('#c9d6d6', rough=0.9))
w = bpy.context.scene.world.node_tree.nodes["Background"]
w.inputs[0].default_value = lin('#cfe3e6')
w.inputs[1].default_value = 0.55
cam.data.lens = 55
for n_, e_ in (("Key", 0.30), ("Fill", 0.35), ("Rim", 0.35)):
    bpy.data.lights[n_].energy *= e_
fl.data.materials.clear()
fl.data.materials.append(M('#8fa9ad', rough=0.9))
views = [("tres_quartos", 35), ("lado", 0), ("cabeceira", 90)]
target = (0.0, 0.0, 0.85)
paths = []
for n, az in views:
    a = math.radians(az)
    d = 4.2
    cam.location = (math.sin(a) * d * 0.9, -math.cos(a) * d * 0.9, 1.9)
    cam.rotation_euler = (Vector(target) - Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler()
    p = os.path.join(OUT, f"kit_maca_{n}.png")
    bpy.context.scene.render.filepath = p
    bpy.ops.render.render(write_still=True)
    paths.append(p)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "kit_maca.blend"))
print("OK", paths)
