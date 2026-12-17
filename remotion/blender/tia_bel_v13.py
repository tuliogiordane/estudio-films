"""Bel v13: rosto no mesmo estilo da Lupa (lupa_v3), como irmãs.

blender -b --python blender/tia_bel_v13.py
- abre out/tia-bel-prototipo/v11/Tia-Bel-v11.blend (só leitura; corpo, vestido e cabelo da Bel ficam)
- troca cabeça e rosto pelas malhas da Lupa (public/cast3d/lupa_v3.glb), com todos os morphs dela (inclusive cheeks),
  sem óculos, tufo e cabelo; pele #c98a63 fosca como a da Lupa
- diferenças de irmã: cílios mais marcados, sobrancelhas mais arqueadas (brincos, franja e cabelo já são da Bel)
- renders em out/tia-bel-prototipo/v13/, salva Tia-Bel-v13.blend e exporta public/cast3d/bel_v13.glb (não sobrescreve)
"""
from pathlib import Path
import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'out/tia-bel-prototipo/v11/Tia-Bel-v11.blend'
LUPA = ROOT.parent / 'public' / 'cast3d' / 'lupa_v3.glb'
OUT = ROOT / 'out/tia-bel-prototipo/v13'
GLB = ROOT.parent / 'public' / 'cast3d' / 'bel_v13.glb'
OUT.mkdir(parents=True, exist_ok=True)

EXPR = {
    'neutra': {},
    'sorriso': {'smile': 1, 'browUp': 0.25, 'squint': 0.3},
    'riso': {'smile': 0.8, 'open': 0.9, 'squint': 0.7, 'browUp': 0.35},
    'preocupada': {'browSad': 1, 'frown': 0.6},
}
NECK_CUT = 1.436   # topo do pescoço do corpo da Lupa: acima disso vale a cabeça dela
OLD = ('brow.', 'eye.', 'glint.', 'glint2.', 'iris.', 'lash.', 'lid.', 'lip_', 'mouth', 'pupil.', 'Narinas', 'ear.')
KEEP = ('head', 'brow.', 'cheek.', 'ear.', 'eye.', 'glint.', 'glint2.', 'iris.', 'lash.', 'lid.', 'lip_',
        'lowerlid.', 'mouth', 'nostril.', 'pupil.')  # sem lidplate/nose: ficavam atrás dos óculos da Lupa


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


bpy.ops.wm.open_mainfile(filepath=str(SRC))
sc = bpy.context.scene
rig = bpy.data.objects['Tia Bel_Rig']

# 1) tira o rosto antigo e a cabeça esculpida do corpo (fica o pescoço)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.name.startswith(OLD):
        bpy.data.objects.remove(o, do_unlink=True)
import bmesh
body = bpy.data.objects['body_skin']
bm = bmesh.new()
bm.from_mesh(body.data)
mw = body.matrix_world
bmesh.ops.delete(bm, geom=[v for v in bm.verts if ((mw @ v.co).z > NECK_CUT and abs((mw @ v.co).x) < 0.17) or ((mw @ v.co).z > 1.40 and (mw @ v.co).y < -0.04 and abs((mw @ v.co).x) < 0.09)], context='VERTS')
bm.to_mesh(body.data)
bm.free()

# 2) traz o rosto da Lupa
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(LUPA))
skin = None
for o in [o for o in bpy.data.objects if o not in before]:
    base = o.name.split('.0')[0] if o.name.endswith(('.001', '.002')) else o.name
    keep = o.type == 'MESH' and (base == 'head' or (base != 'head' and base.startswith(KEEP) and not base.startswith('head')))
    if not keep:
        continue
    m = o.matrix_world.copy()
    o.parent = rig
    o.matrix_world = m
    for mod in o.modifiers:
        if mod.type == 'ARMATURE':
            mod.object = rig
    for c in o.users_collection:
        c.objects.unlink(o)
    rig.users_collection[0].objects.link(o)
    o.name = base
    for i, mat in enumerate(o.data.materials):
        if mat and mat.name.startswith('m_c68660'):
            if skin is None:
                skin = mat.copy()
                skin.name = 'Bel v13 · pele fosca (como a Lupa)'
                skin.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin('#c98a63'), 1)
            o.data.materials[i] = skin
