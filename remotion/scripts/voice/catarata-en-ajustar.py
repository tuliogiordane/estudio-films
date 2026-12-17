"""Ajusta as falas brutas em inglês (en-v4-bruto) às janelas das cenas do ep. 05 e gera en-v4/<id>.mp3 + .words.json.
Não gasta créditos. Uso (pasta remotion/): python scripts/voice/catarata-en-ajustar.py"""
import json, os, re, subprocess, unicodedata, tempfile, statistics
ROOT = "public/voice/catarata-guia"; B, O, P = f"{ROOT}/en-v4-bruto", f"{ROOT}/en-v4", f"{ROOT}/pt-v4"
os.makedirs(O, exist_ok=True); FPS = 30
R = json.load(open("episodes/05-catarata/03-locucao-en.json", encoding="utf-8"))
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
JANELA = {"hook":138,"lupa":119,"nena-reage":129,"cristalino":132,"turvo":167,"nico-janela":98,"anestesia":167,"calmante":97,"incisao":138,
          "capsulorrexe":127,"hidrodissecao":97,"facoemulsificacao":145,"lente-entra":130,"lente-abre":134,"sem-pontos":138,"nico-ponto":120,
          "depois":136,"aviso":138,"cta":123,"canal":90}
FRAME_ANCORA = {"hook":15,"cristalino":92,"turvo":70,"anestesia":76,"incisao":35,"capsulorrexe":17,"hidrodissecao":17,"facoemulsificacao":59,"lente-entra":7,"lente-abre":103,"sem-pontos":96,"nico-ponto":82,"depois":28,"aviso":109,"cta":92}
MARGEM = 0.12
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def dur(p): return float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p).stdout)
def lufs(p):
    r = run("ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128","-f","null","-"); return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])
def inicio_real(p):
    import numpy as np
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","s16le","-"], capture_output=True).stdout
    x = np.frombuffer(r, dtype="<i2").astype(float) / 32768
    e = [np.sqrt((x[k:k+160]**2).mean()) for k in range(0, len(x)-160, 160)]
    return next((k for k, v in enumerate(e) if v > 0.008), 0) * 0.01
def palavras(i):
    a = json.load(open(f"{B}/{i}.chars.json", encoding="utf-8"))
    ch, s, e = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    pal, cur, dentro = [], None, False
    for c, t0, t1 in zip(ch, s, e):
        if c == "[": dentro = True; continue
        if c == "]": dentro = False; continue
        if dentro: continue
        if c.isspace():
            if cur: pal.append(cur); cur = None
            continue
        if cur is None: cur = {"text": "", "s": t0}
        cur["text"] += c
    if cur: pal.append(cur)
    return pal
alvo = statistics.median([lufs(f"{P}/{i}.mp3") for i in JANELA]); print(f"nível alvo (mediana do PT): {alvo:.1f} LUFS")
anc = {f["id"]: f.get("ancora") for f in R["falas"]}
linhas = []
for i, jq in JANELA.items():
    pel = palavras(i); raw = f"{B}/{i}.mp3"; d_el = dur(raw); jan = jq / FPS
    vel = d_el / (jan - MARGEM) if d_el > jan - MARGEM else 1.0
    vel = min(max(vel, 1.0), 1.15)
    nova = d_el / vel; atraso = 0.0
    if anc.get(i):
        k = norm(anc[i]); pe = next(w for w in pel if norm(w["text"]) == k)
        atraso = FRAME_ANCORA[i] / FPS - pe["s"] / vel
        corte_max = max(0.0, inicio_real(raw) / vel - 0.05)
        if atraso < -corte_max: atraso = -corte_max
    folga = jan - MARGEM - (atraso + nova)
    if folga < 0 and atraso > 0: atraso = max(0.0, atraso + folga)
    tmp = tempfile.mktemp(suffix=".wav")
    flt = f"atempo={vel:.4f}" + (f",atrim=start={-atraso:.3f},asetpts=PTS-STARTPTS" if atraso < -0.001 else "") + (f",adelay={int(round(atraso*1000))}|{int(round(atraso*1000))}" if atraso > 0.001 else "")
    run("ffmpeg","-y","-hide_banner","-loglevel","error","-i",raw,"-af",flt,"-ar","44100","-ac","1",tmp)
    g = alvo - lufs(tmp); out = f"{O}/{i}.mp3"
    run("ffmpeg","-y","-hide_banner","-loglevel","error","-i",tmp,"-af",f"volume={g:.2f}dB,alimiter=limit=0.95:level=disabled","-c:a","libmp3lame","-b:a","128k",out); os.remove(tmp)
    ws = []
    for n, w in enumerate(pel):
        t0 = w["s"] / vel + atraso; t1 = (pel[n+1]["s"] / vel + atraso) if n + 1 < len(pel) else dur(out)
        ws.append({"t": round(t0, 3), "d": round(t1 - t0, 3), "text": w["text"]})
    json.dump({"text": " ".join(w["text"] for w in ws), "duration": round(dur(out), 3), "words": ws}, open(f"{O}/{i}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    linhas.append((i, d_el, vel, atraso, dur(out), jan, jan - dur(out)))
print(f"{'fala':18} {'bruto':>6} {'veloc':>6} {'atraso':>6} {'final':>6} {'janela':>6} {'sobra':>6}")
for l in linhas: print(f"{l[0]:18} {l[1]:6.2f} {l[2]:6.3f} {l[3]:6.2f} {l[4]:6.2f} {l[5]:6.2f} {l[6]:6.2f}")
