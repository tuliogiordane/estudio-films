# Anatomia dos Eps. 18 (bariátrica: estômago em estados), 19 (amígdalas: boca e garganta) e 11 (prótese de joelho: ossos do
# joelho direito da Vó Nena e as três peças da prótese) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life
# Science; ver docs/licencas-modelos.md).
#
# Roda (na pasta remotion/), um episódio por vez:
#   "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup --python scripts/blender/lote_18_19_11_bp3d.py -- bariatrica18 ../_baixados/bp3d/obj/lote18_19_11
#   (idem com amigdalas19 e joelho11). A pasta tem as peças tiradas de partof_BP3D_4.0_obj_99.zip (lista em docs/licencas-modelos.md).
#
# SISTEMA. OBJ do BodyParts3D sem troca de eixos: x = esquerda do paciente, y = para trás, z = cima (mm). O exportador glTF (y para
# cima) leva (x, y, z) do Blender para (x, z, −y): no GLB, x = esquerda do paciente, y = cima, z = frente.
#   bariatrica18: modelo de MESA (não está dentro do Nico): centro da caixa do estômago na origem, escala 2,2 (mm → m × 2,2).
#   amigdalas19: diorama da boca, dentro da lente: úvula na origem, 1 unidade = 100 mm.
#   joelho11: no espaço do nena_v4 (de pé na origem, de frente para +z, escala 1): a linha do joelho cai no osso shin.R
#             (−0,108; 0,36; 0), escala única 0,85 (a perna da Nena tem 0,114 m de largura no joelho; os côndilos, ~0,07 m).
# Os cortes (manga, bolsinha, camada da tíbia) são booleanos fechados feitos por nós; a alça em Y do bypass é feita no TSX.
import bpy, bmesh, sys, os, json, math
import numpy as np
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
EP, D = args[0], args[1]
bpy.ops.wm.read_factory_settings(use_empty=True)

def importa(f):
    bpy.ops.wm.obj_import(filepath=os.path.join(D, f + ".obj"), forward_axis="Y", up_axis="Z")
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
    """Malha fechada (manifold) para os booleanos."""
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

