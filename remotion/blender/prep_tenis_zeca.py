"""Extrai os tênis do Zeca (feitos pelo Tulio) de out/zeca_roupa.blend, já no espaço do mundo e sem pais,
e grava em out/tenis_zeca.blend para outros personagens (Pipo) reaproveitarem. Rodar: blender -b -P blender/prep_tenis_zeca.py"""
import bpy, os, sys
from mathutils import Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', 'zeca_roupa.blend'))
keys = ('Cabedal', 'Cadar', 'Colar acolchoado', 'Meia', 'Piso de borracha', 'Vira lateral')
objs = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(keys)]
for o in objs:
    m = o.matrix_world.copy()
    o.parent = None
    o.matrix_world = Matrix.Identity(4)
    o.data = o.data.copy()
    o.data.transform(m)
    for md in list(o.modifiers):
        if md.type == 'ARMATURE':
            o.modifiers.remove(md)
    o.vertex_groups.clear()
    o.name = o.name.replace(' ', '_')
out = os.path.join(HERE, 'out', 'tenis_zeca.blend')
bpy.data.libraries.write(out, set(objs), fake_user=True)
print('SAVED', len(objs), out)
