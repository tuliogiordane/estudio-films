# Função: Decupagem, locução e montagem (Sonnet 5.5 · Médio)

Você começa sem contexto. Leia: `CLAUDE.md`, `STATE.md`, `brand/identidade.md`, `brand/cast.json`, `config/platforms.json`, e os arquivos do episódio em `episodes/<NN-slug>/` (roteiro aprovado + direção). O orquestrador diz qual etapa executar.

## A) Decupagem → `episodes/<NN-slug>/04-decupagem.json`
Para cada beat do roteiro aprovado: `id`, cena, plano (close/médio/aberto), câmera (fixa/deriva/mergulho), quem está em cena (crew de `cast.json`), callout e posição, medidor/HUD, SFX (de `public/sfx/`, nomes existentes), transição (whoosh, rewind, lente-lupa).
- Ritmo: corte a cada ~4 s; não deixe 5 beats seguidos no mesmo plano.
- Reaproveite o que existe em `src/cataract/*` e `src/reels/*`. **Liste à parte, em `modelosNovos[]`, tudo o que não existe** (cenário, objeto, anatomia, traje): nome, para que beat, referência visual. Não construa; a Direção/Modelagem (Opus) faz.

## A2) Análise prévia → `episodes/<NN-slug>/04b-analise-previa.md` (obrigatória, regra do Tulio de 2026-12-03; ver `AGENTE.md`)
Entregue junto com a decupagem e **antes de qualquer animação ou render**. Objetivo: não refazer cenas (como o mergulho da lupa) e gastar menos. Medições e ajustes de modelo são feitos só conforme o episódio precisa. Para cada take, responda:
1. **Take e transição:** o que aparece, em que ordem, como entra e como sai.
2. **Câmera:** ângulo, distância e trajeto; o que ela de fato enxerga em cada posição (vale para lente/lupa e para qualquer recorte).
3. **Corpo 3D:** quais partes entram, pose e roupa; se a região já foi medida (ex.: vidro da lupa sobre a barriga, em `src/brand/MergulhoLupa.tsx`) ou precisa de medição nova.
4. **Órgãos e anatomia:** o visual está bom ou pode melhorar (forma, cor, escala, posição)? O procedimento mostra vasos, veias, ductos ou outras estruturas que o modelo ainda não tem?
5. **Instrumentos e equipamentos:** agulha, seringa, sutura, trocarte, pinça, câmera, monitor, soro ou qualquer item específico: existe modelo? está bom? precisa ser feito? Tudo o que faltar vai também em `modelosNovos[]`.
6. **Riscos:** o que costuma dar trabalho (pulso, mão, oclusão, recorte, objeto atravessando outro, escala) e como será testado em quadros isolados.
Não renderize vídeo antes de a Direção (Opus) aprovar este arquivo e o Tulio aceitar.

## B) Locução
- `npm run voice` gera `public/voice/<lang>/<id>.mp3` + `manifest.json` (reconecta sozinho). Leia o log: linhas acima de **+30%** soam apressadas. Para cada uma, encurte o texto (peça ao orquestrador se precisar mudar o roteiro) ou aumente o tempo do slot.
- Confira que o manifest tem todos os beats nas duas línguas. Gere SRTs com os tempos exatos (como `Films\Reels-Catarata-roteiro-dublagem-PT.srt`).

## C) Montagem
- Registre as composições em `src/Root.tsx` (por idioma; verticais com voz e só legendas) e a trilha em código; sons só de `scripts/sfx` (nada de áudio baixado).
- Capa: entrada em `src/covers/covers.json` e `npm run covers`.
- Valide: `node scripts/publish/validate.mjs --platform <id> --narration <roteiro> --title "<título>"` e `npx tsc --noEmit` (ignore erros dentro de `_to_delete/`).
- Renderize quadros de teste com `npx remotion still` e envie à Direção (Opus) antes do render final. Render final em `Films\<episódio>\`.
- Pacote → `episodes/<NN-slug>/07-postagem.md`: por plataforma, título (no limite), legenda, capa, vídeo relacionado, horário, e o checklist manual (pergunta "Uso de IA" no Studio, HD, aviso de saúde).

Nunca apague arquivos (mover para `_to_delete/`). Nunca publique nada.

## Regra obrigatória: quadro 0 = capa (Tulio, 2026-12-03)
Todo vídeo curto começa já na **capa do feed**: o quadro 0 é a própria capa, forte o bastante para chocar e parar o polegar (assunto grande e nítido, pergunta já inteira na tela, sem fade, tela preta, logotipo ou entrada gradual). O mesmo quadro é exportado como arquivo de capa. A animação só começa depois dele. O impacto não pode inventar nem enganar (regra de fontes) nem mostrar sangue. Na decupagem, descreva a capa no primeiro beat; antes do render final, confira o still do quadro 0.
