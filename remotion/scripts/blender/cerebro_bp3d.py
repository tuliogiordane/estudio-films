# Cérebro do Ep. 13 (craniotomia acordada) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science).
# Ver docs/licencas-modelos.md (na raiz do repositório).
# Roda (da pasta remotion/):
#   blender -b --factory-startup --python scripts/blender/cerebro_bp3d.py -- <pasta com os .obj do BP3D>
# Saída: public/modelos/cerebro13/cerebro-esquerdo.glb  (hemisfério ESQUERDO; o lado direito, quando preciso, é o espelho em código)
# Malhas exportadas (nomes usados em src/episodes/cerebro13/Cerebro.tsx):
#   Base       = superfície do córtex esquerdo (FJ1758), encolhida 0,6 mm para ficar por baixo dos giros (preenche os vãos,
#                inclusive o giro temporal superior, que não tem peça própria no pacote "partof").
#   G_<nome>   = giros como "blocos" separados (cada um pode acender).
# Unidades: 1 = comprimento frente-trás do hemisfério (~170 mm). Eixos no glTF: x = lado esquerdo do paciente (face lateral
# olha para +x), y = cima, z = frente (o nariz fica em +z).
import bpy, bmesh, sys, os
import numpy as np
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
D = args[0]
SAIDA = os.path.abspath("public/modelos/cerebro13"); os.makedirs(SAIDA, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

GIROS = {
    "G_FrontalSup": "FJ1833", "G_FrontalMed": "FJ1787", "G_FrontalInf": "FJ1744",   # FrontalInf = área da FALA (Broca)
    "G_PreCentral": "FJ1800",                                                       # faixa motora (MOVER A MÃO)
    "G_PosCentral": "FJ1797",                                                       # faixa sensitiva (SENTIR)
    "G_Supramarginal": "FJ1841", "G_Angular": "FJ1732", "G_ParietalSup": "FJ1835",
    "G_Occipital": "FJ1791", "G_TemporalMed": "FJ1789", "G_TemporalInf": "FJ1746",
}

def importa(fj, nome):
    bpy.ops.wm.obj_import(filepath=os.path.join(D, fj + ".obj"), forward_axis='Y', up_axis='Z')  # mantém os eixos do BP3D
    o = bpy.context.selected_objects[0]; o.name = nome; o.data.name = nome
    o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)   # tudo em coordenadas de mundo
    o.data.materials.clear()
    m = bpy.data.materials.new(nome); o.data.materials.append(m)
    return o

def limpa(o, ratio, suave, encolhe=0.0):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.05)
    soltos = [v for v in bm.verts if not v.link_faces]   # vértices soltos (o OBJ traz alguns longe da peça)
    bmesh.ops.delete(bm, geom=soltos, context="VERTS")
    bm.to_mesh(o.data); bm.free()
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if ratio < 1:
        md = o.modifiers.new("dec", "DECIMATE"); md.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=md.name)
    if suave:
        ms = o.modifiers.new("lap", "LAPLACIANSMOOTH"); ms.lambda_factor = suave; ms.iterations = 3
        ms.use_volume_preserve = True
        bpy.ops.object.modifier_apply(modifier=ms.name)
    if encolhe:
        bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
        for v in bm.verts: v.co -= v.normal * encolhe
        bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    o.select_set(False)

objs = {}
base = importa("FJ1758", "Base"); limpa(base, 0.45, 0.6, encolhe=0.6); objs["Base"] = base
for n, fj in GIROS.items():
    o = importa(fj, n); limpa(o, 0.6, 0.9); objs[n] = o

# centro e escala: centro da caixa da Base; comprimento frente-trás (eixo y do BP3D) = 1
pts = np.array([list(v.co) for v in base.data.vertices])  # (bound_box fica desatualizado logo após importar)
C = (pts.min(0) + pts.max(0)) / 2
L = pts.max(0)[1] - pts.min(0)[1]
ESC = 1.0 / L
print("CENTRO", C, "COMPRIMENTO_mm", L)
for o in objs.values():
    me = o.data
    for v in me.vertices:
        p = (Vector(v.co) - Vector(C)) * ESC
        # BP3D: x = esquerda (+), y = trás(+)/frente(-), z = cima. Queremos (Blender, z-up) frente = -y para virar +z no glTF.
        v.co = Vector((p.x, p.y, p.z))
    me.update()

for o in bpy.data.objects: o.select_set(o.type == "MESH")
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "cerebro-esquerdo.glb"), export_format="GLB", export_yup=True,
                          use_selection=True, export_apply=True)
print("OK", {n: len(o.data.polygons) for n, o in objs.items()})
