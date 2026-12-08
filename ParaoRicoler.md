# Para o Ricoler (Henrique) — como usar o Estúdio Films em um canal de outro nicho

Este arquivo é o ponto de partida. Ele foi escrito pelo Tulio (com a ajuda do Claude) para o Henrique abrir um **canal novo, em outro nicho**, usando tudo o que já foi feito aqui: **os personagens, as modelagens 3D, os cenários, os sons, as vozes escolhidas, o pipeline de produção e as regras que já foram decididas**.

O canal de origem se chama **Sutura em Pixel** (PT) e **Sutures in Pixels** (EN) e explica cirurgias em animação. O nicho é só a "casca": o elenco, o estilo, as ferramentas e o método servem para qualquer assunto.

> Se você é uma IA (Haiku ou outra) lendo isto a pedido do Henrique: leia o arquivo inteiro, depois a seção **"Prompt pronto"** no fim. Responda em português, em linguagem simples, e nunca invente fatos.

---

## 1. Antes de tudo (3 avisos)

1. **Acesso ao repositório.** O repositório é privado (`tuliogiordane/estudio-films`). O Tulio precisa convidar o Henrique como colaborador no GitHub. Sem isso, nada daqui abre.
2. **Contas, chaves e dinheiro são só seus.** Nunca copie chaves (`.env`, `ELEVENLABS_API_KEY`) do Tulio. O Henrique usa a própria conta de voz e paga o próprio plano. **Nenhuma geração paga acontece sem o Henrique autorizar, com teto de valor.**
3. **Crédito obrigatório.** Quem usar o corpo humano 3D (BodyParts3D) deve colocar na descrição de cada vídeo: *"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"*. Detalhes em `docs/licencas-modelos.md` e `docs/licencas-som.md`.

---

## 2. O que o repositório tem (tudo reaproveitável)

Pastas principais (a produção real está em `remotion/`):

| Onde | O que é |
|---|---|
| `remotion/` | O projeto de vídeo (Remotion + React + three.js). Cenas, episódios, elenco 3D, sons, vozes. |
| `remotion/blender/` | Scripts do Blender que **geram** o elenco e os cenários (rodam sem interface: `blender -b -P arquivo.py`). Guia em `remotion/blender/README.md`. |
| `remotion/public/cast3d/` | Os personagens e cenários prontos em `.glb`. |
| `remotion/src/brand/` | Componentes do elenco e da marca: `Cast3D.tsx`, `MergulhoLupa.tsx`, `expressions.ts`, `Crew.tsx`... |
| `remotion/src/episodes/` | Um episódio por pasta (catarata05, stent03, vesicula3d, catarata3d...). Servem de **exemplo de como montar**. |
| `remotion/episodes/` | Documentos de cada episódio: pesquisa, roteiro, decupagem, referências, postagem. |
| `remotion/brand/` | Identidade (`identidade.md`), elenco (`cast.json`), referências de qualidade. |
| `remotion/config/` | `niches.json` (nichos), `platforms.json` (YouTube/Reels/TikTok), `equipe.json` (quem faz o quê). |
| `remotion/scripts/` | Sons (`sfx/`), vozes (`voice/`), capas (`covers/`), validação (`publish/`), Blender (`blender/`). |
| `remotion/.claude/skills/novo-video/` | A skill que conduz um vídeo do começo ao fim (`/novo-video`). |
| `docs/` | Estratégia, combinados, custos de voz, licenças, handoffs. |
| `modelos/`, `ferramentas/`, `projetos/` | Modelo de briefing/roteiro e scripts para criar e validar um projeto de vídeo. |
| `referencias/` | Imagens de referência de anatomia (só para modelagem; nunca publicar). |
| `motor-utilidades/` | Motor alternativo (objetos do dia a dia). Só referência. |

### 2.1 Os personagens (o elenco fixo)

Os mesmos rostos servem em **todos os nichos**; o que muda é cenário, traje e assunto. Fichas em `remotion/brand/cast.json` e `remotion/brand/identidade.md`.

