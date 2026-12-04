"""Sapatos do elenco em peça única (varredura da ponta ao calcanhar, fundo reto) + sola recortada no contorno + detalhes.
Estilos: 'oxford' (Lupa: social preto de amarrar), 'sneaker' (Nico: tênis de lona azul-marinho com biqueira/calcanhar creme),
'loafer' (Vó Nena: mocassim marrom baixo, sem cadarço, costura em U no peito do pé).
Uso: build_shoes(R, P, style). Cores vêm de P ('shoe', 'sole', 'shoe_cap', 'shoe_trim', 'lace'); tamanho por P['foot']."""
import bpy, bmesh, math
from lib import M

STYLES = {
    'oxford': dict(Z0=0.020, toe=-0.172, heel=0.078, rough=0.30,
                   tab=[(0.00, 0.004, 0.004), (0.03, 0.025, 0.020), (0.06, 0.033, 0.025), (0.15, 0.044, 0.033), (0.30, 0.049, 0.039),
                        (0.45, 0.047, 0.052), (0.60, 0.043, 0.080), (0.72, 0.041, 0.094), (0.85, 0.040, 0.092), (0.95, 0.034, 0.074),
                        (1.00, 0.012, 0.030)],
                   up='#1d1e22', cap='#222328', sole='#111214', lace='#2c2d33'),
    'sneaker': dict(Z0=0.026, toe=-0.172, heel=0.080, rough=0.85,
                    tab=[(0.00, 0.006, 0.006), (0.03, 0.030, 0.022), (0.08, 0.042, 0.029), (0.18, 0.050, 0.033), (0.32, 0.053, 0.040),
                         (0.47, 0.051, 0.056), (0.62, 0.047, 0.082), (0.74, 0.045, 0.092), (0.86, 0.044, 0.090), (0.96, 0.037, 0.072),
                         (1.00, 0.012, 0.030)],
                    up='#3b4560', cap='#ece4d0', sole='#f1ece0', lace='#ece4d0'),
    'loafer': dict(Z0=0.015, toe=-0.168, heel=0.076, rough=0.38,
                   tab=[(0.00, 0.005, 0.005), (0.03, 0.026, 0.018), (0.08, 0.037, 0.024), (0.18, 0.046, 0.029), (0.32, 0.050, 0.034),
                        (0.47, 0.048, 0.044), (0.60, 0.045, 0.062), (0.72, 0.043, 0.076), (0.85, 0.042, 0.080), (0.96, 0.035, 0.068),
                        (1.00, 0.012, 0.028)],
                   up='#5a3b2a', cap='#4a2f21', sole='#33211a', lace='#4a2f21'),
}
NT, NA = 48, 28


