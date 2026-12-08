# Coração de atlas realista-estilizado com coronárias, veia, gordura e átrios (ep. 03 stent). Ref.: referencias/03-stent/A1.
# Frente = -Y; lado esquerdo do paciente = +X (direita da imagem). Roda: python ../.claude/skills/blender-core/scripts/run_in_blender.py scripts/blender/coracao.py
import bpy, bmesh, math, os, random
from mathutils import Vector, Quaternion
from mathutils.bvhtree import BVHTree
SAIDA = os.path.abspath("public/modelos/stent03"); PREV = os.path.abspath("out/stent03")
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
hexc = lambda h: tuple(((int(h.lstrip("#")[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))

def mat(nome, cor, rough=0.5, coat=0.0, sss=0.0, em=0.0, bump=0.0, bump_escala=60.0):
    m = bpy.data.materials.new(nome); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(cor), 1); b.inputs["Roughness"].default_value = rough
    for k, v in (("Coat Weight", coat), ("Subsurface Weight", sss)):
        if k in b.inputs: b.inputs[k].default_value = v
    if sss and "Subsurface Radius" in b.inputs: b.inputs["Subsurface Radius"].default_value = (0.5, 0.15, 0.1)
    if "Coat Roughness" in b.inputs: b.inputs["Coat Roughness"].default_value = 0.22
    if em: b.inputs["Emission Color"].default_value = (*hexc(cor), 1); b.inputs["Emission Strength"].default_value = em
    if bump:
        ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = bump_escala; ns.inputs["Detail"].default_value = 6
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        nt.links.new(ns.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m
M_MIO = mat("Miocardio", "#c9666b", 0.5, 0.35, 0.25, bump=0.12, bump_escala=45)
M_ATR = mat("Atrio", "#a6525f", 0.55, 0.3, 0.2, bump=0.1, bump_escala=50)
M_AOR = mat("Aorta", "#e6a79b", 0.45, 0.3, 0.15, bump=0.05)
M_PUL = mat("Pulmonar", "#7f9fd0", 0.45, 0.3, 0.15, bump=0.05)
M_COR = mat("Coronaria", "#e83a2f", 0.3, 0.5, 0, 0.25)
M_VEI = mat("VeiaCardiaca", "#4f6fb8", 0.35, 0.5, 0, 0.1)
M_GOR = mat("Gordura", "#ecc04e", 0.7, 0.1, 0.4, bump=0.4, bump_escala=18)

def para_malha(ob_meta, nome, mat_):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob_meta.evaluated_get(dg))
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(mat_)
    return ob

# --- corpo: esfera deformada (base larga, ápice inclinado, sulco, bojo do ventrículo direito)
import numpy as np
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=160, v_segments=100, radius=1.0)
me = bpy.data.meshes.new("Ventriculos"); bm.to_mesh(me); bm.free()
corpo = bpy.data.objects.new("Ventriculos", me); bpy.context.scene.collection.objects.link(corpo); me.materials.append(M_MIO)
co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
x, y, z = co[:, 0].copy(), co[:, 1].copy(), co[:, 2].copy()
t = (z + 1) / 2
lar = 0.80 + 0.26 * t ** 0.8
afila = 1 - 0.55 * np.clip((0.55 - t) / 0.55, 0, 1) ** 1.35
x = x * lar * afila * 1.04
y = y * 0.76 * afila * (0.9 + 0.2 * t)
z = z * 1.08
x = x + 0.34 * (1 - t) ** 1.5
frente = y < 0
# bojo do ventrículo direito (frente, lado esquerdo da imagem) e sulco interventricular
y = np.where(frente, y - 0.10 * np.exp(-((x + 0.38) ** 2) / 0.18) * np.exp(-((z + 0.1) ** 2) / 0.7), y)
xs = 0.06 + 0.36 * (1 - t) ** 1.2
y = np.where(frente & (t > 0.04), y + 0.055 * np.exp(-((x - xs) ** 2) / 0.012), y)
me.vertices.foreach_set("co", np.stack([x, y, z], 1).ravel()); me.update()
for p in me.polygons: p.use_smooth = True
bpy.context.view_layer.update(); bvh_dg = bpy.context.evaluated_depsgraph_get()

def esfera(nome, c, s, m_, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1.0)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob)
    ob.location = c; ob.scale = s; ob.rotation_euler = rot; me.materials.append(m_)
    for p in me.polygons: p.use_smooth = True
    return ob
