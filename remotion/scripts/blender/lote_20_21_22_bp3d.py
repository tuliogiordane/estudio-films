# Anatomia dos Eps. 21 (ponte de safena: coração com coronárias na mesa + perna direita da Vó Nena com a safena) e 22 (rinoplastia:
# nariz por dentro, com o septo reto e torto) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science; ver
# docs/licencas-modelos.md). O Ep. 20 reaproveita a garganta do Ep. 19 (public/modelos/amigdalas19), sem script novo.
#
# Roda (na pasta remotion/), um modo por vez:
#   "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup --python scripts/blender/lote_20_21_22_bp3d.py -- coracao21 ../_baixados/bp3d/obj/lote20_21_22 ../_baixados/bp3d/obj/lote
#   (idem com perna21 e nariz22). A 1ª pasta tem as peças tiradas em 2026-12-17 de partof_BP3D_4.0_obj_99.zip e (safena, veia femoral,
#   veia poplítea) de isa_BP3D_4.0_obj_99.zip; a 2ª é a do Ep. 16 (coração, aorta, tronco pulmonar, cava). Lista em docs/licencas-modelos.md.
#
# SISTEMA. OBJ do BodyParts3D sem troca de eixos: x = esquerda do paciente, y = para trás, z = cima (mm). O exportador glTF (y para cima)
# leva (x, y, z) do Blender para (x, z, −y): no GLB, x = esquerda do paciente, y = cima, z = frente.
#   coracao21: modelo de MESA (maquete): centro da caixa do músculo na origem, escala 2 (mm → m × 2; o coração tem ~0,25 m).
#   perna21:   no espaço do nena_v4 (de pé na origem, de frente para +z, escala 1): eixo mecânico da perna direita (cabeça do fêmur,
#              centro do joelho, centro do tornozelo) vira a linha x = −0,108 do osso da Nena (quadril 0,66; joelho 0,36; tornozelo 0,07),
#              escala horizontal 0,00085 (a do Ep. 11); vasos que saem da pele da Nena voltam para 90% do raio dela naquela altura.
#   nariz22:   diorama dentro do visor da câmera da Bel: 1 unidade = 100 mm, centro da caixa do septo na origem.
import bpy, bmesh, sys, os, json, math, heapq
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index("--") + 1:]
EP, D = args[0], args[1]
D2 = args[2] if len(args) > 2 else D
LISTA = os.path.join(os.path.dirname(os.path.dirname(D)), "partof_element_parts.txt")
bpy.ops.wm.read_factory_settings(use_empty=True)

def elementos(conceito):
    linhas = open(LISTA, encoding="utf-8").read().splitlines()[1:]
    return sorted({l.split("\t")[2] for l in linhas if l.split("\t")[1] == conceito})

def importa(f):
    p = os.path.join(D, f + ".obj")
    if not os.path.exists(p): p = os.path.join(D2, f + ".obj")
    bpy.ops.wm.obj_import(filepath=p, forward_axis="Y", up_axis="Z")
    return bpy.context.selected_objects[0]

def limpa(o, dist=0.05):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()

def ativa(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o

def junta(objs, nome):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nome; o.data.name = nome
    return o

def modif(o, tipo, **kw):
    ativa(o)
    m = o.modifiers.new("m", tipo)
    for k, v in kw.items(): setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)

def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def copia(o, nome):
    c = o.copy(); c.data = o.data.copy(); c.name = nome; c.data.name = nome
    bpy.context.collection.objects.link(c); return c

def solido(o, voxel, suaviza=2):
    limpa(o)
    modif(o, "REMESH", mode="VOXEL", voxel_size=voxel, adaptivity=0.0)
    if suaviza: modif(o, "SMOOTH", factor=0.6, iterations=suaviza)
    return o

def finaliza(o, nome, alvo):
    limpa(o, 0.01)
    if tris(o) > alvo: modif(o, "DECIMATE", ratio=alvo / tris(o))
    for p in o.data.polygons: p.use_smooth = True
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    o.data.materials.clear(); o.data.materials.append(m)
    o.name = nome; o.data.name = nome
    return o

def verts(o): return np.array([v.co[:] for v in o.data.vertices])

