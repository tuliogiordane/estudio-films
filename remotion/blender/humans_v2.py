"""Humanos do elenco: Nico, Lupa, Pipo, Vó Nena, Zeca. Rodar: blender -b -P humans.py -- [nome ...]"""
import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from face import face_morphs
from mathutils import Vector

D = math.radians

BASE = dict(H=0.92, knee=0.50, ankle=0.09, sz=1.40, neck=0.07, hr=0.15, sw=0.21, hw=0.095,
            ua=0.30, fa=0.27, lr=0.055, tr=0.11, skin='#e2ad83', hair='#3a2a1f',
            shirt='#d9cdb4', pants='#3b4560', shoe='#3b4560', sole='#efe9dc',
            thigh_cloth=1.0, shin_cloth=1.0, sleeve=0.45, eye='#2a1b14', mouth='#7a2f2f',
            brow=0.0, smile=0.018, hair_style='short',
            clean_armpit=True)   # 2026-11-30 (aprovado pelo Tulio para todo o elenco): camisa do tronco e barra não seguem o braço




def _subset(me, pred, name, thick, mat, col):
    """Nova malha só com as faces que passam em pred(centro); solidify para virar casca (roupa)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.normal_update()
    keep = [f for f in bm.faces if pred(f.calc_center_median(), f.normal)]
    drop = [f for f in bm.faces if f not in keep]
    bmesh.ops.delete(bm, geom=drop, context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    nm = bpy.data.meshes.new(name)
    bm.to_mesh(nm)
    bm.free()
    o = bpy.data.objects.new(name, nm)
    col.objects.link(o)
    o.data.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = thick
    sol.offset = 1.0
    bpy.ops.object.modifier_apply(modifier='Solid')
    return o



def _ring_mesh(name, cx, cy, z, rx, ry, r, mat, col, n=72, m=10, flat=1.0):
    """Anel de seção circular (raio r, achatado em z por 'flat') ao longo de uma elipse (rx, ry) em z. Para barra e gola."""
    import bmesh, math
    bm = bmesh.new()
    rings = []
    for i in range(n):
        t = 2 * math.pi * i / n
        bx, by = math.cos(t) * rx, math.sin(t) * ry
        nx, ny = math.cos(t) / rx, math.sin(t) / ry
        L = math.hypot(nx, ny)
        nx, ny = nx / L, ny / L
        ring = []
        for j in range(m):
            a = 2 * math.pi * j / m
            ring.append(bm.verts.new((cx + bx + nx * r * math.cos(a), cy + by + ny * r * math.cos(a), z + r * flat * math.sin(a))))
        rings.append(ring)
    for i in range(n):
        k = (i + 1) % n
        for j in range(m):
            q = (j + 1) % m
            bm.faces.new((rings[i][j], rings[k][j], rings[k][q], rings[i][q]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    col.objects.link(o)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def _far_from_arm(P, co):
    """True se o ponto está longe do eixo do braço (ombro→cotovelo→punho) do seu lado, isto é, é do tronco e não da manga."""
    if co.z > P['sz'] - 0.04:
        return False                       # ombro: continua misturando tronco e braço
    return _arm_gap(P, co) > 0.030


def _arm_ring(P, x, z, extra):
    """Centro x e raio da seção do antebraço na altura z (lado x = ±1), mais 'extra' (espessura da manga + folga)."""
    sz, sw, ua, fa = P['sz'], P['sw'], P['ua'], P['fa']
    k = P['lr'] / 0.055
    ar = P.get('arm_r', (0.056, 0.043, 0.033))
    ao = P.get('arm_out', 0.0)
    t = max(0.0, min(1.0, (sz - 0.03 - ua - z) / fa))
    cx = x * (sw + 0.01 + ao * 0.45 + (0.01 + ao * 0.55) * t)
    return cx, (ar[1] + (ar[2] - ar[1]) * t) * k + extra


def _arm_gap(P, co):
    """Distância do ponto até a superfície do braço do seu lado (eixo ombro→cotovelo→punho menos o raio)."""
    sz, sw, ua, fa = P['sz'], P['sw'], P['ua'], P['fa']
    x = 1.0 if co.x >= 0 else -1.0
    ao = P.get('arm_out', 0.0)
    k = P['lr'] / 0.055
    ar = P.get('arm_r', (0.056, 0.043, 0.033))
    pts = [Vector((x * sw * 0.93, 0, sz - 0.045)), Vector((x * (sw + 0.01 + ao * 0.45), 0, sz - 0.03 - ua)),
           Vector((x * (sw + 0.02 + ao), 0, sz - 0.03 - ua - fa))]
    best = 9.0
    for a, b, r in ((pts[0], pts[1], ar[0]), (pts[1], pts[2], ar[1])):
        ab = b - a
        t = max(0.0, min(1.0, (co - a).dot(ab) / ab.length_squared))
        best = min(best, (co - (a + ab * t)).length - r * k)
    return best


def skin_body(R, P, skin, shirt, pants):
    H, sz, nk, hw, sw, ua, fa, tr, knee, ank = P['H'], P['sz'], P['neck'], P['hw'], P['sw'], P['ua'], P['fa'], P['tr'], P['knee'], P['ankle']
    k = P['lr'] / 0.055
    verts, rad, edges = [], [], []
    def v(p, r):
        verts.append(p); rad.append(r)
        return len(verts) - 1
    pel = v((0, 0, H), P['pel_r'] if 'pel_r' in P else (hw * 1.5 * P.get('hip', 1.0), tr * 0.95 * P.get('hip_y', 1.0)))
    bel = v((0, 0, H + P.get('bel_dz', 0.16)), P['bel_r'] if 'bel_r' in P else (sw * 0.7 * P.get('belly', 1.0), tr * 0.88 * P.get('belly_y', 1.0)))
    che = v((0, 0, sz - P.get('che_dz', 0.13)), P['che_r'] if 'che_r' in P else (sw * 0.86 * P.get('bust', 1.0), tr * 0.98 * P.get('bust_y', 1.0)))
    nb = v((0, 0, sz + 0.0), (P['hr'] * 0.33, P['hr'] * 0.33))
    nt = v((0, 0, sz + nk + 0.03), (P['hr'] * 0.28, P['hr'] * 0.28))
    edges += [(pel, bel), (bel, che), (che, nb), (nb, nt)]
    for x in (1, -1):
        ar = P.get('arm_r', (0.056, 0.043, 0.033))
        shj = v((x * sw * 0.93, 0, sz - 0.045), (ar[0] * k, (ar[0] + 0.002) * k)); edges.append((che, shj))
        ao = P.get('arm_out', 0.0)
        el = v((x * (sw + 0.01 + ao * 0.45), 0, sz - 0.03 - ua), (ar[1] * k, (ar[1] + 0.002) * k)); edges.append((shj, el))
        wr = v((x * (sw + 0.02 + ao), 0, sz - 0.03 - ua - fa), (ar[2] * k, (ar[2] + 0.001) * k)); edges.append((el, wr))
        if P.get('hands') != 'fingers':
            hd = v((x * (sw + 0.02 + ao), -0.004, sz - 0.03 - ua - fa - 0.06), (0.038 * k, 0.026 * k)); edges.append((wr, hd))
            ft = v((x * (sw + 0.02 + ao), -0.004, sz - 0.03 - ua - fa - 0.125), (0.03 * k, 0.02 * k)); edges.append((hd, ft))
        hp = v((x * hw, 0, H - 0.06), P.get('hp_r', (0.08 * k, 0.088 * k))); edges.append((pel, hp))
        kn = v((x * hw, 0, knee), P.get('kn_r', (0.052 * k, 0.056 * k))); edges.append((hp, kn))
        an = v((x * hw, 0, ank + 0.02), P.get('an_r', (0.038 * k, 0.042 * k))); edges.append((kn, an))
    me = bpy.data.meshes.new('body_skin')
    me.from_pydata(verts, edges, [])
    ob = bpy.data.objects.new('body_skin', me)
    R.col.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.modifier_add(type='SKIN')
    for i, r in enumerate(rad):
        me.skin_vertices[0].data[i].radius = r
    me.skin_vertices[0].data[0].use_root = True
    sk = ob.modifiers['Skin']
    sk.use_smooth_shade = True
    try:
        sk.branch_smoothing = 0.6
    except Exception:
        pass
    ss = ob.modifiers.new('Sub', 'SUBSURF')
    ss.levels = 2
    ss.render_levels = 2
    bpy.ops.object.modifier_apply(modifier='Skin')
    bpy.ops.object.modifier_apply(modifier='Sub')
    ob.data.materials.append(skin)
    for p in ob.data.polygons:
        p.use_smooth = True
    # cortes retos (hem da camisa, cós, fim da manga, tornozelo) antes de separar as cascas
    import bmesh
    wz = sz - 0.03 - ua - fa
    zt = (wz + 0.04) if P.get('long_sleeve') else (sz - 0.03 - ua * max(P['sleeve'], 0.1))
    if 'zt_abs' in P:
        zt = P['zt_abs']
    zb = (ank + 0.03) if P['shin_cloth'] > 0 else (H - (H - knee) * P['thigh_cloth'])
    bm = bmesh.new()
    bm.from_mesh(me)
    for zc in (H, H + 0.075, zt, zb, sz):
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, zc), plane_no=(0, 0, 1))
    bm.to_mesh(me)
    bm.free()
    def shirt_pred(c, n):
        if not (H + 0.001 < c.z < sz + 0.001):
            return False
        ax = abs(c.x)
        sg = 1.0 if c.x >= 0 else -1.0
        if c.z > zt:   # ombro e manga: tudo em volta do braço até o fim da manga + tronco
            return ax < sw * 0.95 or (sw * 0.7 <= ax < sw + 0.07 + P.get('arm_out', 0.0) + P.get('shirt_extra', 0.0))
        # abaixo do fim da manga: só o tronco (nada da pele do braço = sem "abas" ao longo do braço)
        bw = max(P.get('belly', 1.0), P.get('bust', 1.0))
        if ax < sw * 0.72 * bw:
            return True
        return ax < sw * 0.80 * bw and c.z < zt - 0.05 and (n.x * sg > 0.6 or abs(n.y) > 0.6)
    shirt_o = _subset(me, shirt_pred, 'shirt_v2', 0.014, shirt, R.col)
    def pants_pred(c, n):
        if not (zb < c.z < P.get('pants_top', H + 0.075)):
            return False
        lim = hw + 0.052 * k * 1.4 + 0.01
        ax = abs(c.x)
        if ax < lim:
            return True
        return ax < lim + P.get('pants_extra', 0.0) and n.x * (1 if c.x >= 0 else -1) > 0.3   # coxa larga: só faces voltadas para fora (não pega o braço)
    pants_o = _subset(me, pants_pred, 'pants_v2', 0.011, pants, R.col)
    # barra da camisa: alisa os vértices de baixo (some o "serrilhado") e põe um anel de barra por cima da borda
    low = [vv for vv in shirt_o.data.vertices if vv.co.z < H + 0.03]
    if low and not P.get('no_hem'):
        zs = H + 0.0
        for vv in low:
            if vv.co.z < H + 0.012:
                vv.co.z = zs
        xs = [vv.co.x for vv in shirt_o.data.vertices if vv.co.z < H + 0.012]
        ys = [vv.co.y for vv in shirt_o.data.vertices if vv.co.z < H + 0.012]
        hem_o = _ring_mesh('shirt_hem', (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, H + 0.008,
                           (max(xs) - min(xs)) / 2 + 0.009, (max(ys) - min(ys)) / 2 + 0.009, 0.0115, shirt, R.col, flat=0.85)
    else:
        hem_o = None
    # pesos automáticos só no corpo; as roupas copiam os pesos do vértice mais próximo do corpo
    for p in ob.data.polygons:
        p.use_smooth = True
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    R.arm.select_set(True)
    bpy.context.view_layer.objects.active = R.arm
    try:
        bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    except Exception:
        bpy.ops.object.parent_set(type='ARMATURE_ENVELOPE')
    R.parts.append(ob)
    from mathutils.kdtree import KDTree
    kd = KDTree(len(ob.data.vertices))
    for i, vv in enumerate(ob.data.vertices):
        kd.insert(vv.co, i)
    kd.balance()
    names = {g.index: g.name for g in ob.vertex_groups}
    for o in [x for x in (shirt_o, pants_o, hem_o) if x is not None]:
        for p in o.data.polygons:
            p.use_smooth = True
        for n in names.values():
            o.vertex_groups.new(name=n)
        for vv in o.data.vertices:
            co, i, d = kd.find(vv.co)
            torso = P.get('clean_armpit') and ((o is shirt_o and (vv.co.z < zt - 0.005 or _far_from_arm(P, vv.co))) or o is hem_o or o is pants_o)   # barra e calça nunca seguem o braço
            tot = 0.0
            for g in ob.data.vertices[i].groups:
                nm = names[g.group]
                if torso and nm.startswith(('upperarm', 'forearm', 'hand')):
                    continue          # ponto do tronco cujo vizinho mais próximo era do braço: não segue o braço (sem 'fios' na axila)
                o.vertex_groups[nm].add([vv.index], g.weight, 'REPLACE')
                tot += g.weight
            if torso and tot < 0.999:
                o.vertex_groups['spine'].add([vv.index], 1.0 - tot, 'ADD')
        o.parent = R.arm
        md = o.modifiers.new('Armature', 'ARMATURE')
        md.object = R.arm
        R.parts.append(o)


def build(P):
    P = {**BASE, **P}
    R = Rig(P['name'])
    H, sz, nk, hr, sw, hw = P['H'], P['sz'], P['neck'], P['hr'], P['sw'], P['hw']
    ua, fa, lr, tr = P['ua'], P['fa'], P['lr'], P['tr']
    ank, knee = P['ankle'], P['knee']
    hc = Vector((0, 0, sz + nk + hr))
    skin = M(P['skin'], 0.5, sss=0.15)
    shirt = M(P['shirt'], 0.8)
    pants = M(P['pants'], 0.8)
    shoe = M(P['shoe'], 0.6)
    sole = M(P['sole'], 0.5)
    hairm = M(P['hair'], 0.6)

    # ---------- ossos ----------
    spec = [('hips', (0, 0, H), (0, 0, H + 0.1), None),
            ('spine', (0, 0, H + 0.1), (0, 0, sz), 'hips'),
            ('neck', (0, 0, sz), (0, 0, sz + nk), 'spine'),
            ('head', (0, 0, sz + nk), (0, 0, sz + nk + 2 * hr), 'neck')]
    for s, x in (('L', 1), ('R', -1)):
        sh = (x * sw, 0, sz - 0.03)
        ao_ = P.get('arm_out', 0.0)
        el = (x * (sw + 0.01 + ao_ * 0.45), 0, sz - 0.03 - ua)
        wr = (x * (sw + 0.02 + ao_), 0, sz - 0.03 - ua - fa)
        spec += [(f'clavicle.{s}', (x * 0.03, 0, sz - 0.02), sh, 'spine'),
                 (f'upperarm.{s}', sh, el, f'clavicle.{s}'),
                 (f'forearm.{s}', el, wr, f'upperarm.{s}'),
                 (f'hand.{s}', wr, (wr[0], wr[1], wr[2] - 0.1), f'forearm.{s}'),
                 (f'thigh.{s}', (x * hw, 0, H), (x * hw, 0, knee), 'hips'),
                 (f'shin.{s}', (x * hw, 0, knee), (x * hw, 0, ank), f'thigh.{s}'),
                 (f'foot.{s}', (x * hw, 0, ank), (x * hw, -0.14, ank - 0.03), f'shin.{s}')]
    R.bones(spec)

    skin_body(R, P, skin, shirt, pants)

    if P.get('hands') == 'fingers':
        from hands_fingers import build_hands
        build_hands(R, P, skin, sz - 0.03 - ua - fa, scale=P.get('hand_scale', 1.0))

    # ---------- cabeça ----------
    R.box('head', tuple(hc), (hr * 2, hr * 1.9, hr * 2.05), skin, 'head', bevel=P.get('head_bevel', 0.34), sub=1)
    if P.get('face') == 'v3':
        from face_v3 import build_face
        build_face(R, P, hc, hr, skin, hairm)
    else:
        er = hr * 0.21
        eyes, pupils, glints, brows = {}, {}, {}, {}
        for s, x in (('L', 1), ('R', -1)):
            ex, ey, ez = x * hr * 0.4, -hr * 0.86, hc.z + hr * 0.08
            eyes[s] = R.ell(f'eye.{s}', (ex, ey, ez), (er, er * 0.55, er * 1.12), M('#ffffff', 0.2), 'head')
            pupils[s] = R.ell(f'pupil.{s}', (ex, ey - er * 0.42, ez), (er * 0.6, er * 0.3, er * 0.68), M(P['eye'], 0.15), 'head')
            glints[s] = R.ell(f'glint.{s}', (ex + x * er * 0.1, ey - er * 0.7, ez + er * 0.25), (er * 0.16, er * 0.1, er * 0.16), M('#ffffff', 0.1), 'head')
            brows[s] = R.ell(f'brow.{s}', (ex, ey - 0.004, ez + er * 1.75), (er * 1.15, er * 0.28, er * 0.25), hairm, 'head',
                             rot=(0, x * D(-P['brow']), 0))
            R.ell(f'ear.{s}', (x * hr * 1.0, 0, hc.z - hr * 0.02), (hr * 0.1, hr * 0.2, hr * 0.28), skin, 'head')
        R.ell('nose', (0, -hr * 0.97, hc.z - hr * 0.2), (hr * 0.11, hr * 0.13, hr * 0.12), skin, 'head')
        mcz = hc.z - hr * 0.48
        mouth = R.smile('mouth', (0, -hr * 0.955, mcz), hr * 0.3, P['smile'], 0.0045, M(P['mouth'], 0.4), 'head')
        face_morphs(R, eyes, pupils, glints, brows, mouth, (0, -hr * 0.955, mcz), hr * 0.3, P['smile'], hr * 0.2, hr * 0.17, er)

    # ---------- sapatos ----------
    for s, x in (('L', 1), ('R', -1)):
        fl = P.get('foot', 1.0)
        if not P.get('tenis_zeca') and not P.get('custom_shoes') and not P.get('shoe_style'):
            R.ell(f'shoe.{s}', (x * hw, -0.05 * fl, 0.058 * fl + 0.012), (0.058 * fl, 0.125 * fl, 0.05 * fl), shoe, f'foot.{s}')
            R.box(f'sole.{s}', (x * hw, -0.05 * fl, 0.022), (0.118 * fl, 0.262 * fl, 0.042), sole, f'foot.{s}', bevel=0.45, sub=1)

    if P.get('shoe_style'):
        from shoes import build_shoes
        build_shoes(R, P, P['shoe_style'])

    # ---------- cabelo ----------
    hs = P['hair_style']
    if hs == 'strands':
        from hair_strands import build_hair
        build_hair(R, P, hc, hr, hairm)
    if hs == 'pipo2':
        from hair_strands import build_hair_pipo2
        build_hair_pipo2(R, P, hc, hr, hairm)
    if hs == 'curls_pipo':
        from hair_strands import build_hair_pipo
        build_hair_pipo(R, P, hc, hr, hairm)
    if hs == 'lupa':
        from hair_strands import build_hair_lupa
        build_hair_lupa(R, P, hc, hr, hairm)
    if hs == 'strands_nena':
        from hair_strands import build_hair_nena
        build_hair_nena(R, P, hc, hr, hairm)
    if hs in ('short', 'tuft'):
        R.ell('hair_cap', (0, hr * 0.06, hc.z + hr * 0.6), (hr * 1.07, hr * 1.06, hr * 0.62), hairm, 'head')
        R.ell('hair_fringe', (hr * 0.15, -hr * 0.62, hc.z + hr * 0.92), (hr * 0.8, hr * 0.42, hr * 0.3), hairm, 'head', rot=(0, D(-8), D(10)))
        R.ell('hair_back', (0, hr * 0.5, hc.z + hr * 0.1), (hr * 1.02, hr * 0.6, hr * 0.8), hairm, 'head')
    if hs == 'curly':
        n = 0
        for row, (zz, rr) in enumerate([(0.02, 0.27), (0.36, 0.25)]):
            for k in range(9):
                t = math.radians(-100 + k * 25)
                R.ell(f'curl{n}', (math.sin(t) * hr * 1.0, math.cos(t) * hr * 0.92 + hr * 0.05, hc.z + hr * zz),
                      (hr * rr,) * 3, hairm, 'head', seg=10)
                n += 1
    if hs == 'bun':
        R.ell('hair_cap', (0, hr * 0.1, hc.z + hr * 0.55), (hr * 1.08, hr * 1.06, hr * 0.7), hairm, 'head')
        R.ell('hair_back', (0, hr * 0.5, hc.z + hr * 0.1), (hr * 1.04, hr * 0.6, hr * 0.8), hairm, 'head')
        R.ell('hair_wave', (hr * 0.1, -hr * 0.7, hc.z + hr * 0.85), (hr * 0.9, hr * 0.38, hr * 0.28), hairm, 'head', rot=(0, D(-6), D(6)))
        R.ell('bun', (0, hr * 0.85, hc.z + hr * 1.2), (hr * 0.42, hr * 0.42, hr * 0.42), hairm, 'head')

    # ---------- específicos ----------
    P['extra'](R, P, hc, skin, hairm, shirt, pants)
    if P.get('knit'):
        import knit
        for o_ in list(bpy.data.objects):
            if o_.type != 'MESH':
                continue
            if o_.name in ('shirt_v2', 'pants_v2', 'poncho', 'shirt_hem', 'cuff.L', 'cuff.R', 'trouser_cuff.L', 'trouser_cuff.R'):
                tile = {'poncho': 0.062, 'shirt_v2': 0.052, 'pants_v2': 0.036}.get(o_.name, 0.03)
                knit.box_uv(o_, tile)
                for m_ in o_.data.materials:
                    knit.knitify(m_, strength=P.get('knit_strength', 1.0))

    # ---------- rig utilitário: controles de pose ----------
    return R, P, hc


# ============ personagens ============
def nico_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw = P['H'], P['sz'], P['tr'], P['sw']
    mint = M('#5fe3b5', 0.55)
    if P.get('backpack', True):
        R.box('backpack', (0, tr + 0.095, (H + sz) / 2 + 0.07), (0.27, 0.15, 0.36), mint, 'spine', bevel=0.3)
        R.box('backpack_pocket', (0, tr + 0.185, (H + sz) / 2 - 0.02), (0.2, 0.03, 0.15), M('#47c79b', 0.55), 'spine', bevel=0.3)
        for s, x in (('L', 1), ('R', -1)):
            R.box(f'strap.{s}', (x * 0.085, -tr * 0.9, sz - 0.17), (0.04, 0.02, 0.38), mint, 'spine', bevel=0.3, sub=0)
            R.box(f'strap_top.{s}', (x * 0.09, 0.0, sz + 0.005), (0.04, 0.2, 0.025), mint, 'spine', bevel=0.3, sub=0)
            R.box(f'buckle.{s}', (x * 0.085, -tr * 0.95, sz - 0.2), (0.03, 0.012, 0.03), M('#1d2b2e', 0.4), 'spine', bevel=0.2, sub=0)
    # gola polo: faixa em volta do pescoço + duas abas em V na frente + aba de trás + carcela com botões
    shell = bpy.data.objects.get('shirt_v2')
    def front_y(zq):
        ys_ = [v_.co.y for v_ in shell.data.vertices if abs(v_.co.x) < 0.03 and abs(v_.co.z - zq) < 0.02 and v_.co.y < 0]
        return min(ys_) if ys_ else -tr * 1.0
    band = _ring_mesh('collar_band', 0.0, 0.002, sz + 0.014, 0.058, 0.056, 0.0095, shirt, R.col, flat=0.9)
    R.bind(band, 'spine')
    for s_, x in (('L', 1), ('R', -1)):
        R.ell(f'collar_flap.{s_}', (x * 0.036, -0.070, sz - 0.020), (0.026, 0.0085, 0.052), shirt, 'spine',
              rot=(D(-12), D(x * 4), D(x * 24)))
    R.ell('collar_back', (0, 0.058, sz + 0.016), (0.080, 0.011, 0.022), shirt, 'spine', rot=(D(14), 0, 0))
    fy = front_y(sz - 0.10)
    R.box('placket', (0, fy - 0.0025, sz - 0.085), (0.026, 0.006, 0.13), shirt, 'spine', bevel=0.4, sub=0)
    for i_, dz in enumerate((-0.035, -0.095)):
        R.cyl(f'button{i_}', (0, front_y(sz + dz - 0.04) - 0.006, sz + dz - 0.04), 0.0085, 0.004, M('#2d3a3f', 0.4), 'spine', rot=(D(90), 0, 0), seg=16)


def lupa_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr, nk = P['H'], P['sz'], P['tr'], P['sw'], P['hr'], P['neck']
    mint = M('#5fe3b5', 0.5)
    coat = M('#ebe8e1', 0.85)
    R.ell('coat_skirt', (0, 0, H - 0.07), (P['hw'] * 1.9, tr * 1.2, 0.2), coat, 'hips')
    R.box('coat_pocket', (sw * 0.45, -tr * 1.08, H + 0.08), (0.09, 0.015, 0.09), M('#d9d5cc', 0.85), 'hips', bevel=0.3, sub=0)
    R.ell('under', (0, -tr * 0.9, sz - 0.1), (0.07, 0.04, 0.12), M('#55575e', 0.8), 'spine')
    for i, (z, r) in enumerate([(sz + 0.0, 0.1), (sz + 0.03, 0.095), (sz + 0.06, 0.088)]):
        R.torus(f'scarf{i}', (0, 0, z), r, 0.032, mint, 'neck', scale=(1, 0.95, 1))
    # óculos
    er = hr * 0.21
    for s, x in (('L', 1), ('R', -1)):
        R.torus(f'glasses.{s}', (x * hr * 0.4, -hr * 1.0, hc.z + hr * 0.08), er * 1.7, 0.0075, mint, 'head', rot=(D(90), 0, 0))
    R.cyl('glasses_bridge', (0, -hr * 1.0, hc.z + hr * 0.1), 0.0065, hr * 0.2, mint, 'head', rot=(0, D(90), 0), seg=8)
    # cabelo ondulado + mola menta
    for i, (x, y, z, r) in enumerate([(-0.9, 0.2, 0.9, 0.42), (0.9, 0.2, 0.9, 0.42), (-1.0, 0.1, 0.35, 0.4), (1.0, 0.1, 0.35, 0.4),
                                      (0, 0.7, 0.7, 0.5), (-0.55, -0.1, 1.15, 0.38), (0.55, -0.1, 1.15, 0.38), (0, 0.3, 1.2, 0.45)]):
        R.ell(f'wave{i}', (x * hr, y * hr, hc.z + z * hr), (hr * r,) * 3, hairm, 'head', seg=12)
    pts = []
    for k in range(12):
        a = k * 0.9
        pts.append((math.cos(a) * 0.03, math.sin(a) * 0.03, hc.z + hr * 1.35 + k * 0.012))
    R.tube('tuft', pts, 0.009, mint, 'head', res=6)
    # lupa na mão direita (R = -x)
    wr = (-(P['sw'] + 0.02), 0, sz - 0.03 - P['ua'] - P['fa'])
    R.cyl('lupa_handle', (wr[0] - 0.02, -0.04, wr[2] - 0.03), 0.014, 0.16, M('#1f2a2b', 0.5), 'hand.R', rot=(D(8), 0, D(-10)), seg=12)
    gc = (wr[0] - 0.07, -0.08, wr[2] + 0.17)
    R.box('lupa_glass', gc, (0.2, 0.012, 0.2), M('#bfe9ee', 0.05, alpha=0.35), 'hand.R', bevel=0.15, sub=0)
    for i, (dx, dz, sx, sz_) in enumerate([(0, 0.105, 0.23, 0.02), (0, -0.105, 0.23, 0.02), (0.105, 0, 0.02, 0.2), (-0.105, 0, 0.02, 0.2)]):
        R.box(f'lupa_frame{i}', (gc[0] + dx, gc[1], gc[2] + dz), (sx, 0.03, sz_), mint, 'hand.R', bevel=0.4, sub=0)


def lupa3_extra(R, P, hc, skin, hairm, shirt, pants):
    """Lupa nova (ficha Lupa-model-sheet.png). Etapa 1: óculos redondos finos menta + '?' menta no topo do cabelo.
    Etapa 2: jaleco e cachecol (lupa_coat.py). Etapa 3: mãos com dedos, lupa, sapatos e barra da calça (lupa_props.py)."""
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    mint = M('#5fe3b5', 0.5)
    from lupa_coat import build_coat, build_scarf
    build_coat(R, P, hc)
    build_scarf(R, P)
    # óculos redondos grandes, aro fino menta, ponte curta, hastes até as orelhas (escondidas no cabelo)
    gm = M('#6fdcb6', 0.35)
    er = hr * 0.215 * P.get('eye_scale', 1.0)
    rr = er * 1.72
    ex = hr * 0.40
    ez_ = hc.z + hr * 0.04
    gy = -hr * 1.035
    for s, x in (('L', 1), ('R', -1)):
        R.torus(f'glasses.{s}', (x * ex, gy, ez_), rr, 0.0040, gm, 'head', rot=(D(90), 0, 0))
        outer = x * (ex + rr)
        R.tube(f'glasses_temple.{s}', [(outer, gy + 0.002, ez_ + 0.004), (x * hr * 1.0, -hr * 0.55, ez_ + 0.006), (x * hr * 1.03, -hr * 0.05, ez_ - hr * 0.02)],
               0.0034, gm, 'head', res=6)
    R.tube('glasses_bridge', [(-ex + rr * 0.96, gy, ez_ + rr * 0.25), (0, gy - 0.004, ez_ + rr * 0.32), (ex - rr * 0.96, gy, ez_ + rr * 0.25)], 0.0036, gm, 'head', res=6)
    # '?' menta saindo do topo do cabelo (haste + gancho), de frente para a câmera
    top = hc.z + hr * 1.30 * P.get('tuft_h', 1.0)
    pts = [(0.006, 0.006, top - 0.05), (0.003, 0.0, top), (0.0, 0.0, top + 0.03)]
    cx, cz, rq = 0.0, top + 0.064, 0.034
    for k in range(1, 17):
        a = math.radians(-90 + k * 300 / 16)                  # de baixo, pela direita, por cima, descendo à esquerda
        pts.append((cx - rq * math.cos(a), 0.0, cz + rq * math.sin(a)))
    R.tube('tuft', pts, 0.012, mint, 'head', res=8)
    # lupa na mão direita, sapatos sociais e barra da calça (lupa_props.py)
    from lupa_props import build_magnifier, build_shoes, build_trouser_hems
    build_magnifier(R, P)
    build_shoes(R, P)
    build_trouser_hems(R, P)


def import_tenis_zeca(R, P, s=0.85):
    from mathutils import Matrix
    import os as _os
    path = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'out', 'tenis_zeca.blend')
    with bpy.data.libraries.load(path, link=False) as (src, dst):
        dst.objects = list(src.objects)
    cream, orange, ivory, white = '#f0e6d2', '#e8782a', '#f6efe2', '#fbf7ee'
    def recolor(o):
        ms = []
        for m in o.data.materials:
            nm = (m.name if m else '')
            col = cream if 'Camur' in nm and 'azul' in nm else orange if ('verde' in nm or 'Borracha' in nm) else ivory
            if 'Meia' in o.name:
                col = white
            mm = M(col, 0.7)
            ms.append(mm)
        o.data.materials.clear()
        for mm in ms:
            o.data.materials.append(mm)
    hw = P['hw']
    for o in dst.objects:
        if o is None:
            continue
        sd = 'L' if o.name.endswith('.L') or '.L.' in o.name else 'R'
        xz = 0.082 if sd == 'L' else -0.082
        xp = hw if sd == 'L' else -hw
        T = Matrix.Translation((xp - s * xz, 0.0, 0.0)) @ Matrix.Scale(s, 4)
        o.data.transform(T)
        bpy.context.scene.collection.objects.link(o)
        recolor(o)
        R.bind(o, f'foot.{sd}')


def pipo_extra(R, P, hc, skin, hairm, shirt, pants):
    """Macacão-short de verdade: peitilho moldado no peito, alças sobre os ombros presas por botões, bolso, painel das costas,
    barras dobradas no short, punhos nas mangas, tênis com cadarço. Balão na mão esquerda."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector as V
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    ov = M('#e8782a', 0.85)
    ov2 = M('#cf6a22', 0.85)
    metal = M('#cfcfcf', 0.3, metal=1)
    sh = bpy.data.objects['shirt_v2']
    pn = bpy.data.objects['pants_v2']
    bmx = bmesh.new()
    bmx.from_mesh(sh.data)
    bmx.from_mesh(pn.data)
    tree = BVHTree.FromBMesh(bmx)
    zw = H - 0.012                       # base do peitilho: desce até o short
    ztop = sz - 0.085                    # topo do peitilho

    def hit(x, y0, z, d):
        r = tree.ray_cast(V((x, y0, z)), V(d), 1.0)
        return (r[0], r[1]) if r[0] is not None else (None, None)

    def mk(name, bm, mat):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        o = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(o)
        sol = o.modifiers.new('S', 'SOLIDIFY')
        sol.thickness = 0.006
        sol.offset = 1.0
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='S')
        for p in o.data.polygons:
            p.use_smooth = True
        return o
    # peitilho: grade projetada na frente do tronco, com cantos de cima arredondados
    nx, nz = 17, 15
    bm = bmesh.new()
    hwid = 0.066
    grid = [[None] * nz for _ in range(nx)]
    for i in range(nx):
        for j in range(nz):
            u = -1 + 2 * i / (nx - 1)
            v = j / (nz - 1)
            z = zw + (ztop - zw) * v
            wv = hwid * (0.92 + 0.18 * (1 - v))
            if v > 0.78:
                q = (v - 0.78) / 0.22
                wv *= math.sqrt(max(0.0, 1 - q * q * 0.55))
            p, n = hit(u * wv, -0.5, z, (0, 1, 0))
            if p is None:
                continue
            grid[i][j] = bm.verts.new(p + n * 0.0045)
    for i in range(nx - 1):
        for j in range(nz - 1):
            q = (grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1])
            if all(q):
                bm.faces.new(q)
    R.bind(mk('bib', bm, ov), 'spine')
    # bolso do peitilho
    p, n = hit(0, -0.5, zw + 0.045, (0, 1, 0))
    if p is not None:
        R.box('bib_pocket', tuple(p + n * 0.0125), (0.062, 0.006, 0.040), ov2, 'spine', bevel=0.35, sub=0)
    # alças: fita que acompanha frente -> ombro -> costas
    for sd, x in (('L', 1), ('R', -1)):
        xs = x * 0.048
        path = []
        for k in range(9):
            z = ztop - 0.01 + (sz + 0.002 - (ztop - 0.01)) * k / 8
            p, n = hit(xs, -0.5, z, (0, 1, 0))
            if p is not None:
                path.append((p + n * 0.0045, n))
        for k in range(1, 8):
            y = path[-1][0].y + (0.10 - path[-1][0].y) * k / 8 if path else 0.0
            r = tree.ray_cast(V((xs, y, 2.0)), V((0, 0, -1)), 2.0)
            if r[0] is not None:
                path.append((r[0] + r[1] * 0.0045, r[1]))
        for k in range(9):
            z = sz - 0.005 - (sz - zw - 0.02) * k / 8
            p, n = hit(xs, 0.5, z, (0, -1, 0))
            if p is not None:
                path.append((p + n * 0.0045, n))
        bm = bmesh.new()
        L = []
        for i2, (p, n) in enumerate(path):
            T = (path[min(i2 + 1, len(path) - 1)][0] - path[max(i2 - 1, 0)][0]).normalized()
            B = T.cross(n).normalized()
            L.append((bm.verts.new(p + B * 0.0115), bm.verts.new(p - B * 0.0115)))
        for i2 in range(len(L) - 1):
            bm.faces.new((L[i2][0], L[i2 + 1][0], L[i2 + 1][1], L[i2][1]))
        R.bind(mk(f'ov_strap.{sd}', bm, ov), 'spine')
        p, n = hit(xs, -0.5, ztop - 0.012, (0, 1, 0))
        if p is not None:
            R.ell(f'ov_button.{sd}', tuple(p + n * 0.0075), (0.0085, 0.0045, 0.0085), metal, 'spine', seg=12)
    # painel das costas (une as alças na cintura)
    bm = bmesh.new()
    gb = [[None] * 9 for _ in range(11)]
    for i in range(11):
        for j in range(9):
            p, n = hit((-1 + 2 * i / 10) * 0.042, 0.5, zw + 0.055 * j / 8, (0, -1, 0))
            if p is not None:
                gb[i][j] = bm.verts.new(p + n * 0.0045)
    for i in range(10):
        for j in range(8):
            q = (gb[i][j], gb[i + 1][j], gb[i + 1][j + 1], gb[i][j + 1])
            if all(q):
                bm.faces.new(q)
    R.bind(mk('ov_back', bm, ov), 'spine')
    # barras dobradas do short
    zcut = H - (H - P['knee']) * P['thigh_cloth']
    for sd, x in (('L', 1), ('R', -1)):
        pts = [v.co for v in pn.data.vertices if v.co.x * x > 0 and v.co.z < zcut + 0.02]
        if pts:
            xs_, ys_ = [c.x for c in pts], [c.y for c in pts]
            zlo = min(c.z for c in pts)
            r1 = _ring_mesh(f'short_barra.{sd}', (max(xs_) + min(xs_)) / 2, (max(ys_) + min(ys_)) / 2, zlo + 0.020,
                            (max(xs_) - min(xs_)) / 2 + 0.003, (max(ys_) - min(ys_)) / 2 + 0.003, 0.0085, ov2, R.col, flat=1.0)
            R.bind(r1, f'thigh.{sd}')
    # cós do macacão (junta peitilho e short, sem degrau)
    pw = [v.co for v in pn.data.vertices if v.co.z > H - 0.012]
    if pw:
        xs_, ys_ = [c.x for c in pw], [c.y for c in pw]
        rw = _ring_mesh('ov_cos', (max(xs_) + min(xs_)) / 2, (max(ys_) + min(ys_)) / 2, H + 0.004,
                        (max(xs_) - min(xs_)) / 2 + 0.004, (max(ys_) - min(ys_)) / 2 + 0.004, 0.0075, ov2, R.col, flat=1.0)
        R.bind(rw, 'hips')
    # punhos das mangas
    for sd, x in (('L', 1), ('R', -1)):
        zmin_s = sz - 0.03 - P['ua'] * 0.9
        zl = min(v.co.z for v in sh.data.vertices if v.co.x * x > sw * 0.85 and v.co.z > zmin_s)
        pts = [v.co for v in sh.data.vertices if v.co.x * x > sw * 0.85 and zmin_s < v.co.z < zl + 0.010]
        xs_, ys_ = [c.x for c in pts], [c.y for c in pts]
        r2 = _ring_mesh(f'manga_barra.{sd}', (max(xs_) + min(xs_)) / 2, (max(ys_) + min(ys_)) / 2, zl + 0.003,
                        (max(xs_) - min(xs_)) / 2 + 0.002, (max(ys_) - min(ys_)) / 2 + 0.001, 0.0040, shirt, R.col, flat=1.0)
        R.bind(r2, f'upperarm.{sd}')
    bmx.free()
    # tênis do Zeca (cabedal, cadarços, vira, piso, colar, meia) reduzidos para o Pipo e recoloridos (creme + laranja)
    import_tenis_zeca(R, P)
    wr = (sw + 0.02 + P.get('arm_out', 0.0), 0, sz - 0.03 - P['ua'] - P['fa'])
    R.ell('balloon', (wr[0] + 0.2, -0.02, wr[2] + 0.55), (0.12, 0.12, 0.145), M('#5fe3b5', 0.15, alpha=0.9), 'hand.L')
    R.ell('balloon_knot', (wr[0] + 0.2, -0.02, wr[2] + 0.405), (0.013, 0.013, 0.015), M('#47c79b', 0.3), 'hand.L', seg=8)
    R.tube('balloon_string', [(wr[0], -0.005, wr[2] - 0.05), (wr[0] + 0.08, -0.02, wr[2] + 0.15), (wr[0] + 0.2, -0.02, wr[2] + 0.4)], 0.0022, M('#5fe3b5', 0.4), 'hand.L')


