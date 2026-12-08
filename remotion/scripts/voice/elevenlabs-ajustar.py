"""Ajusta as falas brutas da ElevenLabs (pt-eleven-bruto) para as janelas das cenas do ep. 05.
Saída: pt-eleven/<fala>.mp3 e .words.json (mesmo formato do Fish). Uso: python scripts/voice/elevenlabs-ajustar.py (na pasta remotion/).
Não gasta créditos: só lê os brutos já gerados."""
import json, os, re, subprocess, sys, unicodedata, tempfile, statistics
ROOT = "C:/Users/Tulio/Desktop/Estudio-Films-Codex/remotion/public/voice/catarata-guia"
B, F, O = f"{ROOT}/pt-eleven-bruto", f"{ROOT}/pt-ritmo", f"{ROOT}/pt-eleven"
os.makedirs(O, exist_ok=True)
FPS = 30
def norm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii","ignore").decode())
# janela (quadros) até o fim do trecho onde cada fala toca; âncora = palavra ligada a um evento visual
JANELA = {"hook":138,"lupa":119,"nena-reage":129,"cristalino":132,"turvo":167,"nico-janela":67,"anestesia":167,"calmante":97,"incisao":138,
          "capsulorrexe":127,"hidrodissecao":97,"facoemulsificacao":145,"lente-entra":130,"lente-abre":134,"sem-pontos":138,"nico-ponto":93,
          "depois":136,"aviso":138,"cta":123,"canal":90}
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
def palavras_el(i):
    d = json.load(open(f"{B}/{i}.chars.json", encoding="utf-8")); a = d["alignment"]
    ch, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    out, cur = [], None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: out.append(cur); cur = None
        else:
            if cur is None: cur = {"text": c, "s": s, "e": e}
            else: cur["text"] += c; cur["e"] = e
    if cur: out.append(cur)
    return d["text"], out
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
    vel = min(vel, 1.10)
    nova = d_el / vel
    # atraso para a palavra-âncora cair no mesmo instante em que caía no Fish
    atraso = 0.0
    if i in ANCORA:
        k = ANCORA[i]
        pf = next(w for w in fd["words"] if norm(w["text"]) == k); pe = next(w for w in pel if norm(w["text"]) == k)
        atraso = max(0.0, pf["t"] - pe["s"] / vel)
    folga = jan - MARGEM - (atraso + nova)
    if folga < 0: atraso = max(0.0, atraso + folga)  # cabe antes de tudo
    total = atraso + nova
    tmp = tempfile.mktemp(suffix=".wav")
    flt = f"atempo={vel:.4f}" + (f",adelay={int(round(atraso*1000))}|{int(round(atraso*1000))}" if atraso > 0.001 else "")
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
