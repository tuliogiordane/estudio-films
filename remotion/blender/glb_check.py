"""Confere um GLB exportado: importa numa cena vazia e renderiza frente e 3/4. Rodar: blender -b -P glb_check.py -- lupa_v3"""
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
name = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'lupa_v3'
bpy.ops.wm.read_factory_settings(use_empty=True)
path = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'cast3d', name + '.glb'))
bpy.ops.import_scene.gltf(filepath=path)
zs = [(o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == 'MESH' for v in o.data.vertices]
top = max(zs) + 0.02
print('GLBCHECK altura', round(max(zs) - min(zs), 3), 'malhas', sum(1 for o in bpy.data.objects if o.type == 'MESH'))
cam = setup_scene((800, 1100))
render_views([('frente', 0), ('tq', -35)], name + '_glb', cam, (0, 0, top / 2), top * 2.3)
print('OK')