for o in [o for o in bpy.data.objects if o not in before and o.parent != rig]:
    bpy.data.objects.remove(o, do_unlink=True)
# corpo (pescoço) com o mesmo acabamento fosco da cabeça nova
lb = skin.node_tree.nodes['Principled BSDF']
for name in ('Bel · pele e rubor suave', 'm_c98a63'):
    b = bpy.data.materials[name].node_tree.nodes['Principled BSDF']
    for k in ('Roughness', 'Specular IOR Level', 'Subsurface Weight', 'Coat Weight'):
        b.inputs[k].default_value = lb.inputs[k].default_value


# 3) toque de irmã: cílios mais marcados, sobrancelha mais arqueada
def co(layer):
    a = np.empty(len(layer.data) * 3)
    layer.data.foreach_get('co', a)
    return a.reshape(-1, 3)


for side in ('L', 'R'):
    lash = bpy.data.objects['lash.' + side]
    n = np.empty(len(lash.data.vertices) * 3)
    lash.data.vertices.foreach_get('normal', n)
    for k in lash.data.shape_keys.key_blocks:
        k.data.foreach_set('co', (co(k) + n.reshape(-1, 3) * 0.0008).ravel())
    brow = bpy.data.objects['brow.' + side]
    M = np.array(brow.matrix_world)
    Mi = np.array(brow.matrix_world.inverted())
    xc = 0.054 if side == 'L' else -0.054
    for k in brow.data.shape_keys.key_blocks:
        w = co(k) @ M[:3, :3].T + M[:3, 3]
        t = np.clip((w[:, 0] - xc) / 0.041, -1, 1)
        w[:, 2] += 0.0035 * (1 - t * t) - 0.0010 * np.where(t * (1 if side == 'L' else -1) > 0, t * t, 0)
        w[:, 1] -= 0.0012 * (1 - t * t)
        k.data.foreach_set('co', (w @ Mi[:3, :3].T + Mi[:3, 3]).ravel())


def set_expr(weights):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 1.0 if k.name == 'Gestação avançada' else weights.get(k.name, 0.0)


# 4) renders
sc.render.engine = 'CYCLES'
sc.cycles.samples = 48
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 440, 540
cam = bpy.data.objects.new('CamRosto', bpy.data.cameras.new('CamRosto'))
sc.collection.objects.link(cam)
cam.data.lens = 85
cam.location = (0, -0.95, 1.545)
cam.rotation_euler = (1.5708, 0, 0)
sc.camera = cam
for o in bpy.data.objects:
    if o.name in {'Floor', 'ContactShadow'}:
        o.hide_render = True
for n, w in EXPR.items():
    set_expr(w)
    sc.render.filepath = str(OUT / f'v13-{n}.png')
    bpy.ops.render.render(write_still=True)
set_expr({})
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'Tia-Bel-v13.blend'), copy=True)

# 5) exporta
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.objects:
    if obj.type not in {'MESH', 'ARMATURE'} or obj.name in {'Floor', 'ContactShadow'}:
        continue
    obj.hide_set(False)
    obj.select_set(True)
    if obj.type == 'MESH' and obj.name in {'shoe.L', 'shoe.R'}:
        group = obj.vertex_groups.get('foot.' + obj.name[-1])
        for vertex in obj.data.vertices:
            if not any(g.weight > 0 for g in vertex.groups):
                group.add([vertex.index], 1, 'REPLACE')
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True,
                          export_apply=True, export_yup=True, export_animations=False,
                          export_skins=True, export_morph=True, export_morph_normal=False)
print('EXPORTADO', GLB, GLB.stat().st_size)
print('OK v13')