def nena_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    from nena_poncho import build_poncho
    build_poncho(R, P)
    # suéter de tricô: punhos canelados; calça: cós elástico e barras; sapatos tipo mocassim com tira
    from math import pi
    wz = sz - 0.03 - P['ua'] - P['fa']
    cuff_m = M('#d9cdb0', 0.9)
    sh_ = bpy.data.objects.get('shirt_v2')
    ztc = P.get('zt_abs', wz + 0.04)
    for s_, x_ in (('L', 1), ('R', -1)):
        # medido pelo braço (a casca da manga pegava pontos do tronco e o punho virava um anel largo solto ao levantar o braço)
        cx_, r_ = _arm_ring(P, x_, ztc + 0.002, 0.014 + 0.002)
        cf = _ring_mesh(f'cuff.{s_}', cx_, 0.0, ztc + 0.002, r_, r_ + 0.001, 0.0095, cuff_m, R.col, flat=1.0)
        R.bind(cf, f'forearm.{s_}')
    pants_o = bpy.data.objects.get('pants_v2')
    if pants_o:
        vs = pants_o.data.vertices
        zb_ = P['ankle'] + 0.03
        for s_, x_ in (('L', 1), ('R', -1)):
            an = [v_.co for v_ in vs if abs(v_.co.z - zb_) < 0.012 and (v_.co.x * x_) > 0]
            if an:
                xs_, ys_ = [c_.x for c_ in an], [c_.y for c_ in an]
                cuf = _ring_mesh(f'trouser_cuff.{s_}', (max(xs_) + min(xs_)) / 2, (max(ys_) + min(ys_)) / 2, zb_ + 0.004,
                                 (max(xs_) - min(xs_)) / 2 + 0.003, (max(ys_) - min(ys_)) / 2 + 0.003, 0.011, M('#4a342a', 0.9), R.col, flat=1.0)
                R.bind(cuf, f'shin.{s_}')
    shoe_dk = M('#3b2619', 0.45)
    for s_, x_ in (('L', 1), ('R', -1)) if not P.get('shoe_style') else ():   # sapato antigo (bolhas); com shoe_style vem de shoes.py
        R.ell(f'toe_cap.{s_}', (x_ * P['hw'], -0.125, 0.062), (0.050, 0.060, 0.034), M('#6b4a36', 0.35), f'foot.{s_}')
        R.box(f'shoe_strap.{s_}', (x_ * P['hw'], -0.082, 0.098), (0.088, 0.030, 0.014), shoe_dk, f'foot.{s_}', bevel=0.4, sub=0)
        R.ell(f'shoe_buckle.{s_}', (x_ * P['hw'], -0.098, 0.106), (0.011, 0.007, 0.008), M('#d9b04a', 0.25, metal=1), f'foot.{s_}')
    # óculos finos ovais (aro dourado fino, ponte e hastes até as orelhas)
    er = hr * 0.215
    gl = M('#d9b04a', 0.25, metal=1)
    rx, rz = er * 1.62, er * 1.22
    ez_ = hc.z + hr * 0.04
    for s, x in (('L', 1), ('R', -1)):
        R.torus(f'glasses.{s}', (x * hr * 0.40, -hr * 1.012, ez_), rx, 0.0026, gl, 'head', rot=(D(90), 0, 0), scale=(1, rz / rx, 1))
        outer = x * (hr * 0.40 + rx)
        R.tube(f'glasses_temple.{s}', [(outer, -hr * 1.005, ez_ + 0.004), (x * hr * 0.98, -hr * 0.55, ez_ + 0.006), (x * hr * 1.02, -hr * 0.05, ez_ - hr * 0.02)],
               0.0022, gl, 'head', res=6)
    R.tube('glasses_bridge', [(-hr * 0.40 + rx, -hr * 1.012, ez_ + rz * 0.35), (0, -hr * 1.03, ez_ + rz * 0.5), (hr * 0.40 - rx, -hr * 1.012, ez_ + rz * 0.35)], 0.0022, gl, 'head', res=6)
    for s, x in (('L', 1), ('R', -1)):
        R.ell(f'earring.{s}', (x * hr * 1.05, 0, hc.z - hr * 0.32), (0.014, 0.014, 0.014), M('#f4efe4', 0.2), 'head', seg=8)


