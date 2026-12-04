"""Textura de tricô procedural (imagens geradas em código, empacotadas no .blend para exportar em GLB).
- knit_images(): mapa de cor + mapa normal ladrilháveis (pontos em "V").
- box_uv(obj, tile): UV por projeção em caixa (cada face usa o plano dominante), 1 repetição = 'tile' metros.
- knitify(mat, strength, tile_scale): liga a textura (cor multiplicada + normal) a um material existente.
"""
import bpy, bmesh, math
import numpy as np

_imgs = {}


def knit_images(size=256, stitches=8):
    if 'color' in _imgs:
        try:
            _imgs['color'].name, _imgs['normal'].name        # a cena pode ter sido recriada (Rig reinicia o arquivo): imagem sumiu
            return _imgs['color'], _imgs['normal']
        except ReferenceError:
            _imgs.clear()
    n = size
    xs = (np.arange(n) / n)[None, :].repeat(n, 0)
    ys = (np.arange(n) / n)[:, None].repeat(n, 1)
    fx = (xs * stitches) % 1.0
    fy = (ys * stitches) % 1.0
    rib = np.sin(np.pi * fx) ** 1.4
    chev = 0.65 + 0.35 * np.cos(2 * np.pi * (fy + 0.55 * np.abs(2 * fx - 1)))
    h = rib * chev
    # normais a partir do gradiente
    gx = np.roll(h, -1, 1) - np.roll(h, 1, 1)
    gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
    k = 2.0
    nx, ny, nz = -gx * k, -gy * k, np.ones_like(h)
    L = np.sqrt(nx * nx + ny * ny + nz * nz)
    nrm = np.stack([nx / L * 0.5 + 0.5, ny / L * 0.5 + 0.5, nz / L * 0.5 + 0.5, np.ones_like(h)], axis=-1)
    col = 0.84 + 0.16 * h
    colr = np.stack([col, col, col, np.ones_like(h)], axis=-1)

    import os
    from lib import OUT

    def mk(name, arr, srgb):
        tmp = bpy.data.images.new(name + '_tmp', n, n, alpha=False)
        tmp.pixels = arr.reshape(-1).tolist()
        path = os.path.join(OUT, name + '.png')
        tmp.filepath_raw = path
        tmp.file_format = 'PNG'
        tmp.save()
        bpy.data.images.remove(tmp)
        im = bpy.data.images.load(path)
        im.name = name
        im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        im.pack()
        return im
    _imgs['color'] = mk('knit_color', colr, True)
    _imgs['normal'] = mk('knit_normal', nrm, False)
    return _imgs['color'], _imgs['normal']


def box_uv(obj, tile=0.10):
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.normal_update()
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            if ax == 1:
                u, v = p.x, p.z
            elif ax == 0:
                u, v = p.y, p.z
            else:
                u, v = p.x, p.y
            l[uv].uv = (u / tile, v / tile)
    bm.to_mesh(me)
    bm.free()


def knitify(mat, strength=1.0, tile_scale=1.0):
    """Adiciona textura de tricô (cor x padrão + normal) a um material Principled existente."""
    if mat is None or mat.get('knit'):
        return
    mat['knit'] = True
    mat.use_nodes = True
    nt = mat.node_tree
    pb = nt.nodes.get('Principled BSDF')
    if pb is None:
        return
    col_img, nrm_img = knit_images()
    uvn = nt.nodes.new('ShaderNodeUVMap')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (tile_scale, tile_scale, 1.0)
    nt.links.new(uvn.outputs['UV'], mp.inputs['Vector'])
    ic = nt.nodes.new('ShaderNodeTexImage')
    ic.image = col_img
    ic.interpolation = 'Linear'
    nt.links.new(mp.outputs['Vector'], ic.inputs['Vector'])
    base = pb.inputs['Base Color'].default_value[:]
    mix = nt.nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Fac'].default_value = 1.0
    mix.inputs['Color1'].default_value = base
    nt.links.new(ic.outputs['Color'], mix.inputs['Color2'])
    nt.links.new(mix.outputs['Color'], pb.inputs['Base Color'])
    inn = nt.nodes.new('ShaderNodeTexImage')
    inn.image = nrm_img
    nt.links.new(mp.outputs['Vector'], inn.inputs['Vector'])
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nm.inputs['Strength'].default_value = strength
    nt.links.new(inn.outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], pb.inputs['Normal'])