esfera("AtrioDireito", (-0.62, -0.05, 0.72), (0.40, 0.36, 0.44), M_ATR)
esfera("AuriculaDireita", (-0.36, -0.40, 0.84), (0.28, 0.14, 0.24), M_ATR, (0, 0.5, 0.3))
esfera("AuriculaEsquerda", (0.58, -0.28, 0.80), (0.24, 0.14, 0.24), M_ATR, (0, -0.4, -0.3))
esfera("AtrioEsquerdo", (0.15, 0.3, 0.80), (0.5, 0.3, 0.28), M_ATR)

def spline(pts, n=50):
    P = [Vector(p) for p in pts]; out = []
    for i in range(n + 1):
        u = i / n * (len(P) - 1); k = min(int(u), len(P) - 2); f = u - k
        p0 = P[max(k - 1, 0)]; p1 = P[k]; p2 = P[k + 1]; p3 = P[min(k + 2, len(P) - 1)]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3))
    return out
def tubo(nome, pts, raio, m_, afina=False, n=50, fim=0.35):
    cu = bpy.data.curves.new(nome, "CURVE"); cu.dimensions = "3D"
    sp = cu.splines.new("POLY"); P = spline(pts, n); sp.points.add(len(P) - 1)
    for i, p in enumerate(P):
        sp.points[i].co = (p.x, p.y, p.z, 1); sp.points[i].radius = (1 - (1 - fim) * i / len(P)) if afina else 1.0
    cu.bevel_depth = raio; cu.bevel_resolution = 5; cu.use_fill_caps = True; cu.materials.append(m_)
    ob = bpy.data.objects.new(nome, cu); bpy.context.scene.collection.objects.link(ob); return ob
tubo("Aorta", [(0.02, 0.02, 0.62), (0.02, 0.04, 1.2), (0.15, 0.06, 1.62), (0.52, 0.08, 1.8), (0.92, 0.12, 1.55), (1.02, 0.2, 1.1)], 0.18, M_AOR, afina=True, fim=0.8)
esfera("RaizAorta", (0.02, 0.03, 0.78), (0.26, 0.24, 0.2), M_AOR)
for k, (bx, br) in enumerate(((0.26, 0.065), (0.46, 0.05), (0.66, 0.055))):
    tubo(f"RamoArco{k}", [(bx, 0.07, 1.75), (bx + 0.02, 0.06, 2.0), (bx + 0.05 * (k - 1), 0.05, 2.25)], br, M_AOR, afina=True, fim=0.7)
tubo("TroncoPulmonar", [(-0.12, -0.38, 0.45), (0.02, -0.4, 0.95), (0.28, -0.3, 1.26), (0.6, -0.12, 1.4), (0.95, 0.0, 1.38), (1.25, 0.12, 1.3)], 0.17, M_PUL, afina=True, fim=0.6, n=80)
esfera("RaizPulmonar", (-0.1, -0.38, 0.55), (0.2, 0.2, 0.18), M_PUL)
tubo("ArteriaPulmonarDir", [(0.45, -0.1, 1.35), (0.0, 0.1, 1.45), (-0.5, 0.15, 1.35)], 0.1, M_PUL, afina=True, fim=0.7)
tubo("VeiaCavaSuperior", [(-0.72, 0.0, 1.0), (-0.74, 0.0, 1.5), (-0.7, 0.05, 2.0)], 0.14, M_PUL)

bvh = BVHTree.FromObject(corpo, bvh_dg)
def sup(x, z, folga=0.025):
    hit, nor, idx, d = bvh.ray_cast(Vector((x, -6, z)), Vector((0, 1, 0)), 20)
    return None if hit is None else hit + nor * folga
def trilha(nome, xz, raio, m_, desloc=(0, 0), afina=True):
    pts = []
    for q in spline([(a, 0, b) for a, b in xz], 40):
        p = sup(q.x + desloc[0], q.z + desloc[1])
        if p is not None: pts.append(tuple(p))
    if len(pts) >= 3: tubo(nome, pts, raio, m_, afina=afina, n=max(10, len(pts)))
