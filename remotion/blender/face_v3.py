"""Rosto v3 (mais expressivo): olhos grandes com íris, pupila e 2 brilhos, pálpebra, sobrancelhas grossas,
bochechas, boca com língua e dentes e visemes extras. Mantém TODOS os nomes de morph targets do face.py
(blink, blinkL/R, squint, wide, look*, brow*, smile, frown, small, flat, open, openSmall, openWide)
e acrescenta: oh, ee (visemes de fala), cheeks (bochecha sobe com o sorriso).
Uso: humans_v2.build(P) chama build_face(R, P, hc, hr, skin, hairm) quando P['face'] == 'v3'.
"""
import bpy, math
from mathutils import Vector as V
from lib import M
from face import add_keys
import os as _os

# visema "ee" (E/I). Antes: largura 1.2, curva 0.2 (lábio reto) e abertura 0.35 -> parecia careta/"barra de dentes".
EE_W = float(_os.environ.get('EE_W', '1.14'))          # quanto a boca estica para os lados
EE_CURVE = float(_os.environ.get('EE_CURVE', '0.9'))   # quanto da curva de sorriso fica (1 = toda)
EE_OPEN = float(_os.environ.get('EE_OPEN', '0.32'))     # quanto os lábios se afastam (mostra os dentes de cima)
UPPER_ARCH = float(_os.environ.get('UPPER_ARCH', '0.8'))  # forma do arco do lábio de cima com a boca aberta (0 = desliga; menor = arco mais "cheio")
UPPER_DROP = float(_os.environ.get('UPPER_DROP', '0.35'))  # quanto os cantos do lábio de cima descem (fração da abertura)
EE_HOLE = float(_os.environ.get('EE_HOLE', '0.6'))  # altura da boca escura (maior que EE_OPEN = lábio cobre a borda, sem faixa de pele)


def _follow(o, mc, fx, fz, dz=0.0):
    """Chave para peças presas à boca: escala a posição (em relação ao centro da boca) por fx/fz.
    Coordenadas locais da malha -> mundo = loc + v*scale."""
    loc, sc = o.location.copy(), o.scale.copy()
    mc = V(mc)

    def f(v):
        w = V((loc.x + v.x * sc.x - mc.x, 0, loc.z + v.z * sc.z - mc.z))
        nx, nz = w.x * fx, w.z * fz + dz
        return V(((mc.x + nx - loc.x) / sc.x, v.y, (mc.z + nz - loc.z) / sc.z))
    return f