def zeca_extra(R, P, hc, skin, hairm, shirt, pants):
    H, sz, tr, sw, hr = P['H'], P['sz'], P['tr'], P['sw'], P['hr']
    y = M('#f3c623', 0.7)
    dy = M('#d9a812', 0.7)
    rim = hc.z + hr * 0.6
    R.dome('cap_crown', (0, hr * 0.04, rim), (hr * 1.13, hr * 1.13, hr * 0.8), y, 'head', thick=hr * 0.07)
    R.ell('cap_button', (0, hr * 0.04, rim + hr * 0.8), (hr * 0.11, hr * 0.11, hr * 0.07), dy, 'head', seg=12)
    # aba atras (boné virado) + sombra por baixo
    R.ell('cap_brim', (0, hr * 1.22, rim - hr * 0.02), (hr * 0.88, hr * 0.78, hr * 0.055), y, 'head', rot=(D(-10), 0, 0))
    R.ell('cap_brim_under', (0, hr * 1.22, rim - hr * 0.07), (hr * 0.84, hr * 0.74, hr * 0.03), dy, 'head', rot=(D(-10), 0, 0))
    # tira de ajuste na frente, com furos
    R.box('cap_strap', (0, -hr * 1.13, rim + hr * 0.08), (hr * 0.78, hr * 0.045, hr * 0.15), dy, 'head', bevel=0.3, sub=0)
    for i in range(5):
        R.ell(f'cap_hole{i}', ((i - 2) * hr * 0.14, -hr * 1.16, rim + hr * 0.08), (hr * 0.025, hr * 0.012, hr * 0.025), M('#3a2d05', 0.8), 'head', seg=8)
    # ilhoses
    for s_, x_ in (('L', 1), ('R', -1)):
        R.ell(f'cap_eyelet.{s_}', (x_ * hr * 0.55, -hr * 0.95, rim + hr * 0.45), (hr * 0.03, hr * 0.03, hr * 0.03), dy, 'head', seg=8)
    wr = (-(sw + 0.02), 0, sz - 0.03 - P['ua'] - P['fa'])
    bx, by, bz = wr[0] - 0.02, -0.02, wr[2] - 0.04
    R.box('board', (bx, by, bz), (0.2, 0.025, 0.78), M('#2d2d33', 0.8), 'hand.R', bevel=0.45, sub=0)
    R.box('board_edge', (bx, by + 0.014, bz), (0.205, 0.008, 0.785), M('#d8b98a', 0.7), 'hand.R', bevel=0.45, sub=0)
    for i, (dx, dz) in enumerate([(-0.085, 0.27), (0.085, 0.27), (-0.085, -0.27), (0.085, -0.27)]):
        R.cyl(f'wheel{i}', (bx + dx, by + 0.045, bz + dz), 0.03, 0.025, y, 'hand.R', rot=(0, D(90), 0), seg=16)
    for i, dz in enumerate([0.27, -0.27]):
        R.cyl(f'truck{i}', (bx, by + 0.035, bz + dz), 0.01, 0.17, M('#b8bcc2', 0.3, metal=1), 'hand.R', rot=(0, D(90), 0), seg=8)


