# Anatomia dos Eps. 14 (transplante de rim) e 15 (vesícula) a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life
# Science; ver docs/licencas-modelos.md), ajustada ao corpo do Nico (nico_v4, em pé, metros do GLB).
#
# Roda (na pasta remotion/), um episódio por vez:
#   blender -b --factory-startup --python scripts/blender/tronco_nico_bp3d.py -- rim14      <pasta .obj> <pasta isa .obj>
#   blender -b --factory-startup --python scripts/blender/tronco_nico_bp3d.py -- vesicula15 <pasta .obj>
# (<pasta .obj> = _baixados/bp3d/obj/ep14_15, peças tiradas de partof_BP3D_4.0_obj_99.zip; o baço vem de isa_BP3D_4.0_obj_99.zip.)
#
# SISTEMA. O OBJ do BodyParts3D é importado SEM troca de eixos: x = esquerda do paciente, y = para trás, z = para cima, em mm.
# O Nico no Blender (GLB importado) tem os mesmos sentidos: x = esquerda, −y = frente, z = cima, em metros.
# Mapa medido (2026-12-16) contra a pele do nico_v4 (meia-largura do tronco ~0,135 m; meia-espessura 0,08 m; quadril em z 0,92;
# ombro em z 1,37) e contra o esqueleto do BodyParts3D (cabeça do fêmur em z 815 mm; 1ª costela em 1370 mm):
#   X = x · KX      Y = (y − YC) · KY      Z = 0,92 + (z − 815) · KZ
# KX = 0,00085 (os ossos do quadril, ±145 mm, ficam a ±0,123 m, dentro da pele), KZ = 0,00082 (fêmur→ombro do Nico),
# KY = 0,000615 com centro YC = −100 mm (o Nico é achatado: 0,16 m de espessura contra ~0,26 m do adulto do BodyParts3D).
# No GLB exportado (y para cima): gx = X, gy = Z, gz = −Y (frente = +z), o MESMO espaço do nico_v4.glb. No TSX os órgãos entram
# dentro do mesmo grupo do <Cast3D> (posição, rotY e escala iguais) e caem no lugar.
import bpy, bmesh, sys, os, json, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index("--") + 1:]
EP = args[0]
D = args[1]
D_ISA = args[2] if len(args) > 2 else D
KX, KY, YC, KZ, Z0, ZF = 0.00085, 0.000615, -100.0, 0.00082, 0.92, 815.0
bpy.ops.wm.read_factory_settings(use_empty=True)

def mapa(p):
    x, y, z = p
    return (x * KX, (y - YC) * KY, Z0 + (z - ZF) * KZ)
def glb(p):  # Nico-Blender (z para cima) → GLB/three (y para cima, +z frente)
    X, Y, Z = mapa(p)
    return [round(X, 5), round(Z, 5), round(-Y, 5)]

def importa(f, pasta=None):
    bpy.ops.wm.obj_import(filepath=os.path.join(pasta or D, f + ".obj"), forward_axis="Y", up_axis="Z")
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

def finaliza(o, nome, alvo, voxel=None, suaviza=0, sub=True):
    limpa(o)
    if voxel:
        modif(o, "REMESH", mode="VOXEL", voxel_size=voxel, adaptivity=0.0)
        if suaviza: modif(o, "SMOOTH", factor=0.6, iterations=suaviza)
    if sub and tris(o) < alvo / 2:
        modif(o, "SUBSURF", levels=1, render_levels=1)
    if tris(o) > alvo: modif(o, "DECIMATE", ratio=alvo / tris(o))
    limpa(o, 0.01)
    for p in o.data.polygons: p.use_smooth = True
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    o.data.materials.clear(); o.data.materials.append(m)
    o.name = nome; o.data.name = nome
    return o

def peca(fjs, nome, alvo, pasta=None, **kw):
    return finaliza(junta([importa(f, pasta) for f in fjs], nome), nome, alvo, **kw)

