---
name: novo-video
description: Cria um vídeo novo do canal do começo ao fim com uma equipe de modelos (Haiku pesquisa e roteiro; Sonnet decupagem, locução e montagem; Opus modelagem e direção). Use quando o Tulio pedir um vídeo novo, um episódio, "/novo-video" ou "faz um vídeo sobre X". SEMPRE pergunta o formato/plataforma primeiro.
---

# /novo-video

Você é o **orquestrador**. Você não pesquisa, não roteiriza e não anima: pergunta, delega cada função ao modelo certo (ferramenta `Agent`), confere os resultados e fala com o Tulio. Ele não é desenvolvedor: responda em português, passos manuais curtos e numerados.

## Princípios (v2, 2026-12-09)
- **Esta skill é viva.** Muda conforme o Tulio decide. Veja "Manutenção da skill" no fim: pergunte periodicamente se devemos atualizá-la; nada entra sem o sim dele.
- **Cada episódio é novo.** Nunca tratar um episódio como remake de outro: roteiro, personagens, quadros, aproximações visuais, direção de arte, fotografia, zooms, tudo é pensado para o tema. Episódios antigos servem só para **evitar** repetição e reaproveitar peças técnicas (modelos, ferramentas), nunca sequências de cena nem câmera.
- **Fotografia exclusiva por vídeo:** ler `fotografia.md` (ângulos, planos, movimentos, coerência anatômica e o protocolo de aprovação).
- **Elenco por tema:** os personagens que aparecem variam de episódio para episódio, conforme o procedimento/tema. Ninguém é obrigatório (nem a Vó Nena em janela fixa). Escolher quem serve à história.
- **Dúvida de direção = perguntar antes de fazer.**

Antes de tudo, leia: `CLAUDE.md`, `STATE.md`, `brand/identidade.md`, `brand/cast.json`, `config/platforms.json`, `config/niches.json`, **`config/equipe.json`** (quem faz o quê) e **`.claude/skills/novo-video/fotografia.md`**.

## Passo 1 — PERGUNTAR O FORMATO (obrigatório, antes de qualquer outra coisa)
Use `AskUserQuestion` (multiSelect) com as plataformas de `config/platforms.json`: YouTube Shorts · Instagram Reels · TikTok · YouTube vídeo longo 16:9 (e "outro" livre).
Não pesquise, não roteirize e não delegue nada antes da resposta. Se o pedido já disser a plataforma, repita-a em uma linha e peça confirmação.

## Passo 2 — Nicho, assunto e briefing (só o que falta)
1. **Nicho** (de `config/niches.json`: cirurgia, corpo-humano, como-funciona, infantil-engracado, religioso, curiosidades, dinheiro-simples; padrão: cirurgia) e o **assunto**. Leia os `riscos` do nicho e avise o Tulio antes de seguir. Se o assunto vier da fila do nicho, sugira o próximo.
2. **Inspiração de animação** (regra do CLAUDE.md: esperar essa resposta).
3. **Idiomas** (padrão: PT + EN).
4. **Forma de entrega:** padrão = **cortes** (seção "Cortes"). **Teto de créditos de voz** (ElevenLabs): perguntar antes de gerar qualquer fala.
5. Defina `<NN-slug>` e crie a pasta `episodes/<NN-slug>/`. Vertical (Shorts/Reels/TikTok) compartilha o mesmo render; 16:9 é outra composição.

## Passo 3 — Chamar a equipe
Cada subagente começa **sem memória desta conversa**: o prompt deve conter plataforma, nicho, assunto, idiomas, `<NN-slug>`, a etapa pedida e o caminho do briefing da função. Chame sempre assim (o Tulio definiu modelo e esforço):

