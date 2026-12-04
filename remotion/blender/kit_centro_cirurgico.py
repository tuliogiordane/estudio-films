"""Kit de cenário, peça 4: centro cirúrgico moderno (canto aberto: piso + 2 paredes + teto visível por baixo).
Inspirado em salas modernas (foco duplo em braços de teto, monitores em braço, torre de vídeo, mesa articulada,
máquina de anestesia, piso azul com rodapé curvo), mas com desenho próprio e estilo "massinha".
Rodar: blender -b -P blender/kit_centro_cirurgico.py -> out/kit_centro_cirurgico.blend + prévias.
Sala: x -3..3, y -2.5..2.5 (fundo em y=+2.5, parede esquerda em x=-3), altura 3.0 m. Mesa ao longo de X, cabeça em +X.
Tudo que "pende" do teto é preso por flange ao teto (nada flutua).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_common import *
import kit_common

start("CentroCirurgico")
XW, YD, H = 3.0, 2.5, 3.0

# ---------- materiais ----------
m_wall = M('#f2f5f6', rough=0.85)
m_seam = M('#cfd6da', rough=0.9)
m_floor = M('#8da2d4', rough=0.4)
m_cove = M('#5d74b8', rough=0.5)
m_rail = M('#c8d0d6', rough=0.5)
m_white = M('#eef3f4', rough=0.45)
m_grey = M('#aeb8bf', rough=0.4)
m_steel = M('#cfd8dd', rough=0.25, metal=0.6)
m_dark = M('#2c353b', rough=0.5)
m_black = M('#1c2226', rough=0.55)
m_pad = M('#dbe7f7', rough=0.8)
m_mint = M('#5fe3b5', rough=0.5)
m_blue = M('#3f6fc4', rough=0.55)
m_yellow = M('#ffd23f', rough=0.5)
m_red = M('#e35f5f', rough=0.5)
m_rubber = M('#2b3238', rough=0.8)
m_drape = M('#6aa8d8', rough=0.85)
g_white = glow('#ffffff', 3.0)
g_cool = glow('#e8f4ff', 2.2)
g_scr = glow('#1b3f5c', 1.4)
g_cyan = glow('#4fd8ff', 3.0)
g_green = glow('#5dff9a', 3.0)

# ---------- piso com rodapé curvo ----------
rbox("RoomFloor", (0, 0, -0.025), (2 * XW, 2 * YD, 0.05), m_floor, bevel=0.05, sub=0)
rbox("CoveBack", (0, YD - 0.03, 0.07), (2 * XW, 0.06, 0.14), m_cove, bevel=0.45, sub=0)
rbox("CoveLeft", (-XW + 0.03, 0, 0.07), (0.06, 2 * YD, 0.14), m_cove, bevel=0.45, sub=0)

# ---------- paredes com juntas de painel ----------
T = 0.12
rbox("WallBack", (0, YD + T / 2, H / 2), (2 * XW + 2 * T, T, H), m_wall, bevel=0.02, sub=0)
rbox("WallLeft", (-XW - T / 2, 0, H / 2), (T, 2 * YD, H), m_wall, bevel=0.02, sub=0)
for i in range(1, 5):
    rbox(f"SeamB{i}", (-XW + i * 1.2, YD - 0.004, H / 2), (0.008, 0.006, H - 0.2), m_seam, bevel=0.2, sub=0)
for j in range(1, 4):
    rbox(f"SeamL{j}", (-XW + 0.004, -YD + j * 1.25, H / 2), (0.006, 0.008, H - 0.2), m_seam, bevel=0.2, sub=0)
rbox("ProtRailBack", (0, YD - 0.03, 0.95), (2 * XW, 0.06, 0.06), m_rail, bevel=0.45)
rbox("ProtRailLeft", (-XW + 0.03, 0, 0.95), (0.06, 2 * YD, 0.06), m_rail, bevel=0.45)

# ---------- teto (visível só por baixo: normal para baixo + sem face traseira + sem sombra) ----------
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, H))
ceil = bpy.context.active_object
ceil.name = "Ceiling"
ceil.scale = (2 * XW, 2 * YD, 1)
ceil.rotation_euler = (math.pi, 0, 0)
ceil.data.materials.append(M('#f7f9fa', rough=0.9))
ceil.data.materials[0].use_backface_culling = True
ceil.visible_shadow = False
kit_common.link(ceil)
for i, (px, py) in enumerate(((-1.4, -0.9), (1.8, -0.9), (-1.4, 1.2), (1.8, 1.2))):
    rbox(f"CeilPanel{i}", (px, py, H - 0.015), (1.3, 0.45, 0.03), g_cool, bevel=0.2, sub=0)
rbox("VentGrille", (-2.2, YD - 0.03, 2.55), (0.55, 0.04, 0.30), m_grey, bevel=0.2, sub=0)
for k in range(5):
    rbox(f"VentSlat{k}", (-2.2, YD - 0.055, 2.43 + k * 0.05), (0.50, 0.01, 0.012), m_white, bevel=0.3, sub=0)

# ---------- mesa cirúrgica (ao longo de X, topo a 0,95 m) ----------
TX, TY = 0.3, 0.0
rbox("TblBase", (TX, TY, 0.05), (1.30, 0.62, 0.10), m_black, bevel=0.4)
for i, (dx, dy) in enumerate(((-0.55, -0.24), (-0.55, 0.24), (0.55, -0.24), (0.55, 0.24))):
    cyl(f"TblWheel{i}", (TX + dx, TY + dy, 0.045), 0.045, 0.04, m_rubber, rot=(math.pi / 2, 0, 0), seg=24, bevel=0.006)
    cyl(f"TblFork{i}", (TX + dx, TY + dy, 0.09), 0.012, 0.05, m_dark)
rbox("TblColumn", (TX, TY, 0.42), (0.30, 0.30, 0.55), m_steel, bevel=0.25)
for k in range(6):
    cyl(f"TblBellows{k}", (TX, TY, 0.50 + k * 0.055), 0.175, 0.03, m_dark, bevel=0.006)
rbox("TblFrame", (TX, TY, 0.865), (2.00, 0.50, 0.05), m_steel, bevel=0.35)
rbox("TblHead", (TX + 0.82, TY, 0.925), (0.38, 0.52, 0.08), m_pad, bevel=0.4)
rbox("TblBody", (TX - 0.05, TY, 0.925), (1.05, 0.54, 0.09), m_pad, bevel=0.4)
rbox("TblLeg", (TX - 0.72, TY, 0.925), (0.60, 0.52, 0.08), m_pad, bevel=0.4)
for sgn, nm in ((1, "A"), (-1, "B")):
    cyl(f"TblSideRail{nm}", (TX, TY + sgn * 0.30, 0.86), 0.011, 1.95, m_steel, rot=(0, math.pi / 2, 0), seg=16)
    for k, px in enumerate((-0.8, 0.0, 0.8)):
        rbox(f"TblClamp{nm}{k}", (TX + px, TY + sgn * 0.285, 0.86), (0.05, 0.05, 0.05), m_dark, bevel=0.4)
# braçadeira (apoio de braço) presa ao trilho
rbox("ArmBoardPost", (TX + 0.30, TY - 0.33, 0.84), (0.03, 0.05, 0.05), m_dark, bevel=0.4)
rbox("ArmBoard", (TX + 0.30, TY - 0.55, 0.93), (0.14, 0.44, 0.035), m_pad, bevel=0.45)
rbox("ArmBoardArm", (TX + 0.30, TY - 0.33, 0.905), (0.06, 0.08, 0.03), m_dark, bevel=0.4)

# ---------- focos cirúrgicos duplos em braços de teto ----------
def ceiling_mount(name, x, y, zdrop, r=0.07, flange=0.22):
    cyl(f"{name}Flange", (x, y, H - 0.04), flange, 0.08, m_white, bevel=0.012)
    cyl(f"{name}Col", (x, y, H - 0.04 - zdrop / 2), r, zdrop, m_grey)
    return H - 0.04 - zdrop

def lamp(name, x, y, z, tilt=0.0):
    sph(f"{name}Back", (x, y, z + 0.05), 0.34, m_white, scale=(1, 1, 0.30))
    cyl(f"{name}Disc", (x, y, z), 0.355, 0.07, m_grey, bevel=0.015)
    cyl(f"{name}Glow", (x, y, z - 0.037), 0.30, 0.01, g_white)
    cyl(f"{name}Ring", (x, y, z - 0.034), 0.325, 0.01, m_dark)
    for k in range(12):
        a = k * math.pi / 6
        sph(f"{name}Led{k}", (x + math.cos(a) * 0.255, y + math.sin(a) * 0.255, z - 0.043), 0.022, g_white)
    cyl(f"{name}Handle", (x, y, z - 0.065), 0.035, 0.06, m_mint, bevel=0.006)

zc = ceiling_mount("LampHub", 0.3, 0.1, 0.50)       # coluna até z = 2.46
cyl("LampJoint", (0.3, 0.1, zc), 0.10, 0.12, m_white, bevel=0.015)
for nm, tx_, zz, zl in (("A", -0.45, zc, 2.10), ("B", 1.05, zc - 0.06, 2.12)):
    L = abs(tx_ - 0.3)
    mid = (0.3 + tx_) / 2
    rbox(f"LampArm{nm}", (mid, 0.1, zz), (L, 0.10, 0.09), m_white, bevel=0.4)
    cyl(f"LampElbow{nm}", (tx_, 0.1, zz), 0.07, 0.14, m_grey, bevel=0.01)
    cyl(f"LampDrop{nm}", (tx_, 0.1, (zz + zl + 0.20) / 2), 0.032, zz - (zl + 0.20), m_steel, seg=20)
    lamp(f"Lamp{nm}", tx_, 0.1, zl)

# ---------- monitores em braço (presos ao teto) ----------
def screen_arm(name, x, y, zmon, w=0.80, h=0.46, scr=None):
    ceiling_mount(name, x, y, H - 0.05 - (zmon + h / 2 + 0.05), r=0.055, flange=0.18)
    zt = zmon + h / 2 + 0.05
    rbox(f"{name}Neck", (x, y, zt - 0.02), (0.10, 0.10, 0.10), m_white, bevel=0.4)
    rbox(f"{name}Frame", (x, y - 0.045, zmon), (w, 0.05, h), m_black, bevel=0.2, sub=1)
    rbox(f"{name}Screen", (x, y - 0.075, zmon), (w - 0.05, 0.008, h - 0.05), scr or g_scr, bevel=0.1, sub=0)
    rbox(f"{name}Back", (x, y - 0.0, zmon), (0.20, 0.07, 0.20), m_white, bevel=0.4)
    return zmon

def endo_view(name, x, y, z, r=0.17):
    """Imagem de vídeo-cirurgia: círculo de campo (rosado) em tela escura."""
    cyl(f"{name}Field", (x, y - 0.081, z), r, 0.004, glow('#c8645e', 1.8), rot=(math.pi / 2, 0, 0), seg=40)
    cyl(f"{name}Spot", (x - 0.04, y - 0.085, z + 0.04), r * 0.35, 0.004, glow('#f0b4a8', 2.0), rot=(math.pi / 2, 0, 0), seg=32)

screen_arm("MonL", -1.55, 1.30, 1.95)
endo_view("MonL", -1.55, 1.30, 1.95)
screen_arm("MonR", 1.15, 1.55, 1.95)
text("MonRtxt", "", (1.15, 1.46, 1.95), 0.1, g_cyan)
for k in range(5):  # curvas de sinais na tela da direita
    rbox(f"MonRtrace{k}", (1.15, 1.469, 2.08 - k * 0.07), (0.55 - k * 0.05, 0.003, 0.008), (g_green, g_cyan)[k % 2], bevel=0.3, sub=0)

# ---------- torre de vídeo em pêndulo (laparoscopia), presa ao teto ----------
PX, PY = -2.0, 1.15
ceiling_mount("Tower", PX, PY, 1.38, r=0.09, flange=0.26)    # coluna até z = 1.58
rbox("TowerShelfTop", (PX, PY, 1.56), (0.85, 0.55, 0.04), m_grey, bevel=0.35)
rbox("TowerShelfLow", (PX, PY, 1.28), (0.85, 0.55, 0.04), m_grey, bevel=0.35)
for sx in (-0.4, 0.4):
    cyl(f"TowerPost{sx}", (PX + sx, PY, 1.42), 0.018, 0.30, m_steel)
for i, (zz, hh, gcol) in enumerate(((1.64, 0.12, g_cyan), (1.41, 0.12, g_green), (1.17, 0.12, g_cyan))):
    rbox(f"Device{i}", (PX, PY, zz), (0.70, 0.46, hh), m_white, bevel=0.3)
    rbox(f"DeviceFace{i}", (PX, PY - 0.232, zz), (0.62, 0.012, hh - 0.03), m_dark, bevel=0.3, sub=0)
    cyl(f"DeviceKnob{i}", (PX + 0.24, PY - 0.242, zz), 0.022, 0.016, gcol, rot=(math.pi / 2, 0, 0))
    rbox(f"DeviceDisp{i}", (PX - 0.10, PY - 0.242, zz), (0.22, 0.004, 0.045), gcol, bevel=0.2, sub=0)
tube("TowerCableA", [(PX + 0.2, PY - 0.2, 1.17), (PX + 0.25, PY - 0.35, 0.95), (PX + 0.1, PY - 0.7, 0.30), (-0.1, PY - 0.9, 0.012)], 0.010, M('#2f3a40', rough=0.6))
tube("TowerCableB", [(PX - 0.2, PY - 0.2, 1.17), (PX - 0.3, PY - 0.4, 0.90), (PX - 0.5, PY - 0.8, 0.25), (0.4, PY - 1.1, 0.012)], 0.008, M('#4fb6d8', rough=0.6))

# ---------- máquina de anestesia (cabeceira) ----------
AX, AY = 1.85, 1.30
rbox("AnBody", (AX, AY, 0.50), (0.62, 0.55, 0.98), m_white, bevel=0.15, sub=1)
rbox("AnTop", (AX, AY, 1.02), (0.68, 0.60, 0.06), m_grey, bevel=0.35)
for k in range(3):
    rbox(f"AnDrawer{k}", (AX, AY - 0.283, 0.20 + k * 0.20), (0.54, 0.012, 0.17), m_grey if k != 1 else m_mint, bevel=0.3, sub=1)
    rbox(f"AnHandle{k}", (AX, AY - 0.298, 0.24 + k * 0.20), (0.18, 0.015, 0.02), m_steel, bevel=0.4, sub=0)
rbox("AnScreenBody", (AX, AY - 0.02, 1.28), (0.50, 0.08, 0.38), m_black, bevel=0.2, sub=1)
rbox("AnScreen", (AX, AY - 0.062, 1.28), (0.44, 0.006, 0.32), g_scr, bevel=0.1, sub=0)
for k in range(3):
    rbox(f"AnTrace{k}", (AX, AY - 0.066, 1.38 - k * 0.09), (0.36, 0.003, 0.008), (g_green, g_cyan, glow('#ffd23f', 3))[k], bevel=0.3, sub=0)
rbox("AnScreenPost", (AX, AY + 0.04, 1.14), (0.10, 0.10, 0.16), m_white, bevel=0.4)
cyl("AnBellows", (AX - 0.2, AY - 0.22, 1.16), 0.07, 0.20, glow('#bfe9f0', 0.5), bevel=0.0)
for i, (cx_, cc) in enumerate(((-0.22, '#3ddc84'), (-0.14, '#4fd8ff'), (-0.06, '#ffd23f'))):
    cyl(f"AnGauge{i}", (AX + cx_ - 0.05, AY - 0.298, 0.86), 0.025, 0.014, M(cc, rough=0.4), rot=(math.pi / 2, 0, 0), bevel=0.003)
for i, (dx, dy) in enumerate(((-0.25, -0.2), (0.25, -0.2), (-0.25, 0.2), (0.25, 0.2))):
    cyl(f"AnWheel{i}", (AX + dx, AY + dy, 0.05), 0.05, 0.04, m_rubber, rot=(math.pi / 2, 0, 0), bevel=0.006)
tube("AnHose", [(AX - 0.2, AY - 0.3, 1.10), (AX - 0.35, AY - 0.5, 0.95), (AX - 0.5, AY - 0.55, 1.10), (AX - 0.62, AY - 0.45, 0.92)], 0.014, M('#8fa6b0', rough=0.6))

# ---------- carrinho de instrumentos (esquerda) + mesa Mayo ----------
CX, CY = -1.55, -0.75
rbox("CartTop", (CX, CY, 0.92), (0.90, 0.50, 0.04), m_steel, bevel=0.35)
rbox("CartLow", (CX, CY, 0.30), (0.86, 0.46, 0.03), m_steel, bevel=0.35)
for dx in (-0.4, 0.4):
    for dy in (-0.2, 0.2):
        cyl(f"CartLeg{dx}{dy}", (CX + dx, CY + dy, 0.46), 0.014, 0.88, m_steel)
for i, (dx, dy) in enumerate(((-0.4, -0.2), (-0.4, 0.2), (0.4, -0.2), (0.4, 0.2))):
    cyl(f"CartWheel{i}", (CX + dx, CY + dy, 0.035), 0.035, 0.03, m_rubber, rot=(math.pi / 2, 0, 0), bevel=0.004)
rbox("CartDrape", (CX, CY, 0.945), (0.84, 0.44, 0.012), m_drape, bevel=0.3, sub=0)
for k, (ox, oy, rz) in enumerate(((-0.28, -0.08, 0.2), (-0.14, 0.06, -0.3), (0.0, -0.10, 0.1), (0.12, 0.08, 0.5), (0.26, -0.04, -0.2))):
    rbox(f"Tool{k}", (CX + ox, CY + oy, 0.962), (0.15, 0.014, 0.012), m_steel, bevel=0.45, sub=0, rot=(0, 0, rz))
    sph(f"ToolEnd{k}", (CX + ox + math.cos(rz) * 0.07, CY + oy + math.sin(rz) * 0.07, 0.962), 0.012, m_steel)
rbox("BowlA", (CX - 0.30, CY + 0.12, 0.965), (0.14, 0.14, 0.03), m_steel, bevel=0.45)
rbox("GauzeStack", (CX + 0.30, CY + 0.14, 0.965), (0.12, 0.10, 0.04), m_white, bevel=0.3)
# unidade eletrocirúrgica (carrinho pequeno)
UX, UY = -2.45, -1.75
rbox("EsuBody", (UX, UY, 0.55), (0.50, 0.42, 0.80), m_grey, bevel=0.15, sub=1)
rbox("EsuFace", (UX + 0.255, UY, 0.78), (0.012, 0.34, 0.22), m_dark, bevel=0.3, sub=0)
rbox("EsuDisp", (UX + 0.263, UY, 0.82), (0.004, 0.20, 0.06), g_cyan, bevel=0.2, sub=0)
for k in range(3):
    cyl(f"EsuKnob{k}", (UX + 0.262, UY - 0.1 + k * 0.1, 0.72), 0.022, 0.012, m_mint, rot=(0, math.pi / 2, 0))
rbox("EsuBasePlate", (UX, UY, 0.14), (0.46, 0.38, 0.03), m_dark, bevel=0.4)
for i, (dx, dy) in enumerate(((-0.2, -0.17), (0.2, -0.17), (-0.2, 0.17), (0.2, 0.17))):
    cyl(f"EsuFork{i}", (UX + dx, UY + dy, 0.105), 0.016, 0.075, m_dark)          # haste liga a base à roda
    cyl(f"EsuWheel{i}", (UX + dx, UY + dy, 0.045), 0.045, 0.04, m_rubber, rot=(math.pi / 2, 0, 0), bevel=0.006)
    cyl(f"EsuHub{i}", (UX + dx, UY + dy + (0.022 if dy > 0 else -0.022), 0.045), 0.016, 0.008, m_steel, rot=(math.pi / 2, 0, 0))

# ---------- parede de fundo: painel de gases, monitor de parede, relógio, porta ----------
rbox("GasRail", (0.15, YD - 0.05, 1.45), (1.50, 0.07, 0.22), m_white, bevel=0.35)
for i, c in enumerate(('#eef3f4', '#ffd23f', '#3f6fc4', '#eef3f4', '#3ddc84', '#e35f5f')):
    cyl(f"GasPort{i}", (-0.45 + i * 0.22, YD - 0.095, 1.45), 0.04, 0.03, M(c, rough=0.45), rot=(math.pi / 2, 0, 0), bevel=0.005)
clock(2.2, YD, 2.35, r=0.20)
# porta dupla (parede esquerda)
DY = -0.55
rbox("DoorFrameL", (-XW + 0.03, DY, 1.07), (0.06, 1.60, 2.14), m_white, bevel=0.1, sub=0)
for k, dy in enumerate((-0.40, 0.40)):
    rbox(f"DoorLeaf{k}", (-XW + 0.07, DY + dy, 1.04), (0.05, 0.76, 2.04), m_rail, bevel=0.1, sub=1)
    rbox(f"DoorGlass{k}", (-XW + 0.10, DY + dy, 1.55), (0.02, 0.32, 0.55), glow('#bfe9f0', 0.7), bevel=0.2, sub=0)
    rbox(f"DoorPush{k}", (-XW + 0.10, DY + dy * 0.45, 1.00), (0.015, 0.14, 0.40), m_mint, bevel=0.4)
rbox("DoorSign", (-XW + 0.05, DY, 2.42), (0.03, 0.7, 0.16), glow('#e35f5f', 1.8), bevel=0.3)

# ---------- render ----------
a = bpy.data.lights.new("RoomLight", 'AREA')
a.energy = 420
a.size = 4
ao = bpy.data.objects.new("RoomLight", a)
bpy.context.scene.collection.objects.link(ao)
ao.location = (0, -0.5, 2.8)
ao.rotation_euler = (0, 0, 0)

finish("kit_centro_cirurgico", [("canto", 26), ("frente", 0), ("mesa", 52)], (0.3, 0.2, 1.1), dist=8.2, height=1.8, res=(1400, 1000), lens=30, bg='#0b4a50', no_floor=True)