CHARS = {
    'nico': dict(name='Nico', extra=nico_extra, shirt='#d9cdb4', pants='#3b4560', shoe='#3b4560', sole='#efe9dc',
                 hair_style='strands', sleeve=0.5, smile=0.012, face='v3', backpack=False,
                 hands='fingers', shoe_style='sneaker'),   # 2026-11-30: mãos com dedos e tênis de lona (ficha Nico-model-sheet.png)
    'lupa': dict(name='Lupa', extra=lupa_extra, H=0.88, knee=0.48, sz=1.34, hr=0.135, sw=0.18, hw=0.092, lr=0.05, ua=0.28, fa=0.25, tr=0.1,
                 skin='#c98a63', hair='#2b2d42', shirt='#ebe8e1', pants='#34363d', shoe='#1f2024', sole='#15161a',
                 hair_style='tuft', sleeve=0.0, long_sleeve=True, smile=0.017),
    # Lupa nova (em estilização, ficha Lupa-model-sheet.png); 'lupa' acima continua sendo a fonte do lupa_v2 aprovado
    'lupa3': dict(name='Lupa', extra=lupa3_extra, H=0.88, knee=0.48, sz=1.34, hr=0.135, sw=0.18, hw=0.092, lr=0.05, ua=0.28, fa=0.25, tr=0.1,
                  skin='#c68660', hair='#23253a', hair2='#2c2f48', hair3='#353954', shirt='#ebe8e1', pants='#34363d', shoe='#1f2024', sole='#15161a',
                  hair_style='lupa', sleeve=0.0, long_sleeve=True, smile=0.007,
                  face='v3', iris='#6b3a1e', eye_scale=1.02, nose_scale=0.80, lip_scale=0.75, mouth_w=0.22, head_bevel=0.50, plate_k=0.5,
                  brow_col='#1d1e2e', brow_arch=1.2, cheek_scale=1.2, blush='#d98068', lipline='#7a3a2e', lip_up='#b86a55', lip_lo='#c47a62',
                  crease='#b8775a', dimples=False, mouth_r=0.0032,
                  hands='fingers', hand_scale=0.95, curl_R=1.7, custom_shoes=True, clean_armpit=True, no_hem=True),
    'pipo': dict(name='Pipo', extra=pipo_extra, H=0.50, knee=0.27, ankle=0.06, sz=0.80, neck=0.04, hr=0.155, sw=0.12, hw=0.062,
                 ua=0.17, fa=0.15, lr=0.036, tr=0.09, skin='#c58a5f', hair='#3a2a22', hair2='#4a3426', hair3='#5a4130', shirt='#f4b98a', pants='#e8782a',
                 shoe='#f0e6d2', sole='#e8782a', thigh_cloth=0.8, shin_cloth=0.0, sleeve=0.4, hair_style='pipo2', smile=0.02,
                 foot=0.8, face='v3', iris='#5a3320', eye_scale=1.05, nose_scale=0.60, lip_scale=1.0, mouth_w=0.20, head_bevel=0.40, plate_k=0.30, dimples=False,
                 cheek_scale=1.5, blush='#e8957f', lipline='#8a4a3e', lip_up='#c98068', lip_lo='#d68f78', brow_col='#3a2a22',
                 hands='fingers', hand_scale=0.55, arm_r=(0.050, 0.040, 0.030), arm_out=0.01, no_hem=True, tenis_zeca=True, brow_arch=1.6, hair_vol=0.85, pants_top=0.504, lowerlid=False, mouth_r=0.0038,
                 ee_hole_w=0.62, ee_curve=0.55),   # 2026-12-01: visema E/I com boca pequena e curva (boca escura não sai do lábio)
    'nena': dict(name='VoNena', extra=nena_extra, H=0.66, knee=0.36, ankle=0.07, sz=1.02, neck=0.045, hr=0.13, sw=0.19, hw=0.108, lr=0.06, ua=0.23, fa=0.205, tr=0.14,
                 zt_abs=0.72, hands='fingers', hand_scale=1.0, knit=True, knit_strength=0.8, arm_r=(0.060, 0.049, 0.031), arm_out=0.04, shirt_extra=0.02, poncho_drop=0.82, hip=1.12, hip_y=1.18, belly=1.15, belly_y=1.38, bust=1.04, bust_y=1.14,
                 skin='#e4b48a', hair='#e9e9ee', shirt='#efe6d2', pants='#5a4034', shoe='#5a3b2a', sole='#3a2519',
                 hair_style='strands_nena', hair2='#cfd2da', hair3='#f4f4f8', face='v3', iris='#6a4a2e', wrinkles=1.0, cheek_scale=1.4, brow_col='#cfd2da', blush='#e8957f', lipline='#8a4a3e', lip_up='#c98068', lip_lo='#d68f78', crease='#cf9a78', mouth_w=0.33,  sleeve=0.0, long_sleeve=True, smile=0.018, mouth='#a1473f',
                 shoe_style='loafer', foot=0.92),   # 2026-11-30: mocassim marrom (ficha vo-nena.png)
    'zeca': dict(name='Zeca', extra=zeca_extra, H=1.06, knee=0.57, ankle=0.1, sz=1.56, hr=0.13, sw=0.19, hw=0.082, lr=0.042, ua=0.36, fa=0.33, tr=0.09,
                 skin='#b77649', hair='#20150f', shirt='#f3c623', pants='#e7b422', shoe='#e8e8e2', sole='#3a3a3e',
                 hair_style='curly', thigh_cloth=0.62, shin_cloth=0.0, sleeve=0.4, smile=0.02, brow=10, sock=True),
}


