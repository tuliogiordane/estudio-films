"""Gera as falas do roteiro na ElevenLabs (uma vez cada; pula as que já existem). Uso: ELEVENLABS_API_KEY (variavel do Windows) + python scripts/voice/elevenlabs-gerar.py <roteiro.json> <pasta-saida> <teto-de-caracteres>. Vozes: ver docs/LOCUCAO-FINAL-OPCOES.md. Nunca imprima a chave."""
import os, sys, json, base64, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"]
ROTEIRO = sys.argv[1]; OUT = sys.argv[2]; TETO = int(sys.argv[3])
VOZES = {"lupa":"RGymW84CSmfVugnA5tvA","nico":"YU8EsJtXFMyKMxYtheDk","nena":"FrCDCQwye0euHmliGxP9"}
beats = json.load(open(ROTEIRO, encoding="utf-8"))["beats"]
alvo = [(b["id"], b["quem"], b["pt"]) for b in beats]
os.makedirs(OUT, exist_ok=True)
pendentes = [(i,q,t) for i,q,t in alvo if not os.path.exists(os.path.join(OUT, i + ".mp3"))]
total = sum(len(t) for _,_,t in pendentes)
print(f"falas: {len(alvo)}, a gerar: {len(pendentes)}, caracteres: {total}, teto: {TETO}")
if total > TETO: sys.exit("abortado: passa do teto")
usados = 0
for i, quem, txt in pendentes:
    body = json.dumps({"text": txt, "model_id": "eleven_multilingual_v2"}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZES[quem]}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"}, method="POST")
    try:
        r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e:
        print(f"{i}: ERRO http {e.code} {e.read().decode()[:300]} (parando)"); break
    open(os.path.join(OUT, i + ".mp3"), "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump({"text": txt, "quem": quem, "alignment": r.get("alignment")}, open(os.path.join(OUT, i + ".chars.json"), "w", encoding="utf-8"), ensure_ascii=False)
    usados += len(txt)
    print(f"{i} ({quem}): ok, {len(txt)} caracteres, acumulado {usados}")
