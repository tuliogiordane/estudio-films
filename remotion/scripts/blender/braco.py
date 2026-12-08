# Braço direito + tórax anatômicos (pele translúcida com relevos musculares, ossos reais) e caminho do cateter radial -> aorta (ep. 03 stent).
# 1 unidade = ~5,7 cm (coração ~2,1). Sistema do coração: origem no centro do coração, Z para cima, frente = -Y, esquerda do paciente = +X.
# Roda: python ../.claude/skills/blender-core/scripts/run_in_blender.py scripts/blender/braco.py -- [recorte]
import bpy, bmesh, math, os, sys, json
import numpy as np
from mathutils import Vector, Matrix
SAIDA = os.path.abspath("public/modelos/stent03"); PREV = os.path.abspath("out/stent03")
RECORTE = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv and len(sys.argv) > sys.argv.index("--") + 1 else "tudo"
bpy.ops.wm.read_factory_settings(use_empty=True)
hexc = lambda h: tuple(((int(h.lstrip("#")[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(n, c, r=0.5, alpha=1.0, em=0.0, sss=0.0):
    m = bpy.data.materials.new(n); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(c), 1); b.inputs["Roughness"].default_value = r
    if "Subsurface Weight" in b.inputs and sss: b.inputs["Subsurface Weight"].default_value = sss
    if alpha < 1: b.inputs["Alpha"].default_value = alpha; m.surface_render_method = "BLENDED"
    if em: b.inputs["Emission Color"].default_value = (*hexc(c), 1); b.inputs["Emission Strength"].default_value = em
    return m
M_PELE = mat("Pele", "#f0bfa3", 0.4, 0.16, sss=0.3)
M_MAO = mat("PeleMao", "#f0bfa3", 0.4, 0.3, sss=0.3)
M_OSSO = mat("Osso", "#f1e9d2", 0.55, 1.0)
M_CART = mat("Cartilagem", "#cfe6e4", 0.5, 1.0)
M_ART = mat("ArteriaRadial", "#e83a2f", 0.35, 1.0, 0.35)
M_VEIA = mat("Veia", "#4f6fb8", 0.4, 1.0, 0.1)
M_MUSC = mat("Musculo", "#b4505a", 0.55, 0.88)

def nova(nome, me, m_, subsurf=0, suave=True):
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(m_)
    if suave:
        for p in me.polygons: p.use_smooth = True
    if subsurf:
        md = ob.modifiers.new("Sub", "SUBSURF"); md.levels = subsurf; md.render_levels = subsurf
    return ob
def spline(pts, n):
    P = [Vector(p) for p in pts]; out = []
    for i in range(n + 1):
        u = i / n * (len(P) - 1); k = min(int(u), len(P) - 2); f = u - k
        p0 = P[max(k - 1, 0)]; p1 = P[k]; p2 = P[k + 1]; p3 = P[min(k + 2, len(P) - 1)]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3))
    return out
def interp(tab, t):
    """tab = [(t, v), ...] linear."""
    if t <= tab[0][0]: return tab[0][1]
    for (t0, v0), (t1, v1) in zip(tab, tab[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0 + 1e-9); u = u * u * (3 - 2 * u); return v0 + (v1 - v0) * u
    return tab[-1][1]

def loft(nome, caminho, rf, rs, m_, off=None, frente=(0, -1, 0), n=70, nano=40, subsurf=1, tampas=True):
    """Superfície ao longo do caminho; rf/rs/off = tabelas (t,valor): raio frente-trás, raio lateral e deslocamento para a frente."""
    P = spline(caminho, n); bm = bmesh.new(); aneis = []
    f0 = Vector(frente)
    for i, p in enumerate(P):
        tan = (P[min(i + 1, n)] - P[max(i - 1, 0)]).normalized(); t = i / n
        s = tan.cross(f0).normalized(); f = s.cross(tan).normalized()
        a = interp(rf, t); b = interp(rs, t); o = interp(off, t) if off else 0.0
        aneis.append([bm.verts.new(p + f * (o + a * math.cos(2 * math.pi * k / nano)) + s * (b * math.sin(2 * math.pi * k / nano))) for k in range(nano)])
    for i in range(n):
        for k in range(nano): bm.faces.new((aneis[i][k], aneis[i][(k + 1) % nano], aneis[i + 1][(k + 1) % nano], aneis[i + 1][k]))
    if tampas:
        bm.faces.new(aneis[0][::-1]); bm.faces.new(aneis[-1])
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    return nova(nome, me, m_, subsurf)
def elipsoide(nome, c, r, m_, rot=(0, 0, 0), seg=40):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1.0)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = nova(nome, me, m_); ob.location = c; ob.scale = r; ob.rotation_euler = rot; return ob
def haste(nome, pts, raios, m_, n=40, nano=14):
    P = spline(pts, n); R = spline([(r, 0, 0) for r in raios], n); bm = bmesh.new(); aneis = []
    for i, p in enumerate(P):
        tan = (P[min(i + 1, n)] - P[max(i - 1, 0)]).normalized()
        a = tan.cross(Vector((0, 0, 1)) if abs(tan.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = tan.cross(a)
        aneis.append([bm.verts.new(p + (a * math.cos(2 * math.pi * k / nano) + b * math.sin(2 * math.pi * k / nano)) * R[i].x) for k in range(nano)])
    for i in range(n):
        for k in range(nano): bm.faces.new((aneis[i][k], aneis[i][(k + 1) % nano], aneis[i + 1][(k + 1) % nano], aneis[i + 1][k]))
    bm.faces.new(aneis[0][::-1]); bm.faces.new(aneis[-1])
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    return nova(nome, me, m_, 1)

# ====================== MEMBRO SUPERIOR DIREITO (posição anatômica, palma para a frente, polegar lateral = -X) ======================
OMBRO = Vector((-3.6, 0.4, 1.4)); COTOVELO = Vector((-4.3, 0.4, -3.7)); PUNHO = Vector((-4.9, -0.2, -8.1))
def d_(a, b): return (b - a)
# braço (úmero): bíceps na frente, tríceps atrás, deltoide no alto
loft("Braco", [OMBRO, OMBRO + d_(OMBRO, COTOVELO) * 0.5, COTOVELO],
     rf=[(0, 0.62), (0.15, 0.62), (0.4, 0.58), (0.65, 0.52), (1, 0.42)], rs=[(0, 0.7), (0.3, 0.6), (0.7, 0.5), (1, 0.45)],
     m_=M_PELE, off=[(0, 0.0), (0.3, -0.04), (0.5, -0.07), (0.8, -0.02), (1, 0.03)], n=80)
elipsoide("Deltoide", (-3.95, 0.3, 0.95), (0.88, 0.82, 1.45), M_PELE, (0, 0, -0.08))
# antebraço: braquiorradial/flexores perto do cotovelo, afunila até o punho achatado
loft("Antebraco", [COTOVELO, COTOVELO + d_(COTOVELO, PUNHO) * 0.5, PUNHO],
     rf=[(0, 0.46), (0.12, 0.5), (0.3, 0.43), (0.7, 0.3), (1, 0.19)], rs=[(0, 0.46), (0.15, 0.5), (0.4, 0.4), (0.8, 0.31), (1, 0.31)],
     m_=M_PELE, off=[(0, 0.0), (0.2, -0.05), (0.6, -0.02), (1, -0.01)], n=80)
elipsoide("Cotovelo", COTOVELO + Vector((0, 0.15, 0.0)), (0.46, 0.46, 0.5), M_PELE)

# mão: palma achatada (tenar/hipotenar), dedos com falanges, polegar
MCP_Z = PUNHO.z - 1.72
loft("Palma", [PUNHO + Vector((0, 0, 0.0)), PUNHO + Vector((0.0, -0.02, -0.9)), Vector((PUNHO.x - 0.02, PUNHO.y - 0.03, MCP_Z))],
     rf=[(0, 0.19), (0.4, 0.2), (1, 0.15)], rs=[(0, 0.32), (0.45, 0.43), (1, 0.46)], m_=M_MAO, off=[(0, -0.01), (0.5, -0.04), (1, -0.03)], n=40)
elipsoide("Tenar", (PUNHO.x - 0.22, PUNHO.y - 0.12, PUNHO.z - 0.55), (0.2, 0.15, 0.5), M_MAO, (0, 0.18, 0.25))
elipsoide("Hipotenar", (PUNHO.x + 0.27, PUNHO.y - 0.1, PUNHO.z - 0.62), (0.15, 0.13, 0.52), M_MAO, (0, -0.1, 0))
def dedo(nome, base, desvio, comprimentos, raio, flex, osso=True):
    pts = [Vector(base)]; dir_ = Vector((desvio, 0, -1)).normalized(); pos = Vector(base)
    for L, fl in zip(comprimentos, flex):
        c, s = math.cos(fl), math.sin(fl)
        dir_ = Vector((dir_.x, dir_.y * c - dir_.z * s * 1.0 * (-1) * 0 - 0, dir_.z)).normalized()
        dir_ = (dir_ + Vector((0, -math.tan(fl) * 0.9, 0))).normalized()
        pos = pos + dir_ * L; pts.append(pos.copy())
    # pele
    haste(f"{nome}_pele", pts, [raio * 1.05, raio * 0.95, raio * 0.82, raio * 0.62], M_MAO, n=36, nano=16)
    return pts
# nomes na ordem lateral -> medial: indicador, médio, anelar, mínimo
FINGER = [("Indicador", -0.36, -0.04, (0.8, 0.46, 0.34), 0.13), ("Medio", -0.12, 0.0, (0.86, 0.5, 0.36), 0.135), ("Anelar", 0.12, 0.03, (0.8, 0.46, 0.34), 0.125), ("Minimo", 0.34, 0.07, (0.64, 0.34, 0.3), 0.105)]
FLEX = (0.12, 0.28, 0.2)
dedos_pts = {}
for nome, dx, desv, comps, rr in FINGER:
    base = (PUNHO.x - 0.02 + dx, PUNHO.y - 0.12, MCP_Z)
    dedos_pts[nome] = dedo(nome, base, desv, comps, rr, FLEX)
# polegar: duas falanges + metacarpo, saindo lateralmente
polegar = [Vector((PUNHO.x - 0.28, PUNHO.y - 0.1, PUNHO.z - 0.35)), Vector((PUNHO.x - 0.66, PUNHO.y - 0.3, PUNHO.z - 1.0)), Vector((PUNHO.x - 0.9, PUNHO.y - 0.42, PUNHO.z - 1.55)), Vector((PUNHO.x - 1.0, PUNHO.y - 0.45, PUNHO.z - 2.0))]
haste("Polegar_pele", polegar, [0.2, 0.17, 0.145, 0.12], M_MAO, n=36, nano=16)

# ====================== OSSOS ======================
def osso(nome, pts, raios, m_=M_OSSO, nano=14): return haste(nome, pts, raios, m_, nano=nano)
# úmero: cabeça, tubérculos, diáfise, côndilos
ud = (COTOVELO - OMBRO).normalized()
osso("Umero", [OMBRO + Vector((0.35, 0.02, 0.25)) , OMBRO + Vector((0.05, 0.0, -0.1)), OMBRO + d_(OMBRO, COTOVELO) * 0.5, COTOVELO + Vector((0, 0.0, 0.35))], [0.12, 0.2, 0.17, 0.2])
elipsoide("CabecaUmero", OMBRO + Vector((0.42, 0.03, 0.22)), (0.36, 0.33, 0.36), M_OSSO)
elipsoide("TuberculoMaior", OMBRO + Vector((-0.05, -0.12, 0.05)), (0.22, 0.17, 0.26), M_OSSO)
elipsoide("CondiloMedial", COTOVELO + Vector((0.28, 0.08, 0.05)), (0.15, 0.15, 0.17), M_OSSO)
elipsoide("CondiloLateral", COTOVELO + Vector((-0.28, 0.06, 0.05)), (0.14, 0.14, 0.15), M_OSSO)
elipsoide("Troclea", COTOVELO + Vector((0.0, 0.0, -0.08)), (0.26, 0.17, 0.17), M_OSSO)
# rádio (lateral) e ulna (medial)
RAD_P = COTOVELO + Vector((-0.12, -0.08, -0.12)); RAD_D = PUNHO + Vector((-0.13, -0.02, 0.05))
osso("Radio", [RAD_P, RAD_P + (RAD_D - RAD_P) * 0.5 + Vector((-0.08, -0.03, 0)), RAD_D], [0.09, 0.11, 0.16])
elipsoide("CabecaRadio", RAD_P + Vector((0, 0.0, 0.03)), (0.15, 0.15, 0.06), M_OSSO)
elipsoide("EstiloideRadio", RAD_D + Vector((-0.08, 0.0, -0.1)), (0.07, 0.07, 0.12), M_OSSO)
ULN_P = COTOVELO + Vector((0.12, 0.2, 0.2)); ULN_D = PUNHO + Vector((0.16, 0.08, 0.1))
osso("Ulna", [ULN_P, ULN_P + (ULN_D - ULN_P) * 0.5 + Vector((0.04, 0.05, 0)), ULN_D], [0.15, 0.1, 0.085])
elipsoide("Olecrano", COTOVELO + Vector((0.07, 0.3, 0.22)), (0.2, 0.17, 0.26), M_OSSO)
elipsoide("CabecaUlna", ULN_D + Vector((0.0, 0.0, -0.04)), (0.1, 0.1, 0.1), M_OSSO)
# carpos (2 fileiras de 4), metacarpos, falanges
cx = PUNHO.x
for i, (dx, dz, r) in enumerate([(-0.24, -0.1, 0.12), (-0.08, -0.08, 0.13), (0.08, -0.08, 0.13), (0.24, -0.1, 0.12), (-0.28, -0.32, 0.11), (-0.1, -0.33, 0.12), (0.08, -0.33, 0.12), (0.24, -0.3, 0.11)]):
    elipsoide(f"Carpo{i}", (cx + dx, PUNHO.y + 0.02, PUNHO.z + dz), (r, r * 0.8, r * 0.85), M_OSSO)
for nome, dx, desv, comps, rr in FINGER:
    pts = dedos_pts[nome]; b0 = Vector((PUNHO.x - 0.02 + dx * 0.78, PUNHO.y - 0.03, PUNHO.z - 0.55))
    osso(f"Metacarpo_{nome}", [b0, (b0 + pts[0]) / 2, pts[0] + Vector((0, 0.0, 0.06))], [0.09, 0.07, 0.095])
    elipsoide(f"CabecaMeta_{nome}", pts[0], (0.11, 0.1, 0.1), M_OSSO)
    for j in range(3):
        a, b = pts[j], pts[j + 1]
        osso(f"Falange{j}_{nome}", [a + (b - a) * 0.08, (a + b) / 2, a + (b - a) * 0.92], [0.075, 0.056, 0.07])
        elipsoide(f"Junta{j}_{nome}", b, (0.075, 0.07, 0.075), M_OSSO)
osso("Metacarpo_Polegar", [polegar[0], (polegar[0] + polegar[1]) / 2, polegar[1]], [0.1, 0.08, 0.1])
osso("Falange0_Polegar", [polegar[1], (polegar[1] + polegar[2]) / 2, polegar[2]], [0.09, 0.07, 0.085])
osso("Falange1_Polegar", [polegar[2], (polegar[2] + polegar[3]) / 2, polegar[3]], [0.08, 0.06, 0.07])
for kk in (0, 1, 2): elipsoide(f"JuntaPolegar{kk}", polegar[kk + 1] if kk < 2 else polegar[3], (0.09, 0.085, 0.09), M_OSSO)
elipsoide("Trapezio", (PUNHO.x - 0.3, PUNHO.y + 0.0, PUNHO.z - 0.3), (0.14, 0.11, 0.12), M_OSSO)

# ====================== TÓRAX ======================
PERFIL = [(3.9, 0.85, 0.8, 0.35), (3.3, 1.0, 0.95, 0.35), (2.7, 2.2, 1.35, 0.4), (2.1, 3.5, 1.75, 0.45), (1.0, 3.55, 1.95, 0.5), (-0.5, 3.3, 1.95, 0.55), (-2.0, 2.95, 1.8, 0.55), (-3.5, 2.7, 1.65, 0.5), (-5.0, 2.8, 1.65, 0.45), (-5.4, 2.4, 1.4, 0.45)]
def perfil(z, k):
    Z = [p[0] for p in PERFIL]; V = [p[k] for p in PERFIL]
    for i in range(len(Z) - 1):
        if Z[i] >= z >= Z[i + 1]:
            u = (Z[i] - z) / (Z[i] - Z[i + 1]); u = u * u * (3 - 2 * u); return V[i] + (V[i + 1] - V[i]) * u
    return V[0] if z > Z[0] else V[-1]
# relevos: (x0, z0, sx, sz, rot, amplitude)  — só na face anterior (y < centro)
RELEVOS = [
    (-1.35, 1.25, 1.25, 0.9, 0.35, 0.16), (1.35, 1.25, 1.25, 0.9, -0.35, 0.16),      # peitorais maiores
    (-0.2, 1.8, 0.7, 0.35, 0.0, 0.05), (0.2, 1.8, 0.7, 0.35, 0.0, 0.05),
    (0.0, 0.2, 0.09, 1.9, 0.0, -0.07),                                              # sulco do esterno
    (-2.95, -0.3, 0.45, 0.35, 0.0, 0.05), (-3.0, -1.0, 0.45, 0.35, 0.0, 0.05), (-2.95, -1.7, 0.45, 0.35, 0.0, 0.05),   # serrátil
    (2.95, -0.3, 0.45, 0.35, 0.0, 0.05), (3.0, -1.0, 0.45, 0.35, 0.0, 0.05), (2.95, -1.7, 0.45, 0.35, 0.0, 0.05),
    (-3.1, 2.15, 0.9, 0.45, 0.0, 0.1), (3.1, 2.15, 0.9, 0.45, 0.0, 0.1),            # trapézio/ombro
] + [(sx * 0.5, z, 0.4, 0.4, 0.0, 0.05) for z in (-2.3, -3.1, -3.9) for sx in (-1, 1)]   # reto do abdome
def torax_pele():
    nz, nt = 130, 144; zs = np.linspace(3.9, -5.4, nz); th = np.linspace(0, 2 * math.pi, nt, endpoint=False)
    V = np.zeros((nz, nt, 3))
    for i, z in enumerate(zs):
        a, b, cy = perfil(z, 1), perfil(z, 2), perfil(z, 3)
        x0, y0 = a * np.cos(th), cy + b * np.sin(th)
        nx, ny = np.cos(th) / a, np.sin(th) / b; nn = np.hypot(nx, ny); nx, ny = nx / nn, ny / nn
        d = np.zeros(nt); frente = (np.sin(th) < 0.2)
        for (rx, rz, sx, sz, rot, amp) in RELEVOS:
            dx = x0 - rx; dz = z - rz; c, s = math.cos(rot), math.sin(rot)
            u = dx * c + dz * s; v = -dx * s + dz * c
            d += amp * np.exp(-((u / sx) ** 2 + (v / sz) ** 2))
        d = d * frente
        V[i, :, 0] = x0 + nx * d; V[i, :, 1] = y0 + ny * d; V[i, :, 2] = z
    bm = bmesh.new(); vs = [[bm.verts.new(V[i, k]) for k in range(nt)] for i in range(nz)]
    for i in range(nz - 1):
        for k in range(nt): bm.faces.new((vs[i][k], vs[i][(k + 1) % nt], vs[i + 1][(k + 1) % nt], vs[i + 1][k]))
    bm.faces.new(vs[0][::-1]); bm.faces.new(vs[-1])
    me = bpy.data.meshes.new("Torax"); bm.to_mesh(me); bm.free(); nova("Torax", me, M_PELE, 1)
torax_pele()
# costelas: 10 pares + cartilagem costal; esterno; coluna
def costela_pts(lado, i):
    """Costela i (0..9): do dorso (junto à coluna) à lateral e à frente, descendo; segue o elipse do tórax."""
    z0 = 2.45 - i * 0.62 - (0.0 if i else 0.0); sg = lado
    a = perfil(z0, 1) * 0.9; b = perfil(z0, 2) * 0.86; cy = perfil(z0, 3)
    n = 26; pts = []
    queda = 1.0 + 0.07 * i
    for k in range(n + 1):
        t = k / n; u = 0.12 + t * (3.05 - 0.12)
        x = sg * (0.36 + (a - 0.36) * math.sin(u)); y = cy + b * math.cos(u)
        z = z0 + 0.1 * math.sin(min(u, 1.6)) - queda * (u / math.pi) ** 1.5
        pts.append((x, y, z))
    return pts
for lado in (-1, 1):
    for i in range(10):
        pts = costela_pts(lado, i); n = len(pts) - 1
        cut = int(n * (0.78 if i < 7 else 0.7))
        haste(f"Costela{lado}_{i}", pts[:cut + 1], [0.085] * (cut + 1), M_OSSO, n=48, nano=10)
        ct = pts[cut:]
        # cartilagem sobe levemente até o esterno
        ct = [(x, y, z + 0.12 * (kk / max(len(ct) - 1, 1))) for kk, (x, y, z) in enumerate(ct)]
        haste(f"Cartilagem{lado}_{i}", ct, [0.07] * len(ct), M_CART, n=20, nano=8)
# esterno
loft("Esterno", [Vector((0, perfil(2.45, 3) - perfil(2.45, 2) * 0.9, 2.45)), Vector((0, perfil(0, 3) - perfil(0, 2) * 0.93, 0.0)), Vector((0, perfil(-1.6, 3) - perfil(-1.6, 2) * 0.9, -1.6))],
     rf=[(0, 0.06), (1, 0.08)], rs=[(0, 0.3), (0.3, 0.2), (1, 0.18)], m_=M_OSSO, n=40, nano=24)
# coluna: 24 vértebras
for i in range(22):
    z = 3.0 - i * 0.32; y = perfil(z, 3) + perfil(z, 2) * 0.82 + 0.1 * math.sin(i * 0.3)
    elipsoide(f"Vertebra{i}", (0.0, y, z), (0.2, 0.17, 0.13), M_OSSO, seg=20)
    elipsoide(f"Espinhosa{i}", (0.0, y + 0.23, z - 0.05), (0.05, 0.13, 0.1), M_OSSO, seg=12)
# clavícula (S suave) e escápula
loft("Clavicula", [Vector((-0.3, -1.45, 2.35)), Vector((-1.4, -1.5, 2.55)), Vector((-2.6, -1.0, 2.2)), Vector((-3.55, 0.0, 1.85))], rf=[(0, 0.13), (1, 0.1)], rs=[(0, 0.13), (1, 0.1)], m_=M_OSSO, n=40, nano=14, frente=(0, -1, 0))
def escapula():
    bm = bmesh.new()
    contorno = [(-1.3, 2.4), (-2.9, 2.3), (-3.3, 1.9), (-3.0, 0.2), (-2.3, -1.9), (-1.9, -2.2), (-1.6, -1.2), (-1.3, 0.8)]
    dorso = perfil(0.5, 3) + perfil(0.5, 2) * 0.78
    verts = [bm.verts.new((x, dorso - 0.04 * math.cos(z * 0.9), z)) for (x, z) in contorno]
    f = bm.faces.new(verts); bmesh.ops.inset_region(bm, faces=[f], thickness=0.0, depth=0.0)
    me = bpy.data.meshes.new("Escapula"); bm.to_mesh(me); bm.free()
    ob = nova("Escapula", me, M_OSSO)
    sol = ob.modifiers.new("Esp", "SOLIDIFY"); sol.thickness = 0.12
    sub = ob.modifiers.new("Sub", "SUBSURF"); sub.levels = 2
    esp = loft("EspinhaEscapula", [Vector((-1.4, dorso - 0.05, 1.7)), Vector((-2.6, dorso + 0.0, 1.9)), Vector((-3.4, dorso - 0.4, 2.15))], rf=[(0, 0.08), (1, 0.12)], rs=[(0, 0.1), (1, 0.16)], m_=M_OSSO, n=20, nano=10)
    elipsoide("Acromio", (-3.45, dorso - 0.65, 2.05), (0.3, 0.12, 0.12), M_OSSO)
escapula()


# ====================== MÚSCULOS (camada vermelha sob a pele translúcida) ======================
def musculo(nome, caminho, belly, larg=None, esp=None, m_=None, off=None):
    larg = larg or belly; esp = esp or belly * 0.8
    return loft(nome, caminho, rf=[(0, esp * 0.25), (0.35, esp), (0.65, esp * 0.9), (1, esp * 0.2)], rs=[(0, larg * 0.25), (0.35, larg), (0.65, larg * 0.85), (1, larg * 0.2)], m_=m_ or M_MUSC, off=off, n=40, nano=20)
musculo("Biceps", [OMBRO + Vector((0.15, -0.38, -0.3)), OMBRO + Vector((0.0, -0.4, -2.0)), COTOVELO + Vector((-0.02, -0.3, 0.1))], 0.24)
musculo("Triceps", [OMBRO + Vector((0.2, 0.42, -0.4)), OMBRO + Vector((-0.1, 0.4, -2.3)), COTOVELO + Vector((0.02, 0.32, 0.15))], 0.27, esp=0.22)
musculo("Braquiorradial", [COTOVELO + Vector((-0.28, -0.12, 0.35)), COTOVELO + Vector((-0.45, -0.18, -0.9)), PUNHO + Vector((-0.2, -0.05, 1.7)), PUNHO + Vector((-0.15, -0.12, 0.2))], 0.15, esp=0.13)
musculo("FlexoresAntebraco", [COTOVELO + Vector((0.18, -0.18, 0.1)), COTOVELO + Vector((0.12, -0.25, -1.2)), PUNHO + Vector((0.05, -0.15, 1.6)), PUNHO + Vector((0.0, -0.17, 0.0))], 0.24, esp=0.15)
musculo("ExtensoresAntebraco", [COTOVELO + Vector((-0.3, 0.18, 0.1)), COTOVELO + Vector((-0.25, 0.25, -1.4)), PUNHO + Vector((-0.1, 0.17, 1.8))], 0.22, esp=0.13)
elipsoide("DeltoideMusculo", (-3.97, 0.3, 0.92), (0.8, 0.75, 1.3), M_MUSC, (0, 0, -0.08))
# peitoral maior: leque do esterno/clavícula ao úmero
for lado in (-1, 1):
    fx = lado
    yf = lambda z: perfil(z, 3) - perfil(z, 2) * 0.93
    caminho = [Vector((fx * 0.35, yf(1.0) + 0.0, 1.0)), Vector((fx * 1.6, yf(1.3) - 0.02, 1.35)), Vector((fx * 3.1, yf(1.9) + 0.15, 1.8))]
    loft(f"PeitoralMaior{lado}", caminho, rf=[(0, 0.2), (0.5, 0.17), (1, 0.1)], rs=[(0, 1.0), (0.4, 0.9), (1, 0.28)], m_=M_MUSC, n=70, nano=36, subsurf=2, frente=(0, -1, 0))
# reto do abdome: blocos arredondados (3 níveis x 2 lados) separados pela linha alba e interseções tendíneas
def caixa(nome, c, tam, m_):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= tam[0]; v.co.y *= tam[1]; v.co.z *= tam[2]
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = nova(nome, me, m_, 2); ob.location = c; return ob
for lado in (-1, 1):
    for kk, z in enumerate((-2.1, -3.0, -3.9)):
        yf = perfil(z, 3) - perfil(z, 2) * 0.96
        caixa(f"Reto{lado}_{kk}", (lado * 0.5, yf + 0.06, z), (0.7, 0.2, 0.62), M_MUSC)

# ====================== CAMINHO (artéria radial -> aorta), veias ======================
CAMINHO = [(-5.2, -0.55, -8.2), (-5.05, -0.5, -6.0), (-4.5, -0.5, -3.8), (-4.0, -0.2, -1.4), (-3.6, 0.1, 0.9), (-2.7, 0.1, 2.0), (-1.5, 0.1, 2.55), (-0.4, 0.08, 2.6), (0.28, 0.06, 2.3), (0.27, 0.07, 1.75), (0.15, 0.06, 1.55), (0.03, 0.04, 1.2), (0.02, 0.03, 0.85)]
haste("ArteriaRadial", CAMINHO, [0.05] * len(CAMINHO), M_ART, n=140, nano=10)
haste("VeiaCefalica", [(-5.35, -0.45, -8.0), (-5.2, -0.6, -5.5), (-4.8, -0.7, -3.4), (-4.4, -0.7, -1.0), (-3.9, -0.8, 1.3), (-3.1, -1.0, 2.1)], [0.05, 0.06, 0.07, 0.07, 0.07, 0.07], M_VEIA, n=80, nano=10)
haste("VeiaBasilica", [(-4.6, -0.6, -8.0), (-4.5, -0.65, -5.5), (-4.0, -0.7, -3.2), (-3.9, -0.45, -1.2), (-3.4, -0.1, 0.6), (-2.8, 0.1, 1.5)], [0.045, 0.06, 0.07, 0.07, 0.07, 0.08], M_VEIA, n=80, nano=10)
pts = [list(p) for p in spline(CAMINHO, 120)]
glb = [[round(p[0], 4), round(p[2], 4), round(-p[1], 4)] for p in pts]
os.makedirs(SAIDA, exist_ok=True)
json.dump({"unidade_cm": 5.7, "pontos": glb}, open(os.path.join(SAIDA, "caminho-cateter.json"), "w"))

# aplicar modificadores e exportar
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "braco.glb"), export_format="GLB", use_selection=True, export_apply=True)

# prévia
cena = bpy.context.scene; cena.render.engine = "BLENDER_EEVEE"
cenas = {"tudo": ((700, 1300), (-2.5, -26, -3.5), 45, (math.radians(90), 0, 0)),
         "mao": ((900, 1100), (-5.0, -13, -9.2), 85, (math.radians(90), 0, 0)),
         "cotovelo": ((900, 1100), (-4.5, -14, -3.7), 85, (math.radians(90), 0, 0)),
         "torax": ((1100, 1100), (-0.3, -22, -0.2), 60, (math.radians(90), 0, 0))}
(res, loc, lente, rot) = cenas.get(RECORTE, cenas["tudo"])
cena.render.resolution_x, cena.render.resolution_y = res; cena.render.filepath = os.path.join(PREV, f"braco-{RECORTE}.png")
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); cena.collection.objects.link(cam); cam.data.lens = lente
cam.location = loc; cam.rotation_euler = rot; cena.camera = cam
for nome, l_, en in (("L1", (-4, -9, 5), 1200), ("L2", (6, -6, 0), 600), ("L3", (0, 8, 4), 600)):
    l = bpy.data.objects.new(nome, bpy.data.lights.new(nome, "AREA")); l.data.energy = en; l.data.size = 6; l.location = l_
    l.rotation_euler = (math.radians(75), 0, 0); cena.collection.objects.link(l)
cena.world = bpy.data.worlds.new("W"); cena.world.use_nodes = True
bg = cena.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (*hexc("#0b4a50"), 1)
bpy.ops.render.render(write_still=True); print("ok", RECORTE, len(bpy.data.objects))
