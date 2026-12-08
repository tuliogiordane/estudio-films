# Balão de angioplastia dobrado em 3 asas enroladas no cateter (ep. 03 stent). Ref.: referencias/03-stent/E5 (patentes 5342307/5350361).
# Eixo do cateter = +X. Roda: python ../.claude/skills/blender-core/scripts/run_in_blender.py scripts/blender/balao.py
import bpy, bmesh, math, os
SAIDA = os.path.abspath("public/modelos/stent03"); PREV = os.path.abspath("out/stent03")
bpy.ops.wm.read_factory_settings(use_empty=True)
hexc = lambda h: tuple(((int(h.lstrip("#")[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(n, c, r=0.4, alpha=1.0, em=0.0):
    m = bpy.data.materials.new(n); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hexc(c), 1); b.inputs["Roughness"].default_value = r
    if alpha < 1: b.inputs["Alpha"].default_value = alpha; m.surface_render_method = "BLENDED"
    if em: b.inputs["Emission Color"].default_value = (*hexc(c), 1); b.inputs["Emission Strength"].default_value = em
    return m
M_FIO = mat("Cateter", "#e8f0ef", 0.35); M_ASA = mat("BalaoDobrado", "#cffbe9", 0.3, 0.92); M_MARCA = mat("Marcador", "#7fe3c4", 0.3, 1, 0.3)
COMP = 1.8; R0 = 0.07
def novo(nome, bm, m_):
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(m_)
    for p in me.polygons: p.use_smooth = True
    return ob
# cateter + marcadores
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=R0, radius2=R0, depth=COMP + 1.6)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=__import__("mathutils").Matrix.Rotation(math.pi / 2, 3, "Y")); novo("Cateter", bm, M_FIO)
for i, x in enumerate((-COMP / 2, COMP / 2)):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=R0 * 1.5, radius2=R0 * 1.5, depth=0.07)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=__import__("mathutils").Matrix.Rotation(math.pi / 2, 3, "Y"))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x * 0.92, 0, 0)); novo(f"Marcador{i}", bm, M_MARCA)
# 3 asas enroladas: sai radialmente e enrola ao redor do cateter (espiral para dentro)
def asa(k):
    th = k * 2 * math.pi / 3
    bm = bmesh.new(); N = 24; NX = 18; linhas = []
    for j in range(NX + 1):
        x = -COMP * 0.44 + COMP * 0.88 * j / NX
        # afunila nas pontas (asa fica mais baixa perto dos ombros)
        f = min(1.0, min(j, NX - j) / 3.0) ** 0.7
        lin = []
        for i in range(N + 1):
            s = i / N
            if s < 0.4:
                r = R0 + (0.17 * f) * (s / 0.4); a = th
            else:
                u = (s - 0.4) / 0.6
                r = R0 + 0.17 * f - (0.17 * f - 0.04) * u; a = th + u * math.radians(105)
            lin.append(bm.verts.new((x, r * math.cos(a), r * math.sin(a))))
        linhas.append(lin)
    for j in range(NX):
        for i in range(N): bm.faces.new((linhas[j][i], linhas[j][i + 1], linhas[j + 1][i + 1], linhas[j + 1][i]))
    ob = novo(f"Asa{k}", bm, M_ASA)
    md = ob.modifiers.new("Esp", "SOLIDIFY"); md.thickness = 0.018; md.offset = 0
    return ob
for k in range(3): asa(k)
os.makedirs(SAIDA, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.path.join(SAIDA, "balao-dobrado.glb"), export_format="GLB", use_selection=True, export_apply=True)
cena = bpy.context.scene; cena.render.engine = "BLENDER_EEVEE"; cena.render.resolution_x, cena.render.resolution_y = 1200, 700
cena.render.filepath = os.path.join(PREV, "balao-blender.png")
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); cena.collection.objects.link(cam); cam.data.lens = 85
cam.location = (-5.5, -5.2, 2.2); cam.rotation_euler = (math.radians(72), 0, math.radians(-47)); cena.camera = cam
for nome, loc, en in (("L1", (-3, -5, 5), 800), ("L2", (4, -3, 1), 400), ("L3", (2, 4, 4), 500)):
    l = bpy.data.objects.new(nome, bpy.data.lights.new(nome, "AREA")); l.data.energy = en; l.data.size = 4; l.location = loc
    l.rotation_euler = (math.radians(70), 0, math.radians(20)); cena.collection.objects.link(l)
cena.world = bpy.data.worlds.new("W"); cena.world.use_nodes = True
bg = cena.world.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (*hexc("#0b4a50"), 1)
bpy.ops.render.render(write_still=True); print("ok")