def build_shoes(R, P, style='oxford'):
    S = STYLES[style]
    up_m = M(P.get('shoe', S['up']), S['rough'])
    cap_m = M(P.get('shoe_cap', S['cap']), S['rough'] * 0.9)
    sole_m = M(P.get('sole', S['sole']), 0.6)
    lace_m = M(P.get('lace', S['lace']), 0.6)
    hw = P['hw']
    fl = P.get('foot', 1.0)
    Z0 = S['Z0']
    Y_TOE, Y_HEEL = S['toe'] * fl, S['heel'] * fl
    TAB = S['tab']

    def prof(t):
        for (t0, w0, h0), (t1, w1, h1) in zip(TAB, TAB[1:]):
            if t0 <= t <= t1:
                u = (t - t0) / (t1 - t0)
                u = u * u * (3 - 2 * u)
                return (w0 + (w1 - w0) * u) * fl, h0 + (h1 - h0) * u
        return TAB[-1][1] * fl, TAB[-1][2]

    def yof(t):
        return Y_TOE + (Y_HEEL - Y_TOE) * t

    def top(t, xf=0.0, d=0.0):
        w, h = prof(t)
        return Z0 + (h + d) * max(0.0, 1 - abs(xf) ** 3) ** (1 / 3)

    def sweep(name, X, t0, t1, d, mat, bone, caps=True, zmin=None, n=NT):
        """Casca da varredura entre t0 e t1, afastada d (para biqueira/calcanhar por cima do cabedal)."""
        bm = bmesh.new()
        rows = []
        for i in range(n):
            u = (1 - math.cos(math.pi * i / (n - 1))) / 2
            t = t0 + (t1 - t0) * u
            w, h = prof(t)
            r = []
            for j in range(NA):
                a = math.pi * j / (NA - 1)
                c, s_ = math.cos(a), math.sin(a)
                z = Z0 - 0.002 + (h + d) * abs(s_) ** (2 / 3.0)
                if zmin is not None:
                    z = min(z, Z0 + zmin)
                r.append(bm.verts.new((X + (w + d) * math.copysign(abs(c) ** (2 / 3.0), c), yof(t), z)))
            rows.append(r)
        for i in range(n - 1):
            for j in range(NA - 1):
                bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
            bm.faces.new((rows[i][NA - 1], rows[i][0], rows[i + 1][0], rows[i + 1][NA - 1]))
        if caps:
            bm.faces.new(rows[0][::-1])
            bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        o = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(o)
        if not caps:
            so = o.modifiers.new('Solid', 'SOLIDIFY')
            so.thickness = 0.0016
            so.offset = -1.0
        sb = o.modifiers.new('Sub', 'SUBSURF')
        sb.levels = 1
        sb.render_levels = 2
        R.bind(o, bone)
        return o

    def tube(name, pts, r, mat, bone):
        R.tube(name, pts, r, mat, bone, res=4)

    for sd, x in (('L', 1), ('R', -1)):
        bone = f'foot.{sd}'
        X = x * hw
        sweep(f'shoe.{sd}', X, 0.0, 1.0, 0.0, up_m, bone)
        # ---- sola: contorno do pé um pouco maior, placa com borda chanfrada ----
        bm = bmesh.new()
        outline = []
        for i in range(NT):
            t = (1 - math.cos(math.pi * i / (NT - 1))) / 2
            w, _ = prof(t)
            outline.append((w + 0.004, yof(t)))
        pts2 = [(X + w, y) for w, y in outline] + [(X - w, y) for w, y in reversed(outline)]
        lo = [bm.verts.new((px, py, 0.0)) for px, py in pts2]
        hi = [bm.verts.new((px, py, Z0)) for px, py in pts2]
        for k in range(len(pts2)):
            k2 = (k + 1) % len(pts2)
            bm.faces.new((lo[k], lo[k2], hi[k2], hi[k]))
        bm.faces.new(hi)
        bm.faces.new(lo[::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(f'sole.{sd}')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(sole_m)
        o = bpy.data.objects.new(f'sole.{sd}', me)
        bpy.context.scene.collection.objects.link(o)
        bv = o.modifiers.new('Bevel', 'BEVEL')
        bv.width = 0.005
        bv.segments = 3
        R.bind(o, bone)

        if style in ('oxford', 'sneaker'):
            if style == 'sneaker':
                # biqueira e reforço do calcanhar em creme (por cima do cabedal), faixa creme rente à sola
                sweep(f'shoe_toecap.{sd}', X, 0.0, 0.24, 0.0016, cap_m, bone, caps=False, n=20)
                sweep(f'shoe_heelcap.{sd}', X, 0.80, 1.0, 0.0016, cap_m, bone, caps=False, zmin=0.050, n=14)
                band = []
                for i in range(NT):
                    t = (1 - math.cos(math.pi * i / (NT - 1))) / 2
                    w, _ = prof(t)
                    band.append((X + w + 0.0015, yof(t), Z0 + 0.003))
                band += [(2 * X - px, py, pz) for px, py, pz in reversed(band)]
                R.tube(f'shoe_foxing.{sd}', band, 0.0032, cap_m, bone, res=4, cyclic=True)
            else:
                seam = []
                for k in range(9):
                    xf = -0.92 + 1.84 * k / 8
                    t_ = 0.20 - 0.035 * (1 - xf * xf)
                    w, _ = prof(t_)
                    seam.append((X + w * xf, yof(t_), top(t_, xf) + 0.0006))
                tube(f'shoe_toe_seam.{sd}', seam, 0.0015, cap_m, bone)
            # abertura do cadarço (2 linhas) e 3 ou 4 cadarços
            for xs in (-1, 1):
                line = []
                for k in range(6):
                    t_ = 0.44 + 0.26 * k / 5
                    w, _ = prof(t_)
                    xf = xs * (0.30 + 0.10 * k / 5)
                    line.append((X + w * xf, yof(t_), top(t_, xf) + 0.0008))
                tube(f'shoe_eyestay{xs}.{sd}', line, 0.0016, cap_m if style == 'oxford' else up_m, bone)
            ts = (0.50, 0.57, 0.64) if style == 'oxford' else (0.47, 0.54, 0.61, 0.68)
            for i, t_ in enumerate(ts):
                w, _ = prof(t_)
                lp = [(X + w * xf, yof(t_) - 0.002 * (1 - xf * xf), top(t_, xf) + 0.0024) for xf in (-0.38, -0.12, 0.12, 0.38)]
                tube(f'shoe_lace{i}.{sd}', lp, 0.0026 if style == 'sneaker' else 0.0024, lace_m, bone)
            if style == 'sneaker':
                # pontas do cadarço caindo para os lados
                t_ = 0.47
                w, _ = prof(t_)
                for k, xs in enumerate((-1, 1)):
                    p0 = (X + w * 0.38 * xs, yof(t_), top(t_, 0.38) + 0.002)
                    tube(f'shoe_lace_end{k}.{sd}', [p0, (p0[0] + xs * 0.010, p0[1] - 0.006, p0[2] - 0.010),
                                                    (p0[0] + xs * 0.014, p0[1] - 0.004, p0[2] - 0.024)], 0.0022, lace_m, bone)
        else:   # loafer
            # costura em U no peito do pé (moc toe) e a 'boca' do sapato (abertura escura)
            seam = []
            for k in range(15):
                a = math.pi * k / 14
                xf = 0.80 * math.cos(a)
                t_ = 0.48 - 0.32 * math.sin(a)
                w, _ = prof(t_)
                seam.append((X + w * xf, yof(t_), top(t_, xf) + 0.0008))
            tube(f'shoe_moc_seam.{sd}', seam, 0.0018, cap_m, bone)
            w, h = prof(0.80)
            R.ell(f'shoe_opening.{sd}', (X, yof(0.80), top(0.80) - 0.002), (w * 0.72, 0.040 * fl, 0.004), M('#24170f', 0.6), bone, seg=24)
