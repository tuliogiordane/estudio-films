"""Poncho/xale da Vó Nena: uma única peça de tecido que cai sobre ombros e peito (malha paramétrica ajustada ao corpo por raycast),
com faixas de cor, losangos em relevo e franjas coloridas. Cores inspiradas na ficha (mostarda, carmim, verde-azulado, creme).
Uso: nena_extra() chama build_poncho(R, P) depois que o corpo/camisa existem."""
import bpy, bmesh, math
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from lib import M


def _smooth(t):
    return t * t * (3 - 2 * t)


def build_poncho(R, P, bone='spine', nphi=120, nu=34):
    sz, tr, sw = P['sz'], P['tr'], P['sw']
    # ----- materiais (faixas do poncho) -----
    mats = [M('#e0a431', 0.9),     # 0 mostarda (gola/ombros)
            M('#2f9c9c', 0.9),     # 1 verde-azulado
            M('#f1e4c3', 0.9),     # 2 creme
            M('#c4415a', 0.92),    # 3 carmim (campo)
            M('#e07a3c', 0.9),     # 4 laranja
            ]
    # ----- corpo (para o poncho não atravessar camisa e braços) -----
    bm_body = bmesh.new()
    for nm in ('shirt_v2', 'body_skin'):
        ob = bpy.data.objects.get(nm)
        if ob:
            bm_body.from_mesh(ob.data)
    tree = BVHTree.FromBMesh(bm_body)

    ztop = sz + 0.016
    r0 = 0.070

    def hem(phi):
        s2, c2 = math.sin(phi) ** 2, math.cos(phi) ** 2
        # raio e queda do barrado: pontas na frente/atrás (losango), curto nos lados (sobre os braços)
        ps = P.get('poncho_scale', 1.0)
        rx, ry = 0.325 * ps, 0.205 * ps
        rh = 1.0 / ((abs(math.sin(phi)) / rx) ** 1.5 + (abs(math.cos(phi)) / ry) ** 1.5) ** (1 / 1.5)
        drop = (0.115 + (0.34 - 0.115) * (abs(math.cos(phi)) ** 1.6)) * P.get('poncho_drop', ps)
        return rh, drop

    grid = []
    for i in range(nphi):
        phi = 2 * math.pi * i / nphi
        rh, drop = hem(phi)
        col = []
        s = abs(math.sin(phi)) ** 2
        for j in range(nu):
            u = j / (nu - 1)
            e = 1.05 + 2.0 * s
            z = ztop - drop * (u ** e)
            r = r0 + (rh - r0) * (u ** 0.82)
            dx, dy = math.sin(phi), -math.cos(phi)
            col.append([r, z, dx, dy])
        grid.append(col)

    # ajuste ao corpo: se o ponto está dentro (raio para fora bate numa face de trás), empurra para fora + margem
    margin = 0.013
    for _ in range(2):
        for i in range(nphi):
            for j in range(nu):
                r, z, dx, dy = grid[i][j]
                p = V((dx * r, dy * r, z))
                d = V((dx, dy, 0))
                hit = tree.ray_cast(p, d, 0.6)
                if hit[0] is not None and hit[1].dot(d) > 0:
                    hp = hit[0]
                    r = max(r, math.hypot(hp.x, hp.y) + margin)
                    grid[i][j][0] = r
        # suaviza o raio entre vizinhos (tecido contínuo) e reaplica a margem na próxima passada
        new = [[g[0] for g in col] for col in grid]
        for i in range(nphi):
            for j in range(1, nu - 1):
                a, b, c = grid[(i - 1) % nphi][j][0], grid[i][j][0], grid[(i + 1) % nphi][j][0]
                up, dn = grid[i][j - 1][0], grid[i][j + 1][0]
                new[i][j] = max(b, 0.5 * b + 0.125 * (a + c + up + dn))
        for i in range(nphi):
            for j in range(nu):
                grid[i][j][0] = new[i][j]

    # dobras de tecido (só para fora) + leve ondulação do barrado
    for i in range(nphi):
        phi = 2 * math.pi * i / nphi
        for j in range(nu):
            u = j / (nu - 1)
            k = 1.0 + 0.020 * (0.5 + 0.5 * math.sin(9 * phi + 1.3)) * u * u + 0.012 * (0.5 + 0.5 * math.sin(17 * phi)) * u ** 3
            grid[i][j][0] *= k
    for i in range(nphi):
        phi = 2 * math.pi * i / nphi
        rh, drop = hem(phi)
        for j in range(nu):
            u = j / (nu - 1)
            grid[i][j][1] += 0.010 * math.sin(11 * phi + 0.6) * (u ** 3)

    def P3(i, j):
        r, z, dx, dy = grid[i % nphi][j]
        return V((dx * r, dy * r, z))

    # ----- malha com material por faixa (índice depende de u) -----
    def band_mat(u):
        if u < 0.16:
            return 0
        if u < 0.205:
            return 1
        if u < 0.25:
            return 2
        if u < 0.84:
            return 3
        if u < 0.89:
            return 1
        return 4 if u < 0.94 else 0

    bm = bmesh.new()
    verts = [[bm.verts.new(P3(i, j)) for j in range(nu)] for i in range(nphi)]
    for i in range(nphi):
        for j in range(nu - 1):
            f = bm.faces.new((verts[i][j], verts[(i + 1) % nphi][j], verts[(i + 1) % nphi][j + 1], verts[i][j + 1]))
            f.material_index = band_mat((j + 0.5) / (nu - 1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if sum(f.normal.z for f in bm.faces if f.index % 7 == 0) < 0:
        pass
    me = bpy.data.meshes.new('poncho')
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    o = bpy.data.objects.new('poncho', me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = 0.010
    sol.offset = 1.0
    bpy.ops.object.modifier_apply(modifier='Solid')
    R.bind(o, bone)

    # ----- losangos em relevo (frente e costas) -----
    dm = [M('#2f9c9c', 0.9), M('#f1e4c3', 0.9), M('#e0a431', 0.9)]
    for side, phi0 in (('f', 0.0), ('b', math.pi)):
        for k, uu in enumerate((0.40, 0.55, 0.70)):
            j = int(uu * (nu - 1))
            i0 = int(round(phi0 / (2 * math.pi) * nphi))
            p = P3(i0, j)
            up_ = P3(i0, j - 1)
            dn_ = P3(i0, j + 1)
            t = (dn_ - up_).normalized()                        # tangente (de cima para baixo)
            n = V((0, -1 if side == 'f' else 1, 0))
            beta = math.atan2(abs(t.y), abs(t.z))               # inclinação da superfície
            rx = (-beta) if side == 'f' else beta
            size = 0.052 - 0.006 * k
            from mathutils import Matrix
            eul = (Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(math.radians(45), 3, 'Y')).to_euler('XYZ')
            R.box(f'poncho_diamond_{side}{k}', tuple(p + n * 0.0125), (size, 0.005, size), dm[k % 3], bone,
                  rot=tuple(eul), bevel=0.25, sub=0)
            R.box(f'poncho_diamond_in_{side}{k}', tuple(p + n * 0.0155), (size * 0.5, 0.004, size * 0.5), dm[(k + 1) % 3], bone,
                  rot=tuple(eul), bevel=0.25, sub=0)

    # ----- franjas coloridas ao longo do barrado (4 malhas, uma por cor) -----
    fr_cols = [M('#e07a3c', 0.9), M('#c4415a', 0.9), M('#2f9c9c', 0.9), M('#e0a431', 0.9), M('#e56f9b', 0.9)]
    bms = [bmesh.new() for _ in fr_cols]
    step = 2
    for i in range(0, nphi, step):
        base = P3(i, nu - 1)
        L = 0.045 + 0.022 * (0.5 + 0.5 * math.sin(i * 1.7))
        bmesh.ops.create_cone(bms[(i // step) % len(fr_cols)], cap_ends=True, segments=6, radius1=0.0046, radius2=0.0022, depth=L,
                              matrix=__import__('mathutils').Matrix.Translation(base + V((0, 0, -L / 2 - 0.004))))
    for k, b in enumerate(bms):
        mf = bpy.data.meshes.new(f'poncho_fringe{k}')
        b.to_mesh(mf)
        b.free()
        mf.materials.append(fr_cols[k])
        of = bpy.data.objects.new(f'poncho_fringe{k}', mf)
        bpy.context.scene.collection.objects.link(of)
        R.bind(of, bone)
    # gola (cowl) mostarda em volta do pescoço
    R.torus('poncho_cowl', (0, 0, sz + 0.012), 0.082, 0.026, mats[0], 'neck', scale=(1, 0.95, 0.85))
    bm_body.free()
    return o
