"""Teste de pose da Lupa nova (como na ficha: braço direito levantado segurando a lupa de pé, de frente).
Abre out/lupa_novo.blend, procura os sinais/ângulos certos dos ossos, salva out/lupa_novo_pose.blend e renderiza prévias."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils import Vector

D = math.radians
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 'lupa_novo.blend'))
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
pb = arm.pose.bones
for b in pb:
    b.rotation_mode = 'XYZ'
dg = bpy.context.evaluated_depsgraph_get()


def W(v):
    return arm.matrix_world @ v


def upd():
    bpy.context.view_layer.update()


def glass_info():
    dg_ = bpy.context.evaluated_depsgraph_get()
    o = bpy.data.objects['mag_glass'].evaluated_get(dg_)
    me = o.to_mesh()
    c = Vector()
    n = Vector()
    for p in me.polygons:
        c += p.center * p.area
        a = p.normal * p.area
        n += a if a.y < 0 else -a
    tot = sum(p.area for p in me.polygons)
    c = o.matrix_world @ (c / tot)
    n = (o.matrix_world.to_3x3() @ n).normalized()
    o.to_mesh_clear()
    return c, n


best = None
for ux in (-30, 30):
    for uz in (-25, 25):
        pb['upperarm.R'].rotation_euler = (D(ux), 0, D(uz))
        upd()
        el = W(pb['forearm.R'].head)
        score = -el.y - (el.x)          # para a frente (-y) e para fora (-x no lado direito)
        if best is None or score > best[0]:
            best = (score, ux, uz)
_, UX, UZ = best
pb['upperarm.R'].rotation_euler = (D(UX), 0, D(UZ))
best = None
for fx in (-115, 115):
    for fz in (-15, 15):
        pb['forearm.R'].rotation_euler = (D(fx), 0, D(fz))
        upd()
        wr = W(pb['hand.R'].head)
        el = W(pb['forearm.R'].head)
        score = wr.z - el.z - 0.5 * abs(wr.x - el.x)
        if best is None or score > best[0]:
            best = (score, fx, fz)
_, FX, FZ = best
pb['forearm.R'].rotation_euler = (D(FX), 0, D(FZ))
# lente: centro e normal em repouso (malha sem deformação), depois levados pela matriz do osso da mão
g = bpy.data.objects['mag_glass']
c0 = Vector()
n0 = Vector()
tot = 0.0
for p in g.data.polygons:
    c0 += p.center * p.area
    tot += p.area
big = max(g.data.polygons, key=lambda p: p.area)   # face da lente (a soma das normais de uma caixa fechada dá zero)
n0 = big.normal.copy()
c0 = g.matrix_world @ (c0 / tot)
n0 = (g.matrix_world.to_3x3() @ n0).normalized()
bone_rest = arm.data.bones['hand.R'].matrix_local


def lens(hx, hy, hz):
    pb['hand.R'].rotation_euler = (D(hx), D(hy), D(hz))
    upd()
    Mh = arm.matrix_world @ pb['hand.R'].matrix @ bone_rest.inverted()
    n = (Mh.to_3x3() @ n0).normalized()
    if n.y > 0:
        n = -n
    return Mh @ c0, n


best = None
for hx in range(-90, 91, 15):
    for hy in range(-90, 91, 15):
        for hz in range(-90, 91, 15):
            c, n = lens(hx, hy, hz)
            wr = W(pb['hand.R'].head)
            head = Vector((0, 0, 1.34 + 0.07 + 0.135))
            near = max(0.0, 0.30 - (c - head).length)
            score = -n.y * 3 + (c.z - wr.z) * 12 - near * 40 - 0.02 * (abs(hx) + abs(hy) + abs(hz)) / 15
            if best is None or score > best[0]:
                best = (score, hx, hy, hz)
_, HX, HY, HZ = best
c, n = lens(HX, HY, HZ)
print('POSE upperarm', UX, UZ, 'forearm', FX, FZ, 'hand', HX, HY, HZ, 'lens center', tuple(round(v, 3) for v in c), 'normal', tuple(round(v, 2) for v in n))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'lupa_novo_pose.blend'))
if 'norender' in sys.argv:
    sys.exit(0)
cam = setup_scene((800, 1100))
top = 1.34 + 0.07 + 0.27 + 0.05
render_views([('frente', 0), ('tq', -35), ('lado', 90)], 'lupa_novo_pose', cam, (0, 0, top / 2), top * 2.3)
render_views([('axila', 0), ('axila_tq', -40)], 'lupa_novo_pose', cam, (-0.15, 0, 1.15), 1.4)
print('OK')
