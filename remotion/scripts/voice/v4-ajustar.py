"""Ajusta as falas brutas da ElevenLabs (pt-v4-bruto) para as janelas das cenas do ep. 05.
Saída: pt-v4/<fala>.mp3 e .words.json (mesmo formato do Fish). Uso: python scripts/voice/elevenlabs-ajustar.py (na pasta remotion/).
Não gasta créditos: só lê os brutos já gerados."""
import json, os, re, subprocess, sys, unicodedata, tempfile, statistics
ROOT = "C:/Users/Tulio/Desktop/Estudio-Films-Codex/remotion/public/voice/catarata-guia"
B, F, O = f"{ROOT}/pt-v4-bruto", f"{ROOT}/pt-ritmo", f"{ROOT}/pt-v4"
os.makedirs(O, exist_ok=True)
FPS = 30
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii","ignore").decode())
# janela (quadros) até o fim do trecho onde cada fala toca; âncora = palavra ligada a um evento visual
JANELA = {"hook":138,"lupa":119,"nena-reage":129,"cristalino":132,"turvo":167,"nico-janela":98,"anestesia":167,"calmante":97,"incisao":138,
          "capsulorrexe":127,"hidrodissecao":97,"facoemulsificacao":145,"lente-entra":130,"lente-abre":134,"sem-pontos":138,"nico-ponto":120,
          "depois":136,"aviso":138,"cta":123,"canal":90}
FRAME_ANCORA = {"hook":15,"cristalino":92,"turvo":70,"anestesia":76,"incisao":35,"capsulorrexe":17,"hidrodissecao":17,"facoemulsificacao":59,"lente-entra":7,"lente-abre":103,"sem-pontos":96,"nico-ponto":82,"depois":28,"aviso":109,"cta":92}
ANCORA = {"hook":"trocarem","cristalino":"cristalino","turvo":"turvo","anestesia":"colirio","incisao":"incisao","capsulorrexe":"janela",
          "hidrodissecao":"solta","facoemulsificacao":"quebrado","lente-entra":"lente","lente-abre":"iris","sem-pontos":"fecha",
          "nico-ponto":"costurar","depois":"lente","aviso":"medico","cta":"lente"}
FISH = {"cta":"cta-v2"}
MARGEM = 0.12
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def dur(p): return float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p).stdout)
def lufs(p):
    r = run("ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128","-f","null","-")
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr); return float(m[-1])
def inicio_real(p):
    """instante (s) em que a voz de fato começa no arquivo (energia), não o tempo declarado da 1ª palavra"""
    import numpy as np
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","s16le","-"], capture_output=True).stdout
    x = np.frombuffer(r, dtype="<i2").astype(float) / 32768
    e = [np.sqrt((x[k:k+160]**2).mean()) for k in range(0, len(x)-160, 160)]
    return next((k for k, v in enumerate(e) if v > 0.008), 0) * 0.01

def palavras_el(i):
    d = json.load(open(f"{B}/palavras.json", encoding="utf-8"))[i]
    out, dentro = [], False
    for w in d["words"]:
        t = w["text"]
        if t.startswith("[") and t.endswith("]"): continue
        if t.startswith("["): dentro = True; continue
        if dentro:
            if t.endswith("]"): dentro = False
            continue
        out.append({"text": t, "s": w["start"], "e": w["end"]})
    texto = " ".join(w["text"] for w in out)
    return texto, out
def palavras_fish(i):
    d = json.load(open(f"{F}/{FISH.get(i,i)}.words.json", encoding="utf-8")); return d
alvo = statistics.median([lufs(f"{F}/{FISH.get(i,i)}.mp3") for i in JANELA])
print(f"nível alvo (mediana das falas do Fish): {alvo:.1f} LUFS")
linhas = []
for i, jq in JANELA.items():
    texto, pel = palavras_el(i); fd = palavras_fish(i)
    raw = f"{B}/{i}.mp3"; d_el = dur(raw); jan = jq / FPS
    # velocidade: entre 0,90x e 1,10x; só acelera o que não cabe na janela
    if d_el <= jan - MARGEM:
        alvo_dur = max(d_el, min(fd["duration"], d_el / 0.90)); vel = d_el / alvo_dur
    else:
        vel = d_el / (jan - MARGEM)
    vel = min(max(vel, 1.0), 1.10)  # v4 já tem ritmo natural: nunca desacelera
    nova = d_el / vel
    # atraso para a palavra-âncora cair no mesmo instante em que caía no Fish
    atraso = 0.0
    if i in ANCORA:
        k = ANCORA[i]
        pf = next(w for w in fd["words"] if norm(w["text"]) == k); pe = next(w for w in pel if norm(w["text"]) == k)
        alvo_t = FRAME_ANCORA[i] / FPS
        atraso = alvo_t - pe["s"] / vel  # negativo = cortar o começo (silêncio antes da 1ª palavra)
        corte_max = max(0.0, inicio_real(raw) / vel - 0.05)  # nunca corta fala: só o silêncio antes dela
        if atraso < -corte_max: atraso = -corte_max
    folga = jan - MARGEM - (atraso + nova)
    if folga < 0 and atraso > 0: atraso = max(0.0, atraso + folga)
    total = atraso + nova
    tmp = tempfile.mktemp(suffix=".wav")
    flt = f"atempo={vel:.4f}" + (f",atrim=start={-atraso:.3f},asetpts=PTS-STARTPTS" if atraso < -0.001 else "") + (f",adelay={int(round(atraso*1000))}|{int(round(atraso*1000))}" if atraso > 0.001 else "")
    run("ffmpeg","-y","-hide_banner","-loglevel","error","-i",raw,"-af",flt,"-ar","44100","-ac","1",tmp)
    g = alvo - lufs(tmp)
    out = f"{O}/{i}.mp3"
    run("ffmpeg","-y","-hide_banner","-loglevel","error","-i",tmp,"-af",f"volume={g:.2f}dB,alimiter=limit=0.95:level=disabled","-c:a","libmp3lame","-b:a","128k",out)
    os.remove(tmp)
    ws = []
    for n, w in enumerate(pel):
        t0 = w["s"] / vel + atraso
        t1 = (pel[n+1]["s"] / vel + atraso) if n + 1 < len(pel) else dur(out)
        ws.append({"t": round(t0, 3), "d": round(t1 - t0, 3), "text": w["text"]})
    json.dump({"text": texto, "duration": round(dur(out), 3), "words": ws}, open(f"{O}/{i}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    linhas.append((i, d_el, vel, atraso, dur(out), jan, jan - dur(out)))
print(f"{'fala':18} {'bruto':>6} {'veloc':>6} {'atraso':>6} {'final':>6} {'janela':>6} {'sobra':>6}")
for l in linhas: print(f"{l[0]:18} {l[1]:6.2f} {l[2]:6.3f} {l[3]:6.2f} {l[4]:6.2f} {l[5]:6.2f} {l[6]:6.2f}")
