"""Ep. 16 (transplante de coração) PT-BR: gera as 15 falas v4 na ElevenLabs (pula as que já existem), com tempos por palavra.
Uso (pasta remotion/): python scripts/voice/coracao-tx-gerar.py <teto-de-caracteres>. Chave: variável ELEVENLABS_API_KEY (nunca imprimir).
Saída: public/voice/coracao-tx/pt-v4/<id>.mp3 + <id>.words.json (marcas [..] removidas)."""
import os, sys, json, base64, re, subprocess, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]; TETO = int(sys.argv[1])
R = json.load(open("episodes/16-transplante-coracao/03-locucao-pt.json", encoding="utf-8"))
OUT = "public/voice/coracao-tx/pt-v4"; BR = "public/voice/coracao-tx/pt-v4-bruto"
os.makedirs(OUT, exist_ok=True); os.makedirs(BR, exist_ok=True)
pend = [f for f in R["falas"] if not os.path.exists(f"{BR}/{f['id']}.mp3")]
import glob, shutil
def chave(L, f): return (L["vozes"][f["quem"]], f["texto_v4"])
prontas = {}
for lp in glob.glob("episodes/*/03-locucao-pt.json"):
    L = json.load(open(lp, encoding="utf-8"))
    pasta = {"16-transplante-coracao": "coracao-tx", "17-transplante-cabelo": "cabelo-tx", "12-hernia-inguinal": "hernia"}.get(os.path.basename(os.path.dirname(lp)))
    for g in L["falas"] if pasta else []:
        b = f"public/voice/{pasta}/pt-v4-bruto/{g['id']}"
        if os.path.exists(b + ".mp3") and os.path.exists(b + ".chars.json"): prontas[chave(L, g)] = b
for f in list(pend):
    b = prontas.get(chave(R, f))
    if b:
        for ext in (".mp3", ".chars.json"): shutil.copy(b + ext, f"{BR}/{f['id']}{ext}")
        pend.remove(f); print(f["id"], "copiada de", b)
tot = sum(len(f["texto_v4"]) for f in pend); print("a gerar:", len(pend), "caracteres:", tot, "teto:", TETO)
if tot > TETO: sys.exit("abortado: passa do teto")
for f in pend:
    body = json.dumps({"text": f["texto_v4"], "model_id": R["modelo"]}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{R['vozes'][f['quem']]}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST")
    try: r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e: print(f["id"], "ERRO http", e.code, e.read().decode()[:300]); sys.exit(1)
    open(f"{BR}/{f['id']}.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open(f"{BR}/{f['id']}.chars.json", "w", encoding="utf-8"), ensure_ascii=False)
    print(f["id"], "ok", len(f["texto_v4"]))
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout)
for f in R["falas"]:
    a = json.load(open(f"{BR}/{f['id']}.chars.json", encoding="utf-8"))
    ch, s, e = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
    pal, cur, dentro = [], None, False
    for c, t0, t1 in zip(ch, s, e):
        if c == "[": dentro = True; continue
        if c == "]": dentro = False; continue
        if dentro: continue
        if c.isspace():
            if cur: pal.append(cur); cur = None
            continue
        if cur is None: cur = {"text": "", "s": t0, "e": t1}
        cur["text"] += c; cur["e"] = t1
    if cur: pal.append(cur)
    for w in pal: w["text"] = f.get("grafia", {}).get(w["text"], w["text"])  # pronuncia na voz, grafia certa na legenda
    d = dur(f"{BR}/{f['id']}.mp3")
    ws = [{"t": round(w["s"], 3), "d": round((pal[i+1]["s"] if i+1 < len(pal) else d) - w["s"], 3), "text": w["text"]} for i, w in enumerate(pal)]
    subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",f"{BR}/{f['id']}.mp3","-af","loudnorm=I=-18:TP=-1.5:LRA=11","-ar","44100","-ac","1","-c:a","libmp3lame","-b:a","128k",f"{OUT}/{f['id']}.mp3"])
    json.dump({"text": " ".join(w["text"] for w in ws), "duration": round(dur(f"{OUT}/{f['id']}.mp3"), 3), "words": ws}, open(f"{OUT}/{f['id']}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f["id"], round(dur(f"{OUT}/{f['id']}.mp3"), 2), "s")
