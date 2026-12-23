"""Eps. 20 (amigdalas cirurgia), 21 (ponte de safena) e 22 (rinoplastia) PT-BR: listas 03-locucao-pt.json + locucao v4 na ElevenLabs.
Uso (pasta remotion/): python scripts/voice/lote-pt-20-21-22-gerar.py <teto-total-de-caracteres> [--so-listas]
Chave: variavel ELEVENLABS_API_KEY (nunca imprimir). Falas identicas (mesma voz e texto) sao copiadas, nao regeradas.
Saida: public/voice/<ep>/pt-v4[-bruto]/ e out/<epNN>/vozes-pt.mp3."""
import os, sys, json, base64, re, glob, shutil, subprocess, urllib.request, urllib.error
EPS = [("20-amigdalas-cirurgia", "amigdalas-cirurgia", "ep20"), ("21-ponte-de-safena", "safena", "ep21"), ("22-rinoplastia", "rinoplastia", "ep22")]
MODELO = "eleven_v4"
TETO = int(sys.argv[1])

# pronuncia pedida pelo Tulio depois de ouvir (envio -> a legenda mantem a grafia certa)
PRON = {"bypass": "bái-pass", "respiração": "respirassão", "metal": "metáu", "Metal": "Metáu"}

def enviado(pt):
    """opera/operam vao com acento para a voz; a legenda mantem a grafia certa."""
    grafia = {}
    def troca(m):
        novo = m[1] + "é" + m[2]
        grafia[novo] = m[0]
        return novo
    pt = re.sub(r"\b([Oo]p)e(ram?)\b", troca, pt)
    for certo, voz in PRON.items():
        pt, n = re.subn(rf"\b{certo}\b", voz, pt)
        if n: grafia[voz] = certo
    return pt, grafia

listas = []
for pasta, nome, ep in EPS:
    r = json.load(open(f"episodes/{pasta}/02-roteiro.json", encoding="utf-8"))
    falas, vozes = [], {}
    for b in r["beats"]:
        t, g = enviado(b["pt"])
        vozes[b["quem"]] = r["voices"][b["quem"]]["id"]
        falas.append({"id": b["id"], "quem": b["quem"], "texto_v4": t, **({"grafia": g} if g else {})})
    L = {"modelo": MODELO, "nota": f"Ep. {pasta[:2]} PT-BR. Falas tiradas de 02-roteiro.json (roteiro aprovado). Teto do Tulio: 2.800 caracteres no lote 20+21+22.", "vozes": vozes, "falas": falas}
    json.dump(L, open(f"episodes/{pasta}/03-locucao-pt.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    listas.append((L, nome, ep))

# falas ja geradas antes (qualquer episodio), por (voz, texto)
feitas = {}
for p in glob.glob("episodes/*/03-locucao-pt.json"):
    L = json.load(open(p, encoding="utf-8"))
    for f in L.get("falas", []):
        for br in glob.glob(f"public/voice/*/pt-v4-bruto/{f['id']}.chars.json"):
            a = json.load(open(br, encoding="utf-8"))
            if "".join(a["characters"]) == f.get("texto_v4") and L.get("modelo") == MODELO:
                feitas.setdefault((L["vozes"][f["quem"]], f["texto_v4"]), br[:-len(".chars.json")])

gerar, copiar, vistos = [], [], {}
for L, nome, ep in listas:
    for f in L["falas"]:
        k = (L["vozes"][f["quem"]], f["texto_v4"])
        dest = f"public/voice/{nome}/pt-v4-bruto/{f['id']}"
        if os.path.exists(dest + ".mp3"): vistos.setdefault(k, dest); continue
        if k in feitas: copiar.append((feitas[k], dest))
        elif k in vistos: copiar.append((vistos[k], dest))
        else: gerar.append((k, dest, f["id"])); vistos[k] = dest
tot = sum(len(k[1]) for k, _, _ in gerar)
print("a gerar:", len(gerar), "caracteres:", tot, "teto:", TETO, "| a copiar:", copiar)
for L, nome, ep in listas: print(ep, sum(len(f["texto_v4"]) for f in L["falas"]), "caracteres na lista;", [f["id"] for f in L["falas"] if "grafia" in f])
if "--so-listas" in sys.argv: sys.exit()
if tot > TETO: sys.exit("abortado: passa do teto")

KEY = os.environ["ELEVENLABS_API_KEY"]
for _, nome, _ in listas:
    os.makedirs(f"public/voice/{nome}/pt-v4", exist_ok=True); os.makedirs(f"public/voice/{nome}/pt-v4-bruto", exist_ok=True)
gasto = 0
for (voz, texto), dest, fid in gerar:
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps({"text": texto, "model_id": MODELO}).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST")
    try: res = urllib.request.urlopen(req, timeout=180); r = json.load(res)
    except urllib.error.HTTPError as e: print(dest, "ERRO http", e.code, e.read().decode()[:300]); sys.exit(1)
    open(dest + ".mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open(dest + ".chars.json", "w", encoding="utf-8"), ensure_ascii=False)
    gasto += len(texto)
    print(dest, "ok", len(texto), "| cobrado (header):", res.headers.get("character-cost"))
for orig, dest in copiar:
    for ext in (".mp3", ".chars.json"): shutil.copyfile(orig + ext, dest + ext)
print("caracteres enviados nesta execucao:", gasto)

def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout)
for L, nome, ep in listas:
    OUT, BR = f"public/voice/{nome}/pt-v4", f"public/voice/{nome}/pt-v4-bruto"
    for f in L["falas"]:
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
        for w in pal:  # pronuncia na voz, grafia certa na legenda (inclusive com pontuacao colada)
            for k, v in f.get("grafia", {}).items(): w["text"] = w["text"].replace(k, v)
        d = dur(f"{BR}/{f['id']}.mp3")
        ws = [{"t": round(w["s"], 3), "d": round((pal[i+1]["s"] if i+1 < len(pal) else d) - w["s"], 3), "text": w["text"]} for i, w in enumerate(pal)]
        subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",f"{BR}/{f['id']}.mp3","-af","loudnorm=I=-18:TP=-1.5:LRA=11","-ar","44100","-ac","1","-c:a","libmp3lame","-b:a","128k",f"{OUT}/{f['id']}.mp3"], check=True)
        json.dump({"text": " ".join(w["text"] for w in ws), "duration": round(dur(f"{OUT}/{f['id']}.mp3"), 3), "words": ws}, open(f"{OUT}/{f['id']}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(ep, f["id"], round(dur(f"{OUT}/{f['id']}.mp3"), 2), "s")
    os.makedirs(f"out/{ep}", exist_ok=True)
    args, filtros = [], []
    for i, f in enumerate(L["falas"]):
        args += ["-i", f"{OUT}/{f['id']}.mp3"]
        filtros.append(f"[{i}:a]apad=pad_dur=0.3[a{i}]")  # fala + 0,3 s
    n = len(L["falas"])
    fc = ";".join(filtros) + ";" + "".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[o]"
    subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error",*args,"-filter_complex",fc,"-map","[o]","-c:a","libmp3lame","-b:a","128k",f"out/{ep}/vozes-pt.mp3"], check=True)
    print(ep, "vozes-pt.mp3", round(dur(f"out/{ep}/vozes-pt.mp3"), 2), "s")
