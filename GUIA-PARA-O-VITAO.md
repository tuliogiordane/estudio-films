# Guia para o Vitão: como o repositório funciona

Este repositório é o estúdio do canal **Sutura em Pixel** (português, @suturaempixel) e **Suture in Pixels** (inglês, @sutureinpixels): vídeos curtos de cirurgias explicadas em animação 3D, feitos em código. Quem toca o canal é o Tulio.

Resumo em uma frase: **um episódio é uma pasta de textos (`remotion/episodes/NN-nome/`) mais uma pasta de código (`remotion/src/episodes/nome/`), e o vídeo sai de um render do Remotion.**

---

## 1. Antes de tudo

O que **não** está no repositório (por tamanho ou licença):

| Fora do git | Onde está / como obter |
|---|---|
| Os vídeos prontos (`remotion/out/`) | Só no computador do Tulio. Ou refaça o render (item 5). |
| Anatomia do BodyParts3D (`_baixados/bp3d`, ~360 MB) | Download do site oficial do BodyParts3D, licença CC BY 4.0 (exige crédito, já nas descrições). Detalhes em `docs/licencas-modelos.md`. |
| A pasta `Utilidades/` e `repositorios/` | Material de apoio de terceiros. |
| `node_modules/` | Recriado com `npm install`. |
| Chave da ElevenLabs (voz) | Arquivo `.env` local. **Nunca** vai para o git e nunca deve ser colada em chat ou commit. |

Ferramentas: Windows, Node.js, FFmpeg, Python 3, Blender 5.x (só para modelar) e a conta da ElevenLabs (só para gerar voz; **gasta créditos**).

## 2. Mapa das pastas

```
Estudio-Films-Codex/
├── AGENTE.md, HANDOFF.md      regras e histórico para a IA que ajuda a produzir
├── README.md, ParaoRicoler.md visão geral e guia para reaproveitar o estúdio em outro nicho
├── docs/                      licenças (modelos, som), estratégia, combinados
├── Corpos-Personagens/        fichas dos personagens (imagens de referência)
├── Referencias-Visuais/       referências visuais por episódio
└── remotion/                  TODO o código e conteúdo dos vídeos
    ├── CLAUDE.md, STATE.md    regras do canal e estado do projeto (leia primeiro)
    ├── brand/                 identidade, elenco (cast.json), ressalvas das versões em inglês
    ├── config/                equipe de modelos, plataformas, nichos
    ├── episodes/NN-nome/      TEXTOS de cada episódio (ver item 3)
    ├── src/episodes/nome/     CÓDIGO de cada episódio (cenas, falas, entrada de render)
    ├── src/brand/Cast3D.tsx   o elenco 3D (Nico, Lupa, Zeca, Pipo, Vó Nena, Bel, Pixel)
    ├── src/episodes/lote/     peças comuns de montagem (legendas, idioma PT/EN)
    ├── public/cast3d/         modelos 3D dos personagens (.glb)
    ├── public/modelos/        órgãos e peças 3D de cada episódio
    ├── public/voice/          falas geradas (mp3 + marcas de tempo) por episódio e idioma
    ├── blender/ e scripts/blender/  scripts que geram os modelos
    ├── scripts/voice/         geração da locução (ElevenLabs)
    ├── scripts/montar-entrega.sh   render final + capa + loudness + versão leve
    ├── .claude/skills/novo-video/  o método de produção (skill)
    └── sources/               fontes médicas consultadas
```

## 3. O que tem dentro de um episódio (`remotion/episodes/NN-nome/`)

Os arquivos seguem a ordem do trabalho:

1. `01-pesquisa.md` e `sources/`: pesquisa e fontes (hospitais e sociedades médicas, com data).
2. `02-roteiro.json`: o roteiro, falas em **português (`pt`) e inglês (`en`)**, quem fala, palavra de comentário (CTA).
3. `03-direcao-roteiro.md`: auditoria dos fatos e da historinha.
4. `04-decupagem.json` e `04c-plano-direcao.md`: plano cena a cena e fotografia.
5. `05-modelos.md`: o que foi modelado e os pontos fracos.
6. `03-locucao-pt.json` / `03-locucao-en.json`: lista das falas enviadas à voz.
7. `08-revisao-do-tulio.md`: as correções que o Tulio pede (tempo + problema).

Numeração: o número da pasta é interno e não é a ordem de postagem (ex.: bariátrica = 18, joelho = 11).