def _lid_plate(name, ex, cyp, ez, er, A, B, plate_y, mat, n=64):
    """Superfície de pele em volta do olho com abertura amendoada (A x B). Sem boolean: malha paramétrica."""
    import bmesh, math
    pa, pb = er * 1.65 * 0.985, er * 1.35 * 0.985
    rows = []   # cada linha: lista de n pontos (anel)
    def ring(sx, sz, dy):
        pts = []
        for i in range(n):
            t = 2 * math.pi * i / n
            x, z = math.cos(t) * sx, math.sin(t) * sz
            pts.append((ex + x, plate_y(cyp, x, z) + dy, ez + z))
        return pts
    # parede interna (do fundo para a borda): fica atrás e levemente mais fechada
    for w, (k, dy) in enumerate(((0.80, er * 0.36), (0.90, er * 0.22), (0.97, er * 0.09))):
        rows.append(ring(A * k, B * k, dy))
    rows.append(ring(A, B, 0.0))                            # borda (frente da pálpebra)
    for u in (0.10, 0.28, 0.50, 0.72, 1.0):                  # superfície em direção à borda externa
        rows.append(ring(A + u * (pa - A), B + u * (pb - B), 0.0))
    bm = bmesh.new()
    vr = [[bm.verts.new(p) for p in r] for r in rows]
    for r in range(len(vr) - 1):
        for i in range(n):
            j = (i + 1) % n
            try:
                bm.faces.new((vr[r][i], vr[r][j], vr[r + 1][j], vr[r + 1][i]))
            except ValueError:
                pass
    bm.faces.ensure_lookup_table()
    # normais para fora (-Y) na região da frente
    front = [f for f in bm.faces if f.calc_center_median().y < cyp - er * 0.3]
    if front and sum(f.normal.y for f in front) > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _lip_mesh(name, cx, cz, md, mw, ysk, up, hmax, bulge, mat, ext=1.0, n=41, m=7):
    """Lábio em malha paramétrica. Linha de junção = arco do sorriso; 'up' sobe (lábio superior) ou desce (inferior).
    Afina até zero nos cantos, abaulado para a frente (-Y) no meio e enterrado na pele nas bordas."""
    import bmesh, math
    bm = bmesh.new()
    cols = []
    for i in range(n):
        t = -1 + 2 * i / (n - 1)
        te = t * ext
        x = cx + te * mw
        z0 = _z0(cz, md, te)                                   # mesma curva do sorriso (linha de junção)
        taper = max(0.0, 1 - abs(t) ** 2.4) ** 0.75
        h = hmax * taper
        col = []
        for r in range(m):
            sv = r / (m - 1)
            z = z0 + (h * sv if up else -h * sv)
            prof = math.sin(math.pi * (0.10 + 0.82 * sv)) ** 0.9
            y = ysk - bulge * taper * prof + 0.0008 * sv
            col.append(bm.verts.new((x, y, z)))
        cols.append(col)
    for i in range(n - 1):
        for r in range(m - 1):
            try:
                bm.faces.new((cols[i][r], cols[i + 1][r], cols[i + 1][r + 1], cols[i][r + 1]))
            except ValueError:
                pass
    bm.faces.ensure_lookup_table()
    if sum(f.normal.y for f in bm.faces) > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o

def _nose_patch(name, hc, hr, mat, nu=41, nw=47, ns=1.0):
    """Relevo do nariz como malha de altura (gaussianas suaves) que vai a zero nas bordas = fundida à pele."""
    import bmesh, math
    def win(t):
        return max(0.0, 1 - t * t) ** 2
    def height(u, w):
        u = u / ns
        w = -0.105 + (w + 0.105) / ns
        return _h(u, w) * ns

    def _h(u, w):
        ridge_t = min(max((0.07 - w) / 0.22, 0.0), 1.0)
        bridge = (0.027 + 0.026 * ridge_t) * math.exp(-(u / 0.060) ** 2)
        tip = 0.066 * math.exp(-((u / 0.078) ** 2 + ((w + 0.175) / 0.062) ** 2))
        ala = sum(0.038 * math.exp(-(((u - sgn * 0.066) / 0.040) ** 2 + ((w + 0.200) / 0.048) ** 2)) for sgn in (1, -1))
        env = win(u / 0.17) * win((w + 0.105) / 0.235)
        return (bridge + tip + ala) * env
    bm = bmesh.new()
    ysk = -hr * 0.95 + 0.0040          # enterrado ~4 mm: as bordas somem na pele
    grid = []
    for i in range(nu):
        u = -0.17 * ns + 0.34 * ns * i / (nu - 1)
        col = []
        for j in range(nw):
            w = -0.105 - 0.235 * ns + 0.47 * ns * j / (nw - 1)
            col.append(bm.verts.new((u * hr, ysk - height(u, w) * hr, hc.z + w * hr)))
        grid.append(col)
    for i in range(nu - 1):
        for j in range(nw - 1):
            bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
    bm.faces.ensure_lookup_table()
    if sum(f.normal.y for f in bm.faces) > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _z0(cz, md, te):
    """Altura da linha de junção dos lábios: fundo mais achatado e cantos que sobem (sorriso natural)."""
    return cz - md + md * 1.7 * (0.55 * te * te + 0.45 * te ** 4)


