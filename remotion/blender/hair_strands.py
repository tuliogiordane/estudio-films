"""Cabelo em mechas (estilo "massinha"): base lisa + mechas afuniladas que seguem o couro cabeludo.
Cada mecha é definida por pontos (azimute φ°, elevação θ°, altura h) ao redor da cabeça (φ=0 frente, + = esquerda do personagem,
θ=90 topo) e vira uma malha com seção achatada e ponta fina. Uso: humans_v2 chama build_hair() quando hair_style == 'strands'.
"""
import bpy, bmesh, math
from mathutils import Vector as V
from lib import M


SEG = 12                        # lados da seção da mecha (12 = arredondada)
HEAD_R = (1.0, 0.95, 1.025)      # semi-eixos da cabeça (em hr)
HEAD_N = 3.4                     # expoente do superelipsoide (caixa arredondada)


def _pos(hc, hr, phi, theta, lift):
    p, t = math.radians(phi), math.radians(theta)
    d = (math.sin(p) * math.cos(t), -math.cos(p) * math.cos(t), math.sin(t))
    s = sum((abs(d[i]) / HEAD_R[i]) ** HEAD_N for i in range(3)) ** (-1.0 / HEAD_N)
    k = (1.0 + lift) * hr
    return V((d[0] * s * k, d[1] * s * k, hc.z + d[2] * s * k))


HL_SHIFT = 0.0
SIDE_DROP = 0.0


