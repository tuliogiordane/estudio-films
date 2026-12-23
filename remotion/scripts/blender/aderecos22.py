# Ep. 22 (rinoplastia): adereços da Tia Bel moldados na própria malha do bel_v15.glb (nada aqui é BodyParts3D).
#  - Tala: placa branca no dorso do nariz (entre os olhos, acima das narinas), 0,8 mm acima da pele, 3,5 mm de espessura.
#  - Roxo_E / Roxo_D: películas finas sob os olhos (0,6 mm acima da pele e dos olhos), para o arroxeado suave (alfa feito no TSX).
#  - Alca: alça da câmera do pescoço, 8 mm à frente do vestido/colar, do topo da câmera até a lateral do pescoço (some sob o cabelo).
# Saída: public/modelos/rinoplastia22/bel_aderecos.glb (+ .json com o centro da câmera), no ESPAÇO DO bel_v15 (metros, y = cima, z = frente).
# Uso: blender -b --factory-startup --python scripts/blender/aderecos22.py
import bpy, json, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BEL = os.path.join(RAIZ, "public", "cast3d", "bel_v15.glb")
SAI = os.path.join(RAIZ, "public", "modelos", "rinoplastia22")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=BEL)
dg = bpy.context.evaluated_depsgraph_get()
for o in bpy.data.objects:
    if o.type == "ARMATURE":
        for b in o.data.bones:
            if b.name in ("thigh.R", "shin.R", "foot.R", "hips", "spine", "neck", "head"):
                print("OSSO %-8s %s -> %s" % (b.name, tuple(round(v, 3) for v in o.matrix_world @ b.head_local), tuple(round(v, 3) for v in o.matrix_world @ b.tail_local)))


def arvore(prefixos):
    vs, fs = [], []
    for o in bpy.data.objects:
        if o.type == "MESH" and any(o.name.startswith(p) for p in prefixos):
            e = o.evaluated_get(dg); m = e.to_mesh(); off = len(vs)
            vs += [o.matrix_world @ v.co for v in m.vertices]; fs += [[off + i for i in p.vertices] for p in m.polygons]
            e.to_mesh_clear()
    return BVHTree.FromPolygons(vs, fs)


rosto = arvore(["head", "eye", "lid", "lowerlid", "lash", "iris", "pupil", "nostril"])
peito = arvore(["body_skin", "Vestido", "Corrente", "Pingente"])
cabelo = arvore(["Cabelo", "Mechas", "Brilho", "Reflexos", "Base do cabelo"])


def frente(arv, x, z):
    h = arv.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return h[0].y if h[0] is not None else None


def grade(nome, xs, zs, arv, folga):
    """Superfície moldada: para cada (x, z), o ponto da pele visto de frente, puxado `folga` para fora (-y)."""
    vs, fs = [], []
    for z in zs:
        for x in xs:
            y = frente(arv, x, z)
            vs.append((x, y - folga, z))
    nx = len(xs)
    for j in range(len(zs) - 1):
        for i in range(nx - 1):
            a = j * nx + i
            fs.append((a, a + 1, a + 1 + nx, a + nx))
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); me.update()
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob)
    return ob


def lin(a, b, n):
    return [a + (b - a) * i / (n - 1) for i in range(n)]


def material(ob, nome, cor):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*cor, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.6
    ob.data.materials.append(m)


