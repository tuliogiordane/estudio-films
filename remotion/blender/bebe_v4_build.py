"""Bebê recém-nascido v4 (pele no tom da Bel no render; mãozinhas com dedos saindo da manta). Base: v3 (Ep. 07 cesárea): filho da Tia Bel — pele #b57750, cabelo preto ondulado, sobrancelhas
arqueadas, pálpebras redondas, olhos castanhos grandes (estilo do rosto da Lupa/Bel v13), braços lisos de malha única.

blender -b --python blender/bebe_v4_build.py -- [export]
- renders: out/bebe-v4/bebe-a.png (3/4, dormindo) e bebe-b.png (outro lado, chorando, braços abertos)
- com `export`: public/cast3d/bebe_v4.glb (não sobrescreve)
Nós no GLB (usados por src/episodes/cesarea07v2/Bebe.tsx):
  cabeca, olhosFechados, boca  → morph `choro`
  olhosAbertos (escondido por padrão), bracoEsq / bracoDir (origem no ombro), manta, gola, faixa, touca, cabelo, nariz
Eixos Blender: Z cima, -Y frente, +X esquerda do bebê.
"""
import math
import sys
from pathlib import Path
import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'out/bebe-v4'
GLB = ROOT.parent / 'public' / 'cast3d' / 'bebe_v4.glb'
EXPORT = '--' in sys.argv and 'export' in sys.argv[sys.argv.index('--') + 1:]
OUT.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
H = Vector((0, 0, 0.30))          # centro da cabeça


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def mat(name, hexc, rough=0.6, sss=0.0, vcol=None, spec=0.4):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(hexc), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = spec
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
        b.inputs['Subsurface Scale'].default_value = 0.01
    if vcol:
        n = m.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name = vcol
        m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    return m


SKIN = mat('Bebê · pele', '#b57750', 0.62, 0.3, 'Pele', 0.3)
SKIN2 = mat('Bebê · pele braços', '#b57750', 0.62, 0.3, None, 0.3)
ROSY = mat('Bebê · nariz', '#c07a5e', 0.6, 0.3, None, 0.3)
LASH = mat('Bebê · cílios', '#2a1913', 0.55)
HAIR = mat('Bebê · cabelo', '#0e0a09', 0.45)
MOUTH = mat('Bebê · boca', '#5a1a1c', 0.5)
TONGUE = mat('Bebê · língua', '#e07a86', 0.45)
LIPS = mat('Bebê · lábios', '#c8706a', 0.5, 0.2)
NOSTRIL = mat('Bebê · narina', '#8a5040', 0.7)
IRIS = mat('Bebê · íris', '#6b3a1e', 0.2)
SCLERA = mat('Bebê · branco do olho', '#fbf5ea', 0.3)
PUPIL = mat('Bebê · pupila', '#140b08', 0.15)
MOUTHLINE = mat('Bebê · traço da boca', '#8a3f38', 0.5)
GLINT = mat('Bebê · brilho', '#ffffff', 0.1)
BLANKET = mat('Bebê · manta', '#ffffff', 0.85, 0.0, 'Listras', 0.25)
BLANKET2 = mat('Bebê · manta dobra', '#f1ece3', 0.85, 0.0, None, 0.25)
CAP = mat('Bebê · touca', '#ffffff', 0.8, 0.0, 'Listras', 0.25)
CAP2 = mat('Bebê · touca barra', '#f3d6dc', 0.8, 0.0, None, 0.25)


def finish(name, bm, mats, parent=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    for m in mats:
        me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    return o


def trs(c, size, d=None):
    r = Matrix.Identity(4) if d is None else Vector((0, 0, 1)).rotation_difference(Vector(d).normalized()).to_matrix().to_4x4()
    return Matrix.Translation(Vector(c)) @ r @ Matrix.Diagonal((*size, 1))


def add_sphere(bm, M, mi=0, u=32, v=16):
    r = bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1, matrix=M)
    faces = {f for vv in r['verts'] for f in vv.link_faces}
    for f in faces:
        f.material_index = mi
    return r['verts']


