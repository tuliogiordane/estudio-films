# Anatomia dos Eps. 16 (transplante de coração, no Zeca), 17 (transplante de cabelo, crânio do Nico) e 12 (hérnia inguinal, bacia do
# Pipo) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science; ver docs/licencas-modelos.md).
#
# Roda (na pasta remotion/), um episódio por vez:
#   blender -b --factory-startup --python scripts/blender/lote_16_17_12_bp3d.py -- coracao16 <pasta lote> <pasta ep14_15>
#   (idem com cabelo17 e hernia12). <pasta lote> = _baixados/bp3d/obj/lote (peças tiradas de partof_BP3D_4.0_obj_99.zip);
#   <pasta ep14_15> = _baixados/bp3d/obj/ep14_15 (intestino, já extraído para os Eps. 14 e 15).
#
# SISTEMA. OBJ do BodyParts3D sem troca de eixos: x = esquerda do paciente, y = para trás, z = cima (mm). O personagem no Blender
# (GLB importado) tem os mesmos sentidos em metros (x = esquerda, −y = frente, z = cima). Cada episódio ENCAIXA uma peça de referência
# (caixa da caixa torácica, do crânio ou da bacia) numa caixa medida no personagem (raios do centro do corpo até a pele, 2026-12-17):
#   zeca_v3: tronco meia-largura 0,107 a 0,131 m (z 1,26 a 1,44), meia-espessura 0,067 a 0,072, quadril 1,06, ombro 1,53.
#   nico_v4: cabeça (esfera de desenho) x ±0,149, y ±0,142, z 1,467 a 1,773.
#   pipo_v3: quadril (osso) z 0,50, meia-largura 0,095 a 0,090 (z 0,50 a 0,55), meia-espessura 0,051 a 0,055.
# O mapa é linear por eixo (o personagem é de desenho; a anatomia é achatada para caber). Exporta no MESMO espaço do GLB do
# personagem (y para cima, +z = frente): no TSX os órgãos entram no mesmo grupo do <Cast3D> (escala 1, rotY 0) e caem no lugar.
import bpy, bmesh, sys, os, json
import numpy as np
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
EP, D = args[0], args[1]
D2 = args[2] if len(args) > 2 else D
LISTA = os.path.join(os.path.dirname(os.path.dirname(D)), "partof_element_parts.txt")
bpy.ops.wm.read_factory_settings(use_empty=True)

def elementos(conceito):
    linhas = open(LISTA, encoding="utf-8").read().splitlines()[1:]
    return sorted({l.split("\t")[2] for l in linhas if l.split("\t")[1] == conceito})

def importa(f, pasta=None):
    p = os.path.join(pasta or D, f + ".obj")
    if not os.path.exists(p): p = os.path.join(D2, f + ".obj")
    bpy.ops.wm.obj_import(filepath=p, forward_axis="Y", up_axis="Z")
    return bpy.context.selected_objects[0]

def limpa(o, dist=0.05):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

def junta(objs, nome):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nome; o.data.name = nome
    return o

def modif(o, tipo, **kw):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("m", tipo)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)

def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def finaliza(o, nome, alvo, voxel=None, suaviza=0):
    limpa(o)
    if voxel:
        modif(o, "REMESH", mode="VOXEL", voxel_size=voxel, adaptivity=0.0)
        if suaviza: modif(o, "SMOOTH", factor=0.6, iterations=suaviza)
    if tris(o) > alvo: modif(o, "DECIMATE", ratio=alvo / tris(o))
    limpa(o, 0.01)
    for p in o.data.polygons: p.use_smooth = True
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    o.data.materials.clear(); o.data.materials.append(m)
    o.name = nome; o.data.name = nome
    return o

def peca(fjs, nome, alvo, **kw):
    return finaliza(junta([importa(f) for f in fjs], nome), nome, alvo, **kw)

def verts(o): return np.array([v.co[:] for v in o.data.vertices])