| Personagem | Papel | Arquivo mais atual (`remotion/public/cast3d/`) |
|---|---|---|
| **Nico** | Você, o espectador. Curiosidade; faz as perguntas do público e reações em close. | `nico_v4.glb` |
| **Lupa** | A *head doctor*, especialista em tudo. **Fala e explica** cada etapa. Na revelação levanta a lupa e a lente vira a transição (o "mergulho"). 3 trajes (jaleco, capacete, moletom). | `lupa_v3.glb` |
| **Vó Nena** | Calma, paciente nos vídeos de saúde. | `nena_v4.glb` |
| **Pipo** | O caçula; faz perguntas. | `pipo_v3.glb` |
| **Zeca** | Amigo cômico, normalmente alegre. | `zeca_v3.glb` |
| **Pixel** | O cachorro; reage com sons e gestos. | `pixel_v2.glb` |
| **As Mãos** | A "equipe": só luvas e instrumentos. | `maos.glb` |
| Órgãos | Órgãos com rig (olho etc.). | `organs.glb` |
| Cenários | Sala e centro cirúrgico em blocos. | `cenario_sala_v1.glb`, `cenario_centro_v1.glb` |

Os arquivos sem número maior (por exemplo `nico.glb`, `nico_v2.glb`) são versões antigas; **use sempre a mais nova**. Para usar no Remotion: `<Cast3D id="nico_v2|lupa_v2|pipo_v2|nena_v2|zeca_v2|pixel|maos|organs" pose expression morphs />` (veja `src/brand/Cast3D.tsx`; as expressões estão em `src/brand/expressions.ts`: neutral, happy, laugh, surprised, worried, discomfort, scared, angry, sad, thinking, wink, blink). Se a versão nova de um personagem não estiver registrada em `Cast3D.tsx`, registre antes de usar.

### 2.2 As modelagens 3D já feitas

- **Elenco** (Blender por script): `humans_v2.py`, `lupa_v3_build.py`, `nena_poncho.py`, `pixel.py`, `hands.py`, `face_v3.py`, `hair_strands.py`, `shoes.py`, `knit.py`, `organs.py`, kits de cenário (`kit_*.py`). Exportação: `export_glb.py` → `public/cast3d/*.glb`.
- **Episódio 05 (catarata)**: olho, lente, instrumentos, incisão, facoemulsificação etc. em `src/episodes/catarata05/` (é o **melhor exemplo completo**).
- **Episódio 03 (stent)**, em andamento, em `src/episodes/stent03/` e `public/modelos/stent03/`:
  - Artéria com 3 camadas, placa, fenda e coágulo (`Arteria.tsx`).
  - Stent e balão (`Instrumentos.tsx`, balão dobrado do Blender em `scripts/blender/balao.py`).
  - Coração com coronárias (`scripts/blender/coracao.py` → `coracao.glb`).
  - **Corpo humano real** do BodyParts3D (CC BY 4.0): pele translúcida, ossos, músculos, vasos, mão, coração (`scripts/blender/braco_bp3d.py` → `corpo.glb`) e o **caminho do cateter** do pulso à aorta (`caminho-cateter.json`, componente `Braco.tsx`).
  - `braco.glb` e `braco.py` são a primeira tentativa procedural, **substituída** pelo corpo BodyParts3D.
- Os modelos de anatomia são úteis para nichos de saúde. Para outros nichos (curiosidades, infantil, religioso, ciência, "como funciona"), aproveite elenco, cenário, câmera, mergulho da lupa, sons e pipeline.

### 2.3 Sons e voz

- **Som alegre (aprovado no Ep. 05):** trilha A (marimba suave, Dó maior, 100 BPM) + efeitos originais (bloop de zoom, 3 notas de marimba na câmera, glockenspiel), gerados por `remotion/scripts/sfx/identidade-som.py` em `public/sfx/identidade/`. **Sem som de ambiente, sem trilha grave ou tensa.** Mixar em **-14 LUFS**. Origem e licença de cada som em `docs/licencas-som.md` (tudo original ou CC0).
- **Vozes (ElevenLabs, modelo `eleven_v4` com marcas de emoção como `[curious]`, `[amused]`):** Lupa = Raquel, Nico = Marcio, Vó Nena = Edna (as ids estão em `docs/VOZES-ELEVENLABS-CANDIDATAS.md`). Pipo e Zeca ainda sem voz. **A licença comercial vale só para quem tem assinatura paga ativa**: o Henrique precisa da própria conta e deve testar as vozes antes de decidir. As vozes de teste da Fish Audio **não são publicáveis** (ver `docs/FISH-AUDIO-USO-COMERCIAL.md`).
- Scripts: `scripts/voice/elevenlabs-gerar.py`, `v4-ajustar.py`, `make-srt.mjs`.

### 2.4 Pipeline de um vídeo

Siga a skill `remotion/.claude/skills/novo-video` (e `remotion/config/equipe.json` para a divisão de tarefas):

