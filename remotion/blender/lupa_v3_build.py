"""Gera out/lupa_v3.blend (Lupa nova, pose de repouso, código atual) para exportar public/cast3d/lupa_v3.glb.
O lupa_v2.blend / lupa_v2.glb aprovados não são tocados. Rodar: blender -b -P lupa_v3_build.py"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
R, P, hc = humans_v2.build(dict(humans_v2.CHARS['lupa3']))
# conferência: nenhuma forma de rosto ligada (evita a 'bola vinho' na boca)
on = [(o.name, k.name) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys
      for k in o.data.shape_keys.key_blocks[1:] if k.value != 0.0]
print('SHAPEKEYS_ON', on)
R.save('lupa_v3.blend')
print('OK')
