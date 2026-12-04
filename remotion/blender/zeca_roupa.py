"""Recortes e caimentos da roupa do Zeca (camiseta solta + bermuda larga) a partir de out/zeca_feliz.blend.
Deforma as cascas shirt_v2/pants_v2 (já pesadas no esqueleto) e acrescenta gola canelada, barras de manga, barra da camiseta,
cós com cordão, bolsos laterais, costuras e barras dobradas na bermuda. Saída: out/zeca_roupa.blend + prévias."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import M
from mathutils import Vector
import humans_v2

bpy.ops.wm.open_mainfile(filepath=os.path.join(lib.OUT, 'zeca_feliz.blend'))
sc = bpy.context.scene
rig = bpy.data.objects['Zeca_Rig']
col = bpy.data.collections['Zeca']
shirt = bpy.data.objects['shirt_v2']
pants = bpy.data.objects['pants_v2']
Z_SLEEVE = 1.386

def noise(a, b=0.0):
    return 0.5 * math.sin(a * 1.0 + 0.7) + 0.3 * math.sin(a * 2.0 + b) + 0.2 * math.sin(a * 4.0 - b)

# ---------------- camiseta: solta e reta, barra caída, mangas largas ----------------
def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)

def sleeve_mode(x, y, z):
    sg = 1 if x > 0 else -1
    ax = sg * 0.205
    u = max(0.0, min(1.0, (1.50 - z) / (1.50 - Z_SLEEVE)))
    k = 1.0 + 0.55 * u ** 1.3 + 0.05 * u * math.sin(4 * math.atan2(y, x - ax))
    return ax + (x - ax) * k, y * k, z - 0.035 * u

def torso_mode(x, y, z):
    if z < 1.40:
        t = max(0.0, min(1.0, (1.40 - z) / 0.34))
        th = math.atan2(y, x)
        k = 1.0 + 0.16 * t ** 1.1 + 0.014 * t * noise(th * 3.0, z * 18)
        x, y, z = x * k, y * (1.0 + 0.20 * t ** 1.1), z - 0.012 * t * (0.5 + 0.5 * math.sin(6 * th))
    return x, y, z

me = shirt.data
for v in me.vertices:
    x, y, z = v.co
    tm = torso_mode(x, y, z)
    if z > 1.30:
        wx = smooth((abs(x) - 0.135) / 0.06)             # transição suave tronco -> manga (sem rasgo na costura)
        sm_ = sleeve_mode(x, y, z)
        nx, ny, nz = (tm[0] + (sm_[0] - tm[0]) * wx, tm[1] + (sm_[1] - tm[1]) * wx, tm[2] + (sm_[2] - tm[2]) * wx)
    else:
        nx, ny, nz = tm
    v.co.x, v.co.y, v.co.z = nx * (1.0 - 0.006 * math.sin(nz * 55)), ny, nz
me.update()

# ---------------- bermuda: perna larga e solta, cós, barras ----------------
mp = pants.data
Z_TOP = 1.136
for v in mp.vertices:
    x, y, z = v.co
    if z < 1.03:
        sg = 1 if x >= 0 else -1
        ax = sg * 0.085
        u = max(0.0, min(1.0, (1.03 - z) / 0.274))
        k = 1.0 + 0.40 * u ** 1.0
        th = math.atan2(y, x - ax)
        k *= 1.0 + 0.012 * u * noise(th * 3.0, z * 14)
        v.co.x = ax + (x - ax) * k
        v.co.y = y * (k * 1.04)
    # caimento: barra com leve ondulação
    if z < 0.80:
        th = math.atan2(y, x)
        v.co.z = z + 0.010 * math.sin(7 * th + (1 if x > 0 else 2))
mp.update()

def bind(o, bone):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    for p in o.data.polygons:
        p.use_smooth = True
    vg = o.vertex_groups.new(name=bone)
    vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    o.parent = rig
    md = o.modifiers.new('Armature', 'ARMATURE')
    md.object = rig
    return o

smat = shirt.data.materials[0]
pmat = pants.data.materials[0]
dark_s = M('#d9a812', 0.8)
dark_p = M('#cf9e12', 0.8)
trim = M('#2d2d33', 0.7)

def bbox_ring(src, zlo, zhi, side=None, minx=None):
    pts = [v.co for v in src.data.vertices if zlo <= v.co.z <= zhi and (side is None or v.co.x * side > 0.0) and (minx is None or abs(v.co.x) > minx)]
    xs, ys, zs = [p.x for p in pts], [p.y for p in pts], [p.z for p in pts]
    return (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, (max(xs) - min(xs)) / 2, (max(ys) - min(ys)) / 2, min(zs)

# gola canelada
b = humans_v2._ring_mesh('gola', 0.0, -0.003, 1.566, 0.064, 0.060, 0.0105, dark_s, col, flat=0.85)
bind(b, 'spine')
# barras das mangas
for sd, sg in (('L', 1), ('R', -1)):
    zl = min(v.co.z for v in shirt.data.vertices if v.co.x * sg > 0.175 and v.co.z > 1.28)
    cx, cy, rx, ry, zmin = bbox_ring(shirt, zl, zl + 0.012, side=sg, minx=0.175)
    r = humans_v2._ring_mesh(f'manga_barra.{sd}', cx, cy, zmin + 0.004, rx, ry, 0.0075, dark_s, col, flat=0.9)
    bind(r, f'upperarm.{sd}')
# barra da camiseta
cx, cy, rx, ry, zmin = bbox_ring(shirt, 1.05, 1.075, minx=None)
b = humans_v2._ring_mesh('camiseta_barra', cx, cy, zmin + 0.006, rx * 0.985, ry * 0.985, 0.0085, smat, col, flat=0.85)
bind(b, 'hips')
# cós da bermuda + cordão
cx, cy, rx, ry, _ = bbox_ring(pants, 1.10, 1.14)
b = humans_v2._ring_mesh('cos', cx, cy, 1.118, rx * 1.003, ry * 1.003, 0.0105, dark_p, col, flat=0.9)
bind(b, 'hips')
for sg in (1, -1):
    c = humans_v2.R if hasattr(humans_v2, 'R') else None
def tube(name, pts, r, mat, bone):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object
    o.data.materials.append(mat)
    return bind(o, bone)
fy = cy - ry * 1.0 - 0.004
for sg in (1, -1):
    tube(f'cordao.{sg}', [(sg * 0.012, fy, 1.116), (sg * 0.020, fy - 0.004, 1.085), (sg * 0.026, fy - 0.003, 1.06)], 0.0032, M('#f2e9c9', 0.7), 'hips')
b = None
# bolsos laterais (aba curva) e costura lateral
for sd, sg in (('L', 1), ('R', -1)):
    cx, cy, rx, ry, zmin = bbox_ring(pants, 0.757, 0.775, side=sg)
    r = humans_v2._ring_mesh(f'bermuda_barra.{sd}', cx, cy, zmin + 0.022, rx * 1.0, ry * 1.0, 0.010, dark_p, col, flat=1.0)
    bind(r, f'thigh.{sd}')
    # dobra de barra (cuff): segundo anel levemente acima
    r2 = humans_v2._ring_mesh(f'bermuda_dobra.{sd}', cx, cy, zmin + 0.050, rx * 1.012, ry * 1.012, 0.0055, pmat, col, flat=1.0)
    bind(r2, f'thigh.{sd}')

# vistas
cam = bpy.data.objects['Cam']; sc.camera = cam
cam.data.type = 'PERSP'; cam.data.sensor_width = 36; cam.data.clip_start = 0.05; cam.data.clip_end = 100
def shot(name, tgt, az, dist, lens=60, el=0.05):
    a = math.radians(az); loc = (tgt[0] + math.sin(a) * dist, tgt[1] - math.cos(a) * dist, tgt[2] + el)
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    sc.render.resolution_x = sc.render.resolution_y = 800
    sc.render.filepath = os.path.join(lib.OUT, f'zeca_roupa_{name}.png'); bpy.ops.render.render(write_still=True)
shot('torso_f', (0, 0, 1.25), 0, 2.3); shot('torso_tq', (0, 0, 1.25), -45, 2.3); shot('torso_costas', (0, 0, 1.25), 180, 2.3); shot('bermuda_tq', (0, 0, 0.95), -40, 2.0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(lib.OUT, 'zeca_roupa.blend'))
print('OK')
