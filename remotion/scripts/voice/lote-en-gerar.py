"""Eps. 16, 17 e 12 EN: gera as falas v4 na ElevenLabs uma única vez cada (fala igual, mesma voz = copiada), com tempos por palavra.
Uso (pasta remotion/): python scripts/voice/lote-en-gerar.py <teto-total-de-caracteres>. Chave: variável ELEVENLABS_API_KEY (nunca imprimir).
Saída: public/voice/<pasta>/en-v4/<id>.mp3 + <id>.words.json (marcas [..] removidas)."""
import os, sys, json, base64, subprocess, shutil, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]; TETO = int(sys.argv[1])
EPS = [("16-transplante-coracao", "coracao-tx"), ("17-transplante-cabelo", "cabelo-tx"), ("12-hernia-inguinal", "hernia")]
itens, vistas = [], {}
for ep, pasta in EPS:
    R = json.load(open(f"episodes/{ep}/03-locucao-en.json", encoding="utf-8"))
    for f in R["falas"]:
        br = f"public/voice/{pasta}/en-v4-bruto/{f['id']}"
        k = (R["vozes"][f["quem"]], f["texto_v4"])
        itens.append((pasta, f, br, k, R["modelo"]))
        if os.path.exists(br + ".chars.json"): vistas[k] = br
a_gerar, chaves = 0, set()
for pasta, f, br, k, m in itens:
    if k not in vistas and k not in chaves: a_gerar += len(f["texto_v4"]); chaves.add(k)
print("a gerar:", len(chaves), "falas,", a_gerar, "caracteres, teto", TETO)
if a_gerar > TETO: sys.exit("abortado: passa do teto")
for pasta, f, br, k, modelo in itens:
    os.makedirs(os.path.dirname(br), exist_ok=True)
    if os.path.exists(br + ".chars.json"): continue
    if k in vistas:
        for ext in (".mp3", ".chars.json"): shutil.copy(vistas[k] + ext, br + ext)
        print(pasta, f["id"], "copiada"); continue
    body = json.dumps({"text": f["texto_v4"], "model_id": modelo, "language_code": "en"}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{k[0]}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST")
    try: r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e: print(f["id"], "ERRO http", e.code, e.read().decode()[:300]); sys.exit(1)
    open(br + ".mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open(br + ".chars.json", "w", encoding="utf-8"), ensure_ascii=False)
    vistas[k] = br; print(pasta, f["id"], "ok", len(f["texto_v4"]))
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout)
for pasta, f, br, k, m in itens:
    out = f"public/voice/{pasta}/en-v4"; os.makedirs(out, exist_ok=True)
    a = json.load(open(br + ".chars.json", encoding="utf-8"))
    pal, cur, dentro = [], None, False
    for c, t0, t1 in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c == "[": dentro = True; continue
        if c == "]": dentro = False; continue
        if dentro: continue
        if c.isspace():
            if cur: pal.append(cur); cur = None
            continue
        if cur is None: cur = {"text": "", "s": t0}
        cur["text"] += c
    if cur: pal.append(cur)
    d = dur(br + ".mp3")
    ws = [{"t": round(w["s"], 3), "d": round((pal[i+1]["s"] if i+1 < len(pal) else d) - w["s"], 3), "text": w["text"]} for i, w in enumerate(pal)]
    mp3 = f"{out}/{f['id']}.mp3"
    subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",br + ".mp3","-af","loudnorm=I=-18:TP=-1.5:LRA=11","-ar","44100","-ac","1","-c:a","libmp3lame","-b:a","128k",mp3], check=True)
    json.dump({"text": " ".join(w["text"] for w in ws), "duration": round(dur(mp3), 3), "words": ws}, open(f"{out}/{f['id']}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(pasta, f["id"], round(dur(mp3), 2), "|", " ".join(f"{w['text']}@{w['t']:.1f}" for w in ws))