def finish(key):
    R, P, hc = _last
    cam = setup_scene((900, 1200))
    tz = (P['sz'] + P['nk'] if 'nk' in P else P['sz'] + P['neck'] + P['hr'] * 2) / 2 + 0.03
    dist = 3.6 * (tz / 0.9) ** 0.7 + 0.8
    views = [('front', 0), ('side', 90), ('back', 180), ('threequarter', -38)]
    return cam, tz, dist, views


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for key in (argv or list(CHARS)):
        R, P, hc = build(dict(CHARS[key]))
        cam = setup_scene((800, 1100))
        top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
        nm = key + '_v2'
        R.save(nm + '.blend')
        paths = render_views([('front', 0), ('side', 90), ('back', 180), ('threequarter', -35)], nm, cam, (0, 0, top / 2), top * 2.3)
        stitch(paths, os.path.join(OUT, nm + '_ficha.png'))
        arm = R.arm
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='POSE')
        pb = arm.pose.bones
        for b_, e_ in (('upperarm.R', (0, 0, D(128))), ('forearm.R', (D(-25), 0, 0)), ('thigh.L', (D(-35), 0, 0)), ('shin.L', (D(50), 0, 0))):
            pb[b_].rotation_mode = 'XYZ'
            pb[b_].rotation_euler = e_
        bpy.ops.object.mode_set(mode='OBJECT')
        render_views([('pose', -30)], nm, cam, (0, 0, top / 2), top * 2.3)
        print('OK', nm)