def add_torus(bm, M, R=1.0, r=0.25, n=48, m=16, mi=0, wave=None):
    rings = []
    for i in range(n):
        a = 2 * math.pi * i / n
        ring = []
        for j in range(m):
            b = 2 * math.pi * j / m
            rr = r * (1 + (wave(a, b) if wave else 0))
            p = Vector(((R + rr * math.cos(b)) * math.cos(a), (R + rr * math.cos(b)) * math.sin(a), rr * math.sin(b)))
            ring.append(bm.verts.new(M @ p))
        rings.append(ring)
    out = []
    for i in range(n):
        for j in range(m):
            f = bm.faces.new((rings[i][j], rings[(i + 1) % n][j], rings[(i + 1) % n][(j + 1) % m], rings[i][(j + 1) % m]))
            f.material_index = mi
            out.append(f)
    return [v for ring in rings for v in ring]


def add_tube(bm, pts, radii, k=10, mi=0):
    pts = [Vector(p) for p in pts]
    rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = Vector((0, -1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        n1 = t.cross(a).normalized()
        n2 = t.cross(n1).normalized()
        rings.append([bm.verts.new(p + radii[i] * (math.cos(2 * math.pi * j / k) * n1 + math.sin(2 * math.pi * j / k) * n2)) for j in range(k)])
    for i in range(len(rings) - 1):
        for j in range(k):
            f = bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % k], rings[i][(j + 1) % k]))
            f.material_index = mi
    for ring, end in ((rings[0], pts[0]), (rings[-1], pts[-1])):
        c = bm.verts.new(end)
        for j in range(k):
            f = bm.faces.new((ring[j], ring[(j + 1) % k], c))
            f.material_index = mi


def gauss(x, z, cx, cz, w, h):
    return math.exp(-(((x - cx) / w) ** 2 + ((z - cz) / h) ** 2))


# ---------------- cabeça ----------------
EYE_Z = H.z + 0.004
bm = bmesh.new()
add_sphere(bm, trs(H, (0.070, 0.066, 0.072)), u=72, v=48)
head = finish('cabeca', bm, [SKIN])
base_co, cry_co = [], []
for v in head.data.vertices:
    r = v.co - H
    nrm = r.normalized()
    front = max(0.0, -r.y / 0.066) ** 1.5
    cheeks = sum(gauss(r.x, r.z, s * 0.036, -0.024, 0.024, 0.021) for s in (-1, 1))
    lids = sum(gauss(r.x, r.z, s * 0.026, EYE_Z - H.z, 0.013, 0.010) for s in (-1, 1))
    chin = gauss(r.x, r.z, 0, -0.056, 0.02, 0.012)
    brow = sum(gauss(r.x, r.z, s * 0.026, 0.020, 0.02, 0.008) for s in (-1, 1))
    flat = -0.006 * front * gauss(r.x, r.z, 0, -0.005, 0.03, 0.03)   # rosto um pouco mais plano, testa alta
    p = v.co + nrm * (front * (0.012 * cheeks + 0.0042 * lids + 0.0025 * chin + 0.001 * brow) + flat)
    base_co.append(p.copy())
    lift = Vector((0, -0.0015 * cheeks * front, 0.0045 * cheeks * front))
    squeeze = Vector((0, 0, -(r.z - (EYE_Z - H.z)) * 0.35 * lids * front))
    furrow = Vector((0, -0.0015 * front * gauss(r.x, r.z, 0, 0.022, 0.012, 0.01), -0.002 * front * brow))
    cry_co.append(p + lift + squeeze + furrow)
for v, p in zip(head.data.vertices, base_co):
    v.co = p
head.shape_key_add(name='Basis')
k = head.shape_key_add(name='choro')
for d, p in zip(k.data, cry_co):
    d.co = p
col = head.data.color_attributes.new('Pele', 'FLOAT_COLOR', 'POINT')
skin_c, rosy_c = lin('#b57750'), lin('#d27466')
for v in head.data.vertices:
    r = v.co - H
    front = max(0.0, -r.y / 0.066) ** 2
    t = min(1.0, 0.75 * front * sum(gauss(r.x, r.z, s * 0.040, -0.022, 0.020, 0.015) for s in (-1, 1))
            + 0.25 * front * gauss(r.x, r.z, 0, -0.014, 0.008, 0.006))
    col.data[v.index].color = [a + (b - a) * t for a, b in zip(skin_c, rosy_c)] + [1]
