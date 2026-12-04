"""Expressões faciais (morph targets) e pesos de cadeia. Importado por humans.py, pixel.py e organs.py."""
import bpy
from mathutils import Vector as V
from lib import M


def add_keys(o, keys, base_fn=None):
    """keys: nome -> f(Vector)->Vector em coordenadas locais da malha. base_fn muda a forma base (Basis)."""
    orig = [v.co.copy() for v in o.data.vertices]
    if base_fn:
        for v, c in zip(o.data.vertices, orig):
            v.co = base_fn(c.copy())
    o.shape_key_add(name='Basis', from_mix=False)
    for n, f in keys.items():
        k = o.shape_key_add(name=n, from_mix=False)
        k.value = 0.0
        for i, c in enumerate(orig):
            k.data[i].co = f(c.copy())


def face_morphs(R, eyes, pupils, glints, brows, mouth, mc, mw, md, orx, orz, er, bone='head'):
    """eyes/pupils/glints/brows: {'L': obj, 'R': obj}. mouth: malha do sorriso.
    mc: centro da boca (x,y,z); mw: meia-largura; md: profundidade do arco; orx/orz: raios da boca aberta; er: raio do olho."""
    for s, o in eyes.items():
        add_keys(o, {
            'blink': lambda v: V((v.x, v.y, v.z * 0.04)),
            'blink' + s: lambda v: V((v.x, v.y, v.z * 0.04)),
            'squint': lambda v: V((v.x, v.y, v.z * 0.5 - 0.35)),
            'wide': lambda v: V((v.x * 1.12, v.y, v.z * 1.2))})
    for grp in (pupils, glints):
        for s, o in grp.items():
            sx, sy, sz = o.scale
            dx = er * 0.32
            add_keys(o, {
                'blink': lambda v: V((v.x, v.y, v.z * 0.04)),
                'blink' + s: lambda v: V((v.x, v.y, v.z * 0.04)),
                'squint': lambda v: V((v.x, v.y, v.z * 0.5 - 0.2)),
                'lookLeft': lambda v, sx=sx, dx=dx: V((v.x + dx / sx, v.y, v.z)),
                'lookRight': lambda v, sx=sx, dx=dx: V((v.x - dx / sx, v.y, v.z)),
                'lookUp': lambda v, sz=sz, dx=dx: V((v.x, v.y, v.z + dx / sz)),
                'lookDown': lambda v, sz=sz, dx=dx: V((v.x, v.y, v.z - dx / sz))})
    for s, o in brows.items():
        sx, sy, sz = o.scale
        inner = -1 if s == 'L' else 1  # extremidade interna em x local
        up, c = er * 0.55, er * 0.5
        add_keys(o, {
            'browUp': lambda v, sz=sz, up=up: V((v.x, v.y, v.z + up / sz)),
            'browDown': lambda v, sz=sz, up=up: V((v.x, v.y, v.z - up * 0.7 / sz)),
            'browAngry': lambda v, sz=sz, c=c, i=inner: V((v.x, v.y, v.z - (c / sz) * v.x * i - c * 0.3 / sz)),
            'browSad': lambda v, sz=sz, c=c, i=inner: V((v.x, v.y, v.z + (c / sz) * v.x * i + c * 0.5 / sz))})
    cx, cy, cz = mc
    zr = cz - md * 0.2
    add_keys(mouth, {
        'smile': lambda v: V((cx + (v.x - cx) * 1.15, v.y, zr + (v.z - zr) * 1.5 - md * 0.15)),
        'frown': lambda v: V((cx + (v.x - cx) * 0.9, v.y, zr - (v.z - zr) * 1.2 - md * 0.3)),
        'small': lambda v: V((cx + (v.x - cx) * 0.5, v.y, zr + (v.z - zr) * 0.4)),
        'flat': lambda v: V((cx + (v.x - cx) * 0.85, v.y, zr + (v.z - zr) * 0.1))})
    mo = R.ell('mouth_open', (cx, cy - 0.004, cz - md * 0.55), (orx, 0.012, orz), M('#4a1414', 0.4), bone)
    add_keys(mo, {'open': lambda v: V(v),
                  'openSmall': lambda v: V((v.x * 0.55, v.y, v.z * 0.5)),
                  'openWide': lambda v: V((v.x * 1.25, v.y, v.z * 1.3))},
             base_fn=lambda v: V((v.x * 0.001, v.y * 0.001, v.z * 0.001)))
    return mo


def skin_chain(R, o, bone_names, heads):
    """Pesos por proximidade entre ossos consecutivos (cadeia que dobra). heads: posição de cada osso."""
    mw = o.matrix_world
    for b in bone_names:
        if b not in o.vertex_groups:
            o.vertex_groups.new(name=b)
    for m in list(o.modifiers):
        if m.type == 'ARMATURE':
            o.modifiers.remove(m)
    md = o.modifiers.new("Armature", 'ARMATURE')
    md.object = R.arm
    for g in list(o.vertex_groups):
        if g.name not in bone_names:
            o.vertex_groups.remove(g)
    pts = [V(h) for h in heads]
    for v in o.data.vertices:
        p = mw @ v.co
        d = [(p - q).length for q in pts]
        i0, i1 = sorted(range(len(pts)), key=lambda i: d[i])[:2]
        w0, w1 = 1 / max(d[i0], 1e-5), 1 / max(d[i1], 1e-5)
        t = w0 + w1
        o.vertex_groups[bone_names[i0]].add([v.index], w0 / t, 'REPLACE')
        o.vertex_groups[bone_names[i1]].add([v.index], w1 / t, 'REPLACE')