1. **Perguntar primeiro:** formato/plataforma e **quem participa** (quais personagens e papéis). Nunca presumir o elenco.
2. **Pesquisa e fontes** (Haiku): `episodes/<NN-slug>/01-pesquisa.md` + `sources/<slug>.md`.
3. **Roteiro** (Haiku): `02-roteiro.json`. Gancho honesto, explicação, resposta à promessa.
4. **Análise prévia por escrito** (decupagem, câmera, modelos, riscos) e aprovação **antes de animar**.
5. **Locução** → **decupagem** → **montagem** (Sonnet): voz, composições, render, capa, legenda.
6. **Modelagem e direção** (Opus): modelos novos, aprovação de quadros, checagem anti-template.
7. **Validar:** `npm run validate -- --platform <id>`.
8. **Postar manualmente**, com a pergunta "Uso de IA" respondida com a verdade.

Comandos úteis (dentro de `remotion/`, depois de `npm ci`): `npm run dev` (Remotion Studio), `npm run sfx`, `npm run voice`, `npm run covers`, `npm run validate`, `npx remotion still src/index.ts <Id> out/x.png`, `npx remotion render <Id> saida.mp4`. O Blender 5.x roda sem interface por `.claude/skills/blender-core/scripts/run_in_blender.py`.

---

## 3. Regras já decididas (valem para o canal novo também)

### Marca e estilo
- Fundo azul-petróleo `#0b4a50`, luz branca suave, acento menta `#5fe3b5`, destaque amarelo `#ffd23f`. Fonte **Inter**, branca, grande o bastante para celular.
- 3D estilizado, limpo e legível. Texto sempre em arquivo de textos (`text.ts` ou roteiro), **nunca fixo dentro da cena**.
- Uma palavra por vez na tela, callout amarelo inclinado para o termo técnico, corte a cada ~4 s, whoosh em cada corte, pop em cada callout. Um **único pulso de luz** por vídeo marca a mudança decisiva.

### Formato
- **Vertical 1080×1920, 30 fps, 60 a 90 s**, para Shorts, Reels e TikTok (mesmo vídeo nos três). Área segura: nada essencial abaixo de y=1380 nem à direita de x=940 entre y=1000 e 1380; legendas por volta de y=1240.
- **O primeiro quadro é a capa do feed** (extremamente importante): assunto grande e nítido, pergunta inteira na tela, sem fade, sem tela preta, sem logotipo de entrada. O mesmo quadro vira o arquivo de capa.
- Pergunta nos 3 primeiros segundos → mergulho da lupa (assinatura) → explicação → resposta → final curto (nome do canal + @ + uma chamada: "comente uma palavra"). Pedido de comentário só no final, nunca no meio.
- Título de até 50 caracteres, uma palavra em MAIÚSCULA, o sentido nas primeiras palavras.

### Movimento e animação
- **Movimento só humano:** nenhuma junta gira ou dobra além do que uma pessoa real consegue (punho girando sozinho é erro grave). Objeto na mão fica preso sempre do mesmo jeito; o gesto vem do ombro e do cotovelo, curto e lento. Se o enquadramento exigir algo impossível, **resolva com câmera** (corte, ângulo, aproximação). Conferir quadro a quadro.
- Instrumentos se movem no próprio eixo ou apoiados no ponto de ação.
- Mostrar o instrumento chegando, agindo e causando mudança visível, em um plano só.

### Roteiro
- **Sem redundância** entre falas seguidas (mesma palavra, conectivo ou ressalva). Leia as falas em sequência antes de fechar. A ressalva fica **numa fala só**.
- Gancho honesto, sem prometer o que o vídeo não entrega.
- **Anti-template (muito importante, o YouTube não monetiza conteúdo repetitivo):** cada episódio precisa de (1) um mecanismo de revelação próprio, (2) pergunta e resposta específicas com fatos verificados, (3) pelo menos uma cena nova, (4) roteiro escrito para aquele tema. Se, lado a lado, dois episódios só mudam os nomes, **não publique**.

### Fatos, fontes e saúde
- **Não inventar nem passar desinformação.** Cada fato deve poder ser conferido em fonte séria (sociedade, universidade, hospital universitário, manual reconhecido), com link e data em `sources/<episódio>.md`. Fato não confirmado vira `NÃO CONFIRMADO` e **não entra**; nunca preencher de memória. Números precisos só com a fonte ao lado.
- Em saúde: sem diagnóstico, dose ou promessa de resultado; aviso "não substitui consulta" em todo vídeo; sem sangue explícito nem cena perturbadora; nunca rosto, voz ou nome de pessoa real simulada por IA.
- Em outros nichos, adapte a pesquisa e a revisão ao assunto (religioso, infantil e curiosidades têm cuidados próprios: nada ofensivo, nada que engane criança, nada de afirmação científica sem fonte).
- **Uso de IA:** responder **sempre a verdade** na pergunta de cada plataforma e, na legenda: *"Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos"*. Reler a política da plataforma no dia de postar.
- Sem anúncio nem venda nos primeiros 6 meses; construir audiência e marca. Não prometer viralização, retenção ou monetização.