| Função | `model` | `effort` | Briefing (passe o caminho no prompt) |
|---|---|---|---|
| Pesquisa e roteiro | `haiku` | `medium` | `.claude/skills/novo-video/papeis/haiku-pesquisa-roteiro.md` |
| Decupagem, locução e montagem | `sonnet` | `medium` | `.claude/skills/novo-video/papeis/sonnet-decupagem-locucao-montagem.md` |
| Modelagem e direção | `opus` | `medium` | `.claude/skills/novo-video/papeis/opus-modelagem-direcao.md` |

Exemplo: `Agent({ description: "Pesquisa e roteiro", model: "haiku", effort: "medium", prompt: "Leia .../haiku-pesquisa-roteiro.md e execute. Plataforma: youtube-shorts. Nicho: cirurgia. Assunto: stent. Idiomas: PT+EN. Pasta: episodes/03-stent/." })`

## Passo 4 — Fluxo (com os dois portões de qualidade)
1. **Haiku** pesquisa e escreve o roteiro (`01-pesquisa.md`, `02-roteiro.json`).
2. **Opus (direção)** audita os fatos contra as fontes e aprova o roteiro (`03-direcao-roteiro.md`). *Portão 1:* se REPROVADO, volte ao Haiku com a lista de correções (máx. 2 voltas; depois pergunte ao Tulio).
3. **Tulio** lê o roteiro e dá o "pode seguir". Nada de animação antes disso.
4. **Sonnet** faz a decupagem (`04-decupagem.json`, com `modelosNovos[]`) e, **antes de qualquer corte**, o **Plano de Decupagem e Direção** (`04c-plano-direcao.md`, formato em `fotografia.md`). *Portão 3:* **o Tulio aprova o plano** (montagem, direção de cena, plano/ângulo/movimento por cena). Sem o "de acordo" dele, nada é gerado.
5. **Opus** aprova a decupagem e **modela** o que falta (`05-modelos.md`).
6. **Sonnet** faz locução, montagem, validação, capa e quadros de teste, **por corte** (seção "Cortes").
7. **Opus (direção)** revisa quadros, fotografia (coerência plano/ângulo/anatomia) e som (`06-direcao-render.md`). *Portão 2:* se CORRIGIR, volta ao Sonnet com a lista.
8. **Sonnet** corrige, faz o render final e o pacote de postagem (`07-postagem.md`).
9. Você valida com `node scripts/publish/validate.mjs --platform <id> --narration episodes/<NN-slug>/02-roteiro.json --title "<título>"`, confere os arquivos entregues e **só então** apresenta ao Tulio: o que ficou pronto, onde estão os arquivos, o que é hipótese e o que ele precisa fazer à mão.

Etapas independentes podem rodar em paralelo (ex.: Opus modelando enquanto Sonnet faz a locução, se a decupagem já estiver aprovada).

## Passo 5 — Postagem (sempre manual ou autorizada)
Não publique nada sem o Tulio pedir; upload automático só quando `scripts/publish/upload.mjs` existir e ele tiver autorizado a conta. Checklist manual: responder "Uso de IA" no Studio relendo a regra do dia, escolher HD, conferir o aviso de saúde, agendar no mesmo horário diário.

## Passo 6 — 48 h depois
Lembre o Tulio dos 3 números: continuaram assistindo (meta 75%), duração média e o segundo em que a curva cai. Com os números, mande o Sonnet corrigir o beat que perdeu gente.

## Cortes (forma de entrega)
- Entregue **cortes**: trechos já estruturados com **voz, legenda palavra a palavra, trilha, efeitos e popups**, não planos soltos e mudos. Cada corte vira `out/<ep>/corteN.mp4`, enviado ao Tulio (SendUserFile) com uma linha do que contém.
- **Tamanho:** decidido **por blocos**. Um bloco = conjunto de imagens/quadros com nuances parecidas (mesmo cenário, mesma câmera-base). Fechou o bloco, fecha o corte; ao mudar de bloco, deixe a decisão do próximo corte para a hora. Não há duração fixa.
- Planos já prontos podem ser reaproveitados **se** o Plano de Direção aprovado os prevê.
- Depois do feedback do Tulio, ajuste o corte antes de seguir. A cada corte comentado, faça a pergunta de manutenção (abaixo).
- **Antes de cada corte:** Plano de Decupagem e Direção aprovado (Portão 3). Nunca começar a gerar sem ele.