def corta(o, co, no, preenche=False):
    """Apaga o lado da malha para onde aponta `no` (plano em mm)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    if preenche:
        bordas = [e for e in bm.edges if e.is_boundary]
        if bordas: bmesh.ops.holes_fill(bm, edges=bordas, sides=0)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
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
    """Como no Ep. 16: envelope fino que fecha as aberturas entre as peças do coração."""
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
    ativa(o)
    m = o.modifiers.new("env", "NODES"); m.node_group = g
    bpy.ops.object.modifier_apply(modifier=m.name)
    so_a_maior_casca(o)
    modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=25, use_volume_preserve=True)
    if encolhe:
        modif(o, "DISPLACE", strength=-encolhe, mid_level=0.0, direction="NORMAL")
        modif(o, "LAPLACIANSMOOTH", lambda_factor=1.0, iterations=15, use_volume_preserve=True)
    return o

def bvh(objs):
    V, F, n = [], [], 0
    for o in objs:
        V += [tuple(v.co) for v in o.data.vertices]; F += [[i + n for i in p.vertices] for p in o.data.polygons]; n += len(o.data.vertices)
    return BVHTree.FromPolygons(V, F)

def linha_central(o, origem, raio=3.0, n=40):
    """Linha central do ramo mais longo de uma árvore de vasos (malha conexa): Dijkstra pela malha a partir do vértice mais perto de
    `origem`; o vértice mais distante (pela malha) é a ponta; o caminho de volta, alisado pela média dos vértices num raio, vira o eixo."""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    P = np.array([v.co[:] for v in bm.verts])
    s = int(np.argmin(np.linalg.norm(P - origem, axis=1)))
    dist = np.full(len(P), np.inf); dist[s] = 0; ant = np.full(len(P), -1); fila = [(0.0, s)]
    while fila:
        d, a = heapq.heappop(fila)
        if d > dist[a]: continue
        for e in bm.verts[a].link_edges:
            b = e.other_vert(bm.verts[a]).index; nd = d + e.calc_length()
            if nd < dist[b]: dist[b] = nd; ant[b] = a; heapq.heappush(fila, (nd, b))
    fim = int(np.argmax(np.where(np.isfinite(dist), dist, -1)))
    cam = [fim]
    while ant[cam[-1]] >= 0: cam.append(int(ant[cam[-1]]))
    cam = cam[::-1]; bm.free()
    C = []
    for i in cam:
        perto = P[np.linalg.norm(P - P[i], axis=1) < raio]
        C.append(perto.mean(0))
    C = np.array(C)
    for _ in range(6): C[1:-1] = (C[:-2] + C[1:-1] * 2 + C[2:]) / 4
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    t = np.linspace(0, L[-1], n)
    return np.array([[np.interp(x, L, C[:, k]) for k in range(3)] for x in t]), L[-1]

nos, saida, pontos, mapa = [], None, {}, None

# ─────────────────────────── Ep. 21 · coração com coronárias (maquete de mesa) ───────────────────────────
if EP == "coracao21":
    saida = os.path.abspath("public/modelos/ponte21/coracao.glb")
    ACE = elementos("left coronary artery"); ACD = elementos("right coronary artery")
    DA = elementos("anterior interventricular branch of left coronary artery")
    VEIAS = ["FJ2655", "FJ2656", "FJ2724", "FJ2727", "FJ2728", "FJ2729", "FJ2731"]
    camaras = [f for f in elementos("heart") if f not in ACE + ACD + VEIAS]
    mus = junta([importa(f) for f in camaras], "Musculo"); limpa(mus)
    Vm0 = verts(mus); cc = (Vm0.min(0) + Vm0.max(0)) / 2
    # envelope fino e encolhido: o músculo não engole as coronárias, que correm por cima dele
    mus = envelope(mus, 5.0, 1.5, encolhe=3.8)
    cor = solido(junta([importa(f) for f in ACE + ACD], "Coronarias"), 0.45, 1)
    ve = solido(junta([importa(f) for f in VEIAS], "VeiasCardiacas"), 0.5, 1)
    ao = solido(junta([importa("FJ3413"), importa("FJ3411")], "Aorta"), 1.0, 2)
    tp = solido(importa("FJ2966"), 1.0, 2); tp.name = "TroncoPulmonar"
    vcs = solido(importa("FJ3645"), 1.0, 2); vcs.name = "CavaSup"
    # descendente anterior (DA): eixo a partir do tronco da coronária esquerda
    da = solido(junta([importa(f) for f in DA + ["FJ2737"]], "DA"), 0.45, 1)
    so_a_maior_casca(da)
    Ao = verts(ao); tronco = verts(da)
    origem = tronco[np.argmin(np.min(np.linalg.norm(tronco[::4, None, :] - Ao[None, ::8, :], axis=2), axis=1)) * 4]
    eixo, comp = linha_central(da, origem, raio=2.6, n=48)
    print("DBG DA comprimento %.1f mm, origem %s, ponta %s" % (comp, eixo[0].round(1), eixo[-1].round(1)))
    iE = int(0.33 * (len(eixo) - 1)); iP = int(0.55 * (len(eixo) - 1))  # estreitamento (DA proximal) e onde a ponte encosta
    # estado estreito: os vértices da DA perto do ponto iE vão para o eixo (sobra ~35% do raio), com queda suave ao longo do vaso
    est = copia(cor, "CoronariasEstreita")
    C = verts(est); E = eixo
    Lc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))])
    for v in est.data.vertices:
        p = np.array(v.co[:]); d = np.linalg.norm(E - p, axis=1); k = int(np.argmin(d))
        if d[k] > 2.8: continue
        w = math.exp(-((Lc[k] - Lc[iE]) / 3.2) ** 2)
        if w < 0.02: continue
        v.co = Vector(E[k] + (p - E[k]) * (1 - 0.68 * w))
    est.data.update()
    # placa (feita por nós): anel amarelado dentro do trecho estreito, para o close
    mus = finaliza(mus, "Musculo", 12000)
    cor = finaliza(cor, "Coronarias", 9000); est = finaliza(est, "CoronariasEstreita", 9000); ve = finaliza(ve, "VeiasCardiacas", 3000)
    # o envelope engrossa o músculo e engole trechos dos vasos: cada vaso é empurrado para FORA, até ficar 0,6 mm acima da superfície.
    # O deslocamento de cada vértice é espalhado (dilatação + média pelos vizinhos), para o tubo andar inteiro, sem achatar.
    tm = bvh([mus])
    for o in (cor, est, ve):
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
        P = np.array([v.co[:] for v in bm.verts]); D = np.zeros_like(P)
        for i, p in enumerate(P):
            q, n, _, _ = tm.find_nearest(Vector(p))
            if q is None: continue
            q, n = np.array(q), np.array(n); sd = float((p - q) @ n)
            if sd < 0.6: D[i] = n * (0.6 - sd)
        viz = [[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]
        for _ in range(4):  # dilatação: o maior empurrão do anel vale para o anel todo
            M = np.linalg.norm(D, axis=1); D2 = D.copy()
            for i, vz in enumerate(viz):
                if vz:
                    j = max(vz, key=lambda k: M[k])
                    if M[j] > M[i]: D2[i] = D[j]
            D = D2
        for _ in range(6):
            D = np.array([(D[i] + D[vz].mean(0)) / 2 if vz else D[i] for i, vz in enumerate(viz)])
        for i, v in enumerate(bm.verts): v.co = Vector(P[i] + D[i])
        bm.to_mesh(o.data); bm.free()
        print("DBG vaso empurrado", o.name, "máx %.1f mm" % np.linalg.norm(D, axis=1).max())
        if o is cor:  # o eixo da DA acompanha o vaso empurrado (média dos deslocamentos dos vértices perto de cada ponto do eixo)
            for k in range(len(eixo)):
                dd = np.linalg.norm(P - eixo[k], axis=1); perto = dd < 3.0
                if perto.any(): eixo[k] = eixo[k] + D[perto].mean(0)
            E = eixo
    # ponte (feita por nós): da frente da aorta ascendente até a DA depois do estreitamento, por FORA de tudo
    Vm = verts(mus); cc = (Vm.min(0) + Vm.max(0)) / 2
    asc = Ao[(Ao[:, 2] < np.percentile(Ao[:, 2], 45))]
    ini = asc[np.argmin(asc[:, 1] - 0.4 * asc[:, 0])]  # frente da aorta ascendente, puxando para a esquerda do paciente
    fim = E[iP]
    arv = bvh([mus, ao, tp, cor, ve])
    pts = []
    for t in np.linspace(0, 1, 26):
        q = ini + (fim - ini) * t
        u = q - cc; u = u / np.linalg.norm(u)
        hit, _, _, _ = arv.ray_cast(Vector(cc + u * 200), Vector(-u))
        rs = np.linalg.norm(np.array(hit) - cc) if hit is not None else np.linalg.norm(q - cc)
        folga = 2.8 + 9.0 * math.sin(math.pi * t) ** 0.8
        r = max(np.linalg.norm(q - cc), rs + folga) if 0 < t < 1 else np.linalg.norm(q - cc)
        pts.append(cc + u * r)
    pts = np.array(pts)
    for _ in range(4): pts[1:-1] = (pts[:-2] + pts[1:-1] * 2 + pts[2:]) / 4
    pts[0] = ini; pts[-1] = fim
    nos += [mus, cor, est, ve, finaliza(ao, "Aorta", 3000), finaliza(tp, "TroncoPulmonar", 2500), finaliza(vcs, "CavaSup", 1200)]
    bpy.data.objects.remove(da)
    K = 0.002
    mapa = lambda p: (np.array(p, float) - cc) * K
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(mapa(p))]
    pontos = {"_nota": "Ep. 21: maquete do coração (metros; x = esquerda do paciente, y = cima, z = frente). Escala 2. DA = descendente anterior.",
              "centro": glb(cc), "daEixo": [glb(p) for p in eixo], "iEstreito": iE, "iPonte": iP, "raioDA": round(2.0 * K, 5),
              "ponte": [glb(p) for p in pts], "aortaPonte": glb(ini), "aortaTopo": glb(Ao[np.argmax(Ao[:, 2])])}

# ─────────────────────────── Ep. 21 · perna direita da Vó Nena (ossos, safena e veias profundas) ───────────────────────────
elif EP == "perna21":
    saida = os.path.abspath("public/modelos/ponte21/perna.glb")
    fe = solido(importa("FJ3365"), 1.2); ti = solido(importa("FJ3387"), 1.2); fi = solido(importa("FJ3366"), 1.2); pa = solido(importa("FJ3381"), 1.0)
    saf = solido(importa("FJ2145"), 0.7, 2); fem = solido(junta([importa("FJ2144"), importa("FJ2171")], "Profundas"), 0.9, 2)
    # mais grossos que o real (legíveis dentro da lente, na escala da Nena): safena +2,5 mm, profundas +1,5 mm de parede
    modif(saf, "DISPLACE", strength=2.5, mid_level=0.0, direction="NORMAL"); modif(fem, "DISPLACE", strength=1.5, mid_level=0.0, direction="NORMAL")
    F, T = verts(fe), verts(ti)
    Tt = T[:, 2].max(); Fb = F[:, 2].min(); Jz = (Tt + Fb) / 2
    baixo = F[F[:, 2] < Fb + 25]; J = np.array([(baixo[:, 0].min() + baixo[:, 0].max()) / 2, (baixo[:, 1].min() + baixo[:, 1].max()) / 2, Jz])
    topo = F[F[:, 2] > F[:, 2].max() - 45]; cab = topo[topo[:, 0] > np.percentile(topo[:, 0], 65)]  # cabeça do fêmur (lado de dentro)
    H = cab.mean(0)
    pe = T[T[:, 2] < T[:, 2].min() + 12]; A = np.array([pe[:, 0].mean(), pe[:, 1].mean(), T[:, 2].min()])
    print("DBG quadril", H.round(1), "joelho", J.round(1), "tornozelo", A.round(1))
    # vasos: cortados um pouco abaixo do tornozelo (o pé da Nena está no sapato) e acima da cabeça do fêmur
    for o in (saf, fem):
        corta(o, (0, 0, A[2] - 8), (0, 0, -1)); corta(o, (0, 0, H[2] + 25), (0, 0, 1))
    # pele da Nena (body_skin) por altura: centro e raios da perna direita, para os vasos não saírem dela
    bpy.ops.import_scene.gltf(filepath=os.path.abspath("public/cast3d/nena_v4.glb"))
    pele = bpy.data.objects["body_skin"]
    Pn = np.array([list(pele.matrix_world @ v.co) for v in pele.data.vertices]); Pn = Pn[Pn[:, 0] < -0.002]
    def pele_em(z):
        s = Pn[np.abs(Pn[:, 2] - z) < 0.012]
        if len(s) < 6: return None
        return s[:, 0].min(), s[:, 0].max(), s[:, 1].min(), s[:, 1].max()
    for o in list(bpy.data.objects):
        if o.name not in (fe.name, ti.name, fi.name, pa.name, saf.name, fem.name): bpy.data.objects.remove(o)
    S = 0.00085
    def m_nena(p):
        p = np.array(p, float)
        if p[2] >= J[2]:
            t = (p[2] - J[2]) / (H[2] - J[2]); ax = J + (H - J) * t; z = 0.36 + 0.30 * t
        else:
            t = (J[2] - p[2]) / (J[2] - A[2]); ax = J + (A - J) * t; z = 0.36 - 0.29 * t
        return np.array([-0.108 + (p[0] - ax[0]) * S, (p[1] - ax[1]) * S, z])  # Blender da Nena: (x, −frente, cima)
    def dentro_da_pele(q, f=0.9):
        e = pele_em(q[2])
        if e is None: return q
        x0, x1, y0, y1 = e; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; rx, ry = (x1 - x0) / 2 * f, (y1 - y0) / 2 * f
        d = math.hypot((q[0] - cx) / rx, (q[1] - cy) / ry)
        if d <= 1: return q
        return np.array([cx + (q[0] - cx) / d, cy + (q[1] - cy) / d, q[2]])
    # divide os vasos no joelho: a parte de cima anda com a coxa (thigh.R), a de baixo com a perna (shin.R)
    pecas = {}
    for o, nome in ((saf, "Safena"), (fem, "Profundas")):
        cima = copia(o, nome + "_Coxa"); corta(cima, (0, 0, J[2]), (0, 0, -1))
        baixo = copia(o, nome + "_Perna"); corta(baixo, (0, 0, J[2]), (0, 0, 1))
        pecas[nome] = (cima, baixo)
        bpy.data.objects.remove(o)
    # boca de cada vaso no corte do joelho (para a ponte de tubo no TSX quando o joelho dobra)
    def boca(o):
        V = verts(o); b = V[np.abs(V[:, 2] - J[2]) < 1.5]
        return b.mean(0) if len(b) else V[np.argmin(np.abs(V[:, 2] - J[2]))]
    bocas = {n: boca(c) for n, (c, _) in pecas.items()}
    # o trecho da safena que "sai" (peça fechada): na coxa, um palmo acima do joelho
    # (z real: o trecho fica entre 25% e 60% da coxa, acima do joelho)
    sc, sp = pecas["Safena"]
    z0, z1 = J[2] + 0.25 * (H[2] - J[2]), J[2] + 0.60 * (H[2] - J[2])
    tr = copia(sc, "Safena_Trecho"); corta(tr, (0, 0, z0), (0, 0, -1)); corta(tr, (0, 0, z1), (0, 0, 1))
    sc2 = copia(sc, "Safena_CoxaAlta"); corta(sc2, (0, 0, z1), (0, 0, -1))
    corta(sc, (0, 0, z0), (0, 0, 1))
    nos = [finaliza(fe, "Femur", 6000), finaliza(pa, "Patela", 1200), finaliza(ti, "Tibia", 5000), finaliza(fi, "Fibula", 2000),
           finaliza(sc, "Safena_Coxa", 1500), finaliza(sp, "Safena_Perna", 3000), finaliza(tr, "Safena_Trecho", 1500), finaliza(sc2, "Safena_CoxaAlta", 1500),
           finaliza(pecas["Profundas"][0], "Profundas_Coxa", 3000), finaliza(pecas["Profundas"][1], "Profundas_Perna", 2000)]
    vasos = {"Safena_Coxa", "Safena_Perna", "Safena_Trecho", "Safena_CoxaAlta", "Profundas_Coxa", "Profundas_Perna"}
    fora = 0
    for o in nos:
        for v in o.data.vertices:
            q = m_nena(v.co)
            if o.name in vasos:
                r = dentro_da_pele(q); fora += int(np.linalg.norm(r - q) > 1e-6); q = r
            v.co = Vector(q)
        o.data.update()
    print("DBG vértices de vaso puxados para dentro da pele:", fora)
    mapa = lambda p: np.array(p, float)  # já está no espaço da Nena
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(np.array(p, float))]
    Sc = np.vstack([verts(nos[4]), verts(nos[6]), verts(nos[7])]); trecho = verts(nos[6])
    pontos = {"_nota": "Ep. 21: pontos no espaço do nena_v4.glb (metros; x = esquerda, y = cima, z = frente). Perna DIREITA.",
              "quadril": glb(m_nena(H)), "joelho": glb(m_nena(J)), "tornozelo": glb(m_nena(A)),
              "bocaSafena": glb(dentro_da_pele(m_nena(bocas["Safena"]))), "bocaProfundas": glb(dentro_da_pele(m_nena(bocas["Profundas"]))),
              "trechoCentro": glb(trecho.mean(0)) if len(trecho) else None,
              "virilha": glb(Sc[np.argmax(Sc[:, 2])])}

# ─────────────────────────── Ep. 22 · nariz por dentro (septo reto, torto e endireitado) ───────────────────────────
elif EP == "nariz22":
    saida = os.path.abspath("public/modelos/rinoplastia22/nariz.glb")
    cart = solido(importa("FJ2557"), 0.5, 2); vom = solido(importa("FJ3395"), 0.5, 2)
    etm = solido(importa("FJ3199"), 0.6, 1)
    Sx = np.median(np.vstack([verts(cart), verts(vom)])[:, 0])
    # lâmina perpendicular do etmoide (parte óssea do septo): a fatia do meio do etmoide
    lam = copia(etm, "Lamina"); corta(lam, (Sx + 1.6, 0, 0), (1, 0, 0), True); corta(lam, (Sx - 1.6, 0, 0), (-1, 0, 0), True)
    Lv = verts(lam); Cv = verts(cart)
    corta(lam, (0, 0, Cv[:, 2].max() + 4), (0, 0, 1), True)  # sem o teto (a lâmina crivosa fica fora)
    septo = junta([cart, vom, lam], "Septo"); solido(septo, 0.5, 2)
    ossosN = solido(junta([importa("FJ3378"), importa("FJ3272")], "OssosNasais"), 0.5, 1)
    latE = solido(importa("FJ2556"), 0.4, 1); latD = solido(importa("FJ2558"), 0.4, 1)
    alE = solido(importa("FJ2555"), 0.4, 1); alD = solido(importa("FJ2554"), 0.4, 1)
    coE = solido(importa("FJ3263"), 0.5, 2); coD = solido(importa("FJ3369"), 0.5, 2)
    maxi = solido(junta([importa("FJ3269"), importa("FJ3375")], "Maxilas"), 0.8, 1)
    bpy.data.objects.remove(etm)
    Sv = verts(septo); a, b = Sv.min(0), Sv.max(0); cs = (a + b) / 2
    # maxilas só em volta da cavidade do nariz (sem dentes nem órbitas)
    corta(maxi, (0, 0, a[2] - 6), (0, 0, -1), True); corta(maxi, (0, 0, b[2] - 8), (0, 0, 1), True); corta(maxi, (0, b[1] + 4, 0), (0, 1, 0), True)
    # desvio (feito por nós): o septo entorta para a ESQUERDA do paciente (+x), em C, mais na parte de baixo e do meio, sem encostar no
    # corneto esquerdo (folga mínima de 1 mm)
    CoE = verts(coE)
    def folga_esq(p):
        s = CoE[(np.abs(CoE[:, 1] - p[1]) < 3) & (np.abs(CoE[:, 2] - p[2]) < 3)]
        return (s[:, 0].min() - p[0]) if len(s) else 99.0
    torto = copia(septo, "SeptoTorto")
    for v in torto.data.vertices:
        p = np.array(v.co[:])
        u = (p[1] - a[1]) / (b[1] - a[1]); w = (p[2] - a[2]) / (b[2] - a[2])
        bump = max(0.0, math.sin(math.pi * min(1, max(0, u * 1.15)))) * math.exp(-((w - 0.38) / 0.33) ** 2)
        dx = 5.2 * bump
        if dx > 0.05: dx = min(dx, max(0.0, folga_esq(p) - 1.0 + (p[0] - Sx) * 0))
        v.co.x += dx
    torto.data.update()
    # corredores de ar (de cada lado do septo), nos dois estados: da narina até o fim do vômer (coanas)
    CoD = verts(coD); St = verts(torto)
    Al = np.vstack([verts(alE), verts(alD)])
    narE = verts(alE); narD = verts(alD)
    def corredor(S_, lado):
        out, larg = [], []
        Co = CoE if lado > 0 else CoD
        for u in np.linspace(0.05, 0.95, 16):
            y = a[1] + (b[1] - a[1]) * u
            fat = S_[np.abs(S_[:, 1] - y) < 2.5]
            if not len(fat): continue
            z = fat[:, 2].min() + 0.32 * (fat[:, 2].max() - fat[:, 2].min())
            fz = fat[np.abs(fat[:, 2] - z) < 3]
            sx = (fz[:, 0].max() if lado > 0 else fz[:, 0].min()) if len(fz) else Sx
            c = Co[(np.abs(Co[:, 1] - y) < 3) & (np.abs(Co[:, 2] - z) < 5)]
            parede = (c[:, 0].min() if lado > 0 else c[:, 0].max()) if len(c) else sx + lado * 14
            g = abs(parede - sx); larg.append(g)
            out.append([sx + lado * min(g / 2, 6.5), y, z])
        return out, larg
    corrE, largE = corredor(Sv, 1); corrD, largD = corredor(Sv, -1)
    corrEt, largEt = corredor(St, 1); corrDt, largDt = corredor(St, -1)
    nos += [finaliza(septo, "Septo", 6000), finaliza(torto, "SeptoTorto", 6000), finaliza(ossosN, "OssosNasais", 2000),
            finaliza(junta([latE, latD], "CartLaterais"), "CartLaterais", 2500), finaliza(junta([alE, alD], "CartAlares"), "CartAlares", 3000),
            finaliza(coE, "Corneto_E", 2500), finaliza(coD, "Corneto_D", 2500), finaliza(maxi, "Maxilas", 6000)]
    K = 0.01
    mapa = lambda p: (np.array(p, float) - cs) * K
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(mapa(p))]
    pontos = {"_nota": "Ep. 22: diorama do nariz (1 unidade = 100 mm; x = esquerda do paciente, y = cima, z = frente). Septo torto vai para +x.",
              "centro": glb(cs), "narinaE": glb(narE[narE[:, 2] < np.percentile(narE[:, 2], 25)].mean(0)),
              "narinaD": glb(narD[narD[:, 2] < np.percentile(narD[:, 2], 25)].mean(0)),
              "corredorE": [glb(p) for p in corrE], "corredorD": [glb(p) for p in corrD],
              "corredorEtorto": [glb(p) for p in corrEt], "corredorDtorto": [glb(p) for p in corrDt],
              "larguraE": [round(x * K, 4) for x in largE], "larguraEtorto": [round(x * K, 4) for x in largEt],
              "larguraD": [round(x * K, 4) for x in largD]}
    print("DBG largura E reto (mm)", np.round(largE, 1)); print("DBG largura E torto (mm)", np.round(largEt, 1))
else:
    raise SystemExit("modo? coracao21 | perna21 | nariz22")

os.makedirs(os.path.dirname(saida), exist_ok=True)
for o in nos:
    if EP != "perna21":
        for v in o.data.vertices: v.co = Vector(mapa(v.co))
        o.data.update()
    P = verts(o); c = (P.min(0) + P.max(0)) / 2
    o.data.transform(Matrix.Translation(-Vector(c))); o.location = Vector(c)
bpy.context.view_layer.update()
tot = 0
for o in nos:
    P = np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]); a_, b_ = P.min(0), P.max(0)
    print("ORG %-20s tris %6d x[%6.3f,%6.3f] y(cima)[%6.3f,%6.3f] z(frente)[%6.3f,%6.3f]" % (o.name, tris(o), a_[0], b_[0], a_[2], b_[2], -b_[1], -a_[1]))
    tot += tris(o)
print("TOTAL tris", tot)
bpy.ops.object.select_all(action="DESELECT")
for o in nos: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", export_yup=True, use_selection=True, export_normals=True, export_texcoords=False, export_materials="PLACEHOLDER")
json.dump(pontos, open(saida.replace(".glb", ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("OK", saida, os.path.getsize(saida))