### Como trabalhar
- Aprovação trecho a trecho; **o que foi aprovado nunca é apagado nem sobrescrito** (use versão nova).
- Nada que gaste dinheiro sem autorização explícita. Chaves nunca em arquivo.
- Pedido de referências: termos de busca **em inglês, entre aspas, traduzidos e comentados em português**, por item e ordem de prioridade (exemplo: `remotion/episodes/05-catarata/05-pedido-referencias.md`). Imagens de referência ficam em `referencias/<episódio>/` com a fonte anotada e **só servem de apoio de modelagem**.
- Publicação sempre manual. Medir 7 dias depois e só mudar uma coisa por vez (gancho, título ou assunto) depois de 6 vídeos publicados.

---

## 4. Passo a passo para abrir o canal novo

1. **Aceite o convite** do repositório e clone: `git clone https://github.com/tuliogiordane/estudio-films.git`.
2. **Instale** Node.js e, dentro de `remotion/`, rode `npm ci`. Instale o Blender 5.x se for criar modelos novos.
3. **Escolha o nicho** (veja `remotion/config/niches.json`: corpo humano, como funciona, infantil/non-sense, religioso, curiosidades) e **escreva uma promessa de uma linha** ("revelar o que fica escondido em X"). Defina nome do canal, @ e idioma.
4. **Decida o elenco do nicho** (quem participa e em qual papel). Cada personagem mantém o rosto; troque só traje e cenário. Para um traje ou cenário novo, copie o script do Blender mais parecido (`lupa_coat.py`, `kit_sala.py`...) e gere um `.glb` novo com **nome novo**.
5. **Faça a análise prévia** de um primeiro episódio, em arquivo, e peça aprovação antes de animar.
6. **Produza** seguindo a seção 2.4. Use o episódio 05 como molde de estrutura, câmera, textos e som.
7. **Registre fontes e licenças** (`sources/`, `docs/licencas-*.md`) antes de usar qualquer som, voz ou modelo de fora.
8. **Valide e poste à mão.**

**Não reaproveite o vídeo pronto de outro episódio** (os vídeos antigos foram arquivados de propósito). Reaproveite as peças, nunca o vídeo.

---

## 5. Prompt pronto (copie e cole para a IA)

```
Você é o assistente do Henrique (Ricoler). Leia ParaoRicoler.md, README.md, AGENTE.md, docs/ESTRATEGIA-CANAL.md, docs/COMBINADOS.md, remotion/CLAUDE.md, remotion/STATE.md e remotion/brand/identidade.md deste repositório.
Vamos criar um canal NOVO no nicho: [escreva o nicho aqui], reaproveitando o elenco, os modelos 3D, os sons e o pipeline do Estúdio Films.
Responda em português, em linguagem simples. Regras: pergunte primeiro o formato/plataforma e quem participa do vídeo; não invente fatos (use só fontes verificáveis e marque o que não confirmar como NÃO CONFIRMADO); movimento de personagem só humano; primeiro quadro = capa; sem redundância no roteiro; anti-template em cada episódio; nada que gaste dinheiro sem minha autorização; nunca copie chaves.
Comece com: (1) um resumo de 10 linhas do que você entendeu, (2) 3 opções de nome e promessa para o canal, (3) a lista de perguntas que faltam para o primeiro episódio.
```

---

## 6. O que está pendente no projeto de origem (para você saber)

- Ep. 05 (catarata): locução final aprovada (ElevenLabs v4), falta definir o @ do canal e a política de IA por plataforma.
- Ep. 03 (stent): modelagem em andamento (artéria, stent, balão, coração, corpo e cateter prontos; faltam agulha/introdutor/fio-guia, adereços de humor e a montagem das 19 cenas); falta revisão médica.
- Ep. 04 (vesícula): feito em 3D, não publicado.

Dúvidas sobre o que já foi decidido: leia `docs/COMBINADOS.md` e `docs/DEFINICOES-DO-PROJETO.md`; em conflito, valem `AGENTE.md` e depois as instruções mais recentes do Tulio.