def corta(o, co, no):
    """Apaga o lado da malha para onde aponta `no` (plano em mm)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.to_mesh(o.data); bm.free()

def so_a_maior_casca(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    visto, partes = set(), []
    for v in bm.verts:
        if v.index in visto: continue
        pilha, parte = [v], []; visto.add(v.index)
        while pilha:
            a = pilha.pop(); parte.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b.index not in visto: visto.add(b.index); pilha.append(b)
        partes.append(parte)
    partes.sort(key=len, reverse=True)
    bmesh.ops.delete(bm, geom=[v for p in partes[1:] for v in p], context="VERTS")
    bm.to_mesh(o.data); bm.free()

def envelope(o, raio, voxel, encolhe=0.0):
    """Igual ao abdomen_bp3d.py (Ep. 06): o BodyParts3D 4.0 não tem a superfície dos pulmões, só a árvore dos brônquios e vasos; o
    pulmão é o envelope dela. No coração, um envelope fino fecha as aberturas entre as peças."""
    g = bpy.data.node_groups.new("envelope", "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = g.nodes; ent = N.new("NodeGroupInput"); sai = N.new("NodeGroupOutput")
    mp = N.new("GeometryNodeMeshToPoints"); pv = N.new("GeometryNodePointsToVolume"); vm = N.new("GeometryNodeVolumeToMesh")
    mp.mode = "VERTICES"; mp.inputs["Radius"].default_value = raio
    pv.inputs["Resolution Mode"].default_value = "Size"; pv.inputs["Voxel Size"].default_value = voxel; pv.inputs["Radius"].default_value = raio
    vm.inputs["Resolution Mode"].default_value = "Size"; vm.inputs["Voxel Size"].default_value = voxel
    L = g.links
    L.new(ent.outputs[0], mp.inputs["Mesh"]); L.new(mp.outputs[0], pv.inputs["Points"]); L.new(pv.outputs[0], vm.inputs["Volume"]); L.new(vm.outputs[0], sai.inputs[0])
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("env", "NODES"); m.node_group = g
    bpy.ops.object.modifier_apply(modifier=m.name)
    so_a_maior_casca(o)
    modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=25, use_volume_preserve=True)
    if encolhe:
        modif(o, "DISPLACE", strength=-encolhe, mid_level=0.0, direction="NORMAL")
        modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=15, use_volume_preserve=True)
    return o

def mais_perto(fjs, ponto):
    """Das peças `fjs`, a que tem o centro mais perto de `ponto` (mm): o trecho de fora do pulmão de uma veia ou artéria."""
    melhor, dm = None, 1e9
    for f in fjs:
        o = importa(f); V = verts(o); d = np.linalg.norm(V.mean(0) - ponto)
        if d < dm:
            if melhor: bpy.data.objects.remove(melhor)
            melhor, dm = o, d
        else: bpy.data.objects.remove(o)
    return melhor

class Encaixe:
    """Mapa linear por eixo: caixa `de` (mm) → caixa `para` (metros, Blender do personagem: x, y(−frente), z)."""
    def __init__(self, de_min, de_max, para_min, para_max):
        self.a = np.array(de_min, float); self.b = np.array(de_max, float)
        self.c = np.array(para_min, float); self.d = np.array(para_max, float)
        self.k = (self.d - self.c) / (self.b - self.a)
    def __call__(self, p): return self.c + (np.array(p, float) - self.a) * self.k
    def glb(self, p):
        X, Y, Z = self(p); return [round(float(X), 5), round(float(Z), 5), round(float(-Y), 5)]

nos, saida, pontos = [], None, {}

# ─────────────────────────── Ep. 16 · transplante de coração (tórax do Zeca) ───────────────────────────
if EP == "coracao16":
    saida = os.path.abspath("public/modelos/coracao16/torax.glb")
    cor = junta([importa(f) for f in elementos("heart")], "Coracao"); limpa(cor)
    Vc = verts(cor); cc = (Vc.min(0) + Vc.max(0)) / 2
    cor = finaliza(envelope(cor, 5.0, 1.5), "Coracao", 9000)
    nos.append(cor)
    for lado, conc in (("Pulmao_D", "right lung"), ("Pulmao_E", "left lung")):
        o = junta([importa(f) for f in elementos(conc)], lado); limpa(o)
        nos.append(finaliza(envelope(o, 24.0, 3.0, encolhe=9.0), lado, 8000))
    # grandes vasos: aorta ascendente + arco; tronco pulmonar + primeiro trecho das artérias pulmonares; veias cavas; 4 veias pulmonares
    ao = junta([importa("FJ3413"), importa("FJ3411")], "Aorta"); nos.append(finaliza(ao, "Aorta", 2500))
    tp = importa("FJ2966")
    pd = mais_perto(elementos("right pulmonary artery"), verts(tp).mean(0)); pe = mais_perto(elementos("left pulmonary artery"), verts(tp).mean(0))
    nos.append(finaliza(junta([tp, pd, pe], "TroncoPulmonar"), "TroncoPulmonar", 2500))
    nos.append(peca(["FJ3645"], "CavaSup", 1200))
    vci = junta([importa("FJ3441"), importa("FJ3659")], "CavaInf"); corta(vci, (0, 0, Vc[:, 2].min() - 35), (0, 0, -1))
    nos.append(finaliza(vci, "CavaInf", 1200))
    vps = [mais_perto(elementos(c), cc) for c in ("right superior pulmonary vein", "right inferior pulmonary vein", "left superior pulmonary vein", "left inferior pulmonary vein")]
    nos.append(finaliza(junta(vps, "VeiasPulmonares"), "VeiasPulmonares", 2500))
    nos.append(peca(["FJ2541"], "Traqueia", 1500))
    gaiola = elementos("rib cage"); est = ["FJ3153", "FJ3178", "FJ3290"]
    cart = ["FJ3239", "FJ3242", "FJ3245", "FJ3248", "FJ3251", "FJ3254", "FJ3255", "FJ3333", "FJ3335", "FJ3337", "FJ3339", "FJ3341", "FJ3343", "FJ3345"]
    cost = peca([f for f in gaiola if f not in est + cart], "Costelas", 14000)
    nos += [cost, peca(est + cart, "Esterno_Cartilagens", 5000)]
    nos.append(peca(["FJ3131"], "Diafragma", 3000))
    # encaixe: caixa da caixa torácica (costelas + esterno) → tronco do Zeca
    G = np.vstack([verts(o) for o in nos if o.name in ("Costelas", "Esterno_Cartilagens")])
    E = Encaixe(G.min(0), G.max(0), (-0.102, -0.064, 1.17), (0.102, 0.062, 1.50))
    # pontos de sutura (mm → glb): em cada vaso, o vértice mais perto do centro do coração (a boca do vaso na parede do coração)
    def boca(nome):
        V = verts([o for o in nos if o.name == nome][0]); return V[np.argmin(np.linalg.norm(V - cc, axis=1))]
    pv = verts([o for o in nos if o.name == "VeiasPulmonares"][0]); atrio = pv[np.argsort(np.linalg.norm(pv - cc, axis=1))[:40]].mean(0)
    pontos = {"_nota": "Ep. 16: pontos no espaço do zeca_v3.glb (metros; x = esquerda, y = cima, z = frente).",
              "coracao": E.glb(cc), "atrio": E.glb(atrio), "cavaSup": E.glb(boca("CavaSup")), "cavaInf": E.glb(boca("CavaInf")),
              "pulmonar": E.glb(boca("TroncoPulmonar")), "aorta": E.glb(boca("Aorta")),
              "aortaTopo": E.glb(verts([o for o in nos if o.name == "Aorta"][0])[np.argmax(verts([o for o in nos if o.name == "Aorta"][0])[:, 2])])}

# ─────────────────────────── Ep. 17 · transplante de cabelo (crânio do Nico) ───────────────────────────
elif EP == "cabelo17":
    saida = os.path.abspath("public/modelos/cabelo17/cranio.glb")
    nos += [peca(["FJ3200"], "Frontal", 4000), peca(["FJ3380", "FJ3274"], "Parietais", 6000), peca(["FJ3309"], "Occipital", 4000),
            peca(["FJ3386", "FJ3281"], "Temporais", 4000)]
    G = np.vstack([verts(o) for o in nos])
    # a calota do BodyParts3D é mais comprida (frente-trás) que larga; a cabeça do Nico é quase uma esfera: o mapa por eixo a arredonda
    E = Encaixe(G.min(0), G.max(0), (-0.128, -0.124, 1.50), (0.128, 0.122, 1.752))
    Vo = verts(nos[2]); Vf = verts(nos[0])
    pontos = {"_nota": "Ep. 17: pontos no espaço do nico_v4.glb (metros; x = esquerda, y = cima, z = frente).",
              "occipitalCentro": E.glb((Vo.min(0) + Vo.max(0)) / 2), "occipitalTras": E.glb(Vo[np.argmax(Vo[:, 1])]),
              "frontalFrente": E.glb(Vf[np.argmin(Vf[:, 1])]), "topo": E.glb(G[np.argmax(G[:, 2])])}

# ─────────────────────────── Ep. 12 · hérnia inguinal (bacia do Pipo) ───────────────────────────
elif EP == "hernia12":
    saida = os.path.abspath("public/modelos/hernia12/bacia.glb")
    qd = peca(["FJ3152"], "Quadril_D", 5000); qe = peca(["FJ3288"], "Quadril_E", 5000)
    nos += [qd, qe, peca(["FJ3393"], "Sacro", 3000), peca(["FJ3165", "FJ3168"], "Lombar", 3000)]
    delg = [f for f in ["FJ%d" % i for i in list(range(2606, 2629)) + list(range(2574, 2606))] if f != "FJ2599" and os.path.exists(os.path.join(D2, f + ".obj"))]
    nos += [peca(delg, "Delgado", 16000), peca(["FJ2599", "FJ2566", "FJ2572", "FJ2567", "FJ2571"], "Colon", 7000)]
    # parede do abdômen: músculo oblíquo externo (o BodyParts3D 4.0 traz só ele, dos dois lados; FJ1452M é o espelho)
    nos += [peca(["FJ1452"], "Obliquo_D", 4000), peca(["FJ1452M"], "Obliquo_E", 4000)]
    G = np.vstack([verts(qd), verts(qe)])
    # x e z pela bacia; a profundidade (y) pela soma de bacia, intestino e parede, para nada furar a barriga do Pipo (meia-espessura 0,055)
    Gy = np.vstack([verts(o) for o in nos])
    E = Encaixe((G.min(0)[0], Gy.min(0)[1], G.min(0)[2]), (G.max(0)[0], Gy.max(0)[1], G.max(0)[2]), (-0.086, -0.046, 0.42), (0.086, 0.05, 0.605))
    # canal inguinal DIREITO (x negativo): espinha ilíaca ântero-superior (EIAS) e tubérculo púbico medidos no osso
    V = verts(qd)
    eias = V[np.argmax(-V[:, 1] + 0.4 * V[:, 2] - 0.0 * V[:, 0])]
    pub = V[(np.abs(V[:, 0]) < 40)]; tub = pub[np.argmax(-pub[:, 1] + 0.3 * pub[:, 2])]
    anel_prof = eias + (tub - eias) * 0.48 + np.array([0, 4.0, 14.0])
    anel_sup = tub + np.array([-12.0, -6.0, 14.0])
    pontos = {"_nota": "Ep. 12: pontos no espaço do pipo_v3.glb (metros; x = esquerda, y = cima, z = frente). Canal inguinal do lado direito do Pipo.",
              "eias": E.glb(eias), "tuberculoPubico": E.glb(tub), "anelProfundo": E.glb(anel_prof), "anelSuperficial": E.glb(anel_sup),
              "centroBacia": E.glb((G.min(0) + G.max(0)) / 2)}
else:
    raise SystemExit("episódio? coracao16 | cabelo17 | hernia12")

os.makedirs(os.path.dirname(saida), exist_ok=True)
for o in nos:
    for v in o.data.vertices: v.co = Vector(E(v.co))
    o.data.update()
    if EP == "hernia12" and o.name.startswith("Obliquo"): corta(o, (0, 0, 0.68), (0, 0, 1))  # só a parte de baixo da parede (virilha)
    P = verts(o); c = (P.min(0) + P.max(0)) / 2
    o.data.transform(Matrix.Translation(-Vector(c))); o.location = Vector(c)
bpy.context.view_layer.update()
tot = 0
for o in nos:
    P = np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]); a, b = P.min(0), P.max(0)
    print("ORG %-20s tris %6d x[%6.3f,%6.3f] y(cima)[%6.3f,%6.3f] z(frente)[%6.3f,%6.3f]" % (o.name, tris(o), a[0], b[0], a[2], b[2], -b[1], -a[1]))
    tot += tris(o)
print("TOTAL tris", tot)
bpy.ops.object.select_all(action="DESELECT")
for o in nos: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_yup=True, use_selection=True, export_normals=True, export_texcoords=False, export_materials="PLACEHOLDER")
json.dump(pontos, open(saida.replace(".glb", ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("OK", saida, os.path.getsize(saida))
