import bpy, os, math
base = r"C:\Users\Tulio\Desktop\Estudio-Films-Codex\remotion\blender\out"
elenco = [("lupa_v3","Lupa"),("nico_v4","Nico"),("nena_v4","Vó Nena"),("pipo_v3","Pipo"),("zeca_v3","Zeca"),("pixel_v2","Pixel"),("maos","As Mãos")]
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
log = []
passo = 1.6
for i,(arq,nome) in enumerate(elenco):
    p = os.path.join(base, arq + ".blend")
    # traz TODOS os objetos do arquivo (inclui peças que ficam fora da coleção, como os tênis do Zeca)
    with bpy.data.libraries.load(p, link=False) as (src, dst):
        dst.objects = list(src.objects)
    c = bpy.data.collections.new(f"{nome}  ({arq})")
    sc.collection.children.link(c)
    n = 0
    for o in dst.objects:
        if o is None: continue
        if o.type in ('CAMERA','LIGHT'):
            bpy.data.objects.remove(o, do_unlink=True); continue
        c.objects.link(o); n += 1
    dx = (i - (len(elenco)-1)/2) * passo
    raizes = 0
    for o in c.objects:
        if o.parent is None:
            o.location.x += dx; raizes += 1
    log.append(f"{arq}: {n} objetos, {raizes} raízes")
luz = bpy.data.objects.new("Luz", bpy.data.lights.new("Luz","SUN")); luz.rotation_euler=(math.radians(50),0,math.radians(20)); luz.data.energy=3
sc.collection.objects.link(luz)
print("LOG>>" + " | ".join(log))
def ajustar():
    for w in bpy.context.window_manager.windows:
        for a in w.screen.areas:
            if a.type == 'VIEW_3D':
                a.spaces[0].shading.type = 'MATERIAL'
                reg = [r for r in a.regions if r.type=='WINDOW'][0]
                with bpy.context.temp_override(window=w, area=a, region=reg):
                    bpy.ops.view3d.view_axis(type='FRONT')
                    bpy.ops.view3d.view_all(center=False)
    return None
bpy.app.timers.register(ajustar, first_interval=1.5)
