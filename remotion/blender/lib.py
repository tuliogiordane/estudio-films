"""Biblioteca de modelagem do elenco (Blender 5.x, headless).
Peças rígidas (elipsoides/caixas arredondadas) ligadas a ossos por vertex group + Armature.
Convenção: personagem olha para -Y; esquerda do personagem = +X; Z para cima; metros.
"""
import bpy, math, os
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

# ---------- cor / material ----------
def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1]

_mats = {}
def M(hexc, rough=0.55, metal=0.0, alpha=1.0, sss=0.0, emit=None):
    key = (hexc, rough, metal, alpha, sss, emit)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new("m_" + hexc.lstrip('#'))
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    try:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (0.6, 0.3, 0.2)
    except Exception:
        pass
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            m.blend_method = 'BLEND'
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit)
        b.inputs["Emission Strength"].default_value = 1.0
    _mats[key] = m
    return m

# ---------- cena ----------
class Rig:
    def __init__(self, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        _mats.clear()
        self.name = name
        self.col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(self.col)
        self.arm = None
        self.parts = []

    # -- armadura
    def bones(self, spec):
        """spec: lista de (nome, head, tail, parent)"""
        ad = bpy.data.armatures.new(self.name + "_arm")
        self.arm = bpy.data.objects.new(self.name + "_Rig", ad)
        self.col.objects.link(self.arm)
        bpy.context.view_layer.objects.active = self.arm
        self.arm.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT')
        eb = ad.edit_bones
        for n, h, t, p in spec:
            b = eb.new(n)
            b.head = Vector(h)
            b.tail = Vector(t)
            if p:
                b.parent = eb[p]
        bpy.ops.object.mode_set(mode='OBJECT')
        ad.display_type = 'STICK'
        self.arm.show_in_front = True

    def bind(self, o, bone, smooth=True):
        for c in o.users_collection:
            c.objects.unlink(o)
        self.col.objects.link(o)
        if smooth and o.type == 'MESH':
            for p in o.data.polygons:
                p.use_smooth = True
        o.parent = self.arm
        if bone:
            vg = o.vertex_groups.new(name=bone)
            vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
            md = o.modifiers.new("Armature", 'ARMATURE')
            md.object = self.arm
        self.parts.append(o)
        return o

    # -- primitivas
    def ell(self, name, c, r, mat, bone, rot=None, seg=20):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(8, seg // 2), radius=1, location=c)
        o = bpy.context.active_object
        o.name = name
        o.scale = r
        if rot:
            o.rotation_euler = rot
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def dome(self, name, c, r, mat, bone, rot=None, thick=0.01, seg=32):
        """Meia esfera oca (corta abaixo do equador) com espessura."""
        import bmesh
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=c)
        o = bpy.context.active_object
        o.name = name
        bm = bmesh.new()
        bm.from_mesh(o.data)
        kill = [v for v in bm.verts if v.co.z < -1e-4]
        bmesh.ops.delete(bm, geom=kill, context='VERTS')
        bm.to_mesh(o.data)
        bm.free()
        o.scale = r
        if rot:
            o.rotation_euler = rot
        sm = o.modifiers.new("Solid", 'SOLIDIFY')
        sm.thickness = thick
        sm.offset = -1
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def box(self, name, c, size, mat, bone, rot=None, bevel=0.3, sub=1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=c)
        o = bpy.context.active_object
        o.name = name
        o.scale = size
        if rot:
            o.rotation_euler = rot
        bpy.ops.object.transform_apply(scale=True)
        bv = o.modifiers.new("Bevel", 'BEVEL')
        bv.width = min(size) * bevel
        bv.segments = 4
        if sub:
            s = o.modifiers.new("Sub", 'SUBSURF')
            s.levels = sub
            s.render_levels = sub
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def cyl(self, name, c, r, depth, mat, bone, rot=None, seg=24):
        bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=c)
        o = bpy.context.active_object
        o.name = name
        if rot:
            o.rotation_euler = rot
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def torus(self, name, c, R, r, mat, bone, rot=None, scale=None):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=c, major_segments=32, minor_segments=12)
        o = bpy.context.active_object
        o.name = name
        if rot:
            o.rotation_euler = rot
        if scale:
            o.scale = scale
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def limb(self, name, p0, p1, r0, r1, mat, bone, t0=0.0, t1=1.0, grow=1.0):
        """Elipsoide ao longo de p0->p1 (trecho t0..t1)."""
        a, b = Vector(p0), Vector(p1)
        d = b - a
        A, B = a + d * t0, a + d * t1
        mid = (A + B) / 2
        L = (B - A).length
        r = (r0 + r1) / 2 * grow
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1, location=mid)
        o = bpy.context.active_object
        o.name = name
        o.scale = (r, r, L / 2 * 1.08)
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def tube(self, name, pts, r, mat, bone=None, res=8, cyclic=False):
        cu = bpy.data.curves.new(name, 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = r
        cu.bevel_resolution = 4
        sp = cu.splines.new('BEZIER')
        sp.bezier_points.add(len(pts) - 1)
        for bp, p in zip(sp.bezier_points, pts):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
        sp.use_cyclic_u = cyclic
        sp.resolution_u = res
        o = bpy.data.objects.new(name, cu)
        self.col.objects.link(o)
        # 2026-12-01: desmarcar tudo antes de converter. Antes, a peça criada logo antes (ainda selecionada) era convertida
        # junto e PERDIA o modificador Armature: cílios, pálpebras e uma narina não seguiam a cabeça no Remotion.
        for x in list(bpy.context.selected_objects):
            x.select_set(False)
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.convert(target='MESH')
        o = bpy.context.active_object
        o.data.materials.append(mat)
        return self.bind(o, bone)

    def smile(self, name, c, w, depth, thick, mat, bone):
        """Boca em arco (sorriso depth>0, triste depth<0) no plano XZ, centrada em c."""
        pts = [(c[0] - w, c[1], c[2] + depth * 0.6), (c[0], c[1] - 0.004, c[2] - depth), (c[0] + w, c[1], c[2] + depth * 0.6)]
        return self.tube(name, pts, thick, mat, bone)

    def save(self, fname):
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, fname))