tree = BVHTree.FromPolygons([v.co for v in head.data.vertices], [p.vertices for p in head.data.polygons])


def surf(x, z):
    hit = tree.ray_cast(Vector((x, -0.5, z)), Vector((0, 1, 0)))[0]
    return hit.y if hit else -0.06


# ---------------- olhos fechados (traço + cílios) ----------------
bm = bmesh.new()
segments = []
for s in (-1, 1):
    ex = s * 0.026
    arc = []
    for i in range(25):
        t = -1 + 2 * i / 24
        x = ex + t * 0.0135
        z = EYE_Z - 0.0060 * (1 - t * t) + 0.0012 * (t * s)  # canto de fora um pouco mais alto
        arc.append((x, surf(x, z) - 0.0010, z))
    radii = [0.0003 + 0.0010 * (1 - (-1 + 2 * i / 24) ** 2) ** 0.5 for i in range(25)]
    add_tube(bm, arc, radii, 8)
    for t in (0.0, 0.3, 0.55, 0.78, 0.95):
        tt = t * s
        i = int(round((tt + 1) * 12))
        p = Vector(arc[i])
        d = Vector((s * (0.3 + 0.5 * t), -0.5, -1)).normalized()
        L = 0.0045 + 0.0015 * t
        q1 = p + d * L * 0.45
        q2 = p + d * L * 0.85 + Vector((s * 0.0006, -0.0012, 0.0004))
        q3 = q2 + Vector((s * 0.0010, -0.0010, 0.0012))  # ponta curvada
        add_tube(bm, [p, q1, q2, q3], [0.0006, 0.00045, 0.0003, 0.0001], 6)
eyes = finish('olhosFechados', bm, [LASH])
eyes.shape_key_add(name='Basis')
k = eyes.shape_key_add(name='choro')
for d in k.data:
    s = 1 if d.co.x > 0 else -1
    ex = s * 0.026
    x = ex + (d.co.x - ex) * 0.9
    z = EYE_Z + 0.0012 + (d.co.z - EYE_Z) * 0.45  # olho espremido no choro
    d.co = Vector((x, d.co.y - 0.0003, z))

# ---------------- olhos abertos (escondidos por padrão) ----------------
bm = bmesh.new()
for s in (-1, 1):
    ex = s * 0.026
    y = surf(ex, EYE_Z)
    add_sphere(bm, trs((ex, y + 0.0008, EYE_Z + 0.0005), (0.0115, 0.0042, 0.0105)), 3)
    add_sphere(bm, trs((ex - s * 0.0006, y - 0.0026, EYE_Z), (0.0078, 0.0016, 0.0082)), 0, 32, 16)
    add_sphere(bm, trs((ex - s * 0.0006, y - 0.0036, EYE_Z), (0.0042, 0.0012, 0.0045)), 4, 24, 12)
    add_sphere(bm, trs((ex + s * 0.0022, y - 0.0050, EYE_Z + 0.0030), (0.0021, 0.0008, 0.0021)), 1, 12, 8)
    add_sphere(bm, trs((ex - s * 0.0030, y - 0.0047, EYE_Z - 0.0030), (0.0010, 0.0006, 0.0010)), 1, 10, 6)
    ts = [-1 + 2 * i / 18 for i in range(19)]
    arc = [(ex + 0.0120 * t + s * 0.0012 * max(0, t * s) ** 3, y - 0.0006,
            EYE_Z + 0.0005 + 0.0110 * (1 - t * t) ** 0.5 + 0.0012 * max(0, t * s) ** 3) for t in ts]
    add_tube(bm, arc, [0.0004 + 0.0010 * (1 - t * t) ** 0.5 for t in ts], 8, 2)
open_eyes = finish('olhosAbertos', bm, [IRIS, GLINT, LASH, SCLERA, PUPIL])

# ---------------- sobrancelhas escuras arqueadas ----------------
bm = bmesh.new()
for s in (-1, 1):
    ex = s * 0.026
    ts = [-1 + 2 * i / 16 for i in range(17)]
    pts = []
    for t in ts:
        x = ex + t * 0.012
        z = EYE_Z + 0.0175 + 0.0035 * (1 - t * t) - 0.0008 * t * s
        pts.append((x, surf(x, z) - 0.0007, z))
    add_tube(bm, pts, [0.0003 + 0.0009 * (1 - t * t) ** 0.5 * (1 - 0.3 * t * s) for t in ts], 8)
