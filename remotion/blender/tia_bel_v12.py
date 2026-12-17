"""Bel v12: rosto mais vivo a partir da v11 (sem tocar no arquivo v11).

blender -b --python blender/tia_bel_v12.py -- [export]
- abre out/tia-bel-prototipo/v11/Tia-Bel-v11.blend (só leitura)
- renderiza v11 neutra, aplica o rosto v12, renderiza v12 (neutra, sorriso, riso, preocupada)
- salva out/tia-bel-prototipo/v12/Tia-Bel-v12.blend; com `export` grava public/cast3d/bel_v12.glb
Mudanças: sobrancelha mais grossa e arqueada (e com mais curso nas chaves), íris e brilhos maiores,
linha de cílios mais marcada, boca neutra já com um leve sorriso (fim da cara "travada"),
pele menos plástica (menos especular, mais rugosa, mais subsuperfície).
"""
import sys
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'out/tia-bel-prototipo/v11/Tia-Bel-v11.blend'
OUT = ROOT / 'out/tia-bel-prototipo/v12'
GLB = ROOT.parent / 'public' / 'cast3d' / 'bel_v12.glb'
EXPORT = 'export' in sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else False
OUT.mkdir(parents=True, exist_ok=True)

EXPR = {
    'neutra': {},
    'sorriso': {'smile': 1, 'browUp': 0.25, 'squint': 0.3},
    'riso': {'smile': 0.8, 'open': 0.9, 'squint': 0.7, 'browUp': 0.35},
    'surpresa': {'open': 0.9, 'browUp': 1, 'wide': 1},
    'preocupada': {'browSad': 1, 'frown': 0.6},
}
SMILE_REST = 0.32      # fração do sorriso que vira a boca neutra
SMILE_AMP = 1.9        # o sorriso da v11 mal mexia a boca
FROWN_AMP = 1.6
BROW_THICK = 1.15      # espessura vertical das sobrancelhas (também amplia o curso das chaves)
BROW_ARCH = 0.0030     # arco extra no meio da sobrancelha (m)
IRIS = 1.12
GLINT = 1.25
LASH = 0.0009          # engrossa a linha de cílios (m, ao longo da normal)

bpy.ops.wm.open_mainfile(filepath=str(SRC))
sc = bpy.context.scene


def set_expr(weights):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 1.0 if k.name == 'Gestação avançada' else weights.get(k.name, 0.0)


def setup_render():
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 440, 540, 100
    cam = bpy.data.objects.new('CamRosto', bpy.data.cameras.new('CamRosto'))
    sc.collection.objects.link(cam)
    cam.data.lens = 85
    cam.location = (0, -0.95, 1.545)
    cam.rotation_euler = (1.5708, 0, 0)
    sc.camera = cam
    for o in bpy.data.objects:
        if o.name in {'Floor', 'ContactShadow'}:
            o.hide_render = True


def render(name):
    sc.render.filepath = str(OUT / f'{name}.png')
    bpy.ops.render.render(write_still=True)


def keys_of(o):
    return o.data.shape_keys.key_blocks if o.data.shape_keys else None


def co(layer):
    a = np.empty(len(layer.data) * 3)
    layer.data.foreach_get('co', a)
    return a.reshape(-1, 3)


def put(layer, arr):
    layer.data.foreach_set('co', arr.ravel())


def to_world(o, a):
    m = np.array(o.matrix_world)
    return a @ m[:3, :3].T + m[:3, 3]


def to_local(o, a):
    m = np.array(o.matrix_world.inverted())
    return a @ m[:3, :3].T + m[:3, 3]


def mouth_rest():
    """Basis e chaves (menos smile/frown) recebem uma fração do sorriso: neutra fica simpática."""
    for name in ('mouth', 'lip_upper', 'lip_lower'):
        kb = keys_of(bpy.data.objects[name])
        base, smile = co(kb['Basis']), co(kb['smile'])
        d = (smile - base) * SMILE_REST
        frown = co(kb['frown'])
        for k in kb:
            if k.name not in ('smile', 'frown'):
                put(k, co(k) + d)
        put(kb['smile'], base + (smile - base) * SMILE_AMP)
        put(kb['frown'], base + (frown - base) * FROWN_AMP)


def brows():
    for side, name in ((1, 'brow.L'), (-1, 'brow.R')):
        o = bpy.data.objects[name]
        kb = keys_of(o)
        base_w = to_world(o, co(kb['Basis']))
        xc = side * 0.054
        fit = np.polyfit(base_w[:, 0], base_w[:, 2], 2)
        for k in kb:
            w = to_world(o, co(k))
            c = np.polyval(fit, base_w[:, 0])
            t = np.clip((base_w[:, 0] - xc) / 0.030, -1, 1)
            w[:, 2] = c + (w[:, 2] - c) * BROW_THICK + BROW_ARCH * (1 - t * t)
            w[:, 1] -= 0.0012 * (1 - t * t)
            put(k, to_local(o, w))


def eyes():
    for side in ('L', 'R'):
        x0 = 0.054 if side == 'L' else -0.054
        z0 = bpy.data.objects['eye.' + side].matrix_world.translation.z
        for pre, s in (('iris', IRIS), ('pupil', IRIS), ('glint', GLINT), ('glint2', GLINT)):
            o = bpy.data.objects[f'{pre}.{side}']
            kb = keys_of(o)
            bw = to_world(o, co(kb['Basis']))
            cx, cz = (x0, z0) if pre in ('iris', 'pupil') else (bw[:, 0].mean(), bw[:, 2].mean())
            if pre in ('glint', 'glint2'):  # brilho acompanha a íris maior
                cx2, cz2 = x0 + (cx - x0) * IRIS, z0 + (cz - z0) * IRIS
            else:
                cx2, cz2 = cx, cz
            for k in kb:
                w = to_world(o, co(k))
                w[:, 0] = cx2 + (w[:, 0] - cx) * s
                w[:, 2] = cz2 + (w[:, 2] - cz) * s
                w[:, 1] -= 0.0004 * (s - 1) * 10
                put(k, to_local(o, w))
        lash = bpy.data.objects['lash.' + side]
        n = np.empty(len(lash.data.vertices) * 3)
        lash.data.vertices.foreach_get('normal', n)
        n = n.reshape(-1, 3)
        for k in keys_of(lash):
            put(k, co(k) + n * LASH)
        m = lash.data.materials[0]
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.006, 0.004, 0.004, 1)


def skin():
    for name in ('Bel · pele e rubor suave', 'm_c98a63'):
        b = bpy.data.materials[name].node_tree.nodes['Principled BSDF']
        b.inputs['Roughness'].default_value = 0.62
        b.inputs['Specular IOR Level'].default_value = 0.32
        b.inputs['Subsurface Weight'].default_value = 0.28
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
        b.inputs['Subsurface Scale'].default_value = 0.012
    for name in ('m_a75d50', 'm_c47b6b'):  # lábios: menos brilho de batom plástico
        b = bpy.data.materials[name].node_tree.nodes['Principled BSDF']
        b.inputs['Roughness'].default_value = 0.55
        b.inputs['Specular IOR Level'].default_value = 0.35


setup_render()
if not EXPORT:
    set_expr({})
    render('v11-neutra')
mouth_rest()
brows()
eyes()
skin()
if not EXPORT:
    for n, w in EXPR.items():
        set_expr(w)
        render('v12-' + n)
set_expr({})
blend = OUT / 'Tia-Bel-v12.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(blend), copy=True)
if EXPORT:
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
print('OK v12')
