"""Gera out/<saída>.blend de um personagem de humans_v2 (repouso, código atual) sem renders, para exportar GLB.
Não regrava aprovados (recusa nome existente). Rodar: blender -b -P cast_build.py -- <chave em CHARS> <saída>"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2
key, outn = sys.argv[sys.argv.index('--') + 1:][:2]
if os.path.exists(os.path.join(OUT, outn + '.blend')):
    raise SystemExit('JA_EXISTE ' + outn)
R, P, hc = humans_v2.build(dict(humans_v2.CHARS[key]))
on = [(o.name, k.name) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys
      for k in o.data.shape_keys.key_blocks[1:] if k.value != 0.0]
print('SHAPEKEYS_ON', on)
R.save(outn + '.blend')
print('OK')