## 4. Regras de ouro (vieram de erros reais)

- **Todo roteiro tem historinha**: um personagem vivendo o caso, com falas e piada. Não repetir palavra ou ressalva em falas seguidas.
- **Anatomia realista** (BodyParts3D) sem perder a historinha.
- **Movimento só humano**: nada de braço que some, cotovelo dobrando para dentro ou objeto atravessando outro. Confira sobretudo personagem deitado.
- **Sem sangue, sem bisturi visível, criança sempre vestida.**
- **Nada de lei, preço ou sistema de saúde de um país** nos vídeos (valem para qualquer público). Ressalvas do inglês em `remotion/brand/ressalvas-versoes-em-ingles.md`.
- **Nada essencial abaixo de y 1380** (a interface do celular cobre) e **capa centralizada entre y 300 e 1600** (o Instagram corta a grade em 3:4).
- **Nunca apagar**: mover para `remotion/_to_delete/` e só o Tulio decide apagar.
- **Nunca gastar crédito de voz sem o ok do Tulio**, sempre dizendo quantos caracteres. A voz tem pronúncias já ajustadas (ex.: enviar "bái-pass", "metáu", "opéra"; a legenda mantém a grafia certa pelo campo `grafia`).
- **Nada é publicado automaticamente.** O Tulio posta manualmente; todo vídeo precisa de revisão médica antes (ainda pendente em quase todos).

## 5. Como rodar e renderizar

Dentro de `remotion/`:

```powershell
npm install
npm run dev          # abre o Remotion Studio para ver as composições
```

Cada episódio tem arquivos de entrada em `src/episodes/<nome>/`:

- `entry-modelos.tsx`: quadros de teste dos modelos.
- `entry-video.tsx`: vídeo completo em português.
- `entry-video-en.tsx`: vídeo completo em inglês.

Render final (um por vez, usa `--concurrency=2`):

```powershell
bash scripts/montar-entrega.sh <entry> <composicao> <pasta-de-saida> <nome>
```

O script renderiza, tira a capa do primeiro quadro, ajusta o volume para -14 LUFS, converte para o padrão de entrega (1080x1920, 30 fps, BT.709, H.264) e gera a versão `-leve` (menos de 25 MB) para revisão no celular. Os nomes das composições estão nos arquivos `entry-*.tsx` de cada episódio.

## 6. Como um episódio nasce (a skill `novo-video`)

O método está em `remotion/.claude/skills/novo-video/SKILL.md`. Resumo:

1. **Pesquisa e roteiro** (Haiku, esforço médio) e **auditoria dos fatos e da história** (Opus).
2. O Tulio **aprova o roteiro**.
3. **Decupagem e plano de direção** (Sonnet).
4. **Modelagem** dos cenários e órgãos (Opus), com quadros de teste.
5. **Voz** (ElevenLabs, com ok de custo) e **montagem** (Sonnet).
6. O Tulio **revisa** pela versão leve e pede ajustes.
7. **Versão em inglês**, só depois da revisão do português.
8. **Pacote de postagem** (títulos, descrições, hashtags, capas, fontes) e postagem manual.

Equipe de modelos e papéis: `remotion/config/equipe.json`.

## 7. Estado atual (dezembro de 2026)

- **Postados em português:** coração, hérnia, rim, cesárea, stent, pedra no rim, miopia, apendicite e catarata.
- **Prontos em português e inglês, ainda sem postar:** cérebro acordado, vesícula, cabelo, bariátrica, amígdalas (dor de garganta), operação das amígdalas, prótese de joelho, ponte de safena e rinoplastia. Postar o vídeo das amígdalas antes do da operação.
- **Pendências gerais:** revisão médica de cada vídeo; fontes brasileiras de sociedades médicas em alguns temas.
- Detalhes e histórico: `remotion/STATE.md` e `remotion/episodes/*/08-revisao-do-tulio.md`.

## 8. Como trabalhar no git

- O ramo `videos-12-a-17` tem o trabalho mais recente (eps. 11 a 22). O `main` ainda não recebeu esse trabalho.
- Faça commits pequenos e descritivos em português. Não envie vídeos (`.mp4`), downloads grandes nem arquivos `.env`.
- Em caso de dúvida sobre um arquivo (apagar, sobrescrever, gastar voz), pergunte ao Tulio antes.
