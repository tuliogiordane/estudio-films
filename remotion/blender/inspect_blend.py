"""Resumo de um .blend para exportação: armaduras e ossos, malhas, shape keys ligadas, modificadores pesados, objetos sem pai/sem osso.
Só lê. Rodar: blender -b out/X.blend -P inspect_blend.py"""
import bpy
from collections import Counter
arms = [o for o in bpy.data.objects if o.type == 'ARMATURE']
print('ARMATURES', [(a.name, len(a.data.bones)) for a in arms])
for a in arms:
    print('BONES', a.name, sorted(b.name for b in a.data.bones))
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
print('MESHES', len(meshes), 'types', Counter(o.type for o in bpy.data.objects))
on = [(o.name, k.name, round(k.value, 2)) for o in meshes if o.data.shape_keys for k in o.data.shape_keys.key_blocks[1:] if k.value != 0]
print('SHAPEKEYS_ON', on[:40], len(on))
keys = sorted({k.name for o in meshes if o.data.shape_keys for k in o.data.shape_keys.key_blocks[1:]})
print('SHAPEKEY_NAMES', keys)
loose = [o.name for o in meshes if not o.parent and not any(m.type == 'ARMATURE' for m in o.modifiers)]
print('NO_RIG', loose[:40], len(loose))
mods = Counter((m.type, getattr(m, 'levels', None)) for o in meshes for m in o.modifiers)
print('MODS', dict(mods))
dg = bpy.context.evaluated_depsgraph_get()
tot = 0
big = []
for o in meshes:
    if o.hide_render:
        continue
    n = len(o.evaluated_get(dg).data.vertices)
    tot += n
    big.append((n, o.name))
print('VERTS_EVAL', tot, sorted(big)[-8:])
print('ANIM', [(o.name, o.animation_data.action.name) for o in bpy.data.objects if o.animation_data and o.animation_data.action])
print('HIDDEN', [o.name for o in bpy.data.objects if o.hide_render or o.hide_viewport][:30])
zs = [ (o.matrix_world @ __import__('mathutils').Vector(c)).z for o in meshes for c in o.bound_box]
print('HEIGHT', round(min(zs), 3), round(max(zs), 3))
