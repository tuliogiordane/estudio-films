"""Ep. 05 (catarata) em inglês: gera as falas na ElevenLabs (eleven_v4) a partir de episodes/05-catarata/03-locucao-en.json (pula as que já existem).
Uso (pasta remotion/): python scripts/voice/catarata-en-gerar.py <teto-de-caracteres>. Chave: ELEVENLABS_API_KEY (nunca imprimir).
Saída bruta: public/voice/catarata-guia/en-v4-bruto/<id>.mp3 + palavras.json (tempos por palavra, sem as marcas [..])."""
import os, sys, json, base64, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]; TETO = int(sys.argv[1])
R = json.load(open("episodes/05-catarata/03-locucao-en.json", encoding="utf-8"))
BR = "public/voice/catarata-guia/en-v4-bruto"; os.makedirs(BR, exist_ok=True)
pend = [f for f in R["falas"] if not os.path.exists(f"{BR}/{f['id']}.mp3")]
tot = sum(len(f["texto"]) for f in pend); print("a gerar:", len(pend), "caracteres:", tot, "teto:", TETO)
if tot > TETO: sys.exit("abortado: passa do teto")
for f in pend:
    body = json.dumps({"text": f["texto"], "model_id": R["modelo"], "language_code": "en"}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{R['vozes'][f['quem']]}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST")
    try: r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e: print(f["id"], "ERRO http", e.code, e.read().decode()[:300]); sys.exit(1)
    open(f"{BR}/{f['id']}.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open(f"{BR}/{f['id']}.chars.json", "w", encoding="utf-8"), ensure_ascii=False)
    print(f["id"], "ok", len(f["texto"]))
