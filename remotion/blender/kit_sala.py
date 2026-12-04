"""Kit de cenário, peça 3: sala de consulta/pronto atendimento (canto aberto: piso + 2 paredes).
Rodar: blender -b -P blender/kit_sala.py -> out/kit_sala.blend + out/kit_sala_*.png
Importa a maca e o monitor já aprovados (out/kit_maca.blend, out/kit_monitor.blend) só para dar escala.
Sala: x -2.25..2.25, y -2.0..2.0 (parede de fundo em y=+2.0, parede esquerda em x=-2.25), altura 2.8 m.
Placas e rótulos aqui são genéricos de cenário; textos de episódio vêm de text.ts.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_common import *
import kit_common

start("Sala")
XW, YD, H = 2.25, 2.0, 2.8
TILE = 0.30
mat_paint = M('#f3ecd8', rough=0.9)
mat_tile = M('#2f8f95', rough=0.35)
mat_grout = M('#d9ece9', rough=0.8)
mat_floor = M('#b7ccc9', rough=0.45)
mat_floorgrout = M('#8fa6a3', rough=0.9)
mat_base = M('#27666b', rough=0.7)
mat_mint = M('#5fe3b5', rough=0.5)
mat_white = M('#eef3f4', rough=0.5)
mat_metal = M('#b9c4cc', rough=0.3, metal=0.5)
mat_dark = M('#4a555d', rough=0.5)
mat_wood = M('#d9b98a', rough=0.6)
mat_red = M('#e35f5f', rough=0.5)

# ---------- piso ----------
rbox("RoomFloor", (0, 0, -0.025), (2 * XW, 2 * YD, 0.05), mat_floor, bevel=0.05, sub=0)
nx, ny = int(2 * XW / 0.5), int(2 * YD / 0.5)
for i in range(1, nx):
    rbox(f"FloorLineX{i}", (-XW + i * 0.5, 0, 0.001), (0.008, 2 * YD, 0.002), mat_floorgrout, bevel=0.2, sub=0)
for j in range(1, ny):
    rbox(f"FloorLineY{j}", (0, -YD + j * 0.5, 0.001), (2 * XW, 0.008, 0.002), mat_floorgrout, bevel=0.2, sub=0)

# ---------- paredes ----------
T = 0.12
rbox("WallBack", (0, YD + T / 2, H / 2), (2 * XW + 2 * T, T, H), mat_paint, bevel=0.03, sub=0)
rbox("WallLeft", (-XW - T / 2, 0, H / 2), (T, 2 * YD, H), mat_paint, bevel=0.03, sub=0)
HT = 1.20   # altura do azulejo
rbox("TileBack", (0, YD - 0.01, HT / 2), (2 * XW, 0.02, HT), mat_tile, bevel=0.1, sub=0)
rbox("TileLeft", (-XW + 0.01, 0, HT / 2), (0.02, 2 * YD, HT), mat_tile, bevel=0.1, sub=0)
for i in range(1, int(2 * XW / TILE)):
    rbox(f"GroutBV{i}", (-XW + i * TILE, YD - 0.019, HT / 2), (0.006, 0.004, HT), mat_grout, bevel=0.2, sub=0)
for j in range(1, int(2 * YD / TILE)):
    rbox(f"GroutLV{j}", (-XW + 0.019, -YD + j * TILE, HT / 2), (0.004, 0.006, HT), mat_grout, bevel=0.2, sub=0)
for k in range(1, int(HT / TILE)):
    rbox(f"GroutBH{k}", (0, YD - 0.019, k * TILE), (2 * XW, 0.004, 0.006), mat_grout, bevel=0.2, sub=0)
    rbox(f"GroutLH{k}", (-XW + 0.019, 0, k * TILE), (0.004, 2 * YD, 0.006), mat_grout, bevel=0.2, sub=0)
# friso de proteção (corrimão) e rodapé
rbox("RailBack", (0, YD - 0.035, HT + 0.02), (2 * XW, 0.05, 0.05), mat_mint, bevel=0.45)
rbox("RailLeft", (-XW + 0.035, 0, HT + 0.02), (0.05, 2 * YD, 0.05), mat_mint, bevel=0.45)
rbox("BaseBack", (0, YD - 0.02, 0.05), (2 * XW, 0.04, 0.10), mat_base, bevel=0.3, sub=0)
rbox("BaseLeft", (-XW + 0.02, 0, 0.05), (0.04, 2 * YD, 0.10), mat_base, bevel=0.3, sub=0)

# ---------- porta (parede de fundo, à direita) ----------
DX = 1.30
rbox("DoorFrame", (DX, YD - 0.03, 1.07), (1.06, 0.06, 2.14), mat_white, bevel=0.1, sub=0)
rbox("DoorLeaf", (DX, YD - 0.07, 1.04), (0.92, 0.05, 2.08), mat_wood, bevel=0.1, sub=1)
rbox("DoorWindow", (DX, YD - 0.10, 1.55), (0.34, 0.02, 0.60), glow('#bfe9f0', 0.6), bevel=0.2, sub=0)
rbox("DoorWindowFrame", (DX, YD - 0.095, 1.55), (0.40, 0.025, 0.66), mat_metal, bevel=0.2, sub=0)
rbox("DoorPush", (DX, YD - 0.10, 0.95), (0.6, 0.012, 0.18), mat_mint, bevel=0.4)
cyl("DoorKnob", (DX - 0.36, YD - 0.12, 1.0), 0.03, 0.04, mat_metal, rot=(math.pi / 2, 0, 0), bevel=0.01)
rbox("DoorSign", (DX, YD - 0.04, 2.35), (0.60, 0.03, 0.18), glow('#3ddc84', 1.6), bevel=0.3)

# ---------- janela com persiana (parede de fundo, à esquerda) ----------
WX = -0.85
rbox("WinFrame", (WX, YD - 0.04, 1.75), (1.30, 0.07, 1.00), mat_white, bevel=0.1, sub=0)
rbox("WinGlass", (WX, YD - 0.065, 1.75), (1.14, 0.02, 0.84), glow('#dff6ff', 1.3), bevel=0.1, sub=0)
for i in range(11):
    rbox(f"Blind{i}", (WX, YD - 0.09, 2.16 - i * 0.075), (1.12, 0.012, 0.05), mat_white, bevel=0.35, sub=0)
cyl("BlindCord", (WX + 0.52, YD - 0.10, 1.65), 0.004, 0.66, mat_metal)
rbox("WinSill", (WX, YD - 0.10, 1.22), (1.40, 0.14, 0.035), mat_white, bevel=0.35)

# ---------- relógio ----------
clock(0.25, YD, 2.25, r=0.20)

# ---------- armário com bancada (canto esquerdo-fundo) ----------
bx, by = -XW + 0.30, YD - 0.30
rbox("CabBody", (bx + 0.55, by, 0.42), (1.50, 0.50, 0.80), mat_white, bevel=0.06, sub=1)
rbox("CabTop", (bx + 0.55, by - 0.02, 0.84), (1.56, 0.56, 0.05), mat_wood, bevel=0.3)
for i in range(3):
    rbox(f"CabDoor{i}", (bx + 0.05 + i * 0.5 + 0.05, by - 0.255, 0.42), (0.46, 0.015, 0.72), mat_mint if i == 1 else mat_white, bevel=0.2, sub=1)
    rbox(f"CabHandle{i}", (bx + 0.05 + i * 0.5 + 0.30, by - 0.275, 0.62), (0.03, 0.02, 0.14), mat_metal, bevel=0.4)
# pia simples sobre a bancada
rbox("Sink", (bx + 1.05, by, 0.855), (0.38, 0.30, 0.02), mat_metal, bevel=0.2)
cyl("Tap", (bx + 1.05, by + 0.18, 0.95), 0.012, 0.17, mat_metal)
tube("TapSpout", [(bx + 1.05, by + 0.18, 1.02), (bx + 1.05, by + 0.10, 1.05), (bx + 1.05, by + 0.04, 0.98)], 0.011, mat_metal)

# ---------- dispenser de álcool gel, placas e quadro ----------
rbox("Dispenser", (-1.50, YD - 0.06, 1.50), (0.12, 0.10, 0.28), mat_white, bevel=0.35)
rbox("DispenserPump", (-1.50, YD - 0.115, 1.42), (0.05, 0.05, 0.03), mat_mint, bevel=0.4)
sph("DispenserLed", (-1.50, YD - 0.112, 1.60), 0.008, glow('#5dff9a', 4.0))
# cruz de saúde
rbox("CrossV", (1.85, YD - 0.04, 2.15), (0.06, 0.02, 0.22), mat_red, bevel=0.3, sub=0)
rbox("CrossH", (1.85, YD - 0.04, 2.15), (0.22, 0.02, 0.06), mat_red, bevel=0.3, sub=0)
# quadro de avisos na parede esquerda
rbox("CorkBoard", (-XW + 0.04, 0.2, 1.75), (0.03, 1.00, 0.70), M('#c9955c', rough=0.9), bevel=0.2)
rbox("CorkFrame", (-XW + 0.03, 0.2, 1.75), (0.025, 1.08, 0.78), mat_wood, bevel=0.2)
for i, (py, pz, cc) in enumerate(((-0.1, 1.9, '#ffffff'), (0.15, 1.78, '#ffd23f'), (0.45, 1.88, '#e6f4f1'), (0.3, 1.6, '#ffffff'))):
    rbox(f"Note{i}", (-XW + 0.065, py, pz), (0.005, 0.2, 0.26), M(cc, rough=0.9), bevel=0.1, sub=0)
    sph(f"Pin{i}", (-XW + 0.075, py, pz + 0.11), 0.012, mat_red)
# painel de gases/tomadas (trilho de cabeceira)
rbox("GasPanel", (-XW + 0.04, -0.9, 1.30), (0.05, 0.60, 0.22), mat_white, bevel=0.3)
for i, c in enumerate(('#3ddc84', '#4fd8ff', '#ffd23f')):
    cyl(f"GasPort{i}", (-XW + 0.075, -1.08 + i * 0.18, 1.30), 0.035, 0.03, M(c, rough=0.5), rot=(0, math.pi / 2, 0), bevel=0.005)

# ---------- luminária de teto (painel) ----------

# ---------- importa maca e monitor aprovados para escala ----------
def bring(blendfile, cname, loc, rotz):
    path = os.path.join(OUT, blendfile)
    bpy.ops.wm.append(directory=path + "/Collection/", filename=cname)
    c = bpy.data.collections[cname]
    if c.name not in [x.name for x in bpy.context.scene.collection.children]:
        bpy.context.scene.collection.children.link(c)
    root = bpy.data.objects.new(cname + "Root", None)
    root.location = loc
    root.rotation_euler = (0, 0, rotz)
    kit_common.col.objects.link(root)
    for o in list(c.all_objects):
        if o.parent is None:
            o.parent = root
    return root

bring("kit_maca.blend", "Maca", (0.50, 0.20, 0.0), math.pi / 2)
bring("kit_monitor.blend", "Monitor", (-0.35, 1.05, 0.0), -0.25)

# ---------- render ----------
a = bpy.data.lights.new("RoomLight", 'AREA')
a.energy = 150
a.size = 3
ao = bpy.data.objects.new("RoomLight", a)
bpy.context.scene.collection.objects.link(ao)
ao.location = (0, -0.5, 2.6)
ao.rotation_euler = (0, 0, 0)

finish("kit_sala", [("canto", 28), ("frente", 0)], (0.0, 0.4, 1.0), dist=7.0, height=2.4, res=(1200, 1100), lens=34, bg='#0b4a50', no_floor=True)
