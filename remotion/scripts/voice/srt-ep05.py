"""Gera a legenda .srt do ep. 05 a partir das .words.json da pasta de voz, repetindo a lógica de Legendas.tsx (blocos).
Uso (na pasta remotion/): python scripts/voice/srt-ep05.py <pasta-voz> <saida.srt>
Os quadros de início de cada fala vêm da ordem dos trechos em Episodio.tsx (somar os *_FRAMES; se mudar, atualizar INI)."""
import json, re, sys
O, SAIDA = sys.argv[1], sys.argv[2]
INI = [("hook",0),("lupa",138),("nena-reage",138+119),("cristalino",138+248),("turvo",518),("nico-janela",518+167),("anestesia",752),("calmante",919),
("incisao",1016),("capsulorrexe",1154),("hidrodissecao",1281),("facoemulsificacao",1378),("lente-entra",1523),("lente-abre",1653),("sem-pontos",1787),
("nico-ponto",1925),("depois",2018),("aviso",2154),("cta",2292),("canal",2415)]
def ts(s):
    ms = round(s * 1000); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
def blocos(texto, palavras):
    com = texto.split(); l = []; atual = []
    for i, w in enumerate(palavras):
        esc = com[i] if len(com) == len(palavras) else w["text"]
        atual.append({**w, "text": esc}); prox = palavras[i+1] if i + 1 < len(palavras) else None
        letras = sum(len(x["text"]) + 1 for x in atual)
        if not prox or re.search(r"[.?!:]$", esc) or prox["t"] - (w["t"] + w["d"]) > 0.3 or letras + len(prox["text"]) > 22:
            l.append((atual[0]["t"], w["t"] + w["d"], atual)); atual = []
    return l
cues = []
for nome, q in INI:
    d = json.load(open(f"{O}/{nome}.words.json", encoding="utf-8")); b = blocos(d["text"], d["words"]); a = q / 30
    for k, (ini, fim, it) in enumerate(b):
        fim_v = min(b[k+1][0] - 0.05, fim + 0.6) if k + 1 < len(b) else fim + 0.45
        s = a + ini - 0.05
        if nome == "hook" and k == 0: s = 1 / 30  # quadro 0 é a capa: sem legenda
        cues.append((s, a + fim_v, " ".join(x["text"] for x in it)))
for i in range(len(cues) - 1):
    if cues[i][1] > cues[i+1][0] - 0.02: cues[i] = (cues[i][0], cues[i+1][0] - 0.02, cues[i][2])
open(SAIDA, "w", encoding="utf-8").write("\n".join(f"{n}\n{ts(s)} --> {ts(e)}\n{t}\n" for n, (s, e, t) in enumerate(cues, 1)))
print(len(cues), "legendas ->", SAIDA)
