# Instruções para o Muse: vídeos longos 2D (prequels)

Criado em 2026-12-10, a pedido do Tulio. Leitores: o **Muse** e os agentes que ele coordena.
Pasta do projeto: `C:\Users\Tulio\Desktop\Estudio-Films-Codex`

---

## 0. Resumo da missão

Produzir vídeos de **8 a 9 minutos**, em **animação 2D**, que contam o que aconteceu **antes** de cada cirurgia mostrada nos vídeos curtos do canal **Sutura em Pixel**.

Primeiro vídeo: **a história da Vó Nena antes da cirurgia de catarata**, terminando exatamente onde o Short dela começa.

Responda ao Tulio em português do Brasil, sem jargão. Ele não é desenvolvedor.

---

## 1. Antes de qualquer coisa: leia o projeto

Leia nesta ordem. Em conflito entre arquivos, vale: **instrução mais recente do Tulio → este arquivo (só para os vídeos longos) → `docs/ESTRATEGIA-CANAL.md` → `AGENTE.md` → `remotion/CLAUDE.md`**.

| # | Arquivo ou pasta | Para quê |
|---|---|---|
| 1 | `AGENTE.md` | Regras gerais, movimento humano, aprovações, o que nunca fazer |
| 2 | `docs/ESTRATEGIA-CANAL.md` | Estratégia, regra de fontes, saúde, publicação |
| 3 | `remotion/brand/identidade.md` e `remotion/brand/cast.json` | Identidade, paleta, personagens |
| 4 | `remotion/brand/fichas/` (`corpos/`, `rostos/`, `expressoes/`, `walk-cycles/`) | Aparência de cada personagem (fonte visual principal) |
| 5 | `remotion/.claude/skills/novo-video/` (`SKILL.md`, `fotografia.md`, `papeis/`) | Fluxo de produção e vocabulário de direção |
| 6 | `remotion/episodes/05-catarata/` e `remotion/sources/catarata.md` | O Short da Vó Nena: roteiro, pesquisa, fontes |
| 7 | `remotion/out/entrega/ep05-pt/catarata-pt-v4-aprovado.mp4` | **Assista.** É o vídeo que o prequel precisa alimentar |
| 8 | `remotion/episodes/` (demais pastas) | Como organizamos roteiro (`02-roteiro.json`), decupagem (`04-decupagem.json`) e direção |
| 9 | `docs/licencas-som.md`, `docs/licencas-modelos.md`, `docs/custos-e-voz.md` | Licenças e custos |

Parte do que há em `cast.json` e `docs/` é histórico (vozes neurais antigas, elenco de blocos). Use as vozes da seção 4 e as fichas de `brand/fichas/`.

Não precisa ler: `node_modules/`, `_to_delete/`, `_baixados/`, `archive/`, `motor-utilidades/`.

**Entrega desta etapa:** um resumo de até uma página (`00-leitura.md`) com o que entendeu do universo, do tom e dos personagens, e as dúvidas.

---

## 2. Os personagens (consistência obrigatória)

| Personagem | Aparência que nunca muda | Personalidade |
|---|---|---|
| **Vó Nena** | Baixa (cerca de 75% da altura do Nico), cabelo branco com coque, óculos redondos dourados, brincos de pérola, poncho vermelho com faixas turquesa, laranja e mostarda, losangos no peito e franjas coloridas, suéter claro, calça e sapatos marrons | Avó sábia e calorosa, conta histórias. A idade vem do texto ("ai, meu filho...", "no meu tempo...", pausas), no máximo uma expressão dessas por fala, sem caricatura |
| **Lupa** | Pele `#c98a63`, cabelo `#2b2d42`, tufo menta, óculos grandes menta, cachecol menta, lupa quadrada gigante na mão direita; jaleco em saúde | Médica-chefe, calma, observadora. É quem explica |
| **Nico** | Ver `fichas/corpos/Nico-*.png` | O curioso: faz a pergunta do público, reage, tem medo |
| **Zeca** | Ver fichas. Alto, magro, amarelo | Irreverente e alegre. **Nunca fica sério**, salvo tristeza real dele |
| **Pipo** | Ver fichas. Caçula, 6 anos, menor, cabeça grande | Pergunta "por quê?" sem parar |
| **Pixel** | Cachorro caramelo, coleira menta | Não fala: reage com som e gesto |
| **Tia Bel** | Ver `cast.json` e fichas `tiabel` | Irmã da Lupa, fotógrafa engraçada, grávida |
| **As Mãos** | Luva lilás `#8e9be8` | A equipe cirúrgica aparece só como mãos e instrumentos |