def _hairline(phi):
    """Elevação mínima (°) da base do cabelo para cada azimute: testa alta, laterais acima da orelha, nuca baixa."""
    a = abs(((phi + 180) % 360) - 180)
    pts = [(0, 43 + HL_SHIFT), (40, 40 + HL_SHIFT), (85, 24 + HL_SHIFT * 0.4 + SIDE_DROP), (125, 2 + SIDE_DROP * 0.5), (180, -22)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if a <= x1:
            t = (a - x0) / (x1 - x0)
            t = t * t * (3 - 2 * t)
            return y0 + (y1 - y0) * t
    return pts[-1][1]


def _base_shell(hc, hr, mat, name='hair_base', n=72, rows=14, lift=0.012):
    bm = bmesh.new()
    cols = []
    for i in range(n):
        phi = 360.0 * i / n
        t0 = _hairline(phi)
        col = []
        for j in range(rows):
            th = t0 + (88.5 - t0) * j / (rows - 1)
            col.append(bm.verts.new(_pos(hc, hr, phi, th, lift * (0.12 + 0.88 * (j / (rows - 1)) ** 0.8))))
        cols.append(col)
    pole = bm.verts.new(_pos(hc, hr, 0, 90, lift))
    for i in range(n):
        k = (i + 1) % n
        for j in range(rows - 1):
            bm.faces.new((cols[i][j], cols[k][j], cols[k][j + 1], cols[i][j + 1]))
        bm.faces.new((cols[i][rows - 1], cols[k][rows - 1], pole))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _catmull(pts, n=16):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for s in range(n):
            t = s / n
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(pts[-1])
    return out


def _lock_mesh(bm, center, pts, hr, w0, thick=0.55, taper=1.5):
    """Varre uma seção elíptica ao longo da curva; largura w0 (em hr) cai até a ponta."""
    path = _catmull(pts)
    rings = []
    m = len(path)
    for i, P_ in enumerate(path):
        t = i / (m - 1)
        T = (path[min(i + 1, m - 1)] - path[max(i - 1, 0)]).normalized()
        N0 = (P_ - center).normalized()
        B = T.cross(N0)
        if B.length < 1e-6:
            B = V((1, 0, 0))
        B.normalize()
        N = B.cross(T).normalized()
        root = 0.22 + 0.78 * min(1.0, t / 0.25)           # raiz fina (some dentro da base), engrossa até ~25%
        w = w0 * hr * 0.5 * (max(0.0, 1 - t ** taper) ** 0.8) * (0.85 + 0.15 * math.sin(t * math.pi)) * root + 0.0006
        th = w * thick
        ring = []
        for k in range(SEG):
            a = 2 * math.pi * k / SEG
            ring.append(bm.verts.new(P_ + B * math.cos(a) * w + N * math.sin(a) * th))
        rings.append(ring)
    for i in range(m - 1):
        for k in range(SEG):
            kk = (k + 1) % SEG
            try:
                bm.faces.new((rings[i][k], rings[i][kk], rings[i + 1][kk], rings[i + 1][k]))
            except ValueError:
                pass
    try:
        bm.faces.new(rings[0])                       # fecha a raiz da mecha (sem 'buraco' hexagonal)
        bm.faces.new(rings[-1])
    except ValueError:
        pass


# (largura, material, [(φ, θ, altura), ...])
LOCKS = [
    # franja varrida sobre a testa
    (0.17, 0, [(-5, 84, 0.00), (0, 70, 0.07), (10, 54, 0.10), (26, 42, 0.07)]),
    (0.16, 1, [(-22, 82, 0.00), (-14, 67, 0.08), (-1, 53, 0.11), (14, 43, 0.07)]),
    (0.15, 2, [(10, 80, 0.00), (20, 64, 0.08), (33, 50, 0.10), (50, 40, 0.06)]),
    (0.16, 0, [(-38, 76, 0.00), (-30, 62, 0.08), (-19, 50, 0.10), (-6, 42, 0.06)]),
    (0.15, 1, [(-58, 68, 0.00), (-50, 56, 0.07), (-41, 46, 0.08), (-33, 40, 0.05)]),
    (0.15, 2, [(32, 72, 0.00), (44, 60, 0.07), (57, 48, 0.08), (70, 40, 0.05)]),
    (0.17, 2, [(-12, 78, 0.00), (-6, 62, 0.06), (4, 48, 0.07), (16, 38, 0.04)]),
    (0.15, 0, [(18, 74, 0.00), (26, 60, 0.06), (38, 48, 0.07), (54, 38, 0.04)]),
    # topete / volume em cima
    (0.20, 0, [(0, 88, 0.00), (0, 82, 0.14), (-12, 74, 0.24), (-30, 68, 0.21)]),
    (0.19, 1, [(-30, 84, 0.00), (-28, 79, 0.13), (-40, 72, 0.20), (-62, 66, 0.15)]),
    (0.19, 2, [(30, 84, 0.00), (34, 79, 0.14), (46, 72, 0.20), (70, 64, 0.14)]),
    (0.18, 0, [(16, 86, 0.00), (18, 80, 0.16), (8, 74, 0.27), (-8, 70, 0.24)]),
    (0.17, 1, [(-12, 90, 0.00), (-14, 84, 0.12), (-26, 78, 0.19), (-46, 72, 0.14)]),
    # laterais (curtas, coladas)
    (0.17, 0, [(78, 58, 0.00), (84, 48, 0.03), (92, 38, 0.04), (100, 28, 0.03)]),
    (0.17, 1, [(-78, 58, 0.00), (-84, 48, 0.03), (-92, 38, 0.04), (-100, 28, 0.03)]),
    (0.15, 2, [(96, 44, 0.00), (102, 36, 0.03), (108, 28, 0.03), (114, 6, 0.02)]),
    (0.15, 2, [(-96, 44, 0.00), (-102, 36, 0.03), (-108, 28, 0.03), (-114, 6, 0.02)]),
    # nuca
    (0.22, 0, [(180, 62, 0.00), (180, 46, 0.03), (180, 30, 0.03), (180, -12, 0.02)]),
    (0.20, 1, [(150, 64, 0.00), (152, 48, 0.03), (156, 34, 0.03), (160, -8, 0.02)]),
    (0.20, 1, [(-150, 64, 0.00), (-152, 48, 0.03), (-156, 34, 0.03), (-160, -8, 0.02)]),
    (0.20, 2, [(120, 66, 0.00), (124, 52, 0.03), (130, 38, 0.03), (136, -4, 0.02)]),
    (0.20, 2, [(-120, 66, 0.00), (-124, 52, 0.03), (-130, 38, 0.03), (-136, -4, 0.02)]),
]


NENA_LOCKS = [
    # ondas da franja varrendo a testa a partir da risca lateral (φ ≈ 25°)
    (0.20, 0, [(20, 86, 0.00), (8, 70, 0.07), (-12, 55, 0.10), (-35, 44, 0.07), (-60, 40, 0.04)]),
    (0.19, 1, [(30, 82, 0.00), (18, 66, 0.08), (0, 52, 0.11), (-22, 43, 0.07), (-48, 38, 0.04)]),
    (0.18, 2, [(40, 76, 0.00), (30, 62, 0.08), (12, 50, 0.10), (-8, 42, 0.06)]),
    (0.18, 0, [(5, 88, 0.00), (-5, 76, 0.09), (-22, 64, 0.12), (-44, 54, 0.09), (-70, 46, 0.05)]),
    (0.17, 1, [(50, 70, 0.00), (60, 58, 0.07), (75, 48, 0.07), (90, 40, 0.04)]),
    (0.17, 2, [(-60, 66, 0.00), (-72, 56, 0.07), (-88, 46, 0.07), (-100, 36, 0.04)]),
    # volume no topo, penteado para trás em direção ao coque
    (0.20, 0, [(0, 90, 0.00), (-20, 86, 0.10), (-60, 80, 0.14), (-110, 72, 0.10)]),
    (0.19, 1, [(20, 88, 0.00), (40, 84, 0.11), (80, 78, 0.14), (120, 70, 0.10)]),
    (0.19, 2, [(-15, 88, 0.00), (-40, 84, 0.10), (-80, 76, 0.14), (-130, 68, 0.10)]),
    # laterais curtas coladas
    (0.17, 0, [(78, 58, 0.00), (84, 48, 0.03), (92, 38, 0.04), (100, 28, 0.03)]),
    (0.17, 1, [(-78, 58, 0.00), (-84, 48, 0.03), (-92, 38, 0.04), (-100, 28, 0.03)]),
    (0.15, 2, [(96, 44, 0.00), (102, 36, 0.03), (108, 28, 0.03), (114, 20, 0.02)]),
    (0.15, 2, [(-96, 44, 0.00), (-102, 36, 0.03), (-108, 28, 0.03), (-114, 20, 0.02)]),
    # nuca subindo até o coque
    (0.20, 1, [(150, 14, 0.00), (160, 30, 0.03), (172, 46, 0.04), (180, 60, 0.05)]),
    (0.20, 1, [(-150, 14, 0.00), (-160, 30, 0.03), (-172, 46, 0.04), (-180, 60, 0.05)]),
    (0.22, 0, [(180, 6, 0.00), (180, 24, 0.03), (180, 42, 0.04), (180, 58, 0.05)]),
]


def build_hair(R, P, hc, hr, hairm, locks=None, tops=(8, 12), bun=None, wscale=1.9, base_lift=0.012, thick=0.7):
    locks = LOCKS if locks is None else locks
    tones = [hairm, M(P.get('hair2', '#4b3626'), 0.6), M(P.get('hair3', '#5c4430'), 0.55)]
    R.bind(_base_shell(hc, hr, hairm, lift=base_lift), 'head')
    center = V((0, hr * 0.05, hc.z + hr * 0.1))
    for mi in range(3):
        bm = bmesh.new()
        for idx, (w, m, pts) in enumerate(locks):
            if m != mi:
                continue
            lf = 0.70 if tops[0] <= idx <= tops[1] else 1.0
            P2 = [(a, b, c * lf) for (a, b, c) in pts]
            _lock_mesh(bm, center, [_pos(hc, hr, *p) for p in P2], hr, w * wscale, thick=thick)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(f'hair_strands{mi}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(tones[mi])
        o = bpy.data.objects.new(f'hair_strands{mi}', me)
        bpy.context.scene.collection.objects.link(o)
        R.bind(o, 'head')
    if bun:
        # coque atrás: elipsoide + dois anéis de mecha em volta
        bx, by, bz, rr = bun
        R.ell('hair_bun', (bx * hr, by * hr, hc.z + bz * hr), (rr * hr, rr * 0.9 * hr, rr * 0.9 * hr), tones[2], 'head', seg=24)
        for k, dz in enumerate((-0.10, 0.0, 0.10)):
            R.torus(f'hair_bun_wrap{k}', (bx * hr, by * hr - 0.1 * rr * hr, hc.z + (bz + dz) * hr), rr * hr * 0.95, 0.0075, tones[1], 'head',
                    rot=(math.radians(90), 0, 0), scale=(1.0, 1.0, 0.9))


def _nena_locks():
    import math as m
    L = []
    # ondas da franja (varrem a testa da risca à direita para a esquerda do personagem, com ondulação)
    for i, p0 in enumerate(range(34, -50, -9)):
        pts = []
        for k in range(6):
            t = k / 5
            phi = p0 - 62 * t + 7 * m.sin(2 * m.pi * 1.4 * t + i)
            th = 84 - 46 * t
            lift = 0.12 * m.sin(m.pi * min(t * 1.15, 1.0)) + 0.02 * t
            pts.append((phi, th, lift))
        L.append((0.20, i % 3, pts))
    # volume do topo penteado para trás (ondas)
    for i, p0 in enumerate((-40, -22, -6, 10, 26, 42)):
        pts = []
        for k in range(5):
            t = k / 4
            phi = p0 + (1 if i % 2 else -1) * 38 * t + 6 * m.sin(2 * m.pi * 1.2 * t + i)
            th = 88 - 14 * t
            lift = 0.015 + 0.15 * m.sin(m.pi * t * 0.9)
            pts.append((phi, th, lift))
        L.append((0.22, (i + 1) % 3, pts))
    # laterais ondulando para trás, em direção ao coque
    for sg in (1, -1):
        for i, th0 in enumerate((64, 52, 40)):
            pts = []
            for k in range(5):
                t = k / 4
                phi = sg * (72 + 70 * t) + 4 * m.sin(2 * m.pi * 1.5 * t + i)
                th = th0 - 6 * t + 3 * m.sin(m.pi * t)
                lift = 0.004 + 0.035 * m.sin(m.pi * t)
                pts.append((phi, th, lift))
            L.append((0.20, (i + 1) % 3, pts))
    # nuca subindo ao coque
    for ph in (150, 165, 180, -165, -150):
        L.append((0.22, 1 if abs(ph) != 180 else 0, [(ph, 10, 0.0), (ph * 0.99, 28, 0.03), (ph * 0.99, 44, 0.05), (180 if ph > 0 else -180, 58, 0.06)]))
    return L


def build_hair_nena(R, P, hc, hr, hairm):
    global HL_SHIFT, SIDE_DROP
    HL_SHIFT = -6.0                # testa menos alta
    SIDE_DROP = -14.0              # cabelo desce nas têmporas até perto das orelhas
    nl = _nena_locks()
    build_hair(R, P, hc, hr, hairm, locks=nl, tops=(999, 999), bun=(0.0, 1.02, 0.58, 0.46), wscale=2.0, base_lift=0.035, thick=1.0)
    HL_SHIFT = 0.0
    SIDE_DROP = 0.0


def build_hair_pipo(R, P, hc, hr, hairm):
    """Cabelo cacheado de criança: base lisa baixa + cachinhos em espiral espalhados pelo couro cabeludo."""
    import random
    global HL_SHIFT
    HL_SHIFT = 2.0
    tones = [hairm, M(P.get('hair2', '#4a3426'), 0.6), M(P.get('hair3', '#5a4130'), 0.55)]
    R.bind(_base_shell(hc, hr, hairm, lift=0.010), 'head')
    HL_SHIFT = 0.0
    rnd = random.Random(7)
    center = V((0, hr * 0.05, hc.z + hr * 0.1))
    bms = [bmesh.new() for _ in range(3)]

    def basis(p):
        n = (p - center).normalized()
        t = n.cross(V((0, 0, 1)))
        if t.length < 1e-4:
            t = V((1, 0, 0))
        t.normalize()
        return n, t, n.cross(t).normalized()
    spots = []
    for ph in range(-180, 180, 15):
        for th0, jit in ((26, 5), (40, 5), (54, 5), (67, 4), (78, 4), (86, 3)):
            ph_ = ph + rnd.uniform(-5, 5) + (7 if th0 in (40, 67) else 0)
            th_ = th0 + rnd.uniform(-jit, jit)
            if th_ < _hairline(ph_) + 4:
                continue
            spots.append((ph_, th_))
    for i, (ph, th) in enumerate(spots):
        p0 = _pos(hc, hr, ph, th, 0.02)
        n, t, b = basis(p0)
        r = hr * rnd.uniform(0.11, 0.16)
        h = hr * rnd.uniform(0.06, 0.11)
        turns = rnd.uniform(1.5, 2.1)
        sgn = 1 if rnd.random() < 0.5 else -1
        pts = []
        for k in range(14):
            s = k / 13
            ang = 2 * math.pi * turns * s * sgn
            rr = r * (0.30 + 0.70 * math.sin(math.pi * min(1.0, s * 1.05)) ** 0.6)
            pts.append(p0 + n * (h * s * (1.0 - 0.30 * s) + hr * 0.018) + t * (math.cos(ang) - 1.0) * rr + b * math.sin(ang) * rr)
        _lock_mesh(bms[i % 3], center, pts, hr, rnd.uniform(0.17, 0.23), thick=1.0, taper=2.0)
    for mi, bm in enumerate(bms):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(f'hair_curls{mi}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(tones[mi])
        o = bpy.data.objects.new(f'hair_curls{mi}', me)
        bpy.context.scene.collection.objects.link(o)
        R.bind(o, 'head')


def _wave_lock(hc, hr, ph0, th0, dph, dth, amp, waves, lift0, lift1, curl, n=16):
    """Mecha grossa ondulada sobre o couro cabeludo: parte de (ph0, th0), anda (dph, dth), balança de lado (amp, ondas) e enrola na ponta."""
    pts = []
    for k in range(n):
        t = k / (n - 1)
        ph = ph0 + dph * t + amp * math.sin(2 * math.pi * waves * t)
        th = th0 + dth * t + 0.35 * amp * math.sin(2 * math.pi * waves * t + 1.2)
        lift = lift0 + (lift1 - lift0) * math.sin(math.pi * min(1.0, t * 0.9)) + curl * max(0.0, t - 0.72) ** 1.2 * 3.0
        pts.append(_pos(hc, hr, ph, th, lift))
    return pts


def _bob_lock(hc, hr, ph0, th0, ph1, th1, l0, l1, bump=0.0, amp=0.0, waves=1.0, tuck=0.0, n=16):
    """Mecha de 'bob' ondulado: vai de (ph0, th0) a (ph1, th1); afasta-se do couro cabeludo de l0 a l1 (volume que cresce para baixo),
    com lombada 'bump' no meio, balanço lateral 'amp' e ponta que volta para dentro ('tuck' > 0) ou abre (< 0)."""
    pts = []
    for k in range(n):
        t = k / (n - 1)
        s = math.sin(math.pi * t)
        ph = ph0 + (ph1 - ph0) * t + amp * math.sin(2 * math.pi * waves * t) * s
        th = th0 + (th1 - th0) * t
        lift = l0 + (l1 - l0) * (t ** 0.75) + bump * s - tuck * max(0.0, t - 0.8) * 4.0
        pts.append(_pos(hc, hr, ph, th, lift))
    return pts


def _smooth01(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def _bob_shell(hc, hr, mat, VOL=1.0, PART=-32.0, NPH=224, NTH=80, N_CLUMP=15, A=0.13):
    """Cabelo 'bob' como uma casca de massinha: raio = cabeça + volume (lift) que cresce até a altura da orelha e volta para dentro
    na ponta; gomos em S (N_CLUMP em volta) esculpidos por deslocamento; borda de baixo em gomos; frente aberta para o rosto."""
    def clump_u(ph, th):
        fw = 1.0 - _smooth01((abs(ph) - 35.0) / 40.0)               # na frente os gomos deitam na diagonal (franja varrida)
        return ph * N_CLUMP / 360.0 + 0.55 * math.sin(math.radians(th) * 2.6 + math.radians(ph) * 2.0) + fw * (88.0 - th) * 0.018

    def th_bot(ph):
        a = abs(ph)
        fr = 56.0 - 24.0 * _smooth01((ph + 30) / 80.0)          # linha da franja na diagonal: alta na risca, baixa do lado esquerdo dela
        low = -40.0 + 7.0 * math.cos(2 * math.pi * clump_u(ph, -40))   # gomos arredondados na ponta
        k = _smooth01((a - 42.0) / 24.0)
        return fr + (low - fr) * k

    def lift(ph, th, tb):
        a = abs(ph)
        s = (62.0 - th) / 100.0
        L = 0.16 + 0.17 * math.sin(math.pi * max(0.0, min(1.0, s)) * 0.85)
        L += 0.07 * max(0.0, -math.cos(math.radians(ph)))          # mais volume atrás
        L *= 0.55 + 0.45 * _smooth01((a - 30.0) / 50.0) if th < 60 else 1.0   # rente na testa
        d = th - tb                                                 # ponta enrola para dentro
        if d < 14:
            L -= 0.15 * (1 - d / 14.0) ** 2
        # risca: um sulco do topo até a testa
        if th > 52:
            L -= 0.05 * math.exp(-((ph - PART) / 6.0) ** 2) * _smooth01((th - 52) / 20)
        return L * VOL

    global HEAD_N
    _hn = HEAD_N
    HEAD_N = 2.5                                                    # casca mais redonda que a cabeça (sem 'cantos' de caixa)
    bm = bmesh.new()
    grid = []
    for i in range(NPH):
        ph = -180.0 + 360.0 * i / NPH
        tb = th_bot(ph)
        col = []
        for j in range(NTH):
            t = j / (NTH - 1)
            th = tb + (88.0 - tb) * (t ** 0.9)
            u = clump_u(ph, th)
            r = 0.5 + 0.5 * math.cos(2 * math.pi * u)
            fw_ = 1.0 - _smooth01((abs(ph) - 35.0) / 40.0)
            fade = _smooth01((84.0 - th) / 22.0) * (0.35 + 0.65 * _smooth01((th - tb) / 8.0)) * (1.0 - 0.75 * fw_)   # coroa lisa; borda e franja suaves
            disp = A * (r ** 0.6 - 0.55) * fade
            col.append(bm.verts.new(_pos(hc, hr, ph, th, lift(ph, th, tb) + disp)))
        grid.append(col)
    pole = bm.verts.new(_pos(hc, hr, 0, 90, lift(0, 90, -40)))
    HEAD_N = _hn
    for i in range(NPH):
        k = (i + 1) % NPH
        for j in range(NTH - 1):
            bm.faces.new((grid[i][j], grid[k][j], grid[k][j + 1], grid[i][j + 1]))
        bm.faces.new((grid[i][NTH - 1], grid[k][NTH - 1], pole))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new('hair_bob')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new('hair_bob', me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = hr * 0.22
    sol.offset = -1.0
    sol.use_rim = True
    sub = o.modifiers.new('Sub', 'SUBSURF')
    sub.levels = 0                 # janela/GLB: a grade já é densa (subsurf 1 deixava o GLB com 144 mil pontos só no cabelo)
    sub.render_levels = 2
    return o



def build_hair_lupa(R, P, hc, hr, hairm):
    """Cabelo da Lupa (ficha Lupa-model-sheet.png): 'bob' cheio e ondulado até o queixo, orelhas cobertas, risca do lado direito dela
    (φ < 0) com franja grossa varrendo a testa para a esquerda dela; volume grande atrás e nas laterais; mechas grossas de massinha."""
    import random
    global HL_SHIFT, SIDE_DROP
    rnd = random.Random(5)
    VOL = P.get('hair_vol', 1.0)
    HL_SHIFT = -8.0
    SIDE_DROP = -30.0
    tones = [hairm, M(P.get('hair2', '#34364f'), 0.55), M(P.get('hair3', '#3e4160'), 0.5)]
    R.bind(_base_shell(hc, hr, hairm, lift=0.06 * VOL), 'head')
    center = V((0, hr * 0.05, hc.z + hr * 0.1))
    bms = [bmesh.new() for _ in range(3)]
    cnt = [0]

    def add(pts, w, thick=1.0, taper=1.4):
        _lock_mesh(bms[cnt[0] % 3], center, pts, hr, w * (0.85 + 0.25 * VOL), thick=thick, taper=taper)
        cnt[0] += 1

    def L(ph0, th0, ph1, th1, l0, l1, **kw):
        return _bob_lock(hc, hr, ph0, th0, ph1, th1, l0 * VOL, l1 * VOL, **{k: (v * VOL if k in ('bump',) else v) for k, v in kw.items()})

    PART = -32.0
    # casca única do 'bob' (massinha): forma lisa e cheia, com ondas em S esculpidas (gomos que descem do topo) e borda de baixo
    # recortada em gomos arredondados; o rosto fica livre (borda da frente = linha da franja, desce rente às bochechas)
    R.bind(_bob_shell(hc, hr, tones[0], VOL, PART), 'head')
    HL_SHIFT = 0.0
    SIDE_DROP = 0.0
    for mi, bm in enumerate(bms):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(f'hair_lupa{mi}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(tones[mi])
        o = bpy.data.objects.new(f'hair_lupa{mi}', me)
        bpy.context.scene.collection.objects.link(o)
        R.bind(o, 'head')


def build_hair_pipo2(R, P, hc, hr, hairm):
    """Cabelo do Pipo como na ficha: volume grande e bagunçado; mechas grossas e onduladas varrendo a testa, ondas no topo,
    cachos em espiral nas laterais e na nuca, orelhas à mostra."""
    import random
    global HL_SHIFT, SIDE_DROP
    rnd = random.Random(11)
    VOL = P.get('hair_vol', 1.0)
    HL_SHIFT = -2.0
    SIDE_DROP = 2.0
    tones = [hairm, M(P.get('hair2', '#4a3426'), 0.55), M(P.get('hair3', '#5a4130'), 0.5)]
    R.bind(_base_shell(hc, hr, hairm, lift=0.030 + 0.040 * VOL), 'head')
    HL_SHIFT = 0.0
    SIDE_DROP = 0.0
    center = V((0, hr * 0.05, hc.z + hr * 0.1))
    bms = [bmesh.new() for _ in range(3)]
    cnt = [0]

    def add(pts, w, thick=1.0, taper=1.7):
        _lock_mesh(bms[cnt[0] % 3], center, pts, hr, w * (0.9 + 0.35 * VOL), thick=thick * 1.15, taper=taper)

    def wl(*a):
        a = list(a)
        a[5 + 3] = a[8] * VOL          # lift0
        a[9] = a[9] * VOL              # lift1
        a[10] = a[10] * VOL            # curl
        return _wave_lock(*a)
        cnt[0] += 1
    # franja: mechas que partem do alto da cabeça e varrem a testa para o lado esquerdo do personagem, enrolando na ponta
    for i, ph0 in enumerate(range(26, -62, -11)):
        add(wl(hc, hr, ph0 + rnd.uniform(-3, 3), 86 - rnd.uniform(0, 5), -34 + rnd.uniform(-5, 5), -(40 + rnd.uniform(-4, 6)),
                       5.5, 1.1 + 0.2 * (i % 3), 0.07, 0.15, 0.22), rnd.uniform(0.34, 0.42), taper=1.6)
    # ondas do topo (volume): mechas curtas e grossas que se empilham
    for i in range(12):
        ph0 = rnd.uniform(-170, 170)
        add(wl(hc, hr, ph0, 88 - rnd.uniform(0, 8), rnd.uniform(-26, 26), -rnd.uniform(14, 26), 5.0, 1.0, 0.09, 0.19, 0.12), rnd.uniform(0.32, 0.40), taper=1.8)
    # laterais descendo até perto das orelhas, com ondas e pontas enroladas
    for sg in (1, -1):
        for i, th0 in enumerate((66, 54, 43)):
            for ph0 in (sg * 66, sg * 82, sg * 100):
                add(wl(hc, hr, ph0 + rnd.uniform(-4, 4), th0 + rnd.uniform(-3, 3), sg * rnd.uniform(6, 16), -rnd.uniform(12, 20), 4.0, 1.2, 0.06, 0.12, 0.22),
                    rnd.uniform(0.26, 0.32), taper=1.9)
    # franja de contorno: mechas curtas que nascem na borda da base e caem sobre a testa/têmporas, escondendo a linha lisa do couro cabeludo
    for ph0 in range(-100, 101, 8):
        thh = _hairline(ph0) - 2.0                      # elevação da borda da base (já com HL_SHIFT aplicado acima)
        sg = 1 if ph0 >= 0 else -1
        add(wl(hc, hr, ph0 + rnd.uniform(-2, 2), thh + 14 + rnd.uniform(-2, 3), -sg * rnd.uniform(2, 9), -(12 + rnd.uniform(0, 7)), 3.0, 1.0, 0.10, 0.17, 0.30),
            rnd.uniform(0.30, 0.38), taper=1.4)
    # camada externa de volume: mechas largas que se erguem do topo e caem sobre os lados (efeito "bagunçado")
    for i in range(14):
        ph0 = -170 + i * 24.5 + rnd.uniform(-6, 6)
        add(wl(hc, hr, ph0, 86 - rnd.uniform(0, 6), rnd.uniform(-34, 34), -rnd.uniform(18, 34), 6.0, 1.0, 0.17, 0.30, 0.20), rnd.uniform(0.40, 0.50), taper=1.5)
    for i, ph0 in enumerate(range(30, -66, -16)):
        add(wl(hc, hr, ph0 + rnd.uniform(-3, 3), 84, -26 + rnd.uniform(-6, 6), -(30 + rnd.uniform(-4, 6)), 6.5, 1.0 + 0.2 * (i % 2), 0.15, 0.28, 0.28), rnd.uniform(0.44, 0.52), taper=1.5)
    # cachos em espiral (nuca e fundo das laterais)
    for ph in range(100, 262, 17):
        for th0 in (20, 34, 48, 62, 76):
            ph_ = ph + rnd.uniform(-5, 5)
            th_ = th0 + rnd.uniform(-4, 4)
            if th_ < _hairline(ph_) + 4:
                continue
            p0 = _pos(hc, hr, ph_, th_, 0.03)
            n = (p0 - center).normalized()
            t = n.cross(V((0, 0, 1)))
            t = t.normalized() if t.length > 1e-4 else V((1, 0, 0))
            b = n.cross(t).normalized()
            r = hr * rnd.uniform(0.16, 0.23)
            hh = hr * rnd.uniform(0.07, 0.12)
            turns = rnd.uniform(1.5, 2.0)
            sgn = 1 if rnd.random() < 0.5 else -1
            pts = []
            for k in range(14):
                s = k / 13
                ang = 2 * math.pi * turns * s * sgn
                rr = r * (0.30 + 0.70 * math.sin(math.pi * min(1.0, s * 1.05)) ** 0.6)
                pts.append(p0 + n * (hh * s * (1.0 - 0.3 * s) + hr * 0.02) + t * (math.cos(ang) - 1.0) * rr + b * math.sin(ang) * rr)
            add(pts, rnd.uniform(0.22, 0.28), taper=2.0)
    for mi, bm in enumerate(bms):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(f'hair_pipo{mi}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(tones[mi])
        o = bpy.data.objects.new(f'hair_pipo{mi}', me)
        bpy.context.scene.collection.objects.link(o)
        R.bind(o, 'head')