brows = finish('sobrancelhas', bm, [HAIR])
brows.shape_key_add(name='Basis')
k = brows.shape_key_add(name='choro')
for d in k.data:
    inner = min(1.0, max(0.0, 1 - (abs(d.co.x) - 0.014) / 0.024))
    d.co = Vector((d.co.x, d.co.y - 0.0004 * inner, d.co.z + 0.0030 * inner - 0.0008))

# ---------------- nariz, orelhas ----------------
zn = H.z - 0.013
yn = surf(0, zn)
bm = bmesh.new()
add_sphere(bm, trs((0, yn + 0.0030, zn), (0.0075, 0.0050, 0.0055)), 0)
for s in (-1, 1):
    add_sphere(bm, trs((s * 0.0030, yn - 0.0016, zn - 0.0030), (0.0012, 0.0008, 0.0009)), 1, 12, 8)
    add_sphere(bm, trs((s * 0.069, 0.004, H.z - 0.006), (0.008, 0.009, 0.016)), 2)
finish('nariz', bm, [ROSY, NOSTRIL, SKIN2])

# ---------------- boca (fechadinha ↔ chorando) ----------------
zm = H.z - 0.036
ym = surf(0, zm)
HIDE = trs((0, ym + 0.006, zm), (0.0004, 0.0004, 0.0004))
ROT = Matrix.Rotation(math.pi / 2, 4, 'X')
parts = [  # (tipo, matriz neutra, matriz choro, material): neutra = traço curvo sorrindo; choro = boca aberta
    ('s', HIDE, trs((0, ym + 0.0004, zm - 0.0035), (0.0118, 0.0040, 0.0105)), 0),
    ('s', HIDE, trs((0, ym - 0.0004, zm - 0.0095), (0.0075, 0.0030, 0.0038)), 1),
    ('t', HIDE @ ROT, trs((0, ym + 0.0002, zm - 0.0035), (0.0128, 0.0026, 0.0118)) @ ROT, 2),
    ('c', Matrix.Translation((0, ym - 0.0007, zm + 0.0005)) @ Matrix.Scale(0.0075, 4),
     Matrix.Translation((0, ym + 0.006, zm)) @ Matrix.Scale(0.0004, 4), 3),
]
bm = bmesh.new()
spans = []
for kind, M0, M1, mi in parts:
    n0 = len(bm.verts)
    if kind == 's':
        add_sphere(bm, Matrix.Identity(4), mi, 24, 12)
    elif kind == 'c':
        xs = [-1 + 2 * i / 20 for i in range(21)]
        add_tube(bm, [(x, 0.08 * x * x, 0.45 * x * x) for x in xs], [0.06 + 0.07 * (1 - x * x) ** 0.5 for x in xs], 8, mi)
    else:
        add_torus(bm, Matrix.Identity(4), 1.0, 0.30, 40, 10, mi)
    spans.append((n0, len(bm.verts), M0, M1))
bm.verts.ensure_lookup_table()
unit = [v.co.copy() for v in bm.verts]
for a, b, M0, M1 in spans:
    for i in range(a, b):
        bm.verts[i].co = M0 @ unit[i]
mouth = finish('boca', bm, [MOUTH, TONGUE, LIPS, MOUTHLINE])
mouth.shape_key_add(name='Basis')
k = mouth.shape_key_add(name='choro')
for a, b, M0, M1 in spans:
    for i in range(a, b):
        k.data[i].co = M1 @ unit[i]

# ---------------- touca listrada + nozinho ----------------
axis = Vector((0, math.sin(math.radians(28)), math.cos(math.radians(28))))
bm = bmesh.new()
add_sphere(bm, trs(H, (0.0752, 0.0712, 0.0762)), 0, 96, 72)
cut = -0.06
bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co - H).normalized().dot(axis) < cut], context='VERTS')
brim_c = H + axis * (cut * 0.074)
rb = 0.0745 * math.sqrt(1 - cut * cut)
rot = Vector((0, 0, 1)).rotation_difference(axis).to_matrix().to_4x4()
add_torus(bm, Matrix.Translation(brim_c) @ rot @ Matrix.Diagonal((rb + 0.002, (rb + 0.002) * 0.955, rb, 1)), 1.0, 0.115, 72, 14, 1,
          wave=lambda a, b: 0.12 * math.sin(a * 9))