Família definida: Zeca e Pipo são filhos da Lupa; Bel é irmã da Lupa. **O parentesco da Vó Nena com os demais não está definido**: não invente, pergunte ao Tulio.

Paleta do canal: fundo `#0b4a50`, acento menta `#5fe3b5`, destaque `#ffd84a`, alerta `#c94b4b`, fonte **Inter**.

**Quem participa:** antes de escrever, proponha o elenco do episódio e espere o Tulio confirmar (regra do `AGENTE.md`).

### Passagem do 3D para o 2D
O elenco atual é 3D (`remotion/public/cast3d/`). Para os vídeos longos é preciso desenhar a **versão 2D** de cada personagem, a partir das fichas, sem mudar silhueta, cores nem adereços.

**Portão de aprovação A:** folha de modelo 2D (frente, 3/4, lado, 6 expressões, boca falando) lado a lado com a ficha 3D. Nenhuma cena é animada antes do "de acordo" do Tulio.

---

## 3. Referência de estética: `videoplayback.mp4`

**Caminho:** `C:\Users\Tulio\Desktop\videoplayback.mp4`
(8min56, 640×360, 16:9, 30 fps, cerca de 45 MB. Está na Área de Trabalho, **fora** da pasta do projeto: não mover, não copiar para o repositório, não publicar trechos.)

Assista inteiro antes de propor a direção de arte. O que se observa em quadros amostrados (o áudio não foi analisado):

**Linguagem visual**
- 2D chapado, **contorno escuro e grosso**, cores vivas, sombra simples em um tom.
- Personagens em blocos arredondados, cabeça grande, olhos enormes e muito expressivos (a emoção se lê em miniatura).
- Um cenário por situação, com poucos objetos grandes e reconhecíveis (casa, escola, pizzaria, cozinha), cada um com sua cor dominante.
- A cor do ambiente muda com o clima: claro no cotidiano, escurecido e arroxeado no momento triste.
- Legenda grande no centro inferior, palavra por palavra ou em trechos curtos, com a palavra-chave colorida.
- Onomatopeias e carimbos grandes na tela.
- Mudança visual frequente: em média a cada 1,5 s (medição automática, aproximada): troca de plano, aproximação no rosto, objeto que entra.

**Estrutura de história**
- Narração falando com "você".
- Capítulos curtos em sequência, com um **indicador de progresso** no canto superior.
- Uma **caixa de missão** diz o objetivo de cada capítulo.
- Um objeto ou apelido que **volta várias vezes** e se resolve no final.
- Clímax com contagem regressiva; encerramento com indicação de outro vídeo.

**O que NÃO copiar:** personagens, nomes, apelidos, marcas, interface, moedas, cenários, piadas ou a história do vídeo. Ele é de terceiros e serve como referência de acabamento e ritmo. Tudo o que produzirmos é original (regra do canal).

**Nosso toque:** o mergulho da lupa é a assinatura do canal e deve aparecer em 2D; a Vó Nena pede ritmo um pouco mais calmo que o da referência (sugestão: mudança visual a cada 2 a 4 s, com respiros nos momentos de emoção).

---

## 4. Som e voz

- Vozes ElevenLabs, modelo `eleven_v4`:
  - Vó Nena = Edna `FrCDCQwye0euHmliGxP9`
  - Lupa = Raquel `GDzHdQOi6jjf8zaXhCYD`
  - Nico = Marcio `plASsyS7JE6GCAvx9uIc`
  - Zeca = Andre Luiz `71UaF1rBHO8vXlliAqQg`
  - Pipo = Nandinha `2X9Z76WMMBAwEqPIZQjd`
