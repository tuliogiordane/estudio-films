"""Prende ao esqueleto as malhas soltas (sem Armature e sem osso pai) de um .blend que não sai do humans_v2 (Zeca do Codex, Pixel)
e salva em um arquivo NOVO. Cada peça solta vai inteira para o osso mais próximo do centro dela (ou para o grupo que já tiver).
Rodar: blender -b -P bind_fix.py -- <origem> <saída>"""
import bpy, os, sys
from mathutils import Vector
from mathutils.geometry import intersect_point_line
HERE = os.path.dirname(os.path.abspath(__file__))
src, dst = sys.argv[sys.argv.index('--') + 1:][:2]
out = os.path.join(HERE, 'out', dst + '.blend')
if os.path.exists(out):
    raise SystemExit('JA_EXISTE ' + dst)
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', src + '.blend'))
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
bones = [(b.name, arm.matrix_world @ b.head_local, arm.matrix_world @ b.tail_local) for b in arm.data.bones]


def nearest_bone(p):
    best = None
    for n, h, t in bones:
        q, f = intersect_point_line(p, h, t)
        q = h if f < 0 else t if f > 1 else q
        d = (p - q).length
        if best is None or d < best[0]:
            best = (d, n)
    return best[1]


for o in bpy.data.objects:
    if o.type != 'MESH' or o.name in ('Floor', 'ContactShadow'):
        continue
    if any(m.type == 'ARMATURE' and m.object for m in o.modifiers) or (o.parent and o.parent_type == 'BONE'):
        continue
    groups = [g.name for g in o.vertex_groups if g.name in arm.data.bones]
    if groups:
        bone = groups[0]
    else:
        c = o.matrix_world @ (sum((Vector(b) for b in o.bound_box), Vector()) / 8)
        bone = nearest_bone(c)
        vg = o.vertex_groups.new(name=bone)
        vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    if o.parent is None:
        mw = o.matrix_world.copy()
        o.parent = arm
        o.matrix_world = mw
    md = o.modifiers.new('Armature', 'ARMATURE')
    md.object = arm
    print('BOUND', o.name, '->', bone, '(grupo existente)' if groups else '')
bpy.ops.wm.save_as_mainfile(filepath=out)
print('OK')
