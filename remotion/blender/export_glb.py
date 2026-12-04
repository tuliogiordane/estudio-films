"""Exporta cada .blend para GLB (sem chão/luzes/câmera) em ../public/cast3d/. blender -b -P export_glb.py"""
import bpy, os
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.normpath(os.path.join(HERE, '..', 'public', 'cast3d'))
os.makedirs(DEST, exist_ok=True)
import sys
NAMES = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['nico', 'lupa', 'pipo', 'nena', 'zeca', 'pixel', 'maos', 'organs', 'nico_v2', 'lupa_v2', 'pipo_v2', 'nena_v2', 'zeca_v2']
for name in NAMES:
    bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', name + '.blend'))
    for o in list(bpy.data.objects):
        if o.name in ('Floor', 'ContactShadow') or o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o, do_unlink=True)
    out = os.path.join(DEST, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                              export_animations=False, export_skins=True, export_morph=True, export_morph_normal=False, export_cameras=False, export_lights=False)
    print('EXPORTED', name, os.path.getsize(out))