def _ribbon(R, name, pts, width, mat, bone='head', lift=0.0006, n=6):
    """Fita achatada e afunilada nas pontas sobre a pele (ruga/dobra): seguindo pts (x,y,z) com frente em -Y."""
    import bmesh, math
    from hair_strands import _catmull
    path = _catmull([V(p) for p in pts], n)
    bm = bmesh.new()
    left, right = [], []
    m = len(path)
    for i, p in enumerate(path):
        t = i / (m - 1)
        T = (path[min(i + 1, m - 1)] - path[max(i - 1, 0)]).normalized()
        B = T.cross(V((0, -1, 0))).normalized()
        w = width * 0.5 * math.sin(math.pi * t) ** 0.7 + 0.0001
        c = p + V((0, -lift, 0))
        left.append(bm.verts.new(c + B * w))
        right.append(bm.verts.new(c - B * w))
    for i in range(m - 1):
        bm.faces.new((left[i], left[i + 1], right[i + 1], right[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if sum(f.normal.y for f in bm.faces) > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    R.bind(o, bone)
    return o


def _skin_y(hr, hc, x, z, n=6.0):
    k = 1 - (abs(x) / hr) ** n - (abs(z - hc.z) / (1.025 * hr)) ** n
    return -0.95 * hr * max(k, 0.0) ** (1.0 / n)


def _wrinkles(R, P, hc, hr, er, mat, level=1.0):
    """Rugas de expressão leves como dobras de pele (fitas afuniladas): pés-de-galinha e linhas de sorriso."""
    import math
    for s, x in (('L', 1), ('R', -1)):
        xo = x * (hr * 0.40 + er * 1.60)
        zo = hc.z + hr * 0.045
        for k, ang in enumerate((28, 0, -28)):
            a = math.radians(ang)
            L = er * (0.95 - 0.12 * abs(k - 1))
            pts = []
            for t in (0.0, 0.35, 0.7, 1.0):
                px = xo + x * L * t * math.cos(a)
                pz = zo + L * t * math.sin(a) - 0.18 * er * (t ** 2) * (1 if ang >= 0 else -1) * 0.0
                pts.append((px, _skin_y(hr, hc, px, pz), pz))
            _ribbon(R, f'crowfoot.{s}{k}', pts, 0.0034 * level, mat)
        pts = []
        for t in (0.0, 0.25, 0.5, 0.75, 1.0):
            px = x * (0.205 + 0.15 * t + 0.05 * math.sin(math.pi * t)) * hr
            pz = hc.z - (0.215 + 0.255 * t) * hr
            pts.append((px, _skin_y(hr, hc, px, pz), pz))
        _ribbon(R, f'smileline.{s}', pts, 0.0058 * level, mat)


def build_face(R, P, hc, hr, skin, hairm):
    er = hr * 0.215 * P.get('eye_scale', 1.0)       # raio-base do olho
    A, B = er * 1.32, er * 0.80                   # meia-largura / meia-altura da ABERTURA da pálpebra (olho amendoado)
    iris_m = M(P.get('iris', '#5a3320'), 0.2)
    eye_white = M('#fbf5ea', 0.3)
    pupil_m = M('#140b08', 0.15)
    glint_m = M('#ffffff', 0.1)
    lid_m = M(P['skin'], 0.5, sss=0.15)
    blush_m = M(P.get('blush', '#eba993'), 0.6)
    lash_m = M(P.get('lash', '#1e1410'), 0.5)
    crease_m = M(P.get('crease', '#c98f72'), 0.6)
    import math

    def plate_y(cyp, dx_, dz_):
        k = 1 - (dx_ / (er * 1.95)) ** 2 - (dz_ / (er * 1.55)) ** 2
        return cyp - er * 0.40 * P.get('plate_k', 1.0) * math.sqrt(max(k, 0.0))

    eyes, irises, pupils, glints, g2, lids, lashes, brows = {}, {}, {}, {}, {}, {}, {}, {}
    for s, x in (('L', 1), ('R', -1)):
        ex, ey, ez = x * hr * 0.40, -hr * 0.86, hc.z + hr * 0.04
        cyp = ey - er * 0.15
        # olho (atrás da pálpebra): esclera + íris grande (parcialmente coberta pelas pálpebras) + pupila + brilhos
        eyes[s] = R.ell(f'eye.{s}', (ex, ey + er * 0.05, ez), (er * 1.45, er * 0.55, er * 1.05), eye_white, 'head')
        irises[s] = R.ell(f'iris.{s}', (ex, ey - er * 0.40, ez - er * 0.02), (er * 0.72, er * 0.30, er * 0.86), iris_m, 'head')
        pupils[s] = R.ell(f'pupil.{s}', (ex, ey - er * 0.54, ez - er * 0.02), (er * 0.33, er * 0.22, er * 0.40), pupil_m, 'head')
        glints[s] = R.ell(f'glint.{s}', (ex + x * er * 0.20, ey - er * 0.64, ez + er * 0.30), (er * 0.20, er * 0.10, er * 0.22), glint_m, 'head')
        g2[s] = R.ell(f'glint2.{s}', (ex - x * er * 0.30, ey - er * 0.62, ez - er * 0.30), (er * 0.08, er * 0.06, er * 0.08), glint_m, 'head')
        # placa da pálpebra: malha em anel (do contorno amendoado até a borda externa) + parede interna de espessura
        pl = _lid_plate(f'lidplate.{s}', ex, cyp, ez, er, A, B, plate_y, lid_m)
        R.bind(pl, 'head')
        # pálpebra móvel (disco de pele) que fecha o olho; em repouso fica escondida atrás da placa
        lids[s] = R.ell(f'lid.{s}', (ex, cyp + er * 1.25, ez), (A * 1.10, er * 0.30, B * 1.10), lid_m, 'head')
        # cílios superiores (grossos) ao longo da borda de cima; fecham em arco ao piscar
        th = [math.pi * i / 24 for i in range(25)]
        up = [(ex + A * math.cos(t), plate_y(cyp, A * math.cos(t), B * math.sin(t)) - 0.0012, ez + B * math.sin(t)) for t in th]
        # 2026-12-01 (pedido do Tulio: "cílios muito grandes"): raio 0,0042 → 0,0026 (por personagem: lash_r)
        la = R.tube(f'lash.{s}', up, P.get('lash_r', 0.0026), lash_m, 'head', res=6)
        lashes[s] = (la, ex, ez)
        # linha da pálpebra inferior (sutil)
        low = [(ex + A * math.cos(t), plate_y(cyp, A * math.cos(t), -B * math.sin(t)) - 0.001, ez - B * math.sin(t)) for t in th]
        if P.get('lowerlid', True):
            R.tube(f'lowerlid.{s}', low, 0.0016, crease_m, 'head', res=6)
        brows[s] = R.ell(f'brow.{s}', (ex, -hr * 0.925, ez + er * 1.98), (er * 1.38, er * 0.34, er * 0.32), (M(P['brow_col'], 0.6) if 'brow_col' in P else hairm), 'head',
                         rot=(0, x * (-P.get('brow', 0.0)) * 0.01745, 0))
        if P.get('brow_arch'):
            ar = P['brow_arch']
            for vv in brows[s].data.vertices:
                lx = vv.co.x * (1 if s == 'L' else -1)         # + = lado de fora
                vv.co.z = vv.co.z * (1.0 - 0.45 * max(0.0, lx) ** 2) + ar * (1.0 - vv.co.x ** 2) * 0.55 - ar * 0.30 * max(0.0, lx) ** 2
                vv.co.y *= 1.0 - 0.3 * abs(vv.co.x) ** 3
        R.ell(f'cheek.{s}', (x * hr * 0.66, -hr * 0.80, hc.z - hr * 0.26), (hr * 0.11 * P.get('cheek_scale', 1.0), hr * 0.035, hr * 0.07 * P.get('cheek_scale', 1.0)), blush_m, 'head')
        R.ell(f'ear.{s}', (x * hr * 1.0, 0, hc.z - hr * 0.02), (hr * 0.1, hr * 0.2, hr * 0.28), skin, 'head')
    # nariz suave: um único relevo (ponte + ponta + asas) que se funde à pele, sem peças separadas
    nose = _nose_patch('nose', hc, hr, skin, ns=P.get('nose_scale', 1.0))
    R.bind(nose, 'head')
    for x in (1, -1):
        _ns = P.get('nose_scale', 1.0)
        R.ell(f'nostril.{x}', (x * hr * 0.036 * _ns, -hr * (0.995 + 0.010 * _ns), hc.z - hr * (0.262 + 0.008 * (1 - _ns))), (hr * 0.019 * _ns, hr * 0.011 * _ns, hr * 0.012 * _ns), M('#6e4636', 0.6), 'head')

    if P.get('wrinkles'):
        _wrinkles(R, P, hc, hr, er, crease_m, float(P['wrinkles']))

    # ----- chaves: olhos / íris / pupilas / brilhos -----
    for s, o in eyes.items():
        add_keys(o, {
            'blink': lambda v: V((v.x, v.y, v.z * 0.04)),
            'blink' + s: lambda v: V((v.x, v.y, v.z * 0.04)),
            'squint': lambda v: V((v.x, v.y, v.z * 0.55 - 0.3)),
            'wide': lambda v: V((v.x * 1.05, v.y, v.z * 1.12))})
    dx = er * 0.30
    for grp in (irises, pupils, glints, g2):
        for s, o in grp.items():
            sx, sy, sz = o.scale
            add_keys(o, {
                'blink': lambda v: V((v.x, v.y, v.z * 0.04)),
                'blink' + s: lambda v: V((v.x, v.y, v.z * 0.04)),
                'squint': lambda v: V((v.x, v.y, v.z * 0.55 - 0.18)),
                'lookLeft': lambda v, sx=sx: V((v.x + dx / sx, v.y, v.z)),
                'lookRight': lambda v, sx=sx: V((v.x - dx / sx, v.y, v.z)),
                'lookUp': lambda v, sz=sz: V((v.x, v.y, v.z + dx * 0.8 / sz)),
                'lookDown': lambda v, sz=sz: V((v.x, v.y, v.z - dx * 0.8 / sz))})
    # pálpebra móvel: pisca = vem para a frente e cobre a abertura; squint = cobre a metade de cima
    for s, o in lids.items():
        sy, sz = o.scale.y, o.scale.z
        fwd = -1.25 * er / sy
        add_keys(o, {
            'blink': lambda v, f=fwd: V((v.x, v.y + f, v.z)),
            'blink' + s: lambda v, f=fwd: V((v.x, v.y + f, v.z)),
            'squint': lambda v, f=fwd, sz=sz: V((v.x, v.y + f, v.z * 0.7 + 0.95 * B / sz)),
            'wide': lambda v: V(v)})
    # cílios: arco fechado ao piscar (acompanham a pálpebra)
    for s, (la, ex, ez) in lashes.items():
        def zu_of(v, ex=ex):
            xx = max(-1.0, min(1.0, (v.x - ex) / A))
            return B * math.sqrt(max(0.0, 1 - xx * xx))

        def closed(v, f=zu_of):
            return V((v.x, v.y - er * 0.05, v.z - 1.25 * f(v)))

        def half(v, f=zu_of):
            return V((v.x, v.y, v.z - 0.55 * f(v)))
        add_keys(la, {'blink': closed, 'blink' + s: closed, 'squint': half})
    # sobrancelhas
    for s, o in brows.items():
        sx, sy, sz = o.scale
        inner = -1 if s == 'L' else 1
        up, c = er * 0.9, er * 0.85
        add_keys(o, {
            'browUp': lambda v, sz=sz, up=up: V((v.x, v.y, v.z + up / sz)),
            'browDown': lambda v, sz=sz, up=up: V((v.x, v.y, v.z - up * 0.8 / sz)),
            'browAngry': lambda v, sz=sz, c=c, i=inner: V((v.x, v.y, v.z - (c / sz) * v.x * i - c * 0.35 / sz)),
            'browSad': lambda v, sz=sz, c=c, i=inner: V((v.x, v.y, v.z + (c / sz) * v.x * i + c * 0.55 / sz))})
    for p in R.parts:
        if p.name.startswith('cheek.'):
            sx, sy, sz = p.scale
            add_keys(p, {'cheeks': lambda v, sz=sz: V((v.x * 1.15, v.y * 1.3, v.z * 1.2 + 0.015 / sz))})

    # ----- boca: lábios com volume (superior fino, inferior cheio), linha de junção escura, covinhas e boca aberta -----
    cx = 0.0
    ysk = -hr * 0.95                                  # superfície da pele na altura da boca
    cz = hc.z - hr * 0.50
    mw, md = hr * P.get('mouth_w', 0.30), P['smile']
    zr = cz - md * 0.2
    mkeys = {
        'smile': lambda v: V((cx + (v.x - cx) * 1.15, v.y, zr + (v.z - zr) * 1.5 - md * 0.15)),
        'frown': lambda v: V((cx + (v.x - cx) * 0.9, v.y, zr - (v.z - zr) * 1.2 - md * 0.3)),
        'small': lambda v: V((cx + (v.x - cx) * 0.5, v.y, zr + (v.z - zr) * 0.4)),
        'flat': lambda v: V((cx + (v.x - cx) * 0.85, v.y, zr + (v.z - zr) * 0.1)),
        'oh': lambda v: V((cx + (v.x - cx) * 0.45, v.y, zr + (v.z - zr) * 0.3)),
        # "E/I" (2026-12-01): boca esticada para os lados MAS mantendo a curva do sorriso (antes achatava numa barra = careta)
        'ee': lambda v: V((cx + (v.x - cx) * EE_W, v.y, zr + (v.z - zr) * P.get('ee_curve', EE_CURVE) - md * 0.05))}
    orx, orz = hr * 0.27, hr * 0.17
    # deslocamento vertical dos lábios ao abrir (peso 1) e alargamento
    open_dz = {'open': 1.0, 'openSmall': 0.5, 'openWide': 1.35, 'oh': 0.8, 'ee': EE_OPEN}
    lip_up_m = M(P.get('lip_up', '#c98672'), 0.45)
    lip_lo_m = M(P.get('lip_lo', '#d4927e'), 0.4)
    # linha de junção (escura), um pouco enterrada entre os lábios
    pts_line = [(cx + (-1 + 2 * i / 24) * mw, ysk - hr * 0.002, _z0(cz, md, -1 + 2 * i / 24)) for i in range(25)]
    mouth = R.tube('mouth', pts_line, P.get('mouth_r', 0.0030), M(P.get('lipline', '#7d3a30'), 0.5), 'head', res=6)
    add_keys(mouth, dict(mkeys, **{k: (lambda v: V((v.x, v.y + 0.02, v.z))) for k in open_dz if k not in mkeys}))
    up = _lip_mesh('lip_upper', cx, cz, md, mw, ysk, True, hr * 0.040 * P.get('lip_scale', 1.0), 0.0040 * P.get('lip_scale', 1.0), lip_up_m, ext=0.97)
    lo = _lip_mesh('lip_lower', cx, cz, md, mw, ysk, False, hr * 0.062 * P.get('lip_scale', 1.0), 0.0048 * P.get('lip_scale', 1.0), lip_lo_m, ext=0.88)
    R.bind(up, 'head')
    R.bind(lo, 'head')
    fz_open = {'open': 1.0, 'openSmall': 0.5, 'openWide': 1.35, 'oh': 0.85, 'ee': EE_OPEN}
    for obj, sgn, ext in ((up, 1.0, 0.97), (lo, -1.0, 0.88)):
        keys = {}
        for k in list(mkeys) + list(fz_open):
            def f(v, k=k, sgn=sgn, ext=ext):
                te = (v.x - cx) / mw / ext
                z0 = _z0(cz, md, te)                              # junção original sob este ponto
                base = mkeys.get(k)
                jx, jz = (base(V((v.x, v.y, z0))).x, base(V((v.x, v.y, z0))).z) if base else (v.x, z0)
                thick = v.z - z0                                  # espessura do lábio nesse ponto (preservada)
                if k == 'oh':                                     # "O": os lábios formam um anel fechado em volta da abertura
                    import math as _m
                    tt = max(-1.0, min(1.0, te))
                    rz = orz * fz_open['oh']
                    jz_ring = (cz - md * 0.55) + (rz if sgn > 0 else -rz) * _m.sqrt(max(0.0, 1 - tt * tt))
                    return V((cx + tt * orx * 0.42, v.y - 0.0025 * (1 - abs(tt)), jz_ring + thick * 0.9))
                if k in fz_open and sgn > 0 and UPPER_ARCH:
                    # 2026-12-01 (Tulio: "lábio superior côncavo pra cima, estranho"): com a boca aberta o lábio de cima
                    # faz um ARCO por cima da abertura (cantos parados, meio na borda de cima da boca), não mais o "U" do sorriso.
                    import math as _m
                    tt = max(-1.0, min(1.0, te))
                    zc = _z0(cz, md, 1.0)
                    if base:
                        zc = base(V((cx + mw, v.y, zc))).z
                    ztop = (cz - md * 0.55) + orz * fz_open[k]
                    zc -= UPPER_DROP * orz * fz_open[k]           # cantos um pouco abaixo do meio = arco suave "∩"
                    jz = zc + (ztop - zc) * _m.sqrt(max(0.0, 1 - tt * tt)) ** UPPER_ARCH
                elif k in fz_open:                                # abre: lábio superior sobe, inferior desce até a borda da boca aberta
                    top, bot = 0.45 * md + orz * fz_open[k], -0.45 * md + orz * fz_open[k]
                    jz += top if sgn > 0 else -bot
                return V((jx, v.y, jz + thick))
            keys[k] = f
        add_keys(obj, keys)
    # covinhas: parênteses curtos ao lado dos cantos + pequena depressão; seguem as expressões da boca
    if P.get('dimples', True):
        dm_m = M(P.get('crease', '#c98f72'), 0.6)
        for x in (1, -1):
            xc = cx + x * mw * 1.10
            zc = _z0(cz, md, 1.0) + 0.0015
            R_ = hr * 0.075
            pts = []
            for a in (-52, -26, 0, 26, 52):
                aa = math.radians(a)
                px = xc + x * R_ * (0.45 + 0.55 * math.cos(aa)) * 0.55
                pz = zc + R_ * math.sin(aa)
                pts.append((px, ysk, pz))
            rib = _ribbon(R, f'dimple.{x}', pts, 0.0036, dm_m)
            add_keys(rib, {k: v_ for k, v_ in mkeys.items() if k in ('smile', 'frown', 'small', 'flat', 'oh', 'ee')})
    mc = (cx, ysk, cz - md * 0.55)
    keys_open = {'open': (1.0, 1.0), 'openSmall': (0.55, 0.5), 'openWide': (1.12, 1.35),
                 'oh': (0.42, 0.85), 'ee': (EE_W * 0.96 * P.get('ee_hole_w', 1.0), EE_HOLE)}   # ee_hole_w < 1 para boca pequena e muito curva (Pipo)
    tiny = lambda v: V((v.x * 0.001, v.y * 0.001, v.z * 0.001))
    mo = R.ell('mouth_open', (mc[0], ysk + 0.010, mc[2]), (orx, 0.012, orz), M('#3e1010', 0.4), 'head')
    add_keys(mo, {k: _follow(mo, mc, fx, fz) for k, (fx, fz) in keys_open.items()}, base_fn=tiny)
    teeth = R.ell('mouth_teeth', (mc[0], ysk + 0.0015, mc[2] + orz * 0.60), (orx * 0.72, 0.005, orz * 0.24), M('#fffaf0', 0.3), 'head')
    add_keys(teeth, {k: _follow(teeth, mc, fx, fz) for k, (fx, fz) in keys_open.items()}, base_fn=tiny)
    tongue = R.ell('mouth_tongue', (mc[0], ysk + 0.004, mc[2] - orz * 0.45), (orx * 0.58, 0.007, orz * 0.38), M('#e8788a', 0.5), 'head')
    add_keys(tongue, {k: _follow(tongue, mc, fx, fz) for k, (fx, fz) in keys_open.items()}, base_fn=tiny)
    return mo
