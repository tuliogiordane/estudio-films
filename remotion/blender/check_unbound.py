"""Lista malhas que NÃO seguem o esqueleto (filhas do objeto armature, sem modificador Armature e sem osso pai).
No GLB elas ficam paradas quando a cabeça/corpo se mexe. Só lê. blender -b out/X.blend -P check_unbound.py"""
import bpy
bad = []
for o in bpy.data.objects:
    if o.type != 'MESH' or o.name in ('Floor', 'ContactShadow'):
        continue
    arm_mod = any(m.type == 'ARMATURE' and m.object for m in o.modifiers)
    bone_par = o.parent is not None and o.parent_type == 'BONE'
    if not arm_mod and not bone_par:
        p = o.parent
        while p is not None and p.parent_type != 'BONE' and not (p.type == 'MESH' and any(m.type == 'ARMATURE' for m in p.modifiers)):
            p = p.parent
        if p is None:
            bad.append(o.name)
print('UNBOUND', len(bad), sorted(bad)[:60])