- 8 a 9 minutos são cerca de **7.000 a 8.000 caracteres** de fala. **Gasta créditos: informe a estimativa e peça autorização antes de gerar.** Nunca imprima, copie ou grave a chave `ELEVENLABS_API_KEY`.
- Trilha e efeitos: partir da identidade do canal (`remotion/public/sfx/identidade/`, trilha A). Em 9 minutos, varie a trilha por capítulo para não cansar. Som de terceiros só CC0 ou CC BY, registrado em `docs/licencas-som.md`. Sem música gerada por IA, sem CC BY-NC, sem Content ID.
- Volume final em torno de −14 LUFS, sem estourar.

---

## 5. Episódio longo 01: "A Vó Nena antes da catarata"

### O ponto de chegada (o Short já pronto)
- Abre com um olho em close, a frase **"COM VOCÊ ACORDADO?"** e a Lupa dizendo: "Imagina trocarem uma lente dentro do seu olho, com você acordado?"
- Vó Nena responde: "Acordada? Trocar uma lente? Me explica isso direitinho."
- Elenco do Short: Lupa explica, Vó Nena é a paciente (sem óculos e de roupa de paciente na cirurgia), Nico é auxiliar e faz duas piadas ("a janelinha da Vó embaçou" e "a Vó ia querer costurar isso").

**Regra de continuidade:** o prequel **não explica a cirurgia passo a passo** (isso é do Short) e não contradiz nada dele. A Vó Nena pode decidir operar sem saber ainda que ficará acordada: essa surpresa pertence ao Short.

### Esqueleto sugerido (ajuste e proponha melhorias)

| Tempo | Capítulo | O que acontece |
|---|---|---|
| 0:00–0:30 | Gancho | Um erro engraçado e visível causado pela visão (ex.: ela troca o açúcar pelo sal). A pergunta aparece até os 3 s |
| 0:30–1:45 | A casa da Vó | A rotina que ela ama: café, costura, histórias, Pixel. O público se apega antes do problema |
| 1:45–3:15 | Os primeiros sinais | Pequenas dificuldades; ela limpa os óculos e não adianta; arranja desculpas |
| 3:15–4:45 | Fica mais difícil | Costura (enfiar a linha na agulha prepara a piada do Short), leitura, luzes à noite. Alguém percebe |
| 4:45–6:00 | O medo | Ela esconde e se isola um pouco. Momento afetivo, sem melodrama |
| 6:00–7:30 | A consulta | A Lupa examina, mostra o olho com a lupa (versão 2D) e dá nome: catarata |
| 7:30–8:30 | A decisão | Dúvidas, apoio da família, ela decide operar. O objeto recorrente se resolve em parte |
| 8:30–8:50 | Ponte | Dia da cirurgia, close no olho, gancho para o Short. Aviso de saúde e chamada única |

Ferramentas narrativas inspiradas na referência, com desenho próprio: indicador de capítulos, caixa de "missão da Vó" e **um objeto que volta** (sugestão: a toalha de crochê que ela tenta terminar).

A visão embaçada deve ser **mostrada pelo ponto de vista dela**, comparando antes e normal na mesma imagem.

### Fatos médicos
`remotion/sources/catarata.md` cobre principalmente a cirurgia. **Pesquise e registre fontes novas antes de usar** qualquer sinal ou etapa que não esteja lá: ofuscamento com luzes, dificuldade à noite, cores desbotadas, troca frequente de grau, como é o exame que confirma e quando se indica operar. Tudo isso é **a confirmar**, não são fatos aprovados.

Regra: sociedades médicas, universidades ou manuais reconhecidos; link e data em `remotion/sources/catarata-prequel.md`; o que não se confirmar fica fora. Sem diagnóstico para o espectador, sem dose, sem promessa de resultado. Aviso "não substitui consulta". Sem sangue.

---

## 6. Como coordenar os agentes

Distribua os seus agentes nestas funções (uma pessoa responsável por cada entrega):

