# Corpo anatômico real do ep. 03 a partir do BodyParts3D (CC BY 4.0, © The Database Center for Life Science). Ver docs/licencas-modelos.md.
# Orientação do BodyParts3D = a nossa: Z para cima, frente = -Y, lado direito do paciente = -X; unidade mm -> 1 unidade = 57 mm; origem no centro do coração.
# Roda: python ../.claude/skills/blender-core/scripts/run_in_blender.py scripts/blender/braco_bp3d.py -- [recorte] <pasta BP3D>
import bpy, bmesh, math, os, sys, json, re, collections
import numpy as np
from mathutils import Vector
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
RECORTE = args[0] if args else "tudo"; BP = args[1] if len(args) > 1 else os.environ.get("BP3D")
SAIDA = os.path.abspath("public/modelos/stent03"); PREV = os.path.abspath("out/stent03")
ESC = 1 / 57.0; CENTRO = np.array([21.0, -123.0, 1227.0])
bpy.ops.wm.read_factory_settings(use_empty=True)
hexc = lambda h: tuple(((int(h.lstrip("#")[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(n, c, r=0.5, alpha=1.0, em=0.0):
    m = bpy.data.materials.new(n); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(c), 1); b.inputs["Roughness"].default_value = r
    if alpha < 1: b.inputs["Alpha"].default_value = alpha; m.surface_render_method = "BLENDED"
    if em: b.inputs["Emission Color"].default_value = (*hexc(c), 1); b.inputs["Emission Strength"].default_value = em
    return m
MATS = {"pele": mat("Pele", "#f0bfa3", 0.4, 0.14), "osso": mat("Osso", "#f1e9d2", 0.55), "cartilagem": mat("Cartilagem", "#cfe6e4", 0.5),
        "musculo": mat("Musculo", "#b4505a", 0.55, 0.92), "musculo_torax": mat("MusculoTorax", "#c98a8e", 0.55, 0.22),
        "arteria": mat("Arteria", "#e83a2f", 0.35, 1.0, 0.25), "veia": mat("Veia", "#4f6fb8", 0.4), "coracao": mat("Coracao", "#b0242f", 0.4),
        "coronaria": mat("Coronaria", "#ff4a3a", 0.3, 1.0, 0.45), "gordura": mat("Gordura", "#ecc04e", 0.7)}

# --- índice: nome -> arquivos
nomes = collections.defaultdict(set)
for fn in ("isa_element_parts.txt", "partof_element_parts.txt"):
    for l in open(os.path.join(BP, fn), encoding="utf-8").read().splitlines()[1:]:
        r = l.split("\t")
        if len(r) >= 3: nomes[r[1]].add(r[2])
def caminho(f):
    for d in ("xi/isa_BP3D_4.0_obj_99", "x/partof_BP3D_4.0_obj_99"):
        p = os.path.join(BP, d, f + ".obj")
        if os.path.exists(p): return p
def ler(f):
    V, F = [], []
    for l in open(caminho(f)):
        if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith("f "):
            idx = [int(t.split("/")[0]) - 1 for t in l.split()[1:]]
            for k in range(1, len(idx) - 1): F.append((idx[0], idx[k], idx[k + 1]))
    return np.array(V), F
def por_nome(*regex, excluir=r"artery|arter|vein|nerve|branch|sheath|fascia|bursa|ligament|retinaculum|tendon of|lymph|plexus|trunk of|gland"):
    out = set()
    for n, fs in nomes.items():
        if any(re.search(p, n) for p in regex) and not re.search(excluir, n): out |= fs
    return out
def grupo(nome_obj, arquivos, material, zmin=None, filtro=None, mascara=None, decimar=None):
    """junta os arquivos num objeto só (um por material)."""
    Vt, Ft, off = [], [], 0
    for f in sorted(arquivos):
        if not caminho(f): continue
        V, F = ler(f)
        if filtro is not None and not filtro(V): continue
        Vt.append(V); Ft += [(a + off, b + off, c + off) for a, b, c in F]; off += len(V)
    if not Vt: print("vazio", nome_obj); return None
    V = (np.vstack(Vt) - CENTRO) * ESC
    if zmin is not None:   # remove faces com qualquer vértice abaixo de zmin (corta as pernas)
        Fa = np.array(Ft); ok = (V[Fa][:, :, 2] > (zmin - CENTRO[2]) * ESC).all(axis=1); Ft = [tuple(x) for x in Fa[ok]]
    if mascara is not None:
        Fa = np.array(Ft); C = (V[Fa].mean(axis=1) / ESC) + CENTRO; ok = mascara(C); Ft = [tuple(x) for x in Fa[ok]]
    me = bpy.data.meshes.new(nome_obj); me.from_pydata(V.tolist(), [], Ft); me.update()
    ob = bpy.data.objects.new(nome_obj, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(MATS[material])
    for p in me.polygons: p.use_smooth = True
    if decimar:
        md = ob.modifiers.new("Dec", "DECIMATE"); md.ratio = decimar
    print(nome_obj, len(V), "verts", len(Ft), "tris"); return ob

def lado(n, so_direito=True): return ("left" not in n) if so_direito else True
# pele (só o tronco e os braços)
grupo("Pele", nomes["skin"], "pele", mascara=lambda C: (C[:, 2] < 1470) & ((C[:, 2] > 1000) | (np.abs(C[:, 0]) > 175) & (C[:, 2] > 620)), decimar=0.3)
# ossos
ossos_braco = set(nomes["right humerus"]) | set(nomes["right radius"]) | set(nomes["right ulna"]) | set(nomes["right hand"])
ossos = set(nomes["right scapula"]) | set(nomes["left scapula"]) | set(nomes["right clavicle"]) | set(nomes["left clavicle"]) | set(nomes["sternum"]) | set(nomes["rib cage"])
vert = {f for f in nomes["vertebral column"]}
grupo("OssosBraco", ossos_braco, "osso", mascara=lambda C: (C[:, 2] > 640) & (C[:, 2] < 1480))
grupo("Ossos", ossos, "osso", mascara=lambda C: (C[:, 2] > 640) & (C[:, 2] < 1480), decimar=0.6)
grupo("Coluna", vert, "osso", mascara=lambda C: (C[:, 2] > 950) & (C[:, 2] < 1480), decimar=0.6)
# músculos do membro (direito) e do tórax (translúcidos)
lim = por_nome(r"^right (biceps|triceps|brachialis|brachioradialis|flexor|extensor|palmaris|pronator|supinator|abductor pollicis|opponens)", r"(right|^) ?deltoid", r"of right deltoid", r"right (biceps|triceps)", r"^(thenar|hypothenar)", r"long head of right|lateral head of right|medial head of right|short head of right")
grupo("MusculosMembro", lim, "musculo", mascara=lambda C: (C[:, 2] > 640) & (C[:, 0] < -60) & ~((C[:, 2] < 900) & (C[:, 0] > -170)), decimar=0.4)
tor = por_nome(r"pectoralis (major|minor)", r"serratus anterior", r"rectus abdominis", r"external oblique", r"latissimus", r"trapezius", r"intercostal", r"sternocleidomastoid")
grupo("MusculosTorax", tor, "musculo_torax", mascara=lambda C: (C[:, 2] > 900) & (C[:, 2] < 1450), decimar=0.12)
# vasos
art = {f for n in ("right radial artery", "right brachial artery", "right axillary artery", "right subclavian artery", "brachiocephalic artery", "ascending aorta", "arch of aorta", "descending aorta") for f in nomes[n]}
art |= por_nome(r"^right (ulnar|radial|brachial|axillary|common interosseous|anterior interosseous|deep brachial)[a-z ]*artery$", excluir=r"zzzz")
grupo("Arterias", art, "arteria", mascara=lambda C: (C[:, 2] > 700) & (C[:, 2] < 1400) & (C[:, 0] < 40))
veia = por_nome(r"^(right )?(cephalic|basilic|medial brachial|brachial|radial|ulnar|subclavian|axillary|median cubital) vein$", r"^right brachiocephalic vein$", r"^superior vena cava$", excluir=r"zzzz")
grupo("Veias", veia, "veia", mascara=lambda C: (C[:, 2] > 700) & (C[:, 2] < 1400) & (C[:, 0] < 40))
# coração
cor = set(nomes["heart"]) | set(nomes["pulmonary trunk"])
grupo("Coracao", cor, "coracao")
coro = set(nomes["left coronary artery"]) | set(nomes["right coronary artery"])
grupo("Coronarias", coro, "coronaria")
grupo("VeiasCardiacas", nomes["coronary sinus tree"], "veia")

# --- caminho do cateter: centro das artérias em ordem punho -> aorta
def linha_z(f, passo=0.25):
    """artérias do braço (descem na vertical): média dos vértices por fatia de altura, segue as curvas melhor que o eixo único."""
    V = (np.vstack([ler(x)[0] for x in (f if isinstance(f, (set, list, tuple)) else [f]) if caminho(x)]) - CENTRO) * ESC
    zs = np.arange(V[:, 2].min(), V[:, 2].max(), passo); pts = []
    for a in zs:
        m = (V[:, 2] >= a) & (V[:, 2] < a + passo)
        if m.sum() > 3: pts.append(V[m].mean(0))
    return np.array(pts)

def linha(f, n=8, de_baixo=True):
    V = (np.vstack([ler(x)[0] for x in (f if isinstance(f, (set, list, tuple)) else [f]) if caminho(x)]) - CENTRO) * ESC
    c = V.mean(0); u, s, vt = np.linalg.svd(V - c, full_matrices=False); ax = vt[0]
    t = (V - c) @ ax; qs = np.linspace(t.min(), t.max(), n + 1); pts = []
    for a, b in zip(qs[:-1], qs[1:]):
        m = (t >= a) & (t <= b)
        if m.any(): pts.append(V[m].mean(0))
    return np.array(pts)
seg = [linha_z(sorted(nomes[n])) if n.endswith("radial artery") or n.endswith("brachial artery") else linha(sorted(nomes[n])) for n in ("right radial artery", "right brachial artery", "right axillary artery", "right subclavian artery", "brachiocephalic artery", "ascending aorta")]
ordem = [seg[0] if seg[0][0, 2] < seg[0][-1, 2] else seg[0][::-1]]
for s_ in seg[1:]:
    fim = ordem[-1][-1]
    ordem.append(s_ if np.linalg.norm(s_[0] - fim) < np.linalg.norm(s_[-1] - fim) else s_[::-1])
# a aorta ascendente: do fim do tronco braquiocefálico desce até a raiz (menor z)
if ordem[-1][0, 2] < ordem[-1][-1, 2]: ordem[-1] = ordem[-1][::-1]
# a radial (vários arquivos) sobe até o cotovelo e passa do início da braquial: corta a radial onde a braquial começa
z_cot = ordem[1][0][2]
ordem[0] = ordem[0][ordem[0][:, 2] <= z_cot]
pts = np.vstack(ordem)
glb = [[round(float(p[0]), 4), round(float(p[2]), 4), round(float(-p[1]), 4)] for p in pts]
# no braço o cateter só sobe: tira os pontos de sobreposição entre braquial e axilar que voltam para baixo
_n = len(np.vstack(ordem[:-1])); _ult = -99; _novo = []; _nk = 0
for _i, _p in enumerate(glb):
    if _i >= _n or _p[1] > 1.6 or _p[1] > _ult: _novo.append(_p); _ult = _p[1] if _i < _n else _ult; _nk += 1 if _i < _n else 0
glb = _novo
# o tronco braquiocefálico do BP3D inclui a carótida (sobe ao pescoço): corta acima do arco e liga ao início da aorta ascendente
n_ate = _nk; topo = [i for i in range(n_ate) if glb[i][1] > 2.0]
if topo: glb = glb[:topo[0]] + [[-1.6, 1.65, -0.2], [-0.95, 1.5, -0.1], [-0.5, 1.15, 0.0], [-0.3, 0.8, 0.05], [-0.2, 0.62, 0.04]]  # aorta ascendente do BP3D tem pontos em zigue-zague: usa pontos limpos do arco até a raiz (parada na altura dos seios coronários, onde o cateter encaixa)
os.makedirs(SAIDA, exist_ok=True)
json.dump({"unidade_mm": 57, "origem": "centro do coracao (BodyParts3D)", "pontos": glb}, open(os.path.join(SAIDA, "caminho-cateter.json"), "w"))
print("caminho", len(glb), "pontos; inicio", pts[0].round(2), "fim", pts[-1].round(2))
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "corpo.glb"), export_format="GLB", use_selection=True, export_apply=True)
print("glb", os.path.getsize(os.path.join(SAIDA, "corpo.glb")) // 1024, "KB")

# prévia
cena = bpy.context.scene; cena.render.engine = "BLENDER_EEVEE"
vistas = {"tudo": ((700, 1300), (-1.5, -30, -3.5), 45), "mao": ((900, 1100), (-4.6, -12, -9.2), 85), "torax": ((1100, 1100), (0, -22, 0.0), 60), "coracao": ((900, 900), (0, -12, 0.0), 80)}
(res, loc, lente) = vistas.get(RECORTE, vistas["tudo"])
cena.render.resolution_x, cena.render.resolution_y = res; cena.render.filepath = os.path.join(PREV, f"corpo-{RECORTE}.png")
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); cena.collection.objects.link(cam); cam.data.lens = lente
cam.location = loc; cam.rotation_euler = (math.radians(90), 0, 0); cena.camera = cam
for nome, l_, en in (("L1", (-4, -9, 5), 1500), ("L2", (6, -6, 0), 800), ("L3", (0, 8, 4), 600)):
    l = bpy.data.objects.new(nome, bpy.data.lights.new(nome, "AREA")); l.data.energy = en; l.data.size = 6; l.location = l_
    l.rotation_euler = (math.radians(75), 0, 0); cena.collection.objects.link(l)
cena.world = bpy.data.worlds.new("W"); cena.world.use_nodes = True
cena.world.node_tree.nodes["Background"].inputs["Color"].default_value = (*hexc("#0b4a50"), 1)
bpy.ops.render.render(write_still=True); print("ok")
