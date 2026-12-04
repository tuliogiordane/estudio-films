"""Teste da correção da axila (clean_armpit) no elenco de humans_v2: para cada personagem, monta com e sem a correção,
levanta o braço direito (mesma pose do teste da Lupa) e conta arestas que esticam. Salva out/<nome>_axila.blend (com correção)
e renderiza out/<nome>_axila_frente.png / _tq.png. NÃO regrava nenhum arquivo aprovado.
Rodar: blender -b -P cast_armpit_test.py -- nico nena pipo zeca"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import humans_v2

D = math.radians
POSE = {'upperarm.R': (-30, 0, 25), 'forearm.R': (-115, 0, -15), 'hand.R': (45, 0, 15)}


def pose(R, on=True):
    pb = R.arm.pose.bones
    for b, e in POSE.items():
        pb[b].rotation_mode = 'XYZ'
        pb[b].rotation_euler = tuple(D(a) for a in e) if on else (0, 0, 0)
    bpy.context.view_layer.update()


def edge_lengths():
    dg = bpy.context.evaluated_depsgraph_get()
    out = {}
    for o in bpy.data.objects:
        if o.type != 'MESH' or not any(m.type == 'ARMATURE' for m in o.modifiers):
            continue
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        out[o.name] = [(me.vertices[a].co - me.vertices[b].co).length for a, b in (ed.vertices for ed in me.edges)]
        e.to_mesh_clear()
    return out


def stretched(R):
    pose(R, False)
    rest = edge_lengths()
    pose(R, True)
    pz = edge_lengths()
    res = {}
    for k in pz:
        if k in rest and len(rest[k]) == len(pz[k]):
            n = sum(1 for a, b in zip(rest[k], pz[k]) if b > a * 3 + 0.03)
            if n:
                res[k] = n
    return res


argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['nico', 'nena', 'pipo', 'zeca']
for key in [a for a in argv if a in humans_v2.CHARS]:
    rep = {}
    for flag in (False, True):
        P0 = dict(humans_v2.CHARS[key])
        P0['clean_armpit'] = flag
        R, P, hc = humans_v2.build(P0)
        rep[flag] = stretched(R)
    print('AXILA', key, 'ANTES', rep[False], 'DEPOIS', rep[True])
    R.save(f'{key}_axila.blend')
    if 'norender' in sys.argv:
        continue
    cam = setup_scene((800, 1100))
    top = P['sz'] + P['neck'] + P['hr'] * 2 + 0.05
    render_views([('frente', 0), ('tq', -35)], f'{key}_axila', cam, (0, 0, top / 2), top * 2.3)
    if 'rest' in sys.argv:
        pose(R, False)
        render_views([('repouso', 0), ('repouso_tq', -35)], f'{key}_axila', cam, (0, 0, top / 2), top * 2.3)
print('OK')