top = H + axis * 0.077
add_sphere(bm, trs(top, (0.012, 0.012, 0.009), axis), 1, 24, 12)
cap = finish('touca', bm, [CAP, CAP2])
ccol = cap.data.color_attributes.new('Listras', 'FLOAT_COLOR', 'POINT')
pink, blue, white = lin('#f2a7b8'), lin('#8ec5ea'), lin('#fbf8f3')
for v in cap.data.vertices:
    h = v.co.z - H.z + 0.004
    band = (h % 0.016) / 0.016
    c = white
    if band < 0.22:
        c = pink if int(h / 0.016) % 2 == 0 else blue
    ccol.data[v.index].color = c + [1]

# ---------------- tufo de cabelo saindo da touca ----------------
bm = bmesh.new()
zb = H.z + 0.024
for x0, L, curl in ((-0.010, 0.8, -1), (-0.005, 1.0, 1), (0.0, 1.2, -1), (0.005, 1.0, 1), (0.010, 0.8, 1), (0.002, 0.7, -1)):
    pts = []
    for i in range(14):
        t = i / 13
        x = x0 + 0.0030 * math.sin(t * 6.0 + x0 * 500) * t + curl * 0.003 * t * t  # ondulado
        z = zb + 0.004 - 0.016 * L * t + 0.007 * L * t ** 3
        pts.append((x, surf(x, z) - 0.0008 - 0.0035 * t ** 2.5, z))
    add_tube(bm, pts, [0.0030 * (1 - i / 13) ** 0.8 + 0.00025 for i in range(14)], 8)
finish('cabelo', bm, [HAIR])

# ---------------- manta com dobras ----------------
B = Vector((0, 0.004, 0.135))
bm = bmesh.new()
add_sphere(bm, trs(B, (0.080, 0.071, 0.138)), 0, 128, 96)
blanket = finish('manta', bm, [BLANKET])
for v in blanket.data.vertices:
    r = v.co - B
    a = math.atan2(r.y, r.x)
    fold = 0.0038 * math.sin(a * 3 + r.z * 55) + 0.0022 * math.sin(r.z * 120 - a * 2) + 0.0012 * math.sin(a * 11 + r.z * 30)
    v.co += r.normalized() * fold * (0.4 + 0.6 * min(1, abs(r.z) / 0.06 + 0.3))
bcol = blanket.data.color_attributes.new('Listras', 'FLOAT_COLOR', 'POINT')
for v in blanket.data.vertices:
    u = v.co.z
    band = (u % 0.045) / 0.045
    c = white
    if 0.05 < band < 0.14:
        c = pink
    elif 0.17 < band < 0.24:
        c = blue
    bcol.data[v.index].color = c + [1]
bm = bmesh.new()
add_torus(bm, Matrix.Translation((0, 0.006, 0.236)) @ Matrix.Diagonal((0.054, 0.050, 0.054, 1)), 1.0, 0.30, 64, 16, 0,
          wave=lambda a, b: 0.18 * math.sin(a * 5 + 1) + 0.08 * math.sin(a * 13))
finish('gola', bm, [BLANKET2])