# Tala: x ±0,0085 (os olhos começam em |x| 0,011), z 1,511 a 1,549
tala = grade("Tala", lin(-0.0085, 0.0085, 7), lin(1.511, 1.549, 12), rosto, 0.0026)  # meio da placa; a espessura vai 1,75 mm para cada lado
mod = tala.modifiers.new("esp", "SOLIDIFY"); mod.thickness = 0.0035; mod.offset = 0.0; mod.use_even_offset = True
bpy.context.view_layer.objects.active = tala; tala.select_set(True)
bpy.ops.object.modifier_apply(modifier="esp")
bev = tala.modifiers.new("borda", "BEVEL"); bev.width = 0.0012; bev.segments = 2
bpy.ops.object.modifier_apply(modifier="borda")
material(tala, "Tala branca", (0.95, 0.96, 0.95))
# a face de fora ficou para -y? (solidify com offset 1 cresce para o lado da normal; confere e inverte se precisar)
ys = [v.co.y for v in tala.data.vertices]
print("DBG tala y", round(min(ys), 4), round(max(ys), 4), "pele no centro", round(frente(rosto, 0, 1.53), 4))
# Roxo: elipse sob cada olho (centro x ±0,054, z 1,509), malha 9x6 sobre pele+olho
for nome, s in (("Roxo_E", 1), ("Roxo_D", -1)):
    xs = lin(s * 0.022, s * 0.088, 10) if s > 0 else lin(s * 0.088, s * 0.022, 10)
    g = grade(nome, xs, lin(1.492, 1.527, 7), rosto, 0.0006)
    material(g, "Roxo", (0.55, 0.38, 0.62))

# Alça: do topo da câmera (x ±0,042, z 1,19) subindo pelo peito até a lateral do pescoço (some sob o cabelo)
CAM = (0.0, 1.15)  # centro da câmera (x, z); costas da câmera a 0,135 à frente
pts_alca = [(0.042, 1.19), (0.05, 1.215), (0.06, 1.245), (0.07, 1.275), (0.079, 1.305), (0.086, 1.335), (0.091, 1.36), (0.094, 1.385)]
for nome, s in (("Alca_E", 1), ("Alca_D", -1)):
    P = []
    for x, z in pts_alca:
        y = frente(peito, s * x, z)
        if y is None:
            print("DBG alça: raio perdido em", x, z); continue
        P.append(Vector((s * x, y - 0.02, z)))  # 2 cm: no Remotion o vestido fica mais à frente que no Blender
    # a curva desce até dentro do topo da câmera (encaixe) e sobe para trás no fim (entra sob o cabelo)
    P.insert(0, Vector((s * 0.058, -0.16, 1.17)))  # olhal da câmera
    for _ in range(4):  # suaviza o zigue-zague (as pontas ficam)
        P = [P[0]] + [(P[i - 1] + P[i] * 2 + P[i + 1]) / 4 for i in range(1, len(P) - 1)] + [P[-1]]
    fim = P[-1]; P.append(Vector((fim.x + s * 0.004, fim.y + 0.03, fim.z + 0.02)))
    cu = bpy.data.curves.new(nome, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0042; cu.bevel_resolution = 2
    sp = cu.splines.new("POLY"); sp.points.add(len(P) - 1)
    for i, p in enumerate(P):
        sp.points[i].co = (p.x, p.y, p.z, 1)
    sp.use_smooth = True
    ob = bpy.data.objects.new(nome, cu); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.ops.object.convert(target="MESH")
    material(ob, "Alca", (0.12, 0.13, 0.15))
    # conferência: menor distância da alça ao peito e ao cabelo
    m = ob.data
    dmin = min((peito.find_nearest(v.co)[3] for v in m.vertices))
    print("DBG %s: menor distância ao peito/colar %.4f m" % (nome, dmin))

# câmera: conferir a folga das costas dela com o peito
costas = min(frente(peito, x, z) for x in lin(-0.055, 0.055, 5) for z in lin(1.115, 1.19, 5))
print("DBG peito mais à frente atrás da câmera y=%.4f (costas da câmera em y=-0.135)" % costas)

# exporta só os adereços
for o in bpy.data.objects:
    o.select_set(o.name in ("Tala", "Roxo_E", "Roxo_D", "Alca_E", "Alca_D"))
os.makedirs(SAI, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(SAI, "bel_aderecos.glb"), use_selection=True, export_apply=True, export_yup=True)
json.dump({"_nota": "Ep. 22: adereços da Bel no espaço do bel_v15 (y cima, z frente). camera = centro da câmera do pescoço.",
           "camera": [CAM[0], CAM[1], 0.16], "costasCamera": round(-costas, 4)},
          open(os.path.join(SAI, "bel_aderecos.json"), "w"), indent=1)
print("OK", os.path.join(SAI, "bel_aderecos.glb"))
