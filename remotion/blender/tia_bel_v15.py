"""Bel v15 (Ep. 22, rinoplastia): a Tia Bel DEPOIS do parto, sem barriga. Base: v14 (só leitura).

blender -b --python blender/tia_bel_v15.py
Entrada: out/tia-bel-prototipo/v14/Tia-Bel-v14.blend (não é alterado). Saídas: out/tia-bel-prototipo/v15/*.png, Tia-Bel-v15.blend,
public/cast3d/bel_v15.glb (o bel_v14.glb continua igual, para o Ep. 07).

O que muda:
- Corpo: sai o morph 'Gestação avançada' (a malha base já é sem barriga).
- Vestido: foi modelado para a barriga (frente a 0,27 m do eixo na cintura). Cada vértice da FRENTE do vestido, do quadril ao busto,
  volta para a pele + folga (raio a partir do corpo sem barriga); abaixo do quadril a saia desce em linha A até a barra (frente igual à
  de trás, ~0,15 m), com transição suave. Costas, alças e decote ficam como estão.
"""
import math
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'out/tia-bel-prototipo/v15'
GLB = ROOT.parent / 'public' / 'cast3d' / 'bel_v15.glb'
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'out/tia-bel-prototipo/v14/Tia-Bel-v14.blend'))
sc = bpy.context.scene
body = bpy.data.objects['body_skin']
# 1) corpo sem barriga: apaga o morph (a base é sem barriga)
if body.data.shape_keys:
    kb = body.data.shape_keys.key_blocks
    if 'Gestação avançada' in kb:
        body.shape_key_remove(kb['Gestação avançada'])
    if body.data.shape_keys and len(body.data.shape_keys.key_blocks) == 1:
        body.shape_key_remove(body.data.shape_keys.key_blocks[0])
mw = body.matrix_world
tree = BVHTree.FromPolygons([mw @ v.co for v in body.data.vertices], [p.vertices for p in body.data.polygons])

# 2) vestido: frente volta para o corpo
dress = bpy.data.objects['Vestido branco floral']
dm = dress.matrix_world
dmi = dm.inverted()
Z_QUADRIL, Z_BARRA, Z_BUSTO = 0.86, 0.505, 1.17


def suave(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def frente_pele(x, z):
    hit, _, _, _ = tree.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)))
    return hit.y if hit is not None else None


def raio_pele(x, y, z):
    """Raio da pele (a partir do eixo do tronco) na direção horizontal de (x, y): raio de DENTRO para fora, para não pegar o braço."""
    d = Vector((x, y, 0.0))
    if d.length < 1e-6:
        return None
    d.normalize()
    hit, _, _, _ = tree.ray_cast(Vector((0.0, 0.0, z)), d)
    return Vector((hit.x, hit.y, 0)).length if hit is not None else None


# frente do quadril (sem barriga), no meio, para a linha A da saia
yq = frente_pele(0.0, Z_QUADRIL) or -0.09
movidos = 0
for v in dress.data.vertices:
    p = dm @ v.co
    if p.y >= -0.02:
        continue
    if p.z >= Z_QUADRIL:
        # tronco: pele + folga (folga maior perto do busto, onde o tecido cai solto)
        rp = raio_pele(p.x, p.y, p.z)
        if rp is None:
            continue
        r = Vector((p.x, p.y, 0)).length
        alvo_r = rp + 0.014 + 0.010 * suave(1.08, 1.2, p.z)
        w = 1.0 - suave(Z_BUSTO, 1.24, p.z)  # do busto para cima, mantém o que já abraçava o corpo
        if r > alvo_r:
            k = (r + (alvo_r - r) * w) / r
            v.co = dmi @ Vector((p.x * k, p.y * k, p.z))
            movidos += 1
        continue
    else:
        # saia: linha A do quadril (pele + 0,016) até a barra (0,150 do eixo, como as costas)
        t = (Z_QUADRIL - p.z) / (Z_QUADRIL - Z_BARRA)
        frente = (-(yq - 0.016)) + (0.150 - (-(yq - 0.016))) * t ** 1.3
        # na lateral a saia já é larga: só puxa a parte da frente (proporção pelo ângulo em volta do eixo)
        ang = math.atan2(abs(p.x), -p.y)
        alvo = -frente * math.cos(min(ang, 1.4)) ** 0.5 if ang < 1.4 else p.y
        w = 1.0
    if p.y < alvo:
        novo = Vector((p.x, p.y + (alvo - p.y) * w, p.z))
        v.co = dmi @ novo
        movidos += 1
dress.data.update()
# alisa a transição (só a frente)
fr = [v.index for v in dress.data.vertices if (dm @ v.co).y < -0.02]
vg = dress.vertex_groups.new(name='frente_v15')
vg.add(fr, 1.0, 'REPLACE')
m = dress.modifiers.new('alisa_v15', 'SMOOTH')
m.factor = 0.5
m.iterations = 6
m.vertex_group = 'frente_v15'
with bpy.context.temp_override(object=dress, active_object=dress, selected_objects=[dress]):
    bpy.ops.object.modifier_move_to_index(modifier='alisa_v15', index=0)
    bpy.ops.object.modifier_apply(modifier='alisa_v15')
g = dress.vertex_groups.get('frente_v15')
if g is not None:
    dress.vertex_groups.remove(g)
print('VESTIDO vértices movidos:', movidos)

arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
if arm is not None:
    arm['Gestação'] = 'v15: depois do parto, sem barriga (Ep. 22). Vestido ajustado de frente.'

# 3) quadros de conferência (frente, lado, 3/4)
cam = bpy.data.objects.get('CamRosto') or sc.camera
sc.camera = cam
cam.data.lens = 35
for nome, ang in (('frente', 0), ('lado', 90), ('tres-quartos', 35)):
    a = math.radians(ang)
    cam.location = (2.6 * math.sin(a), -2.6 * math.cos(a), 0.95)
    cam.rotation_euler = (1.5708, 0, a)
    sc.render.filepath = str(OUT / f'v15-{nome}.png')
    bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'Tia-Bel-v15.blend'), copy=True)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o.type in {'MESH', 'ARMATURE'} and o.name not in {'Floor', 'ContactShadow'}:
        o.hide_set(False)
        o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                          export_animations=False, export_skins=True, export_morph=True, export_morph_normal=False)
print('EXPORTADO', GLB)