# ---------------- braços e mãozinhas ----------------
for s, name in ((1, 'bracoEsq'), (-1, 'bracoDir')):
    # braço escondido na manta: só o pulso e a mãozinha saem da gola, junto ao queixo
    P = Vector((s * 0.030, -0.048, 0.212))           # pivô (dentro da manta)
    Hc = Vector((s * 0.024, -0.080, 0.246))          # palma
    bm = bmesh.new()
    add_sphere(bm, trs((P + Hc) / 2, (0.0082, 0.0080, (Hc - P).length / 2 + 0.002), Hc - P))   # pulso
    add_sphere(bm, trs(Hc, (0.0098, 0.0062, 0.0090)))                                        # palma gordinha
    for k, ang in enumerate((-20, -7, 7, 20)):
        a = math.radians(ang) * s
        root = Hc + Vector((math.sin(a) * 0.0075, -0.0004, math.cos(a) * 0.0068))
        d1 = Vector((math.sin(a) * 0.55, 0.15, 1)).normalized()
        L = (0.0050, 0.0060, 0.0058, 0.0046)[k]
        tip = root + d1 * L + Vector((0, 0.0018, 0))                                         # pontinha curva p/ o rosto
        add_sphere(bm, trs((root + tip) / 2, (0.0024, 0.0023, (tip - root).length / 2 + 0.0019), tip - root), 0, 20, 12)
    t0 = Hc + Vector((-s * 0.0080, -0.0012, -0.0020))
    t1 = t0 + Vector((-s * 0.0042, -0.0010, 0.0055))
    add_sphere(bm, trs((t0 + t1) / 2, (0.0029, 0.0027, (t1 - t0).length / 2 + 0.0022), t1 - t0), 0, 20, 12)  # polegar
    for v in bm.verts:
        v.co -= P
    arm = finish(name, bm, [SKIN2])
    arm.location = P
    for mt, kw in (('REMESH', dict(mode='VOXEL', voxel_size=0.00045)), ('SMOOTH', dict(factor=0.5, iterations=3)),
                   ('DECIMATE', dict(ratio=0.35))):
        m = arm.modifiers.new(mt, mt)
        for kk, vv in kw.items():
            setattr(m, kk, vv)
        with bpy.context.temp_override(object=arm, active_object=arm, selected_objects=[arm]):
            bpy.ops.object.modifier_apply(modifier=m.name)
    arm.data.shade_smooth()
    arm.data.materials.clear()
    arm.data.materials.append(SKIN2)

# ---------------- luz, câmera, render ----------------
world = bpy.data.worlds.new('W')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (*lin('#0f4a50'), 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6


def light(name, loc, power, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy, l.size, l.color = power, size, color
    o = bpy.data.objects.new(name, l)
    o.location = loc
    sc.collection.objects.link(o)
    c = o.constraints.new('TRACK_TO')
    c.target = target
    return o


target = bpy.data.objects.new('alvo', None)
target.location = (0, -0.02, 0.215)
sc.collection.objects.link(target)
light('Key', (0.45, -0.55, 0.65), 28, 0.5, (1, 0.97, 0.92))
light('Fill', (-0.55, -0.45, 0.30), 10, 0.7, (0.9, 0.96, 1))
light('Rim', (0.15, 0.55, 0.60), 18, 0.4, (0.85, 1, 0.95))
cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
sc.collection.objects.link(cam)
cam.data.lens = 70
cam.constraints.new('TRACK_TO').target = target
sc.camera = cam
sc.render.engine = 'CYCLES'
sc.cycles.samples = 64
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 520, 540
sc.view_settings.view_transform = 'AgX'
open_eyes.hide_render = True


def shoot(name, direction, dist):
    cam.location = target.location + Vector(direction).normalized() * dist
    sc.render.filepath = str(OUT / f'{name}.png')
    bpy.ops.render.render(write_still=True)


def pose(cry, arms):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            o.data.shape_keys.key_blocks['choro'].value = cry
    bpy.data.objects['bracoEsq'].rotation_euler = (-0.5 * arms, 0, 0.9 * arms)
    bpy.data.objects['bracoDir'].rotation_euler = (-0.5 * arms, 0, -0.9 * arms)


if not EXPORT:
    pose(0, 0)
    shoot('bebe-a', (0.45, -0.85, 0.22), 0.62)
    open_eyes.hide_render, eyes.hide_render = False, True
    shoot('bebe-olhos', (0.10, -1.0, 0.10), 0.55)
    open_eyes.hide_render, eyes.hide_render = True, False
    pose(1, 1)
    shoot('bebe-b', (-0.70, -0.62, 0.12), 0.62)
    pose(0, 0)
    target.location = (0.012, -0.08, 0.245)
    shoot('bebe-close', (0.30, -0.9, 0.10), 0.16)
    target.location = (0, -0.02, 0.215)
pose(0, 0)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'Bebe-v4.blend'))
if EXPORT:
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        o.select_set(o.type == 'MESH')
    bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True, export_yup=True,
                              export_animations=False, export_morph=True, export_morph_normal=False)
    print('EXPORTADO', GLB, GLB.stat().st_size)
print('OK bebe')