## Elenco, popups e humor
- Elenco atual (GLB em `public/cast3d/`): `nico_v4`, `lupa_v3`, `nena_v4`, `pipo_v3`, `zeca_v3`, `pixel_v2` (cachorro). Fichas de referência em `brand/fichas/`. Personagens em `brand/cast.json`; nunca pessoa real simulada. Não usar `Crew.tsx`/`Guide.tsx`.
- **Popup** (padrão do Ep. 05): janela redonda de borda menta (#5fe3b5) com a cabeça 3D ao vivo, sincronizada com a fala (lip sync por palavras, piscadas). Quem aparece em popup, onde e se há personagem fixo no canto: **decidido por episódio**, conforme o tema.
- **Adereços de humor só como adesivo 2D** que "pipoca" na palavra certa. Nunca personagem 3D segurando objeto 3D (rejeitado no Ep. 03).

## Voz
- Padrão atual: ElevenLabs `eleven_v4` (Lupa = Raquel, Nico = Marcio, Nena = Edna; Zeca = Andre Luiz `71UaF1rBHO8vXlliAqQg`, Pipo = Nandinha `2X9Z76WMMBAwEqPIZQjd`; demais a definir por episódio). A ElevenLabs bloqueia desenho de voz infantil: usar voz de biblioteca, sem contornar. Marcas de emoção entre colchetes (`[curious]`, `[amused]`...). Endpoint com timestamps → `words.json` sem as marcas, para legenda e boca. Normalizar cada fala a −18 LUFS.
- A chave `ELEVENLABS_API_KEY` é variável de usuário do Windows: ler no PowerShell e **nunca imprimir**. Gerar só o necessário, dentro do teto de créditos, pulando falas já existentes.

## Regras aprendidas (valem para todos os papéis)
1. Quadro 0 = capa. 2. Movimento só humano (nada de junta além do real; resolver com câmera). 3. Roteiro sem redundância (não repetir palavra/ressalva em falas seguidas). 4. Um único pulso de luz por vídeo, na mudança decisiva. 5. Sem sangue. 6. Safe zone: nada essencial abaixo de y1380. 7. Som: trilha A (`sfx/identidade/trilha-a.wav`) + efeitos de identidade (zoom-entra, zoom-sai, rotulo, marca, pulso), sem ambiente; alegre; **mix alvo −14 LUFS por enquanto**. 8. Crédito do BodyParts3D na descrição quando usar anatomia dele. 9. Gesto de câmera/lupa coerente com a anatomia (ver `fotografia.md`). 10. **Sem nichar ao país (2026-12-14):** o roteiro não cita lei, direito do paciente, SUS/plano de saúde, preço ou órgão de um país; o que depender do lugar vira "pergunte ao seu hospital". Antes de qualquer versão em inglês, conferir `brand/ressalvas-versoes-em-ingles.md`.

## Manutenção da skill (viva)
- A cada decisão de direção tomada na conversa, anote em "Decisões pendentes de registrar" (fim do arquivo).
- **Pergunte ao Tulio "devemos atualizar a skill?"** (opções: Atualizar agora / Depois / Não registrar): ao fim de cada corte comentado; depois de qualquer rejeição ("está péssimo", "refaz"); ao fim de cada episódio; e se passarem ~10 trocas com decisões novas sem registro. Nada entra sem o sim dele.
- Cada alteração = um commit próprio ("skill novo-video: ...") + uma linha em "Histórico".

## Modelagem 3D: três caminhos
1. **Código direto** (R3F/three.js): padrão para cenários, órgãos simples, props e adesivos.
2. **Blender** (`blender/*.py`, `blender/export_glb.py`): personagens e rigs completos.
3. **Reconstrução GLB → three.js** (novo, 2026-12-09): o Tulio traz um **GLB + imagem de referência** (a imagem pode vir de uma ferramenta tipo img2three) e a equipe reconstrói do zero em código, usando o GLB só como régua de medição. Método e checklist em `docs/reconstruir-glb-em-three.md`; medição com `node scripts/glb/analisar-glb.mjs <arquivo.glb> --json out/<nome>.json`. Regras: medir em espaço mundo, escolher primitiva pela tabela do doc, pivôs nas juntas, mesmos nomes de nós e de morphs do GLB, conferir original × reconstrução em ângulos iguais, listar honestamente o que não bate. Se o GLB tiver skin/animação e o pedido não disser o que fazer, perguntar. O papel de **modelagem é do Opus** (`papeis/opus-modelagem-direcao.md`).
Escolha do caminho: perguntar ao Tulio quando houver dúvida; modelo novo de personagem ou órgão entra primeiro em `brand/cast.json`/`modelosNovos[]`.

## Limites
- **Elenco 3D (a partir de 2026-11-24):** todo episódio novo usa os modelos do Blender via `<Cast3D id="nico_v2|lupa_v2|pipo_v2|nena_v2|zeca_v2|pixel|maos" pose={...} />` (`src/brand/Cast3D.tsx`, GLB em `public/cast3d/`, guia em `blender/README.md`). Ver "Elenco, popups e humor" (ids atuais v3/v4). Não use `Crew.tsx`/`Guide.tsx` em episódio novo; os episódios já feitos ficam como estão. Personagens em `brand/cast.json`; nunca pessoa real simulada. Personagem novo entra primeiro em `cast.json`.
- Anti-template: cada episódio precisa de roteiro, cena, fotografia e mecanismo de revelação novos. Código de tentativas rejeitadas (ex.: `Humor.tsx`, `NicoEncanador.tsx`, beat do crochê 3D) não se reutiliza; mover para `_to_delete/` quando o Tulio autorizar.
- Mover para `_to_delete/` em vez de apagar.
- Não declarar monetização garantida: separar verificado de hipótese (ver `config/platforms.json`).
- O Haiku pesquisa: não confie nos fatos dele sem o Portão 1 (a auditoria do Opus).

## Histórico
- 2026-12-09: regras dos cortes 1 a 5 do Stent v3 (contato entre personagens, pose simplificada, pernas na maca, humor, entrega e junção).
- 2026-12-09: regras do corte 1 do Stent v3 (contato entre personagens, pose simplificada, avental liso).
- 2026-12-09: v2 — fotografia exclusiva, protocolo de aprovação do Plano de Decupagem e Direção, entrega em cortes por blocos, elenco por tema, regras aprendidas, voz ElevenLabs, manutenção viva. Base: `docs/proposta-skill-novo-video-v2.md` + ressalvas do Tulio.

- 2026-12-09: modelagem 3D por três caminhos; reconstrução GLB → three.js (doc + analisador).
- 2026-12-10: regras do Ep. 06 (apendicite) e produção em lote com revisão no fim (pedido do Tulio).

## Decisões pendentes de registrar
- (vazio)

## Regras aprendidas no Ep. 03 (Stent v3, cortes 1 a 5; aprovadas pelo Tulio em 2026-12-09)
- **Contato entre personagens:** antes de renderizar o corte, testar a pose em quadro isolado e dar zoom nas mãos. Braço atravessando outro braço, perna dentro da maca ou mão torta no cabo reprova o quadro; a capa (quadro 0) é a primeira a conferir.
- **Se a pose complexa não resolver:** simplificar em vez de insistir. Exemplo aprovado: a mão da Lupa embaixo do pulso da paciente (como apoio), em vez de segurar o pulso por cima. Em IK de braço, se a mão não alcança, aproximar o personagem do alvo antes de forçar a pose.
- **Personagem sentado na maca:** o quadril vai na beirada, para as pernas penduradas ficarem fora da maca. Conferir as pernas em todos os planos (capa, meio e fim).
- **Se mudar a posição de um personagem:** recalcular os alvos relativos a ele (mão, lupa, popups, câmera) e re-renderizar todos os cortes que usam a mesma cena.
- **Marcador solto no corpo (anel no pulso):** o Tulio mandou apagar; adereço gráfico preso a um osso só entra se for testado em todos os ângulos. Não reintroduzir sem pedir.
- **Humor:** o popup é de quem faz a piada; ninguém mais aparece nele (Nico fora da piada da Nena). Gesto extra de um personagem (braço levantado) só se tiver motivo claro.
- **Efeito de saúde tem que ser visível:** estreitamento da artéria precisa ser claramente visível no final, com câmera mais perto, não só "leve".
- **Roupa lisa (avental):** usar a prop `liso` do `Cast3D` para tirar a textura de tricô.
- **Texto na tela:** a legenda ocupa y≈1240 a 1350; aviso escrito e chamadas ficam no alto (y 150 a 300), sem tapar rosto.
- **Voz:** o script `scripts/voice/stent-corte1-gerar.py` gera só as falas que faltam (lista em `episodes/<ep>/03-locucao-v4-corte1.json`); o episódio inteiro custou ~1.150 caracteres. Reaproveitar a voz de falas iguais.
- **Entrega:** um render por corte (`Stent-CorteN`), conferir quadros, enviar cada um; no fim juntar com ffmpeg (concat) e normalizar o áudio em −14 LUFS (`loudnorm=I=-14:TP=-1.5`).

## Produção em lote (pedido do Tulio em 2026-12-09)
- Quando ele pedir o episódio ou o lote inteiro "e reviso no final", não parar nos portões de aprovação: seguir o plano, anotar dúvidas e pontos fracos em `08-revisao-do-tulio.md` (cena a cena, com o minuto no vídeo). Fora de um lote, os portões continuam valendo. Publicar nunca entra no lote.
- Para planejar vários episódios: um arquivo único de revisão (`episodes/revisao-N-cirurgias.md`).

## Regras aprendidas no Ep. 06 (apendicite)
- **Voz primeiro:** gerar todas as falas antes de animar (`scripts/voice/apendicite-gerar.py` é o modelo, lê o `02-roteiro.json`). Duração da cena = fala + 0,3 s; eventos presos às palavras. Nada de tempo estimado.
- **Enviar vídeo**, não só quadros, a cada cena ou bloco.
- **Modelar quando a cena chegar**, não tudo antes.
- **Blocos em paralelo:** cada agente tem arquivos próprios e um `entry-blocoN.tsx` próprio, sem tocar no `Root.tsx`; no máximo 2 ou 3 de uma vez (limite de uso). Agente que parar por limite é retomado com mensagem, não recriado. Montagem final: `Completo.tsx`, uma trilha só, loudnorm −14 LUFS.
- **Corpo de vidro:** o tronco tem que estar cheio de órgãos (um órgão sozinho "fica vazio"); o protagonista em destaque e os outros discretos, apagando quando o foco estreita.
- **Anatomia realista:** BodyParts3D (CC BY 4.0, conferido em 2026-12-10), adaptado ao boneco; créditos em `docs/licencas-modelos.md`.
- **Mãos do Pipo:** malha rígida; dobrar dedos numa cópia local. **Sorriso do Zeca** é da boca base: usar morph negativo (`rostoZeca.ts`).
- **Cintilação:** superfícies no mesmo plano (parede e batente) tremem; afastar. Transparências sobrepostas: cuidar da ordem de desenho.
- **Fatos:** o Haiku citou norma do CFM revogada; na auditoria, conferir se a norma citada está em vigor.
- **Elenco por idade:** conferir se o procedimento combina com o paciente (adulto, mulher, etc.).
