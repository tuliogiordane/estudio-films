"""Lista materiais de um GLB com textura (para conferir o tricô). Rodar: blender -b -P glb_materials.py -- nena_v4"""
import bpy, os, sys
name = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'cast3d', name + '.glb')))
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    imgs = [n.image.name for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image]
    bsdf = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    col = tuple(round(x, 2) for x in bsdf.inputs['Base Color'].default_value[:3]) if bsdf else None
    linked = bsdf.inputs['Base Color'].is_linked if bsdf else None
    if imgs or 'knit' in m.name.lower():
        print('MAT', m.name, 'imgs', imgs, 'base', col, 'linked', linked, 'users', [o.name for o in bpy.data.objects if o.type == 'MESH' and m.name in [s.material.name for s in o.material_slots if s.material]][:6])
