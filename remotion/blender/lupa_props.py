"""Acessórios da Lupa (ficha Films/Lupa-model-sheet.png): lupa de aro quadrado arredondado menta com lente azulada e cabo escuro
(na mão direita dela), sapatos sociais pretos de amarrar e barra da calça.
Uso: humans_v2.lupa3_extra chama build_magnifier(R, P), build_shoes(R, P) e build_trouser_hems(R, P)."""
import bpy, math
from mathutils import Vector as V, Matrix
from lib import M

D = math.radians


def _place(objs, Mx):
    """Leva as peças para o lugar e 'assa' a transformação na malha (escala desigual + osso girando entortava os brilhos)."""
    from mathutils import Matrix as _M
    for o in objs:
        o.data.transform(Mx @ o.matrix_world)
        o.matrix_world = _M.Identity(4)


def build_magnifier(R, P):
    """Lupa: aro em tubo seguindo uma superelipse (quadrado de cantos bem redondos), lente com brilho, gargalo e anel menta,
    cabo escuro com ponta arredondada. Montada no eixo local z (cabo para baixo, lente em cima, de frente para -y) e depois
    levada para a mão direita (osso hand.R), inclinada para fora e para a frente."""
    s = P.get('mag_scale', 1.0)
    frame_m = M(P.get('mag_frame', '#8fdfc0'), 0.45)
    glass_m = M('#cdeff2', 0.04, alpha=0.30)
    shine_m = M('#ffffff', 0.1, alpha=0.75)
    handle_m = M('#27302f', 0.45)
    half, rt = 0.083 * s, 0.0145 * s          # meia-largura do aro, raio do tubo do aro
    zc = 0.215 * s                            # centro da lente acima do ponto de pegada
    objs = []
    # aro: superelipse n=4.5 no plano xz
    pts = []
    N = 40
    for k in range(N):
        a = 2 * math.pi * k / N
        c, sn = math.cos(a), math.sin(a)
        x = half * math.copysign(abs(c) ** (2 / 4.5), c)
        z = half * math.copysign(abs(sn) ** (2 / 4.5), sn)
        pts.append((x, 0.0, zc + z))
    objs.append(R.tube('mag_frame', pts, rt, frame_m, 'hand.R', res=3, cyclic=True))
    objs.append(R.box('mag_glass', (0, 0, zc), (half * 2.0, 0.008 * s, half * 2.0), glass_m, 'hand.R', bevel=0.28, sub=2))
    objs.append(R.ell('mag_shine', (-half * 0.35, -0.0055 * s, zc + half * 0.40), (half * 0.38, 0.0012, half * 0.09), shine_m, 'hand.R',
                      rot=(0, D(35), 0)))
    objs.append(R.ell('mag_shine2', (-half * 0.62, -0.0055 * s, zc + half * 0.12), (half * 0.12, 0.0012, half * 0.04), shine_m, 'hand.R',
                      rot=(0, D(35), 0)))
    # gargalo + anel menta + cabo escuro com ponta arredondada
    zb = zc - half - rt * 0.6
    objs.append(R.cyl('mag_neck', (0, 0, zb - 0.012 * s), 0.0105 * s, 0.026 * s, frame_m, 'hand.R', seg=20))
    objs.append(R.cyl('mag_ferrule', (0, 0, zb - 0.030 * s), 0.0175 * s, 0.020 * s, frame_m, 'hand.R', seg=24))
    objs.append(R.ell('mag_ferrule_lip', (0, 0, zb - 0.040 * s), (0.0175 * s, 0.0175 * s, 0.006 * s), frame_m, 'hand.R', seg=24))
    h_top, h_bot = zb - 0.040 * s, -0.060 * s
    objs.append(R.cyl('mag_handle', (0, 0, (h_top + h_bot) / 2), 0.0145 * s, h_top - h_bot, handle_m, 'hand.R', seg=24))
    objs.append(R.ell('mag_handle_end', (0, 0, h_bot), (0.0150 * s, 0.0150 * s, 0.009 * s), handle_m, 'hand.R', seg=24))
    objs.append(R.cyl('mag_end_ring', (0, 0, h_bot + 0.006 * s), 0.0152 * s, 0.006 * s, frame_m, 'hand.R', seg=24))
    # leva para a mão direita: ponto de pegada dentro dos dedos fechados; inclina para fora (-x) e para a frente (-y)
    sw, ao, sz = P['sw'], P.get('arm_out', 0.0), P['sz']
    wz = sz - 0.03 - P['ua'] - P['fa']
    hs = P.get('hand_scale', 1.0)
    if P.get('mag_grip', 'torch') == 'torch':
        # pegada de 'tocha': o cabo atravessa a mão fechada (dedos curvados em volta), a lente fica à frente do polegar.
        # Em repouso a lupa aponta para a frente; ao levantar o antebraço (pose da ficha) ela fica de pé, de frente para a câmera.
        G = V((-(sw + 0.02 + ao) + 0.014 * hs, -0.004, wz - 0.083 * hs))
        Mx = Matrix.Translation(G) @ Matrix.Rotation(D(P.get('mag_up', 10)), 4, 'X').inverted() \
            @ Matrix.Rotation(D(90), 4, 'X') @ Matrix.Rotation(D(P.get('mag_turn', 0)), 4, 'Z')
    else:
        G = V((-(sw + 0.02 + ao) + 0.004 * hs, -0.034 * hs, wz - 0.072 * hs))   # entre o polegar e os dedos, na frente da palma
        Mx = Matrix.Translation(G) @ Matrix.Rotation(-D(P.get('mag_tilt_out', 18)), 4, 'Y') \
            @ Matrix.Rotation(D(P.get('mag_tilt_fwd', 14)), 4, 'X') @ Matrix.Rotation(D(P.get('mag_turn', 0)), 4, 'Z')
    _place(objs, Mx)


def build_shoes(R, P):
    """Sapato social preto de amarrar (oxford). O gerador agora é comum ao elenco: shoes.py (estilos oxford/sneaker/loafer)."""
    from shoes import build_shoes as _bs
    _bs(R, P, 'oxford')


def build_trouser_hems(R, P):
    """Barra reta da calça (fica sobre o cano do sapato)."""
    from humans_v2 import _ring_mesh
    pants_o = bpy.data.objects.get('pants_v2')
    if not pants_o:
        return
    vs = pants_o.data.vertices
    zb_ = P['ankle'] + 0.03
    hem_m = M(P['pants'], 0.8)
    for s_, x_ in (('L', 1), ('R', -1)):
        an = [v_.co for v_ in vs if abs(v_.co.z - zb_) < 0.012 and (v_.co.x * x_) > 0]
        if an:
            xs_, ys_ = [c_.x for c_ in an], [c_.y for c_ in an]
            cuf = _ring_mesh(f'trouser_hem.{s_}', (max(xs_) + min(xs_)) / 2, (max(ys_) + min(ys_)) / 2, zb_ - 0.004,
                             (max(xs_) - min(xs_)) / 2 - 0.002, (max(ys_) - min(ys_)) / 2 - 0.002, 0.0050, hem_m, R.col, flat=1.0)
            R.bind(cuf, f'shin.{s_}')