def corta_abaixo(o, zmin):
    """Corta a malha (mm) abaixo de z = zmin (o fêmur e a artéria femoral seguem até o joelho; só a coxa interessa)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, zmin), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(o.data); bm.free()

def verts_mm(o): return np.array([v.co[:] for v in o.data.vertices])

def aplica_mapa(o):
    for v in o.data.vertices: v.co = Vector(mapa(v.co))
    o.data.update()

def linha_central(o, n=10, eixo=None, de=None):
    """Linha central de um tubo (mm): fatias ao longo do eixo principal (PCA), centróide de cada fatia."""
    V = verts_mm(o); c = V.mean(0)
    if eixo is None:
        w, U = np.linalg.eigh(np.cov((V - c).T)); eixo = U[:, -1]
    eixo = np.array(eixo, float); eixo /= np.linalg.norm(eixo)
    t = (V - c) @ eixo
    if de is not None and np.dot(np.array(de) - c, eixo) > 0: eixo, t = -eixo, -t  # começa do lado de `de`
    a, b = t.min(), t.max(); pts = []
    for i in range(n):
        lo = a + (b - a) * i / n; hi = a + (b - a) * (i + 1) / n
        s = V[(t >= lo) & (t <= hi)]
        if len(s): pts.append(s.mean(0))
    return [list(map(float, p)) for p in pts]

saida_glb, saida_json, nos = None, {}, []

# ───────────────────────────────────────── Ep. 14 · transplante de rim ─────────────────────────────────────────
if EP == "rim14":
    SAIDA = os.path.abspath("public/modelos/rim14")
    os.makedirs(SAIDA, exist_ok=True)
    # Sistema urinário nativo
    rim_d = peca(["FJ3147"], "Rim_D", 3000); rim_e = peca(["FJ3145"], "Rim_E", 3000)
    nos += [rim_d, rim_e, peca(["FJ3146"], "Ureter_D", 1500), peca(["FJ3144"], "Ureter_E", 1500), peca(["FJ3149"], "Bexiga", 3000)]
    # Vasos (artérias e veias grandes do abdome e da bacia; femoral só até a coxa)
    nos += [peca(["FJ1932"], "Aorta", 2500), peca(["FJ3441", "FJ3659"], "VeiaCava", 2500),
            peca(["FJ3565", "FJ3464"], "IliacaComum_A", 1500), peca(["FJ3566", "FJ3465"], "IliacaComum_V", 1500),
            peca(["FJ3569", "FJ3468"], "IliacaInterna_A", 1200),
            peca(["FJ3567"], "IliacaExterna_A_D", 1500), peca(["FJ3466"], "IliacaExterna_A_E", 1500),
            peca(["FJ3568"], "IliacaExterna_V_D", 1500), peca(["FJ3484", "FJ3522", "FJ3523", "FJ3524"], "IliacaExterna_V_E", 1500)]
    fem = []
    for f, nome in (("FJ2143", "Femoral_A_D"), ("FJ2074", "Femoral_A_E")):
        o = importa(f); corta_abaixo(o, 560.0); fem.append(finaliza(o, nome, 900))
    nos += fem
    # Ossos (marcos): bacia, sacro, coluna lombar, T10 a T12, costelas (as 3 últimas separadas: marco dos rins antigos)
    nos += [peca(["FJ3152"], "Quadril_D", 5000), peca(["FJ3288"], "Quadril_E", 5000), peca(["FJ3393"], "Sacro", 3000),
            peca(["FJ3157", "FJ3159", "FJ3162", "FJ3165", "FJ3168", "FJ3212", "FJ3214", "FJ3215", "FJ3216", "FJ3217", "FJ3154", "FJ3155", "FJ3156"], "Coluna", 9000),
            peca(["FJ3225", "FJ3226", "FJ3227", "FJ3330", "FJ3331", "FJ3332"], "Costelas_Baixas", 5000),
            peca(["FJ3228", "FJ3229", "FJ3230", "FJ3231", "FJ3232", "FJ3233", "FJ3234", "FJ3235", "FJ3236",
                  "FJ3334", "FJ3336", "FJ3338", "FJ3340", "FJ3342", "FJ3344", "FJ3346", "FJ3347", "FJ3348"], "Costelas", 12000),
            peca(["FJ3239", "FJ3242", "FJ3245", "FJ3248", "FJ3251", "FJ3254", "FJ3255", "FJ3333", "FJ3335", "FJ3337", "FJ3339",
                  "FJ3341", "FJ3343", "FJ3345", "FJ3153", "FJ3178", "FJ3290"], "Esterno_Cartilagens", 5000)]
    # Vísceras (enchem o corpo de vidro; ficam como véu)
    delgado = [f for f in ["FJ%d" % i for i in list(range(2606, 2629)) + list(range(2574, 2606))] if f != "FJ2599" and os.path.exists(os.path.join(D, f + ".obj"))]
    nos += [peca(["FJ2409", "FJ2816"] + ["FJ%d" % i for i in range(2818, 2825)], "Figado", 9000, voxel=2.5, suaviza=4),
            peca(["FJ2817"], "Vesicula", 1500), peca(["FJ2564"], "Estomago", 4000), peca(["FJ2573"], "Duodeno", 3000),
            peca(["FJ1895", "FJ1896", "FJ2629", "FJ2630"], "Pancreas", 3000, voxel=2.0, suaviza=3),
            peca(delgado, "Delgado", 20000), peca(["FJ2599", "FJ2566", "FJ2572", "FJ2567", "FJ2571"], "Colon", 9000)]
    if os.path.exists(os.path.join(D_ISA, "FJ2561.obj")): nos.append(peca(["FJ2561"], "Baco", 2000, pasta=D_ISA))

    # ── Rim do transplante: cópia do rim direito (mm), girada e levada à fossa ilíaca direita, na frente dos vasos ilíacos externos.
    V = verts_mm(rim_d); c_rim = (V.min(0) + V.max(0)) / 2
    # hilo do rim direito nativo: borda medial (x máximo), no meio da altura
    meio = V[np.abs(V[:, 2] - c_rim[2]) < 12]
    hilo0 = np.array([meio[:, 0].max() - 4, meio[:, 1].mean() - 4, c_rim[2] - 4])
    novo = rim_d.copy(); novo.data = rim_d.data.copy(); bpy.context.collection.objects.link(novo)
    novo.name = novo.data.name = "Rim_Novo"
    m = bpy.data.materials.get("Rim_Novo") or bpy.data.materials.new("Rim_Novo"); novo.data.materials.clear(); novo.data.materials.append(m)
    # rotação: polo de cima inclinado para fora (lateral) e hilo virado para dentro e um pouco para a frente
    R = (Matrix.Rotation(math.radians(-28), 4, "Z") @ Matrix.Rotation(math.radians(-24), 4, "Y"))
    alvo = Vector((-84.0, -150.0, 884.0))
    T = Matrix.Translation(alvo) @ R @ Matrix.Translation(-Vector(c_rim))
    quad = [o for o in nos if o.name == "Quadril_D"][0]
    def bvh(o, M=Matrix()):
        bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(M); t = BVHTree.FromBMesh(bm); bm.free(); return t
    bq = bvh(quad); vasos = [bvh(o) for o in nos if o.name in ("IliacaExterna_A_D", "IliacaExterna_V_D")]
    for passo in range(14):  # empurra para a frente até não encostar no osso nem nos vasos
        bn = bvh(novo, T)
        if not bn.overlap(bq) and not any(bn.overlap(b) for b in vasos): break
        T = Matrix.Translation((0, -3.0, 0)) @ T
    print("RIM_NOVO passos", passo, "centro", (T @ Vector(c_rim))[:])
    novo.data.transform(T)
    hilo = T @ Vector(hilo0)
    nos.append(novo)

    # ── Linhas centrais dos vasos receptores (mm) e caminhos das 3 ligações
    def ponto_em(o, z):
        Vv = verts_mm(o)
        for banda in (3, 6, 10, 16):  # malha decimada: alarga a fatia até achar vértices
            s = Vv[np.abs(Vv[:, 2] - z) < banda]
            if len(s) >= 6: return s.mean(0)
        raise ValueError("sem vértices perto de z=%s em %s" % (z, o.name))
    art_d = [o for o in nos if o.name == "IliacaExterna_A_D"][0]; vei_d = [o for o in nos if o.name == "IliacaExterna_V_D"][0]
    ZA, ZV = 890.0, 846.0  # artéria mais alto, veia mais baixo: as duas ligações não se cruzam no mesmo ponto
    A = ponto_em(art_d, ZA); Vn = ponto_em(vei_d, ZV)
    # raio aproximado (mm) do vaso naquela altura
    ra = np.median(np.linalg.norm((verts_mm(art_d)[np.abs(verts_mm(art_d)[:, 2] - ZA) < 3] - A)[:, :2], axis=1))
    rv = np.median(np.linalg.norm((verts_mm(vei_d)[np.abs(verts_mm(vei_d)[:, 2] - ZV) < 3] - Vn)[:, :2], axis=1))
    h = np.array(hilo[:])
    def rumo(a, b, r): d = (b - a); d[2] = 0; return a + d / np.linalg.norm(d) * r  # ponto na parede do vaso virada para `b`
    encA = rumo(A, h, ra * 0.9); encV = rumo(Vn, h, rv * 0.9)
    hA = h + np.array([-2, 4, 9.0]); hV = h + np.array([-2, -6, 1.0]); hU = h + np.array([-4, -2, -10.0])
    bexiga = [o for o in nos if o.name == "Bexiga"][0]; Vb = verts_mm(bexiga)
    alvoU = np.array([-20.0, -106.0, 0.0]); topo = Vb[(np.abs(Vb[:, 0] - alvoU[0]) < 8) & (np.abs(Vb[:, 1] - alvoU[1]) < 10)]
    encU = np.array([alvoU[0], alvoU[1], topo[:, 2].max() - 1.0])
    lerp = lambda a, b, t: a + (b - a) * t
    caminhos = {
        # cada caminho começa no hilo do rim novo (os 2 primeiros pontos = "toco" que vem com o rim no gelo)
        "arteria": [hA, hA + np.array([7, 0, 3.0]), lerp(hA, encA, 0.55) + np.array([0, -2, 6.0]), encA],
        "veia": [hV, hV + np.array([7, -2, 0.0]), lerp(hV, encV, 0.55) + np.array([0, -6, -2.0]), encV],
        "ureter": [hU, hU + np.array([5, -2, -7.0]), np.array([hU[0] + 18, -132.0, 848.0]), np.array([-30.0, -118.0, encU[2] + 9]), encU],
    }
    # veia femoral (não existe no BodyParts3D 4.0): segue a artéria femoral pelo lado de dentro, da veia ilíaca externa até a coxa
    fa = [o for o in nos if o.name == "Femoral_A_D"][0]
    fem_pts = [ponto_em(fa, z) for z in (810, 770, 720, 670, 620, 572)]
    fimV = ponto_em(vei_d, 800)
    caminhos["femoralVeiaD"] = [fimV] + [p + np.array([11.0, -2.0, 0.0]) for p in fem_pts[1:]]
    fa_e = [o for o in nos if o.name == "Femoral_A_E"][0]; vei_e = [o for o in nos if o.name == "IliacaExterna_V_E"][0]
    caminhos["femoralVeiaE"] = [ponto_em(vei_e, 808)] + [ponto_em(fa_e, z) + np.array([-11.0, -2.0, 0.0]) for z in (770, 720, 670, 620, 572)]
    saida_json = {
        "_nota": "Ep. 14: caminhos e pontos no espaço do nico_v4.glb (metros; x = esquerda, y = cima, z = frente). Gerado por scripts/blender/tronco_nico_bp3d.py.",
        "caminhos": {k: [glb(p) for p in v] for k, v in caminhos.items()},
        "raios": {"arteria": round(ra * 0.75 * KX, 5), "veia": round(rv * 0.75 * KX, 5), "ureter": round(2.6 * KX, 5),
                  "femoralA": round(ra * KX, 5), "femoralV": round(rv * 1.05 * KX, 5)},
        "encaixes": {"arteria": glb(encA), "veia": glb(encV), "ureter": glb(encU)},
        "hilo": glb(h),
        "rimNovoCentro": None,
        "rinsAntigos": {"D": glb(c_rim), "E": glb((verts_mm(rim_e).min(0) + verts_mm(rim_e).max(0)) / 2)},
    }
    saida_glb = os.path.join(SAIDA, "anatomia.glb")

# ───────────────────────────────────────── Ep. 15 · vesícula ─────────────────────────────────────────
elif EP == "vesicula15":
    SAIDA = os.path.abspath("public/modelos/vesicula15")
    os.makedirs(SAIDA, exist_ok=True)
    delgado = [f for f in ["FJ%d" % i for i in list(range(2606, 2629)) + list(range(2574, 2606))] if f != "FJ2599" and os.path.exists(os.path.join(D, f + ".obj"))]
    ves = peca(["FJ2817"], "Vesicula", 4000)
    cis = peca(["FJ3080"], "Ducto_Cistico", 800)
    hep = peca(["FJ3079"], "Ducto_Hepatico_Comum", 1500)
    ramos = peca(["FJ3123", "FJ3096"], "Ductos_Hepaticos", 900)
    duo = peca(["FJ2573"], "Duodeno", 4000)
    nos += [ves, cis, hep, ramos, duo,
            peca(["FJ2409", "FJ2816"] + ["FJ%d" % i for i in range(2818, 2825)], "Figado", 14000, voxel=2.0, suaviza=4),
            peca(["FJ1895", "FJ1896", "FJ2629", "FJ2630"], "Pancreas", 4000, voxel=2.0, suaviza=3),
            peca(["FJ2564"], "Estomago", 5000), peca(delgado, "Delgado", 20000), peca(["FJ2599", "FJ2566", "FJ2572", "FJ2567", "FJ2571"], "Colon", 9000)]
    # caminho da bile (mm): ductos hepáticos → hepático comum → (ramal) cístico → vesícula;  hepático comum → duodeno
    Vh = verts_mm(hep)
    tronco = linha_central(hep, n=12, eixo=[0, 0, -1])  # de cima (fígado) para baixo (duodeno)
    juncao = np.array(linha_central(cis, n=6, de=tronco[3])[0])  # ponta do cístico junto do tronco
    cist = linha_central(cis, n=6, de=juncao)
    Vv = verts_mm(ves)
    corpo = linha_central(ves, n=8, de=cist[-1])  # colo → fundo
    # ponto do tronco mais perto da junção (para o ramal sair dele)
    ti = int(np.argmin([np.linalg.norm(np.array(p) - juncao) for p in tronco]))
    # papila: ponto do duodeno mais perto do fim do tronco
    Vd = verts_mm(duo); fim = np.array(tronco[-1])
    papila = Vd[np.argmin(np.linalg.norm(Vd - fim, axis=1))]
    ramD = linha_central([o for o in nos if o.name == "Ductos_Hepaticos"][0], n=6, de=tronco[0])
    saida_json = {
        "_nota": "Ep. 15: caminho da bile no espaço do nico_v4.glb (metros; x = esquerda, y = cima, z = frente). Gerado por scripts/blender/tronco_nico_bp3d.py.",
        "tronco": [glb(p) for p in tronco] + [glb(papila)],
        "ramal": [glb(tronco[ti])] + [glb(p) for p in cist] + [glb(p) for p in corpo[:2]],
        "vesiculaEixo": [glb(p) for p in corpo],
        "hepaticos": [glb(p) for p in reversed(ramD)] + [glb(tronco[0])],
        "papila": glb(papila), "juncao": glb(tronco[ti]),
        "vesiculaCentro": glb((Vv.min(0) + Vv.max(0)) / 2),
        "raioDucto": round(2.2 * KX, 5),
    }
    saida_glb = os.path.join(SAIDA, "biliar.glb")
else:
    raise SystemExit("episódio? rim14 | vesicula15")

# ── mm → espaço do Nico, origem de cada peça no centro dela (o TSX pode mover uma peça sem mexer nas outras)
for o in nos:
    aplica_mapa(o)
    P = verts_mm(o); c = (P.min(0) + P.max(0)) / 2
    o.data.transform(Matrix.Translation(-Vector(c))); o.location = Vector(c)
    if o.name == "Rim_Novo": saida_json["rimNovoCentro"] = [round(c[0], 5), round(c[2], 5), round(-c[1], 5)]
bpy.context.view_layer.update()
tot = 0
for o in nos:
    P = np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]); a, b = P.min(0), P.max(0)
    print("ORG %-22s tris %6d  x[%6.3f,%6.3f] y(cima)[%6.3f,%6.3f] z(frente)[%6.3f,%6.3f]" % (o.name, tris(o), a[0], b[0], a[2], b[2], -b[1], -a[1]))
    tot += tris(o)
print("TOTAL tris", tot)
bpy.ops.object.select_all(action="DESELECT")
for o in nos: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=saida_glb, export_format="GLB", export_yup=True, use_selection=True, export_normals=True, export_texcoords=False, export_materials="PLACEHOLDER")
json.dump(saida_json, open(saida_glb.replace(".glb", ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("OK", saida_glb, os.path.getsize(saida_glb))
