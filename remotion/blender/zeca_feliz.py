"""Zeca com expressão jovem, feliz e cheia de energia (faceiro). Parte de Desktop/Zeca-fala.blend (NÃO altera o original):
- remove a animação de teste dos lábios (a Action "Lábios e articulação" sobrescrevia as chaves);
- "assa" a expressão na forma base (Basis) e desloca as demais chaves junto, mantendo fala/expressões funcionando;
- acrescenta bochechas coradas e sardas (sobre a superfície real da cabeça por raycast).
Rodar: blender -b -P blender/zeca_feliz.py -> out/zeca_feliz.blend + prévias out/zeca_feliz_*.png"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import M
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r'C:\Users\Tulio\Desktop\Zeca-fala.blend')
sc = bpy.context.scene
rig = bpy.data.objects['Zeca_Rig']
col = bpy.data.collections['Zeca']

# 1) sem animação de teste nas chaves da boca
mo = bpy.data.objects['Boca do Zeca • fala e expressões']
if mo.data.shape_keys.animation_data:
    mo.data.shape_keys.animation_data_clear()
sc.frame_set(1)

# 2) assar a expressão feliz no Basis
def bake(obj, w):
    sk = obj.data.shape_keys
    if not sk:
        return
    basis = sk.key_blocks['Basis']
    n = len(basis.data)
    old = [basis.data[i].co.copy() for i in range(n)]
    new = [c.copy() for c in old]
    for k, wt in w.items():
        kb = sk.key_blocks.get(k)
        if kb is None or wt == 0:
            continue
        for i in range(n):
            new[i] += (kb.data[i].co - old[i]) * wt
    delta = [new[i] - old[i] for i in range(n)]
    for kb in sk.key_blocks:
        for i in range(n):
            kb.data[i].co += delta[i]          # Basis e todas as outras chaves andam juntas (deltas preservados)
    for i in range(n):
        obj.data.vertices[i].co = new[i]
    for kb in sk.key_blocks:
        kb.value = 0.0 if kb.name != 'Basis' else 1.0

HAPPY = {
    'Boca do Zeca • fala e expressões': {'smile': 1.75, 'open': 0.62, 'openWide': 0.20},
    'eye.L': {'wide': 0.20, 'squint': 0.16}, 'eye.R': {'wide': 0.20, 'squint': 0.16},
    'pupil.L': {'lookUp': 0.12, 'squint': 0.10}, 'pupil.R': {'lookUp': 0.12, 'squint': 0.10},
    'brow.L': {'browUp': 0.80}, 'brow.R': {'browUp': 0.50},   # sobrancelhas levantadas, uma mais alta (faceiro)
}
for name, w in HAPPY.items():
    bake(bpy.data.objects[name], w)

# 3) bochechas coradas + sardas na superfície da cabeça
dg = bpy.context.evaluated_depsgraph_get()
head = bpy.data.objects['head']
tree = BVHTree.FromObject(head, dg)

def surf(x, z):
    hit = tree.ray_cast(Vector((x, -0.5, z)), Vector((0, 1, 0)), 1.0)
    return hit[0], hit[1]

def bind_head(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    for p in o.data.polygons:
        p.use_smooth = True
    vg = o.vertex_groups.new(name='head')
    vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    o.parent = rig
    md = o.modifiers.new('Armature', 'ARMATURE')
    md.object = rig

blush = M('#e0705a', 0.7)
frk = M('#7a4526', 0.8)
def sphere(name, loc, scale, mat, nrm=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    if nrm is not None:
        o.rotation_euler = nrm.to_track_quat('Z', 'Y').to_euler()
    o.data.materials.clear()
    o.data.materials.append(mat)
    bind_head(o)
    return o

for sd, x in (('L', 1), ('R', -1)):
    p, n = surf(x * 0.082, 1.716)
    if p:
        sphere(f'bochecha.{sd}', p + n * 0.0006, (0.023, 0.023, 0.0040), blush, n)
rng = [(0.040, 1.738), (0.060, 1.746), (0.074, 1.738), (0.052, 1.724), (0.020, 1.744)]
for sd, x in (('L', 1), ('R', -1)):
    for i, (ax, az) in enumerate(rng):
        p, n = surf(x * ax, az)
        if p:
            sphere(f'sarda.{sd}{i}', p + n * 0.0003, (0.0034, 0.0034, 0.0014), frk, n)

# 4) vistas para conferir
cam = bpy.data.objects['Cam']; sc.camera = cam
cam.data.type = 'PERSP'; cam.data.sensor_width = 36; cam.data.clip_start = 0.05; cam.data.clip_end = 100; cam.data.lens = 85
tgt = Vector((0, 0, 1.78))
def shot(name, az, res=(800, 800)):
    a = math.radians(az); loc = (math.sin(a) * 1.1, -math.cos(a) * 1.1, 1.81)
    cam.location = loc; cam.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.filepath = os.path.join(lib.OUT, f'zeca_feliz_{name}.png'); bpy.ops.render.render(write_still=True)
shot('frente', 0)
shot('tq', -35)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(lib.OUT, 'zeca_feliz.blend'))
print('OK')
