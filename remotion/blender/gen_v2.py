"""Gera blender/humans_v2.py (TESTE de corpo remodelado) a partir de humans.py, sem alterar humans.py.
Corpo contínuo (Skin modifier + Subsurf), roupa como cascas, pesos automáticos. Rodar com python normal."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'humans.py'), encoding='utf8').read()

# --- tronco: sem elipsoides (vira malha contínua); pescoço sai do corpo contínuo
a = s.index("    # ---------- tronco ----------")
b = s.index("    # ---------- cabeça ----------")
s = s[:a] + "    skin_body(R, P, skin, shirt, pants)\n\n" + s[b:]
# --- braços: tirar tudo (mãos/polegares vêm do corpo contínuo)
a = s.index("    # ---------- braços ----------")
b = s.index("    # ---------- pernas ----------")
s = s[:a] + s[b:]
# --- pernas: só sapatos
a = s.index("    # ---------- pernas ----------")
b = s.index("    # ---------- cabelo ----------")
legs = '''    # ---------- sapatos ----------
    for s, x in (('L', 1), ('R', -1)):
        fl = P.get('foot', 1.0)
        R.ell(f'shoe.{s}', (x * hw, -0.05 * fl, 0.058 * fl + 0.012), (0.058 * fl, 0.125 * fl, 0.05 * fl), shoe, f'foot.{s}')
        R.box(f'sole.{s}', (x * hw, -0.05 * fl, 0.022), (0.118 * fl, 0.262 * fl, 0.042), sole, f'foot.{s}', bevel=0.45, sub=1)

'''
s = s[:a] + legs + s[b:]

skin_body = r'''

def _subset(me, pred, name, thick, mat, col):
    """Nova malha só com as faces que passam em pred(centro); solidify para virar casca (roupa)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    keep = [f for f in bm.faces if pred(f.calc_center_median())]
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


def skin_body(R, P, skin, shirt, pants):
    H, sz, nk, hw, sw, ua, fa, tr, knee, ank = P['H'], P['sz'], P['neck'], P['hw'], P['sw'], P['ua'], P['fa'], P['tr'], P['knee'], P['ankle']
    k = P['lr'] / 0.055
    verts, rad, edges = [], [], []
    def v(p, r):
        verts.append(p); rad.append(r)
        return len(verts) - 1
    pel = v((0, 0, H), (hw * 1.5, tr * 0.95))
    bel = v((0, 0, H + 0.16), (sw * 0.7, tr * 0.88))
    che = v((0, 0, sz - 0.13), (sw * 0.86, tr * 0.98))
    nb = v((0, 0, sz + 0.0), (P['hr'] * 0.33, P['hr'] * 0.33))
    nt = v((0, 0, sz + nk + 0.03), (P['hr'] * 0.28, P['hr'] * 0.28))
    edges += [(pel, bel), (bel, che), (che, nb), (nb, nt)]
    for x in (1, -1):
        shj = v((x * sw * 0.93, 0, sz - 0.045), (0.056 * k, 0.058 * k)); edges.append((che, shj))
        el = v((x * (sw + 0.01), 0, sz - 0.03 - ua), (0.043 * k, 0.045 * k)); edges.append((shj, el))
        wr = v((x * (sw + 0.02), 0, sz - 0.03 - ua - fa), (0.033 * k, 0.034 * k)); edges.append((el, wr))
        hd = v((x * (sw + 0.02), -0.004, sz - 0.03 - ua - fa - 0.06), (0.038 * k, 0.026 * k)); edges.append((wr, hd))
        ft = v((x * (sw + 0.02), -0.004, sz - 0.03 - ua - fa - 0.125), (0.03 * k, 0.02 * k)); edges.append((hd, ft))
        hp = v((x * hw, 0, H - 0.06), (0.08 * k, 0.088 * k)); edges.append((pel, hp))
        kn = v((x * hw, 0, knee), (0.052 * k, 0.056 * k)); edges.append((hp, kn))
        an = v((x * hw, 0, ank + 0.02), (0.038 * k, 0.042 * k)); edges.append((kn, an))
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
    zb = (ank + 0.03) if P['shin_cloth'] > 0 else (H - (H - knee) * P['thigh_cloth'])
    bm = bmesh.new()
    bm.from_mesh(me)
    for zc in (H, H + 0.075, zt, zb, sz):
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, zc), plane_no=(0, 0, 1))
    bm.to_mesh(me)
    bm.free()
    shirt_o = _subset(me, lambda c: (c.z > H + 0.001 and c.z < sz + 0.001 and abs(c.x) < sw * 0.95) or
                      (abs(c.x) >= sw * 0.7 and abs(c.x) < sw + 0.07 and c.z > zt and c.z < sz + 0.001), 'shirt_v2', 0.014, shirt, R.col)
    pants_o = _subset(me, lambda c: c.z < H + 0.075 and c.z > zb and abs(c.x) < hw + 0.052 * k * 1.4 + 0.01, 'pants_v2', 0.011, pants, R.col)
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
    for o in (shirt_o, pants_o):
        for p in o.data.polygons:
            p.use_smooth = True
        for n in names.values():
            o.vertex_groups.new(name=n)
        for vv in o.data.vertices:
            co, i, d = kd.find(vv.co)
            for g in ob.data.vertices[i].groups:
                o.vertex_groups[names[g.group]].add([vv.index], g.weight, 'REPLACE')
        o.parent = R.arm
        md = o.modifiers.new('Armature', 'ARMATURE')
        md.object = R.arm
        R.parts.append(o)
'''
s = s.replace("def build(P):", skin_body + "\n\ndef build(P):", 1)
# main: todos os humanos, arquivos <nome>_v2
a = s.index("if __name__ == '__main__':")
s = s[:a] + '''if __name__ == '__main__':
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
'''
s = re.sub(r".*coat_body.*\n", "", s)
open(os.path.join(HERE, 'humans_v2.py'), 'w', encoding='utf8').write(s)
print('gerado humans_v2.py')
