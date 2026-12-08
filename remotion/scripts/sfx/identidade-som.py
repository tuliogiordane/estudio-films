"""Identidade sonora do canal v2 (sons ORIGINAIS sintetizados em código: sem licença de terceiros).
Tom: alegre, leve, "surpresa boa" (combina com os personagens). Sem chiado de fundo, sem clima grave/tenso.
Gera em public/sfx/identidade/: trilha-a.wav (marimba suave), trilha-b.wav (pizzicato saltitante),
zoom-entra, zoom-sai, camera, rotulo, marca, pulso. Uso: python -I scripts/sfx/identidade-som.py (na pasta remotion/)."""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
OUT = "public/sfx/identidade"
os.makedirs(OUT, exist_ok=True)


def salvar(nome, x, pico=0.9):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) or 1) * pico
    with wave.open(f"{OUT}/{nome}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def filtro(x, tipo, f, ordem=4):
    return sosfilt(butter(ordem, f, btype=tipo, fs=SR, output="sos"), x)


def t_(d): return np.arange(int(d * SR)) / SR


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    if nr: e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e


def midi(m): return 440 * 2 ** ((m - 69) / 12)


def marimba(m, d=0.9, vel=1.0):
    """madeira macia: fundamental + harmônico 4x curto (timbre de marimba)"""
    f = midi(m); t = t_(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.05) + 0.1 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t / 0.02)
    return s * vel * env(len(t), 0.003, 0.05)


def pizz(m, d=0.5, vel=1.0):
    """corda beliscada: triangular suave que decai rápido"""
    f = midi(m); t = t_(d)
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t / 0.13)
    return s * vel * env(len(t), 0.002, 0.04)


def baixo(m, d=0.45, vel=1.0):
    f = midi(m); t = t_(d)
    s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / 0.22)
    return s * vel * env(len(t), 0.004, 0.06)


def glock(m, d=1.0, vel=1.0):
    f = midi(m); t = t_(d)
    s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 3.0 * f * t)) * np.exp(-t / 0.35)
    return s * vel * env(len(t), 0.002, 0.08)


def palminha(vel=1.0):
    """estalinho leve de dedos (substitui chiado de pratos): ruído curtinho e opaco"""
    r = np.random.default_rng(2)
    t = t_(0.07)
    x = filtro(r.standard_normal(len(t)), "bandpass", [1200, 3800], 2) * np.exp(-t / 0.018)
    return x * vel


def colocar(y, seg, t):
    a = int(t * SR)
    if a >= len(y): return
    b = min(len(y), a + len(seg)); y[a:b] += seg[: b - a]


def trilha(prog_graves, prog_acordes, esc, bpm, dur, estilo, seed):
    """prog_*: 1 item por compasso (4 tempos). esc: notas da escala usadas na melodia (MIDI)."""
    r = np.random.default_rng(seed)
    n = int(dur * SR); y = np.zeros(n)
    beat = 60 / bpm; comp = 4 * beat
    nc = int(dur / comp) + 1
    ult = esc[2]
    for c in range(nc):
        t0 = c * comp
        g = prog_graves[c % len(prog_graves)]; ac = prog_acordes[c % len(prog_acordes)]
        # baixo: tempos 1 e 3 (e uma notinha de passagem às vezes)
        colocar(y, baixo(g, 0.5, 0.9), t0)
        colocar(y, baixo(g + (7 if c % 2 else 0), 0.4, 0.7), t0 + 2 * beat)
        # acordes beliscados nos contratempos (o "balanço" alegre)
        for k in (0.5, 1.5, 2.5, 3.5):
            if r.random() < 0.85:
                for m in ac: colocar(y, pizz(m, 0.35, 0.28), t0 + k * beat)
        # estalinhos leves
        for k in (1, 3): colocar(y, palminha(0.18), t0 + k * beat)
        # melodia em colcheias com pausas (frases curtas que "perguntam e respondem")
        for k in range(8):
            if r.random() < (0.55 if estilo == "a" else 0.7):
                m = int(r.choice(esc));
                if abs(m - ult) > 7: m = ult + int(np.sign(m - ult)) * 2
                ult = m
                nota = marimba(m, 0.7, 0.55) if estilo == "a" else glock(m, 0.8, 0.45)
                colocar(y, nota, t0 + k * beat / 2)
    y = filtro(y, "highpass", 90)
    y = filtro(y, "lowpass", 9000)
    return y * env(n, 1.5, 4.0)


# ---------- EFEITOS (alegres, macios, sem chiado) ----------
def zoom(sobe=True):
    """'bloop' curto: glissando de seno suave, como uma bolhinha"""
    d = 0.45; t = t_(d)
    f = np.geomspace(330, 880, len(t)) if sobe else np.geomspace(880, 330, len(t))
    fase = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(fase) + 0.2 * np.sin(2 * fase)) * env(len(t), 0.04, 0.2)


def camera():
    """passagem de câmera: 3 notinhas de marimba descendo rápido (sem ruído)"""
    y = np.zeros(int(0.9 * SR))
    for k, m in enumerate((88, 83, 79)): colocar(y, marimba(m, 0.5, 0.8), k * 0.07)
    return y


def rotulo():
    return marimba(88, 0.5, 1.0)


def marca():
    """assinatura do canal: 3 notas ascendentes brilhantes (sol-si-ré)"""
    y = np.zeros(int(2.2 * SR))
    for k, m in enumerate((79, 83, 86)): colocar(y, glock(m, 1.2, 1.0), k * 0.16)
    colocar(y, glock(91, 1.6, 0.8), 0.5)
    return y


def pulso():
    """brilho de 'descoberta': 4 notas subindo em estrelinhas"""
    y = np.zeros(int(1.4 * SR))
    for k, m in enumerate((84, 88, 91, 96)): colocar(y, glock(m, 0.9, 0.9), k * 0.09)
    return y


if __name__ == "__main__":
    # A: marimba suave, 100 BPM, Dó maior (I V vi IV)
    gA = [48, 43, 45, 41]; aA = [[60, 64, 67], [59, 62, 67], [60, 64, 69], [60, 65, 69]]
    escA = [72, 74, 76, 79, 81, 84, 79, 76]
    salvar("trilha-a", trilha(gA, aA, escA, 100, 95, "a", 11), 0.8)
    # B: pizzicato saltitante + glockenspiel, 112 BPM, Sol maior (I V vi IV)
    gB = [43, 50, 52, 48]; aB = [[59, 62, 67], [57, 62, 66], [59, 64, 67], [60, 64, 67]]
    escB = [79, 81, 83, 86, 88, 91, 86, 83]
    salvar("trilha-b", trilha(gB, aB, escB, 112, 95, "b", 23), 0.8)
    salvar("zoom-entra", zoom(True), 0.8); salvar("zoom-sai", zoom(False), 0.8)
    salvar("camera", camera(), 0.8); salvar("rotulo", rotulo(), 0.8)
    salvar("marca", marca(), 0.8); salvar("pulso", pulso(), 0.8)
    if os.path.exists(f"{OUT}/ambiente-clinico.wav"): os.remove(f"{OUT}/ambiente-clinico.wav")
    print("ok", sorted(os.listdir(OUT)))
