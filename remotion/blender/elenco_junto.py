"""Foto de grupo do elenco atual (versões em trabalho/aprovadas mais recentes), lado a lado, para comparar proporções e estilo.
Só lê os .blend (não regrava nenhum). Saída: out/elenco_junto_frente.png e _tq.png. Rodar: blender -b -P elenco_junto.py"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils import Vector

CAST = [  # (arquivo em out/, rótulo) — ordem da esquerda para a direita na foto
    ('zeca_roupa.blend', 'Zeca'),
    ('nico_novo.blend', 'Nico'),
    ('lupa_v3.blend', 'Lupa'),
    ('nena_novo.blend', 'Vo Nena'),
    ('pipo_novo.blend', 'Pipo'),
    ('pixel_sem_coleira.blend', 'Pixel'),
]
GAP = 0.18

bpy.ops.wm.read_factory_settings(use_empty=True)
cursor = 0.0
report = []
for fname, label in CAST:
    path = os.path.join(OUT, fname)
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.objects = list(src.objects)
    col = bpy.data.collections.new(label)
    bpy.context.scene.collection.children.link(col)
    objs = []
    for o in dst.objects:
        if o is None:
            continue
        if o.type in ('LIGHT', 'CAMERA') or o.name.startswith(('Floor', 'ContactShadow')):
            bpy.data.objects.remove(o, do_unlink=True)
            continue
        col.objects.link(o)
        objs.append(o)
        if o.type == 'MESH' and o.data.shape_keys:          # zera expressões (evita a 'bola vinho' dos arquivos antigos)
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 0.0
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs if o.type in ('MESH', 'CURVE') and not o.hide_render for c in o.bound_box]
    xs, ys, zs = [p.x for p in pts], [p.y for p in pts], [p.z for p in pts]
    w = max(xs) - min(xs)
    dx = cursor - min(xs)
    for o in objs:
        if o.parent is None:
            o.location.x += dx
    cursor += w + GAP
    report.append((label, round(max(zs) - min(zs), 2), round(w, 2), len(objs)))
bpy.context.view_layer.update()
for r in report:
    print('ELENCO', r)
total = cursor - GAP
cam = setup_scene((2600, 1150), samples=64)
cam.data.lens = 50
H = max(r[1] for r in report)
tgt = (total / 2, 0, H * 0.5)
dist = max(total / 2 / math.tan(math.radians(17.5)), H / 2 / math.tan(math.radians(8.5)))
render_views([('frente', 0), ('tq', -25)], 'elenco_junto', cam, tgt, dist)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'elenco_junto.blend'))
print('OK')