def corta(o, co, no, preenche=True):
    """Apaga o lado da malha para onde aponta `no` (plano em mm) e fecha o buraco."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    if preenche:
        bordas = [e for e in bm.edges if e.is_boundary]
        if bordas: bmesh.ops.holes_fill(bm, edges=bordas, sides=0)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data); bm.free()

def booleano(o, cortador, op):
    ativa(o)
    m = o.modifiers.new("b", "BOOLEAN"); m.operation = op; m.object = cortador; m.solver = "EXACT"
    bpy.ops.object.modifier_apply(modifier=m.name)

def malha(nome, V, F):
    me = bpy.data.meshes.new(nome); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); me.update()
    o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); return o

def tubo_varrido(nome, C, R):
    """Cortador fechado ao longo dos pontos C (mm), raio R por ponto: esferas bem juntas, unidas por voxel (sem auto-interseção)."""
    C = np.array(C, float); R = np.array(R, float); bolas = []
    for i in range(len(C) - 1):
        n = max(2, int(np.linalg.norm(C[i + 1] - C[i]) / 1.5))
        for t in np.linspace(0, 1, n, endpoint=False):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=float(R[i] + (R[i + 1] - R[i]) * t), location=tuple(C[i] + (C[i + 1] - C[i]) * t))
            bolas.append(bpy.context.active_object)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=float(R[-1]), location=tuple(C[-1])); bolas.append(bpy.context.active_object)
    o = junta(bolas, nome)
    modif(o, "REMESH", mode="VOXEL", voxel_size=0.8, adaptivity=0.0)
    modif(o, "SMOOTH", factor=0.5, iterations=3)
    limpa(o); return o

def elipsoide(nome, c, r):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0, location=tuple(c))
    o = bpy.context.active_object; o.scale = tuple(r); o.name = nome
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o

def casca(o, espessura, nome):
    """Casca para FORA (a face de dentro coincide com o osso; fica escondida)."""
    c = copia(o, nome)
    modif(c, "SOLIDIFY", thickness=espessura, offset=1.0, use_rim=True)
    return c

def envoltoria(P):
    """Envoltória convexa 2D (cadeia monótona), sentido anti-horário."""
    P = sorted(set(map(tuple, np.round(P, 3))))
    cruz = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    baixo, cima = [], []
    for p in P:
        while len(baixo) >= 2 and cruz(baixo[-2], baixo[-1], p) <= 0: baixo.pop()
        baixo.append(p)
    for p in reversed(P):
        while len(cima) >= 2 and cruz(cima[-2], cima[-1], p) <= 0: cima.pop()
        cima.append(p)
    return np.array(baixo[:-1] + cima[:-1])

def dentro_poligono(p, poli):
    x, y = p; ok = False; n = len(poli)
    for i in range(n):
        (x1, y1), (x2, y2) = poli[i], poli[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: ok = not ok
    return ok

nos, saida, pontos, mapa = [], None, {}, None

# ─────────────────────────── Ep. 18 · bariátrica (estômago na mesa) ───────────────────────────
if EP == "bariatrica18":
    saida = os.path.abspath("public/modelos/bariatrica18/estomago.glb")
    est = solido(importa("FJ2564"), 1.4)
    esof = importa("FJ2563"); duo = solido(importa("FJ2573"), 1.4)
    S, E, Du = verts(est), verts(esof), verts(duo)
    elow = E[np.argsort(E[:, 2])[:20]].mean(0)
    cardia = S[np.argmin(np.linalg.norm(S - elow, axis=1))]
    d = np.linalg.norm(S[:, None, :] - Du[None, ::3, :], axis=2); i, j = np.unravel_index(np.argmin(d), d.shape)
    piloro = (S[i] + Du[::3][j]) / 2
    dj = Du[Du[:, 0] > Du[:, 0].max() - 8].mean(0)
    corta(esof, (0, 0, cardia[2] + 75), (0, 0, 1)); solido(esof, 1.2)
    # pequena curvatura: raios saindo de um ponto Q na concavidade (entre cárdia e piloro, para cima e para a direita do paciente)
    Q2 = np.array([(cardia[0] + piloro[0]) / 2 - 18, (cardia[2] + piloro[2]) / 2 + 22])
    P2 = S[:, [0, 2]]; peq = []
    a0 = math.atan2(cardia[2] - Q2[1], cardia[0] - Q2[0]); a1 = math.atan2(piloro[2] - Q2[1], piloro[0] - Q2[0])
    if a1 > a0: a1 -= 2 * math.pi
    for t in np.linspace(0, 1, 22):
        ang = a0 + (a1 - a0) * t; u = np.array([math.cos(ang), math.sin(ang)])
        rel = P2 - Q2; ao_longo = rel @ u; lado = np.abs(rel @ np.array([-u[1], u[0]]))
        ok = (ao_longo > 0) & (lado < 3.5)
        if not ok.any(): continue
        k = np.where(ok)[0][np.argmin(ao_longo[ok])]
        perto = np.linalg.norm(P2 - P2[k], axis=1) < 12
        peq.append((S[k], u, S[perto][:, 1].mean()))
    centro, raios = [], []
    for n, (p, u, ymed) in enumerate(peq):
        t = n / (len(peq) - 1); r = 12.5 + 5.0 * t ** 1.5
        centro.append([p[0] + u[0] * (r - 1.0), ymed, p[2] + u[1] * (r - 1.0)]); raios.append(r)
    # começa um pouco acima da cárdia e termina no piloro, para a manga continuar o esôfago e o duodeno
    centro.insert(0, [cardia[0], cardia[1], cardia[2] + 12]); raios.insert(0, 12.5)
    centro.append([piloro[0] - 6, piloro[1], piloro[2]]); raios.append(raios[-1])
    cort = tubo_varrido("cortaManga", centro, raios)
    manga = copia(est, "Manga"); booleano(manga, cort, "INTERSECT")
    sai = copia(est, "MangaSai"); booleano(sai, cort, "DIFFERENCE")
    # bolsinha do bypass: elipsoide junto da cárdia, do lado da pequena curvatura (o fundo fica no resto)
    u0 = peq[2][1]; cb = np.array([cardia[0] + u0[0] * 12, 0.0, cardia[2] + u0[1] * 12 - 10])
    # a bolsinha pega as duas paredes (frente e trás): centro e raio em y pela espessura do estômago ali
    perto = S[(np.abs(S[:, 0] - cb[0]) < 14) & (np.abs(S[:, 2] - cb[2]) < 14)]
    cb[1] = (perto[:, 1].min() + perto[:, 1].max()) / 2; ry = (perto[:, 1].max() - perto[:, 1].min()) / 2 + 4
    print("DBG bolsa centro", cb.round(1), "ry", round(ry, 1))
    elip = elipsoide("cortaBolsa", cb, (17, ry, 21))
    bolsa = copia(est, "Bolsinha"); booleano(bolsa, elip, "INTERSECT")
    elip2 = elipsoide("cortaBolsa2", cb, (20.5, ry + 4, 24.5))
    resto = copia(est, "Resto"); booleano(resto, elip2, "DIFFERENCE")
    print("DBG peq", len(peq), "manga", tris(manga), "sai", tris(sai), "bolsa", tris(bolsa), "resto", tris(resto), "est", tris(est), "cort", tris(cort))
    for o in (cort, elip, elip2): bpy.data.objects.remove(o)
    nos += [finaliza(est, "Estomago", 9000), finaliza(esof, "Esofago", 2500), finaliza(duo, "Duodeno", 6000),
            finaliza(manga, "Manga", 6000), finaliza(sai, "MangaSai", 7000), finaliza(bolsa, "Bolsinha", 3000), finaliza(resto, "Resto", 8000)]
    B = verts(nos[5]); fundoBolsa = B[np.argmin(B[:, 2] - 0.3 * B[:, 0])]
    G = np.vstack([verts(nos[0])]); c = (G.min(0) + G.max(0)) / 2; K = 0.0022
    mapa = lambda p: (np.array(p, float) - c) * K
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(mapa(p))]
    Mg = verts(nos[3]); R = verts(nos[6])
    pontos = {"_nota": "Ep. 18: pontos do modelo de mesa (metros; x = esquerda do paciente, y = cima, z = frente). Escala 2,2.",
              "cardia": glb(cardia), "piloro": glb(piloro), "duodenoFim": glb(dj), "esofagoTopo": glb([elow[0], elow[1], cardia[2] + 75]),
              "fundoBolsa": glb(fundoBolsa), "centroResto": glb((R.min(0) + R.max(0)) / 2), "mangaMeio": glb(Mg[np.argsort(np.abs(Mg[:, 2] - (Mg[:, 2].min() + Mg[:, 2].max()) / 2))[:30]].mean(0)),
              "linhaManga": [glb(p) for p in centro], "pequenaCurvatura": [glb(p) for p, _, _ in peq]}

# ─────────────────────────── Ep. 19 · amígdalas (boca e garganta) ───────────────────────────
elif EP == "amigdalas19":
    saida = os.path.abspath("public/modelos/amigdalas19/garganta.glb")
    ling = solido(importa("FJ2761"), 1.0, 3)
    # palato mole: só as duas metades do meio (FJ2748, FJ2760); FJ2741 e FJ2753 são as asas laterais (músculos), que confundem a vista
    pal = solido(junta([importa(f) for f in ("FJ2748", "FJ2760")], "Palato"), 0.8, 3)
    uv = solido(importa("FJ2762"), 0.4, 2)
    mand = importa("FJ3289"); limpa(mand)
    U = verts(uv); uvc = (U.min(0) + U.max(0)) / 2; uvPonta = U[np.argmin(U[:, 2])]
    Pv = verts(pal); L = verts(ling)
    # amígdalas (FEITAS POR NÓS; o BodyParts3D 4.0 não tem amígdala palatina): entre os arcos, de cada lado, logo abaixo do palato
    lado = (Pv[:, 0].max() - Pv[:, 0].min()) / 2
    nos += [finaliza(ling, "Lingua", 4000), finaliza(pal, "Palato", 5000), finaliza(uv, "Uvula", 1200), finaliza(mand, "Mandibula", 5000)]
    c = uvc.copy(); K = 0.01
    mapa = lambda p: (np.array(p, float) - c) * K
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(mapa(p))]
    pontos = {"_nota": "Ep. 19: pontos do diorama da boca (1 unidade = 100 mm; x = esquerda, y = cima, z = frente; úvula na origem).",
              "uvula": glb(uvc), "uvulaPonta": glb(uvPonta),
              "amigdalaE": glb([uvc[0] + lado * 0.95, uvc[1] + 2, uvPonta[2] - 6]), "amigdalaD": glb([uvc[0] - lado * 0.95, uvc[1] + 2, uvPonta[2] - 6]),
              "linguaFundo": glb(L[np.argmax(L[:, 1] + 0.5 * L[:, 2])]), "linguaPonta": glb(L[np.argmin(L[:, 1])]), "linguaTopo": glb(L[np.argmax(L[:, 2])]),
              "palatoFrente": glb(Pv[np.argmin(Pv[:, 1])]), "palatoTras": glb(Pv[np.argmax(Pv[:, 1])]), "larguraPalato": round(float(lado * 2 * K), 4)}

# ─────────────────────────── Ep. 11 · prótese de joelho (joelho direito da Nena) ───────────────────────────
elif EP == "joelho11":
    saida = os.path.abspath("public/modelos/joelho11/joelho.glb")
    fe = solido(importa("FJ3365"), 1.2); ti = solido(importa("FJ3387"), 1.2); fi = solido(importa("FJ3366"), 1.2); pa = solido(importa("FJ3381"), 1.0)
    F, T = verts(fe), verts(ti)
    Tt = T[:, 2].max(); Fb = F[:, 2].min(); Jz = (Tt + Fb) / 2
    baixo = F[F[:, 2] < Fb + 25]; J = np.array([(baixo[:, 0].min() + baixo[:, 0].max()) / 2, (baixo[:, 1].min() + baixo[:, 1].max()) / 2, Jz])
    corta(fe, (0, 0, Jz + 150), (0, 0, 1)); corta(ti, (0, 0, Jz - 150), (0, 0, -1)); corta(fi, (0, 0, Jz - 150), (0, 0, -1))
    # cartilagem (feita por nós): casca fina das pontas; a "gasta" tem falhas
    pf = copia(fe, "pontaF"); corta(pf, (0, 0, Fb + 24), (0, 0, 1), preenche=False)
    cartF = casca(pf, 1.8, "Cartilagem_F")
    corteT = Tt - 9.0
    camada = copia(ti, "CamadaTibia"); corta(camada, (0, 0, corteT), (0, 0, -1))
    tic = copia(ti, "TibiaCortada"); corta(tic, (0, 0, corteT), (0, 0, 1))
    topo = copia(camada, "topoT"); bm = bmesh.new(); bm.from_mesh(topo.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < 0.35 or f.calc_center_median().z < corteT + 3], context="FACES")
    bm.to_mesh(topo.data); bm.free()
    cartT = casca(topo, 1.6, "Cartilagem_T")
    def gasta(o, nome):
        g = copia(o, nome); bm = bmesh.new(); bm.from_mesh(g.data)
        fora = [f for f in bm.faces if (lambda p: math.sin(p.x * 0.31 + 1) * math.sin(p.y * 0.37) * math.sin(p.z * 0.29 + 2))(f.calc_center_median()) > 0.18]
        bmesh.ops.delete(bm, geom=fora, context="FACES"); bm.to_mesh(g.data); bm.free(); return g
    cartFg = gasta(cartF, "Cartilagem_F_Gasta"); cartTg = gasta(cartT, "Cartilagem_T_Gasta")
    # prótese (feita por nós): capa do fêmur (casca 2,5 mm sobre a ponta), bandeja de metal e plástico no contorno do corte da tíbia
    pf2 = copia(fe, "pontaF2"); corta(pf2, (0, 0, Fb + 30), (0, 0, 1), preenche=False)
    capa = casca(pf2, 2.5, "CapaFemur")
    Tc = verts(tic); borda = Tc[np.abs(Tc[:, 2] - corteT) < 0.6][:, :2]
    hull = envoltoria(borda)
    def placa(nome, contorno, z0, z1, encolhe=1.0):
        cc = contorno.mean(0); ct = cc + (contorno - cc) * encolhe; n = len(ct)
        V = [[x, y, z0] for x, y in ct] + [[x, y, z1] for x, y in ct] + [[cc[0], cc[1], z0], [cc[0], cc[1], z1]]
        Fc = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        Fc += [[2 * n, (i + 1) % n, i] for i in range(n)] + [[2 * n + 1, n + i, n + (i + 1) % n] for i in range(n)]
        o = malha(nome, V, Fc); limpa(o, 0.01); modif(o, "BEVEL", width=0.8, segments=2); return o
    insTopo = Tt - 3.0
    band = placa("Bandeja", hull, corteT, corteT + 3.2)
    ins = placa("Plastico", hull, corteT + 3.2, insTopo, 0.96)
    pf.select_set(False); bpy.data.objects.remove(pf); bpy.data.objects.remove(pf2); bpy.data.objects.remove(topo)
    nos += [finaliza(fe, "Femur", 6000), finaliza(ti, "Tibia", 5000), finaliza(tic, "TibiaCortada", 5000), finaliza(camada, "CamadaTibia", 2500),
            finaliza(fi, "Fibula", 2000), finaliza(pa, "Patela", 1500), finaliza(cartF, "Cartilagem_F", 4000), finaliza(cartT, "Cartilagem_T", 2000),
            finaliza(cartFg, "Cartilagem_F_Gasta", 4000), finaliza(cartTg, "Cartilagem_T_Gasta", 2000), finaliza(capa, "CapaFemur", 5000),
            finaliza(band, "Bandeja", 1500), finaliza(ins, "Plastico", 1500)]
    # folga: quanto o fêmur com a capa precisa subir para encostar no plástico sem atravessar
    Cv = verts(nos[10]); dentro = Cv[(Cv[:, 2] < insTopo + 15)]
    sobre = dentro[[dentro_poligono(p, hull) for p in dentro[:, :2]]]
    folga = max(0.0, insTopo + 0.4 - sobre[:, 2].min()) if len(sobre) else 0.0
    s = 0.00085; alvo = np.array([-0.108, 0.0, 0.36])  # (x, −frente, cima) no Blender da Nena
    mapa = lambda p: (np.array(p, float) - J) * s + alvo
    glb = lambda p: [round(float(v), 5) for v in (lambda q: (q[0], q[2], -q[1]))(mapa(p))]
    pontos = {"_nota": "Ep. 11: pontos no espaço do nena_v4.glb (metros; x = esquerda, y = cima, z = frente). Joelho direito.",
              "joelho": glb(J), "femurPonta": glb([J[0], J[1], Fb]), "tibiaTopo": glb([J[0], J[1], Tt]), "corteTibia": glb([J[0], J[1], corteT]),
              "plasticoTopo": glb([J[0], J[1], insTopo]), "folgaFemur": round(folga * s, 5), "escala": s}
else:
    raise SystemExit("episódio? bariatrica18 | amigdalas19 | joelho11")

os.makedirs(os.path.dirname(saida), exist_ok=True)
for o in nos:
    for v in o.data.vertices: v.co = Vector(mapa(v.co))
    o.data.update()
    P = verts(o); cc = (P.min(0) + P.max(0)) / 2
    o.data.transform(Matrix.Translation(-Vector(cc))); o.location = Vector(cc)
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
