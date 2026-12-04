"""Jaleco da Lupa (ficha Films/Lupa-model-sheet.png): peça única até o meio da coxa, levemente evasê, aberta em V no peito
(mostra a blusa cinza), lapelas, 3 botões, bolso no peito do lado esquerdo dela, costura nas costas, fenda na frente embaixo,
punhos dobrados nas mangas; cachecol menta em 3 voltas onduladas.
Uso: humans_v2.lupa3_extra chama build_coat(R, P, hc) e build_scarf(R, P)."""
import bpy, bmesh, math
from mathutils import Vector as V
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from lib import M

SE = 2.6            # expoente da superelipse da seção (torso um pouco 'quadrado')


def _sm(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def _bind_like_body(R, o, no_arms=True):
    """Pesos copiados do vértice mais próximo do corpo (como as cascas de roupa de humans_v2)."""
    body = bpy.data.objects['body_skin']
    kd = KDTree(len(body.data.vertices))
    for i, v in enumerate(body.data.vertices):
        kd.insert(v.co, i)
    kd.balance()
    names = {g.index: g.name for g in body.vertex_groups}
    for c in o.users_collection:
        c.objects.unlink(o)
    R.col.objects.link(o)
    for n in names.values():
        if n not in o.vertex_groups:
            o.vertex_groups.new(name=n)
    ARM = ('upperarm', 'forearm', 'hand')
    for v in o.data.vertices:
        co, i, d = kd.find(v.co)
        tot = 0.0
        for g in body.data.vertices[i].groups:
            nm = names[g.group]
            if no_arms and nm.startswith(ARM):
                continue                     # o jaleco não segue o braço (senão rasga em 'leque' ao levantar o braço)
            o.vertex_groups[nm].add([v.index], g.weight, 'REPLACE')
            tot += g.weight
        if no_arms and tot < 0.5:
            o.vertex_groups['spine'].add([v.index], 1.0 - tot, 'ADD')
    o.parent = R.arm
    md = o.modifiers.new('Armature', 'ARMATURE')
    md.object = R.arm
    R.parts.append(o)
    return o


def _profile(P):
    """Chaves (z, rx, ry, cy) da seção do jaleco, de cima (gola) para baixo (barra)."""
    H, sz, sw, tr, hw = P['H'], P['sz'], P['sw'], P['tr'], P['hw']
    o = 0.030
    hem = P.get('coat_hem', H - 0.22)
    return [
        (sz + 0.024, 0.064, 0.060, 0.004),
        (sz + 0.004, 0.130, 0.082, 0.002),
        (sz - 0.040, sw + 0.026, tr * 0.95 + o - 0.012, 0.0),
        (sz - 0.130, sw * 0.86 + o, tr * 0.98 + o, -0.004),
        (H + 0.160, sw * 0.70 + o + 0.006, tr * 0.88 + o, -0.002),
        (H + 0.000, hw * 1.5 + o + 0.012, tr * 0.95 + o, 0.0),
        (H - 0.100, hw * 1.5 + o + 0.026, tr * 0.95 + o + 0.008, 0.0),
        (hem, hw * 1.5 + o + 0.036, tr * 0.95 + o + 0.014, 0.0),
    ]


def _sect(prof, z):
    """rx, ry, cy interpolados (suave) para a altura z."""
    for (z0, a0, b0, c0), (z1, a1, b1, c1) in zip(prof, prof[1:]):
        if z1 <= z <= z0:
            t = _sm((z0 - z) / (z0 - z1))
            return a0 + (a1 - a0) * t, b0 + (b1 - b0) * t, c0 + (c1 - c0) * t
    z0, a0, b0, c0 = prof[-1] if z < prof[-1][0] else prof[0]
    return a0, b0, c0


def _pt(prof, z, a_deg, d=0.0):
    """Ponto da superfície do jaleco na altura z e ângulo a (0 = frente, +90 = esquerda dela = +x), afastado d para fora."""
    rx, ry, cy = _sect(prof, z)
    a = math.radians(a_deg)
    s, c = math.sin(a), math.cos(a)
    x = (rx + d) * math.copysign(abs(s) ** (2.0 / SE), s)
    y = -(ry + d) * math.copysign(abs(c) ** (2.0 / SE), c) + cy
    return V((x, y, z))


def build_coat(R, P, hc):
    H, sz, sw, ua, fa = P['H'], P['sz'], P['sw'], P['ua'], P['fa']
    coat_m = M(P.get('coat', '#ecebe6'), 0.85)
    coat_dk = M(P.get('coat_dk', '#d8d6cf'), 0.85)
    prof = _profile(P)
    ztop, zhem = prof[0][0], prof[-1][0]
    zV = sz - 0.22                         # fundo do decote em V (1º botão)
    zS = H - 0.03                          # começo da fenda da frente

    def open_ang(z):
        if z > zV:
            u = (z - zV) / (ztop - zV)
            return 31.0 * u ** 0.85        # decote em V
        if z < zS:
            return 2.5 + 5.0 * (zS - z) / (zS - zhem)
        return 0.0

    # ---------- corpo do jaleco: grade (altura × volta), sem as faces da abertura ----------
    NA, NZ = 120, 70
    zs = [ztop + (zhem - ztop) * (j / (NZ - 1)) ** 1.0 for j in range(NZ)]
    # para seguir o corpo sem atravessar: empurra para fora quem ficou perto demais da pele (só no tronco, não nos braços)
    body = bpy.data.objects['body_skin']
    bmb = bmesh.new()
    bmb.from_mesh(body.data)
    tree = BVHTree.FromBMesh(bmb)
    bmb.free()
    bm = bmesh.new()
    grid = []
    for j, z in enumerate(zs):
        row = []
        oa = open_ang(z)
        for i in range(NA + 1):                       # faixa aberta: de +oa (borda esquerda dela) dando a volta até -oa
            a = oa + (360.0 - 2 * oa) * i / NA
            a = a - 360.0 if a > 180.0 else a
            p = _pt(prof, z, a)
            if abs(p.x) < sw * 0.72 and z > H - 0.02:
                loc, nrm, idx, dist = tree.find_nearest(p)
                if loc is not None:
                    gap = (p - loc).dot(nrm)
                    if gap < 0.027:
                        p = p + nrm * (0.027 - gap)
            row.append(bm.verts.new(p))
        grid.append(row)
    for j in range(NZ - 1):
        for i in range(NA):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:                     # normais para fora
        if f.normal.dot(f.calc_center_median() - V((0, 0, f.calc_center_median().z))) < 0:
            f.normal_flip()
    me = bpy.data.meshes.new('coat')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(coat_m)
    for p_ in me.polygons:
        p_.use_smooth = True
    coat = bpy.data.objects.new('coat', me)
    bpy.context.scene.collection.objects.link(coat)
    bpy.context.view_layer.objects.active = coat
    sol = coat.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = 0.008
    sol.offset = -1.0
    sub = coat.modifiers.new('Sub', 'SUBSURF')
    sub.levels = 0                 # janela/GLB leve; render continua suavizado
    sub.render_levels = 2
    # superfície real (já empurrada para fora do corpo) para assentar lapela, botões e bolso
    bmc = bmesh.new()
    bmc.from_mesh(coat.data)
    ctree = BVHTree.FromBMesh(bmc)
    bmc.free()

    def surf(z, a, d=0.0):
        o_ = _pt(prof, z, a, 0.30)
        _, _, cy = _sect(prof, z)
        dr = (V((0.0, cy, z)) - o_).normalized()
        hit, nrm, _, _ = ctree.ray_cast(o_, dr, 0.6)
        if hit is None:
            return _pt(prof, z, a, d)
        if nrm.dot(dr) > 0:
            nrm = -nrm
        return hit + nrm * d

    _bind_like_body(R, coat)

    # ---------- lapelas: tiras deitadas sobre o peito ao longo do V, mais largas no meio, com recorte perto da gola ----------
    for sg in (1, -1):
        bm = bmesh.new()
        m, n = 26, 7
        rows = []
        for jj in range(m):
            u = jj / (m - 1)
            z = zV + 0.006 + (ztop - 0.012 - zV - 0.006) * u
            a0 = open_ang(z)
            wl = 21.0 * (u ** 0.55) * (1.0 - u ** 5) + 1.0
            if 0.80 < u < 0.90:
                wl *= 0.55                                 # recorte (notch) entre lapela e gola
            r = []
            for ii in range(n):
                v_ = ii / (n - 1)
                a = sg * (a0 + 0.4 + wl * v_)
                r.append(bm.verts.new(surf(z, a, 0.0050 + 0.0085 * v_ ** 1.5)))
            rows.append(r)
        for jj in range(m - 1):
            for ii in range(n - 1):
                f = (rows[jj][ii], rows[jj][ii + 1], rows[jj + 1][ii + 1], rows[jj + 1][ii])
                bm.faces.new(f if sg > 0 else f[::-1])
        me = bpy.data.meshes.new(f'lapel.{sg}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(coat_m)
        o = bpy.data.objects.new(f'lapel.{"L" if sg > 0 else "R"}', me)
        bpy.context.scene.collection.objects.link(o)
        so = o.modifiers.new('Solid', 'SOLIDIFY')
        so.thickness = 0.007
        so.offset = 0.0
        sb = o.modifiers.new('Sub', 'SUBSURF')
        sb.levels = 1
        sb.render_levels = 2
        R.bind(o, 'spine')

    # gola atrás (faixa que sobe pela nuca; a frente fica sob o cachecol)
    from humans_v2 import _ring_mesh
    gola = _ring_mesh('coat_collar', 0.0, 0.006, sz + 0.040, 0.078, 0.072, 0.013, coat_m, R.col, flat=1.5)
    R.bind(gola, 'spine')

    # ---------- botões (3), bolso do peito, costura das costas ----------
    btn_m = M(P.get('button', '#d4d0c6'), 0.4)
    for b_i, z in enumerate((zV - 0.012, (zV + H) / 2 - 0.004, H - 0.012)):
        p = surf(z, 5.0, 0.004)
        R.cyl(f'coat_button{b_i}', tuple(p), 0.0105, 0.005, btn_m, 'spine', rot=(math.radians(90), 0, math.radians(5)), seg=20)
    ap, zp = 40.0, sz - 0.165
    pc = surf(zp, ap, 0.003)
    R.box('coat_pocket', tuple(pc), (0.066, 0.006, 0.060), coat_m, 'spine', rot=(0, 0, math.radians(ap)), bevel=0.3, sub=1)
    R.box('coat_pocket_welt', tuple(surf(zp + 0.027, ap, 0.006)), (0.068, 0.006, 0.012), coat_dk, 'spine',
          rot=(0, 0, math.radians(ap)), bevel=0.35, sub=1)
    seam = [tuple(surf(z, 180.0, 0.0012)) for z in [sz - 0.05 + (zhem + 0.012 - sz + 0.05) * t / 12 for t in range(13)]]
    R.tube('coat_back_seam', seam, 0.0022, coat_dk, 'spine', res=6)

    # ---------- punhos dobrados no fim das mangas ----------
    sh_ = bpy.data.objects.get('shirt_v2')
    wz = sz - 0.03 - ua - fa
    ztc = P.get('zt_abs', wz + 0.04)
    for s_, x_ in (('L', 1), ('R', -1)):
        # medida pelo braço (não pela casca da manga, que pegava pontos esticados e deixava o punho largo como arruela)
        k_ = P['lr'] / 0.055
        ar = P.get('arm_r', (0.056, 0.043, 0.033))
        ao_ = P.get('arm_out', 0.0)
        zz = ztc + 0.024
        t_ = (sz - 0.03 - ua - zz) / fa                 # posição ao longo do antebraço
        cx_ = x_ * (sw + 0.01 + ao_ * 0.45 + (0.01 + ao_ * 0.55) * t_)
        rr_ = (ar[1] + (ar[2] - ar[1]) * t_) * k_ + 0.014 + 0.004
        cf = _ring_mesh(f'coat_cuff.{s_}', cx_, 0.0, zz, rr_, rr_ + 0.001, 0.0090, coat_m, R.col, flat=2.8)
        R.bind(cf, f'forearm.{s_}')

    # ---------- blusa cinza por baixo: pinta o tronco da camisa (as mangas continuam brancas = mangas do jaleco) ----------
    blouse = M(P.get('blouse', '#5e6066'), 0.85)
    if sh_:
        sh_.data.materials.append(blouse)
        bi = len(sh_.data.materials) - 1
        for p_ in sh_.data.polygons:
            c = p_.center
            if abs(c.x) < sw * 0.62 and c.z > H + 0.02:
                p_.material_index = bi
    return coat


def build_scarf(R, P):
    """Cachecol menta: 3 voltas grossas e onduladas (não 'pneus'), a de cima menor; caem um pouco na frente."""
    sz = P['sz']
    mint = M(P.get('scarf', '#62dfb2'), 0.7)
    for i, (z, r, th) in enumerate([(sz - 0.002, 0.104, 0.034), (sz + 0.032, 0.098, 0.032), (sz + 0.062, 0.090, 0.029)]):
        pts = []
        N = 28
        for k in range(N):
            a = 2 * math.pi * k / N
            front = max(0.0, -math.sin(a))                     # -y = frente
            zz = z + 0.011 * math.sin(3 * a + i * 1.7) - 0.012 * front ** 2
            rr = r * (1.0 + 0.05 * math.sin(2 * a + i))
            pts.append((rr * math.cos(a), 0.95 * rr * math.sin(a) - 0.006 * front, zz))
        R.tube(f'scarf{i}', pts, th, mint, 'neck', res=4, cyclic=True)