| Função | Entrega |
|---|---|
| Pesquisa | `01-pesquisa.md` e `sources/catarata-prequel.md` |
| Roteiro | `02-roteiro.json` (mesmo formato do Ep. 05: falas por personagem, cena, texto de tela) |
| Revisão de fatos e direção | `03-direcao-roteiro.md`; confere cada fato contra as fontes. Quem revisa não é quem escreveu |
| Arte 2D | folha de modelo, cenários, adereços (`05-modelos.md`) |
| Decupagem | `04-decupagem.json` e plano de direção em linguagem simples |
| Voz e som | locução, tempos por palavra, mixagem |
| Animação e montagem | blocos por capítulo, depois o vídeo completo |
| Controle de qualidade | quadros de amostra: consistência dos personagens, texto legível no celular, mãos e objetos |

### Onde salvar
- Documentos: `remotion/episodes/L01-catarata-prequel/`
- Código: `remotion/src/longform/catarata-prequel/`
- Voz: `remotion/public/voice/catarata-prequel/`
- Entrega: `remotion/out/entrega/L01-catarata-prequel/`

Há outros episódios em produção nesta mesma pasta. **Não edite arquivos de outros episódios.** Em `remotion/src/Root.tsx`, apenas acrescente a sua composição.

### Fluxo com portões (pare e espere o Tulio em cada um)
1. Leitura do projeto → resumo e perguntas (seção 8).
2. Elenco, premissa e esqueleto → **aprovação**.
3. Pesquisa e roteiro, revisados → **aprovação**.
4. Folha de modelo 2D e dois cenários de teste → **aprovação** (portão A).
5. Decupagem e plano de direção (plano, ângulo, movimento de câmera e por quê) → **aprovação**.
6. Animatic (desenhos parados com a voz) → **aprovação**. É aqui que se corrige o ritmo, antes de animar.
7. Animação por capítulos, enviando cada um já com voz, legenda e som.
8. Montagem final, capa, texto de postagem e lista do que não foi conferido.

---

## 7. Regras que não podem ser quebradas

- Nunca publicar nada. A postagem é manual, do Tulio.
- Nunca apagar nem sobrescrever o que foi aprovado; mover para `_to_delete/` e usar nomes novos.
- Movimento só humano: nenhuma junta além do real; dificuldade de gesto se resolve com câmera.
- Personagens originais; nunca simular pessoa real.
- Desenho e animação em código (Remotion), sem vídeo ou imagem gerados por IA e sem banco de imagens, **a menos que o Tulio autorize** (seção 8).
- Não prometer viralização nem monetização.
- Não baixar arquivos, instalar serviços pagos nem gastar créditos sem autorização.
- Não fazer commit ou push sem o Tulio pedir.

---

## 8. Perguntas para o Tulio responder antes de produzir

| # | Pergunta | Sugestão |
|---|---|---|
| 1 | Formato 16:9 (como a referência)? | Sim, 1920×1080, 30 fps, para YouTube |
| 2 | Terá narração e vozes? A regra antiga do 16:9 era sem narração | Sim, com vozes e legenda |
| 3 | Pode usar ferramenta de IA para gerar desenho ou animação? | Não: 2D em código, para manter os personagens consistentes |
| 4 | A estratégia dizia vídeo longo só depois de 8 a 10 verticais. Antecipamos? | Produzir agora, publicar quando você quiser |
| 5 | Quem participa do episódio 01? | Vó Nena, Lupa, Nico e Pixel |
| 6 | O Nico é neto da Vó Nena? | Decisão sua |
| 7 | Só português? | Sim |

---

## 9. Próximos prequels (só depois do 01 aprovado)

Mesma receita para os outros Shorts: a vida antes, os primeiros sinais, a consulta, a decisão e a ponte para o vídeo curto. Cada um com cenário, objeto recorrente e jeito de revelar **próprios** (nunca trocar só os nomes). A ordem e quais temas serão feitos, o Tulio decide; consulte `remotion/STATE.md` para ver o que está pronto.
