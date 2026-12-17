"""Bel v14: rubor pintado na pele da cabeça (vertex color suave), sem os discos de bochecha colados; pálpebra sem faixa clara.

blender -b --python blender/tia_bel_v14.py   (parte de out/tia-bel-prototipo/v13/Tia-Bel-v13.blend, só leitura)
Saídas: out/tia-bel-prototipo/v14/*.png, Tia-Bel-v14.blend, public/cast3d/bel_v14.glb
Obs.: sem os discos, a Bel v14 não tem mais o morph `cheeks` (Cast3D ignora morphs ausentes).
"""
import math
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'out/tia-bel-prototipo/v14'
GLB = ROOT.parent / 'public' / 'cast3d' / 'bel_v14.glb'
OUT.mkdir(parents=True, exist_ok=True)


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'out/tia-bel-prototipo/v13/Tia-Bel-v13.blend'))
sc = bpy.context.scene
head = bpy.data.objects['head']
centers = []
for n in ('cheek.L', 'cheek.R'):
    o = bpy.data.objects[n]
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    centers.append(sum(vs, vs[0] * 0) / len(vs))
    bpy.data.objects.remove(o, do_unlink=True)
# cabeça mais densa para o rubor ficar suave
import bmesh
bm = bmesh.new()
bm.from_mesh(head.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)  # o GLB separa as costuras; sem isso o subsurf racha
bm.to_mesh(head.data)
bm.free()
head.data.shade_smooth()
sub = head.modifiers.new('sub', 'SUBSURF')
sub.levels = 2
with bpy.context.temp_override(object=head, active_object=head, selected_objects=[head]):
    bpy.ops.object.modifier_move_to_index(modifier='sub', index=0)
    bpy.ops.object.modifier_apply(modifier='sub')
col = head.data.color_attributes.new('Pele', 'FLOAT_COLOR', 'POINT')
base, rosy = lin('#c98a63'), lin('#e07a6c')
mw = head.matrix_world
for v in head.data.vertices:
    p = mw @ v.co
    t = 0.0
    for c in centers:
        if p.y < c.y + 0.03:
            t += math.exp(-(((p.x - c.x) / 0.020) ** 2 + ((p.z - c.z) / 0.013) ** 2 + ((p.y - c.y) / 0.03) ** 2))
    t = min(1.0, t) * 0.62
    col.data[v.index].color = [a + (b - a) * t for a, b in zip(base, rosy)] + [1]
skin = head.data.materials[0]
nt = skin.node_tree
vc = nt.nodes.new('ShaderNodeVertexColor')
vc.layer_name = 'Pele'
nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
# pálpebras: material próprio um tom abaixo (sem faixa clara ao apertar os olhos)
lid = bpy.data.materials.new('Bel v14 · pálpebra')
lid.use_nodes = True
b = lid.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (*lin('#b27652'), 1)
b.inputs['Roughness'].default_value = nt.nodes['Principled BSDF'].inputs['Roughness'].default_value
for n in ('lid.L', 'lid.R'):
    bpy.data.objects[n].data.materials[0] = lid


def set_expr(w):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 1.0 if k.name == 'Gestação avançada' else w.get(k.name, 0.0)


cam = bpy.data.objects['CamRosto']
sc.camera = cam
for name, w, ang in (('frente', {}, 0), ('tres-quartos', {}, 35), ('rindo', {'smile': 0.8, 'open': 0.9, 'squint': 0.7, 'browUp': 0.35}, 0)):
    a = math.radians(ang)
    cam.location = (0.95 * math.sin(a), -0.95 * math.cos(a), 1.545)
    cam.rotation_euler = (1.5708, 0, a)
    set_expr(w)
    sc.render.filepath = str(OUT / f'v14-{name}.png')
    bpy.ops.render.render(write_still=True)
set_expr({})
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'Tia-Bel-v14.blend'), copy=True)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in {'MESH', 'ARMATURE'} and o.name not in {'Floor', 'ContactShadow'}:
        o.hide_set(False)
        o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                          export_animations=False, export_skins=True, export_morph=True, export_morph_normal=False)
print('EXPORTADO', GLB)
