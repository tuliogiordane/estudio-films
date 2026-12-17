"""Exporta a Bel v11 para o Remotion, sem alterar o arquivo Blender."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parent
output = root.parent / 'public' / 'cast3d' / 'bel_v11.glb'
if output.exists():
    raise FileExistsError(output)
bpy.ops.wm.open_mainfile(filepath=str(root / 'out/tia-bel-prototipo/v11/Tia-Bel-v11.blend'))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.objects:
    if obj.type not in {'MESH', 'ARMATURE'} or obj.name in {'Floor', 'ContactShadow'}:
        continue
    obj.hide_set(False)
    obj.select_set(True)
    if obj.type == 'MESH':
        if obj.data.shape_keys:
            for key in obj.data.shape_keys.key_blocks[1:]:
                key.value = 1.0 if key.name == 'Gestação avançada' else 0.0
        if obj.name in {'shoe.L', 'shoe.R'}:
            group = obj.vertex_groups.get('foot.' + obj.name[-1])
            assert group is not None
            for vertex in obj.data.vertices:
                if not any(g.weight > 0 for g in vertex.groups):
                    group.add([vertex.index], 1, 'REPLACE')
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', use_selection=True,
                          export_apply=True, export_yup=True, export_animations=False,
                          export_skins=True, export_morph=True, export_morph_normal=False)
print('EXPORTADO', output, output.stat().st_size)