LAD = [(0.0, 0.62), (0.1, 0.25), (0.24, -0.2), (0.4, -0.62), (0.52, -0.98)]
trilha("DescendenteAnterior", LAD, 0.04, M_COR)
trilha("Diagonal1", [(0.08, 0.38), (0.45, 0.28), (0.76, -0.05), (0.86, -0.35)], 0.024, M_COR)
trilha("Diagonal2", [(0.18, 0.0), (0.5, -0.1), (0.72, -0.5), (0.74, -0.75)], 0.022, M_COR)
trilha("Circunflexa", [(0.05, 0.65), (0.4, 0.68), (0.72, 0.52), (0.92, 0.2)], 0.035, M_COR)
trilha("Marginal", [(0.68, 0.56), (0.92, 0.1), (0.95, -0.3)], 0.022, M_COR)
trilha("CoronariaDireita", [(-0.12, 0.7), (-0.5, 0.64), (-0.84, 0.36), (-0.97, -0.05), (-0.82, -0.45), (-0.55, -0.78)], 0.038, M_COR)
trilha("MarginalDireita", [(-0.84, 0.12), (-0.72, -0.4), (-0.5, -0.8)], 0.02, M_COR)
trilha("VeiaCardiacaMagna", LAD, 0.03, M_VEI, desloc=(0.1, 0.0))
# gordura no sulco atrioventricular e interventricular: glóbulos irregulares seguindo as coronárias
def gordura(xz, ncel, folga=0.0, dx=0.0, dz=0.0, esc=(0.05, 0.1)):
    pts = spline([(a, 0, b) for a, b in xz], ncel * 3)
    for q in pts:
        if random.random() < 0.55: continue
        p = sup(q.x + dx + random.uniform(-0.04, 0.04), q.z + dz + random.uniform(-0.04, 0.04), folga)
        if p is None: continue
        r = random.uniform(*esc)
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        me = bpy.data.meshes.new("G"); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new("Gordura", me); bpy.context.scene.collection.objects.link(ob)
        ob.location = p; ob.scale = (r * random.uniform(1.0, 1.6), r * 0.7, r * random.uniform(0.8, 1.2)); me.materials.append(M_GOR)
        for pl in me.polygons: pl.use_smooth = True
gordura([(-0.14, 0.62), (-0.5, 0.57), (-0.82, 0.3), (-0.95, -0.05), (-0.8, -0.4)], 22, dz=-0.07)
gordura([(0.03, 0.58), (0.4, 0.6), (0.72, 0.46)], 16, dz=-0.07)
gordura(LAD, 18, dx=-0.07, esc=(0.03, 0.06))
gordura([(0.24, -0.2), (0.52, -0.98)], 8, dx=0.05, esc=(0.03, 0.05))

# --- converte curvas em malha, aplica relevo no corpo e exporta
for o in list(bpy.context.scene.objects):
    if o.type == "CURVE":
        dgp = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dgp))
        n = o.name; ms = list(o.data.materials); bpy.data.objects.remove(o)
        no = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(no)
        for m_ in ms: no.data.materials.append(m_)
        for p in me.polygons: p.use_smooth = True
tex = bpy.data.textures.new("Relevo", "CLOUDS"); tex.noise_scale = 0.35
for o in bpy.context.scene.objects:
    pass
d = corpo.modifiers.new("Relevo", "DISPLACE"); t2 = bpy.data.textures.new("R2", "CLOUDS"); t2.noise_scale = 0.18; d.texture = t2; d.strength = 0.018
os.makedirs(SAIDA, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "coracao.glb"), export_format="GLB", use_selection=True, export_apply=True)

cena = bpy.context.scene; cena.render.engine = "CYCLES"; cena.cycles.samples = 48; cena.cycles.use_denoising = True
cena.render.resolution_x, cena.render.resolution_y = 900, 1200; cena.render.filepath = os.path.join(PREV, "coracao-blender.png")
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); cena.collection.objects.link(cam)
cam.data.lens = 75; cam.location = (0.1, -9.5, 0.55); cam.rotation_euler = (math.radians(90), 0, 0); cena.camera = cam
for nome, loc, en, tam in (("Chave", (-4, -6, 5), 700, 4), ("Preen", (5, -4, 0.5), 260, 4), ("Borda", (1, 5, 4), 400, 4)):
    l = bpy.data.objects.new(nome, bpy.data.lights.new(nome, "AREA")); l.data.energy = en; l.data.size = tam; l.location = loc
    l.rotation_euler = (math.radians(75), 0, math.radians(20)); cena.collection.objects.link(l)
cena.world = bpy.data.worlds.new("W"); cena.world.use_nodes = True
bg = cena.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (*hexc("#0b4a50"), 1); bg.inputs["Strength"].default_value = 0.8
bpy.ops.render.render(write_still=True)
print("tris", sum(len(o.data.polygons) for o in cena.objects if o.type == "MESH"), [o.name for o in cena.objects if o.type == "MESH"])