# ---------- cena de render ----------
def setup_scene(res=(1200, 1200), samples=48):
    sc = bpy.context.scene
    try:
        sc.render.engine = 'BLENDER_EEVEE'
    except Exception:
        sc.render.engine = 'CYCLES'
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'Standard'
    try:
        sc.eevee.taa_render_samples = samples
    except Exception:
        pass
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = lin('#0b4a50')
    bg.inputs[1].default_value = 0.9
    # chão
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    fl = bpy.context.active_object
    fl.name = "Floor"
    fm = bpy.data.materials.new("floor")
    fm.use_nodes = True
    nt = fm.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs[0].default_value = lin('#0b4a50')
    em.inputs[1].default_value = 0.9
    ou = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], ou.inputs[0])
    fl.data.materials.append(fm)
    # sombra de contato
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, -0.03, 0.003))
    sh = bpy.context.active_object
    sh.name = "ContactShadow"
    sh.scale = (0.38, 0.3, 0.002)
    sm = bpy.data.materials.new("shadow")
    sm.use_nodes = True
    sb = sm.node_tree.nodes["Principled BSDF"]
    sb.inputs["Base Color"].default_value = (0, 0.01, 0.01, 1)
    sb.inputs["Roughness"].default_value = 1.0
    try:
        sb.inputs["Specular IOR Level"].default_value = 0.0
    except Exception:
        pass
    sb.inputs["Alpha"].default_value = 0.5
    try:
        sm.surface_render_method = 'BLENDED'
    except Exception:
        pass
    sh.data.materials.append(sm)
    # luzes
    def light(n, kind, loc, energy, col, size=2):
        d = bpy.data.lights.new(n, kind)
        d.energy = energy
        d.color = col[:3]
        if kind == 'AREA':
            d.size = size
        o = bpy.data.objects.new(n, d)
        bpy.context.scene.collection.objects.link(o)
        o.location = loc
        direction = Vector((0, 0, 1)) - Vector(loc)
        o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        return o
    light("Key", 'AREA', (-2.5, -3.5, 3.5), 520, (1, 1, 1), 3)
    light("Fill", 'AREA', (3.5, -2.5, 1.5), 180, (0.85, 0.95, 1), 3)
    light("Rim", 'AREA', (1.5, 3.5, 2.5), 220, (0.37, 0.89, 0.71), 2)
    cam = bpy.data.cameras.new("Cam")
    cam.lens = 70
    co = bpy.data.objects.new("Cam", cam)
    bpy.context.scene.collection.objects.link(co)
    sc.camera = co
    return co


def aim(co, loc, target):
    co.location = loc
    co.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


def render_views(views, prefix, cam, target, dist, res=(1200, 1200)):
    """views: lista de (nome, azimute_graus). Retorna caminhos. Câmera orbita ao redor de target."""
    paths = []
    for n, az in views:
        a = math.radians(az)
        loc = (target[0] + math.sin(a) * dist, target[1] - math.cos(a) * dist, target[2] + 0.05)
        aim(cam, loc, target)
        p = os.path.join(OUT, f"{prefix}_{n}.png")
        bpy.context.scene.render.filepath = p
        bpy.ops.render.render(write_still=True)
        paths.append(p)
    return paths


def stitch(paths, outpath):
    import numpy as np
    arrs = []
    for p in paths:
        im = bpy.data.images.load(p)
        w, h = im.size
        arrs.append(np.array(im.pixels[:]).reshape(h, w, 4))
        bpy.data.images.remove(im)
    big = np.concatenate(arrs, axis=1)
    out = bpy.data.images.new("sheet", big.shape[1], big.shape[0], alpha=True)
    out.pixels = big.flatten().tolist()
    out.filepath_raw = outpath
    out.file_format = 'PNG'
    out.save()
    bpy.data.images.remove(out)
