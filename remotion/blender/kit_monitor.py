"""Kit de cenário, peça 2: monitor multiparamétrico em pedestal com rodízios.
Rodar: blender -b -P blender/kit_monitor.py -> out/kit_monitor.blend + out/kit_monitor_*.png
Frente do monitor voltada para -Y.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_common import *

start("Monitor")
mat_body = M('#dfe6ea', rough=0.45)
mat_metal = M('#b9c4cc', rough=0.3, metal=0.5)
mat_dark = M('#4a555d', rough=0.5)
mat_rubber = M('#2b3238', rough=0.8)
mat_screen = M('#0a1517', rough=0.15)
mat_accent = M('#5fe3b5', rough=0.5)
mat_yellow = M('#ffd23f', rough=0.5)
mat_red = M('#e35f5f', rough=0.5)
g_green = glow('#5dff9a', 3.0)
g_cyan = glow('#4fd8ff', 3.0)
g_white = glow('#f2fbff', 2.5)
g_yellow = glow('#ffd23f', 3.0)

ZC = 1.32  # centro do monitor

# ---------- pedestal ----------
for i in range(5):
    a = math.radians(90 + i * 72)
    ex, ey = math.cos(a) * 0.30, math.sin(a) * 0.30
    rbox(f"Spoke{i}", (ex / 2, ey / 2, 0.14), (0.30, 0.055, 0.05), mat_body, bevel=0.45, rot=(0, 0, a))
    cyl(f"Fork{i}", (ex, ey, 0.115), 0.014, 0.06, mat_dark)
    cyl(f"Wheel{i}", (ex, ey, 0.065), 0.065, 0.035, mat_rubber, rot=(math.pi / 2, 0, a + math.pi / 2), seg=28, bevel=0.01)
cyl("Hub", (0, 0, 0.16), 0.07, 0.06, mat_body, bevel=0.012)
cyl("Pole", (0, 0.06, 0.78), 0.022, 1.25, mat_metal)
cyl("PoleCollar", (0, 0.06, 0.30), 0.035, 0.10, mat_body, bevel=0.01)
# braço de fixação (une o poste ao monitor)
rbox("MountPlate", (0, 0.04, ZC), (0.20, 0.05, 0.16), mat_metal, bevel=0.4)
rbox("MountArm", (0, 0.055, ZC - 0.14), (0.07, 0.07, 0.14), mat_metal, bevel=0.4)
cyl("PoleTop", (0, 0.06, ZC - 0.07), 0.026, 0.10, mat_metal)

# ---------- corpo do monitor ----------
rbox("Body", (0, 0, ZC), (0.46, 0.075, 0.34), mat_body, bevel=0.30, sub=2)
rbox("Handle", (0, 0.02, ZC + 0.19), (0.16, 0.03, 0.03), mat_dark, bevel=0.45)
rbox("Bezel", (0, -0.034, ZC + 0.02), (0.40, 0.012, 0.27), mat_dark, bevel=0.30)
rbox("Screen", (0, -0.0415, ZC + 0.02), (0.37, 0.006, 0.245), mat_screen, bevel=0.2, sub=1)

# ---------- conteúdo da tela ----------
YS = -0.046
def wave(name, pts, r, mat):
    return tube(name, pts, r, mat, poly=True)

# ECG verde (complexos PQRST repetidos)
def ecg(x0, x1, z0, beats=3, amp=0.040):
    pts = []
    n = beats
    w = (x1 - x0) / n
    for k in range(n):
        b = x0 + k * w
        pts += [(b, YS, z0), (b + w * 0.15, YS, z0), (b + w * 0.22, YS, z0 + amp * 0.18), (b + w * 0.29, YS, z0),
                (b + w * 0.40, YS, z0), (b + w * 0.44, YS, z0 - amp * 0.25), (b + w * 0.48, YS, z0 + amp),
                (b + w * 0.53, YS, z0 - amp * 0.45), (b + w * 0.58, YS, z0), (b + w * 0.72, YS, z0 + amp * 0.28),
                (b + w * 0.82, YS, z0)]
    pts.append((x1, YS, z0))
    return pts
wave("ECG", ecg(-0.17, 0.045, ZC + 0.085), 0.0016, g_green)
# pleth (onda suave ciano)
pl = []
for i in range(0, 61):
    t = i / 60
    x = -0.17 + 0.215 * t
    z = ZC + 0.005 + 0.026 * (max(0, math.sin(t * math.pi * 6)) ** 1.5)
    pl.append((x, YS, z))
wave("Pleth", pl, 0.0016, g_cyan)
# linha de resp (amarela, lenta)
rp = []
for i in range(0, 41):
    t = i / 40
    rp.append((-0.17 + 0.215 * t, YS, ZC - 0.065 + 0.016 * math.sin(t * math.pi * 3)))
wave("Resp", rp, 0.0014, g_yellow)
# números
text("HR", "72", (0.140, YS, ZC + 0.088), 0.08, g_green, bold=0.002)
text("HRlbl", "FC", (0.058, YS, ZC + 0.122), 0.02, g_green, align='LEFT')
text("SpO2", "97", (0.140, YS, ZC + 0.012), 0.07, g_cyan, bold=0.002)
text("SpO2lbl", "SpO2", (0.058, YS, ZC + 0.046), 0.018, g_cyan, align='LEFT')
text("BP", "120/80", (0.127, YS, ZC - 0.060), 0.034, g_white, bold=0.001)
text("BPlbl", "PA", (0.058, YS, ZC - 0.036), 0.018, g_white, align='LEFT')
text("Lead", "II", (-0.165, YS, ZC + 0.120), 0.02, g_green, align='LEFT')
# linha divisória da tela
rbox("Divider", (0.047, YS + 0.002, ZC + 0.02), (0.002, 0.001, 0.23), mat_dark, bevel=0.2, sub=0)

# ---------- botões e luzes ----------
for i, (bx, m) in enumerate(((-0.13, mat_accent), (-0.075, mat_dark), (-0.02, mat_dark), (0.035, mat_yellow))):
    cyl(f"Btn{i}", (bx, -0.040, ZC - 0.148), 0.014, 0.016, m, rot=(math.pi / 2, 0, 0), bevel=0.003)
cyl("Knob", (0.14, -0.042, ZC - 0.148), 0.022, 0.025, mat_metal, rot=(math.pi / 2, 0, 0), bevel=0.004)
sph("AlarmLight", (0, 0.0, ZC + 0.178), 0.026, mat_red, scale=(1.6, 0.9, 0.5))
sph("PowerLed", (-0.19, -0.040, ZC - 0.148), 0.007, glow('#5dff9a', 4.0))

# ---------- cabos longos (~2,5 m cada), descem pelo poste, folgam no chão e terminam em conectores ----------
F = 0.012  # altura do cabo no chão
cab = M('#2f3a40', rough=0.6)
ecg_pts = [(-0.15, 0.0, ZC - 0.17), (-0.19, -0.03, ZC - 0.32), (-0.24, -0.05, 0.75), (-0.27, -0.08, 0.35),
           (-0.30, -0.14, F), (-0.42, -0.35, F), (-0.25, -0.60, F), (0.05, -0.62, F), (0.30, -0.85, F),
           (0.28, -1.15, F), (0.55, -1.30, F), (0.85, -1.22, F)]
tube("CableECG", ecg_pts, 0.007, cab)
end = ecg_pts[-1]
rbox("ECGClip", (end[0] + 0.03, end[1], 0.02), (0.06, 0.035, 0.03), mat_accent, bevel=0.4)
for i in range(3):   # 3 derivações saindo do conector
    tube(f"ECGLead{i}", [(end[0] + 0.05, end[1], 0.02), (end[0] + 0.14, end[1] + (i - 1) * 0.05, F), (end[0] + 0.24, end[1] + (i - 1) * 0.10, F)], 0.004, cab)
    sph(f"ECGPad{i}", (end[0] + 0.25, end[1] + (i - 1) * 0.10, 0.012), 0.014, M('#f2f2f2', rough=0.7), scale=(1, 1, 0.4))

cab2 = M('#4fb6d8', rough=0.6)
sp_pts = [(-0.08, 0.0, ZC - 0.17), (-0.10, -0.06, ZC - 0.32), (-0.13, -0.12, 0.70), (-0.17, -0.22, 0.30),
          (-0.20, -0.35, F), (-0.05, -0.62, F), (0.25, -0.52, F), (0.60, -0.60, F), (0.90, -0.45, F),
          (1.20, -0.55, F), (1.45, -0.40, F)]
tube("CableSpO2", sp_pts, 0.006, cab2)
e2 = sp_pts[-1]
rbox("SpO2Clip", (e2[0] + 0.04, e2[1], 0.025), (0.08, 0.035, 0.035), mat_dark, bevel=0.45)
rbox("SpO2ClipTop", (e2[0] + 0.05, e2[1], 0.050), (0.06, 0.03, 0.02), mat_dark, bevel=0.45)
sph("SpO2Led", (e2[0] + 0.085, e2[1], 0.035), 0.007, glow('#ff4d4d', 4.0))

cab3 = M('#d9dde0', rough=0.6)
bp_pts = [(0.12, 0.0, ZC - 0.17), (0.17, 0.05, ZC - 0.30), (0.22, 0.10, 0.80), (0.25, 0.14, 0.40),
          (0.27, 0.20, F), (0.45, 0.45, F), (0.20, 0.70, F), (-0.10, 0.80, F), (-0.30, 1.05, F),
          (-0.10, 1.30, F), (0.20, 1.35, F)]
tube("CableBP", bp_pts, 0.010, cab3)
e3 = bp_pts[-1]
cyl("BPConnector", (e3[0] + 0.03, e3[1], 0.022), 0.018, 0.05, mat_metal, rot=(0, math.pi / 2, 0))
rbox("BPCuff", (e3[0] + 0.22, e3[1], 0.04), (0.30, 0.14, 0.07), M('#5aa9c9', rough=0.8), bevel=0.45)
rbox("BPCuffStrip", (e3[0] + 0.22, e3[1], 0.078), (0.30, 0.05, 0.012), M('#2f6f8a', rough=0.8), bevel=0.4, sub=1)

import kit_common
for o in list(kit_common.col.objects):
    if o.name.startswith(("Spoke", "Fork", "Wheel")) or o.name == "Hub":
        o.location.y += 0.06
finish("kit_monitor", [("frente", 0), ("tres_quartos", -38), ("cima", 180)], (0.3, -0.5, 0.7), dist=5.0, height=2.6, res=(1000, 1100), lens=45)
