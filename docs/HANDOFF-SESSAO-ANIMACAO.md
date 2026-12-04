# HANDOFF — da modelagem do elenco para as animações no Remotion (escrito em 2026-12-01, atualizado no mesmo dia: §3.5)

**Leia nesta ordem:**
1. Este arquivo.
2. `Films\DEFINICOES-DO-PROJETO.md` (decisões e histórico completo, seções 8.x).
3. `Films\my-film\STATE.md` (estado técnico dos episódios).
4. `Films\my-film\CLAUDE.md` (regras do canal).

Abra outros arquivos só quando a tarefa pedir. Os handoffs anteriores (`HANDOFF-SESSAO-LUPA.md`, `my-film\archive\handoffs\`) ficam como histórico.

---

## 1. Como trabalhar com o Tulio

- **Idioma:** responder **em português**. Ele não é desenvolvedor, então os passos manuais vão curtos e numerados.
- **Parceiro crítico:**
  - apontar os pontos fracos;
  - separar o que foi **verificado** do que é **hipótese**;
  - dizer sempre **o que não foi conferido**.
  - Quando ele diz "está horrível", refazer em vez de maquiar.
- **Nunca apagar.** Mover o arquivo para `my-film\_to_delete\`.
- **Nada aprovado é sobrescrito.** Trabalhar em cópias novas (`*_novo`, `*_v4`...).
- **Aprovação antes de tudo.** Nada entra nos vídeos, nos GLB ou no Remotion sem a aprovação dele. Isso vale para exportar e para conectar.
- **Ele quer ver a criação.** Gerar por script, renderizar as prévias e **olhar a imagem antes de dizer que ficou bom**. Depois, abrir o arquivo no Blender ou no Remotion Studio para ele palpitar.
- **Janela do Blender:** antes de abrir um arquivo, fechar todas as janelas com `Get-Process blender | Stop-Process`. Abrir só o arquivo desejado e confirmar pelo título da janela.
- **Fim de cada etapa:**
  - dizer o que não foi conferido e os pontos fracos que restam;
  - terminar com **uma pergunta objetiva**;
  - registrar a decisão em `DEFINICOES-DO-PROJETO.md`.
- **Equipe de modelos** (`my-film\config\equipe.json`):
  - Haiku: pesquisa e roteiro;
  - Sonnet: decupagem, voz e montagem;
  - Opus: modelagem e direção.
  - A sessão principal só orquestra.
- **Episódio novo** nasce da skill **`/novo-video`**. Ela pergunta **primeiro o formato/plataforma**; só depois vêm o assunto, a inspiração de animação e os idiomas. A duração **não é fixa**: depende da plataforma escolhida no pedido.

## 2. Regras do canal para a animação (resumo; detalhes em `my-film\CLAUDE.md`)

**Marca**
- Fundo teal `#0b4a50`, acento menta `#5fe3b5` e amarelo `#ffd23f` (callouts).
- Luz branca suave de foco cirúrgico e fonte **Inter** branca.

**Formatos**
- YouTube 16:9: 1920×1080, 30 fps, com letterbox fino.
- Shorts, Reels e TikTok: 1080×1920.
- Specs e monetização por plataforma ficam em `config\platforms.json`. Conferir os limites, porque eles mudam.

**Tudo em código**
- Tudo é desenhado e animado em código no Remotion, com o elenco 3D vindo do Blender.
- Não usar vídeo de IA, banco de imagens ou áudio baixado.
- Os sons são sintetizados: `npm run sfx` grava em `public\sfx\`.

**Voz**
- O 16:9 não tem narração.
- Os verticais podem ter **voz neural**: `npm run voice`, com `pt-BR-AntonioNeural` e `en-US-AndrewNeural`, base +12%.
- Os verticais também saem numa versão só com legendas.

**Texto**
- O texto nunca fica fixo na cena. Ele vive em `src\<ep>\text.ts` ou no roteiro, com as chaves `pt` e `en`.
- Duas composições por episódio, uma em PT-BR e outra em EN, idênticas fora o texto.
- Legenda com no máximo 8 palavras, em cada um dos dois idiomas.

**Estrutura**
- Gancho com a pergunta na tela em até 3 s.
- Recuar para a vista externa e voltar a mergulhar no local da cirurgia.
- Instrumento chega, age e muda o tecido no mesmo plano.
- Um único pulso de luz na mudança decisiva.
- Responder à pergunta antes do cartão final.
- Cartão final de 12 s: palavra digitada letra por letra, sublinhado ondulado menta, fade para preto.

**Interface médica**
- Indicador de etapa no canto superior esquerdo (ex.: "2/4 · Acesso").
- Nos closes, silhueta do corpo num canto, com o local da cirurgia destacado.

**Ciência**
- Fontes de universidades e sociedades médicas em `sources\<ep>.md`, com link e data.
- Auditoria das fontes.
- Cirurgia sensível passa por revisão de um profissional antes de publicar.

**Política**
- Nunca simular pessoa real.
- Sem sangue explícito.
- Cada episódio precisa de mecanismo de revelação, pergunta, cena nova e roteiro próprios. Também deve **variar elenco e cenário**, para não parecer "conteúdo de template".
- "Uso de IA" no YouTube Studio e a postagem são **manuais**.

**Zona segura nos verticais:** evitar y acima de ~1380; as legendas ficam por volta de y 1240.

**Técnicas tiradas das referências** (5 Reels do @emtube_, `brand\referencias.md`), sempre com visual próprio:
- gancho com caso clínico e título fixo no topo;
- HUD próprio de barras e contadores;
- legendas curtas com uma palavra-chave destacada;
- cenário completo;
- mergulho de escala por "janela circular", com uma cor por escala;
- uma analogia-objeto por conceito difícil;
- corte a cada ~3 s nos verticais;
- áudio ~4 dB mais alto.

**Padrão multi-plataforma (decidido, AINDA NÃO implementado)** — detalhes em `DEFINICOES-DO-PROJETO.md` §4:
- um roteiro mestre em **beats**, com tier 1/2/3 por beat; os tiers geram as versões curta, média e longa;
- camadas separadas: cena 3D, HUD, legendas e cartão final;
- 9:16 e 16:9 compostos separadamente, sem recorte de um no outro;
- checklist `npm run validate -- --platform <id>`.

## 3. O que foi feito nesta sessão (2026-11-30 → 2026-12-01)

Todas as etapas abaixo foram aprovadas pelo Tulio. O registro detalhado está em `DEFINICOES-DO-PROJETO.md` §8.5–8.11.

### 3.1 Lupa nova (`CHARS['lupa3']` em `humans_v2.py`)

A entrada antiga `'lupa'` continua intacta.

**Etapa 1 — rosto, óculos e cabelo**
- Rosto v3: íris castanha, sobrancelhas grossas arqueadas, sorriso pequeno.
- Óculos redondos de aro fino menta e um "?" menta no topo da cabeça.
- Cabelo em **casca única de "bob"** (`_bob_shell` em `hair_strands.py`), com franja diagonal e orelhas cobertas.

**Etapa 2 — jaleco e cachecol** (`lupa_coat.py`)
- Jaleco:
  - peça única do ombro até o meio da coxa, com decote em V mostrando a blusa cinza;
  - lapelas, gola, 3 botões, bolso no peito, costura nas costas, fenda e punhos.
- Cachecol: 3 voltas onduladas.

**Etapa 3 — mãos, lupa, sapatos e calça** (`lupa_props.py`)
- Mãos com dedos; a direita é mais fechada (`curl_R=1.7`).
- Lupa:
  - aro menta de cantos redondos, lente com brilhos e cabo escuro;
  - pegada **"tocha"**: em repouso aponta para a frente e, com o braço levantado, fica de pé de frente para a câmera.
- Sapato oxford e barra da calça.

**Pose testada:** braço direito levantado, como na ficha. Ângulos no Blender: upperarm.R (−30°, 0, 25°), forearm.R (−115°, 0, −15°), hand.R (45°, 0, 15°).

**Exportada:** `public\cast3d\lupa_v3.glb`, com ~7,2 MB, 90 malhas, 1 esqueleto e 23 morphs (incluindo `oh`, `ee` e `cheeks`). Fonte: `blender\out\lupa_v3.blend`. **Não está conectada no Remotion.** O Tulio disse "ainda não".

### 3.2 Conserto dos "fios" na axila (todo o elenco)

**Causa:** a barra (`shirt_hem`), parte da casca da camisa e a calça pegavam peso dos ossos do braço. Ao levantar o braço, a malha esticava em fios.

**Correção:** `clean_armpit=True` agora é o **padrão em `BASE`** (`humans_v2.py`). A partir dela:
- os pontos da camisa longe do braço não seguem o braço;
- a camisa abaixo do fim da manga é sempre tronco;
- a barra e a calça nunca seguem o braço.

**Punhos:** os da Vó Nena e do jaleco da Lupa são medidos pelo braço (`_arm_ring`), e não mais pela casca da manga.

**Resultado com o braço levantado** (teste `blender\cast_armpit_test.py`):

| Personagem | Arestas esticadas |
|---|---|
| Nico | 0 |
| Zeca | 0 |
| Lupa | 0 |
| Pipo | 0 |
| Vó Nena | 25, sob o poncho, onde não aparecem |

**Atenção:** os GLB já exportados antes dessa correção **não** a têm: `nena_v3` e todos os `*_v2`. Ela só vale para as próximas exportações.

### 3.3 Mãos do Nico e sapatos do Nico e da Vó Nena

- **Gerador de sapatos comum:** `blender\shoes.py`, função `build_shoes(R, P, style)`, com três estilos:
  - `oxford` (Lupa);
  - `sneaker` (Nico): lona azul-marinho, biqueira, calcanhar, faixa e cadarços creme;
  - `loafer` (Nena): mocassim marrom com costura em U.
- **Nico:** `hands='fingers'` e `shoe_style='sneaker'`.
- **Nena:** `shoe_style='loafer'` e `foot=0.92`.
- **Prévias:** `out\nico_novo.blend` e `out\nena_novo.blend`, geradas por `blender\char_preview.py -- <chave> <saída>`. **Ainda não exportadas em GLB.**

### 3.4 Foto do elenco junto

- Arquivos: `blender\elenco_junto.py` gera `out\elenco_junto_frente.png`, `out\elenco_junto_tq.png` e `out\elenco_junto.blend`.
- Alturas no GLB, em metros: Zeca 1,95 · Nico 1,81 · Lupa 1,83 (contando o "?") · Nena 1,37 · Pipo 1,23 · Pixel 0,72.
- **Quem mais destoa:**
  - **Zeca:** rosto de outro estilo, alto e magro demais;
  - **Pixel:** ainda no estilo antigo, de bolas e tubos.

### 3.5 Elenco novo exportado e ligado no Remotion (2026-12-01, a pedido do Tulio)

**GLB exportados** (em `public\cast3d\`; nenhum `.blend` ou GLB aprovado foi regravado):

| GLB | Origem | Tamanho |
|---|---|---|
| `nico_v4.glb` | `out\nico_novo.blend` | 5,2 MB |
| `nena_v4.glb` | `out\nena_novo.blend` | 6,0 MB |
| `pipo_v3.glb` | `out\pipo_v3.blend`, gerado agora com o código atual (inclui o conserto da axila) | 6,4 MB |
| `zeca_v3.glb` | `out\zeca_roupa.blend` (do Codex) | 2,4 MB |
| `pixel_v2.glb` | `out\pixel_sem_coleira.blend` | 0,5 MB |
| `lupa_v3.glb` | já existia | 7,2 MB |

- **Pipo:** a 1ª exportação deu 28 MB, por causa dos 366 mil pontos do cabelo (`hair_pipo0`). O `export_as.py` agora reduz, **só no GLB**, malhas acima de 60 mil pontos (Decimate 0,164). O cabelo continua bom de longe e nos closes da grade de bocas. A versão de 28 MB está em `_to_delete\glb-pesado-2026-12-01\`.
- **Avisos do exportador:** "Mesh body_skin is not valid" no Nico e no Zeca. As renders saíram normais, mas a malha não foi conferida por dentro.

**Remotion:**
- `CastId` ganhou `nico_v4`, `lupa_v3`, `nena_v3`, `nena_v4`, `pipo_v3`, `zeca_v3` e `pixel_v2`.
- **Formas de boca** (`src\brand\expressions.ts`):
  - `VISEMES`: rest, A, E, I, O, U, MBP, FV e L;
  - `visemesFromText(texto, início, duração)`: gera marcas de fala aproximadas a partir do texto, sem sincronia por fonema;
  - `mouthAt(quadro, marcas)`: devolve os pesos de boca daquele quadro, com transição suave;
  - expressão nova `proud`: sorriso com bochechas.
  - Uso: `<Cast3D morphs={{ ...mouthAt(frame, cues), blink: autoBlink(frame) }} />`.
- **Trocas automáticas** (`MORPH_FALLBACK` em `Cast3D`): quem não tem uma forma usa outra. Por exemplo, `oh` vira `openSmall`, `oo` vira `oh`, `mbp` vira `flat`, `cheeks` vira um pouco de `smile`. Assim, Pixel e elenco antigo também "falam".
- **Correção do tricô:** o GLB perdia a cor das peças de tricô e trazia só a textura clara, então poncho, suéter e calça da Vó Nena saíam **brancos**. O `Cast3D` agora lê a cor do nome do material (`m_<hex>`) e faz o brilho extra seguir a textura. As cores voltaram, conferido na render.

**Fichas novas** (Remotion Studio → pasta "Marca"):
- `Elenco-3D-v3-ficha`;
- `Elenco-3D-v3-translucido` (corpo a 0,3);
- `Elenco-3D-v3-braco` (Lupa com o braço levantado e expressão happy);
- `Bocas-3D-v3` (grade com cada personagem × cada forma de boca);
- `Lupa-Lente-Medida` (medição da lente).
- Renders salvas em `blender\out\rm_*.png`.

**Lente da Lupa nova medida** (`src\episodes\vesicula3d\LensProbe.tsx` e `lupaStage.ts`):
- Mesma câmera, posição, escala e IK da cena "lupa" do ep. 04 v2.
- **Método conferido:** a Lupa antiga deu x 419 · y 910, contra o `GLASS_SCREEN` em uso (409 · 915).
- **Com a pose atual do episódio** (`hand.R [90,0,0]`), a Lupa nova segura a lente **deitada**: aparece como um "prato", com 59 px de altura.
- **Com `hand.R [0,0,0]`**, a lente fica de pé e de frente para a câmera, em **x 468 · y 848 · 170 px**. Valores salvos como `GLASS_SCREEN_V3` e `LUPA_V3_HAND` em `lupaStage.ts`.
- **O episódio NÃO foi alterado.** Ele continua usando `id="lupa"`, a Lupa antiga.

**Conferências que estavam pendentes:**

| O que | Resultado | Observação |
|---|---|---|
| Corpo translúcido | ✅ Funciona | Cabeça, cabelo, óculos e "?" ficam opacos; o resto fica translúcido (jaleco, cachecol, lupa, poncho, balão do Pipo, skate do Zeca). A blusa cinza da Lupa aparece escura através do jaleco. O poncho da Nena continua bem visível, porque são várias camadas sobrepostas. |
| Tricô no Remotion | ✅ Depois da correção | Os pontos do tricô quase não aparecem em plano inteiro. Close de tricô não foi testado. |
| Braço levantado | ✅ Mesma pose do Blender | Os ângulos do Blender (`LUPA_RAISE` em `CastV3Sheets.tsx`) dão a mesma pose no Remotion: lente de pé perto do rosto. De frente, a lente cobre parte do rosto. |
| Bocas: O, U, A, MBP e bochechas | ✅ Leem bem no rosto v3 | — |
| Bocas: E e I | ✅ Refeitas (2026-12-01, ver §3.6) | Antes, o `ee` parecia uma "barra de dentes"/careta. |
| Bocas do Zeca | ⚠️ Mudam pouco | O sorriso dele está assado na malha. |
| Bocas do Pixel | ⚠️ Só abre e fecha | Ele não tem formas de fala. |
| Lupa em repouso | ⚠️ Lente de lado | Com a pegada de tocha, a lente aparece de lado, como um disco. |

**Não conferido:**
- a fala sincronizada com uma locução de verdade (só a grade parada);
- render de vídeo com vários personagens novos ao mesmo tempo (tempo e memória);
- o elenco novo dentro de um episódio.

### 3.6 Bocas E/I refeitas (2026-12-01, pedido do Tulio)

**Causa:** a forma `ee` do rosto v3 (`face_v3.py`):
- esticava a boca 1,2×;
- **achatava os lábios numa reta**, com só 20% da curva;
- abria só uma fresta.
- Resultado: careta com "barra de dentes".

**Forma nova:**
- estica 1,14× e **mantém 90% da curva do sorriso**;
- os lábios se afastam 0,32, e a boca escura abre 0,60, mais alta que a fresta dos lábios, para não sobrar faixa de pele;
- aparecem os dentes de cima.
- Os valores ficam no topo do `face_v3.py` (`EE_W`, `EE_CURVE`, `EE_OPEN`, `EE_HOLE`) e podem ser testados por variável de ambiente.

**Pipo** (boca pequena e muito curva): parâmetros próprios no `CHARS`, `ee_hole_w=0.62` e `ee_curve=0.55`. Sem eles, a boca escura saía para fora do lábio.

**Remotion:** `VISEMES.E = { ee: 0.8, openSmall: 0.2 }` e `VISEMES.I = { ee: 1 }`.

**Arquivos:**
- Teste no Blender: `blender\ee_test.py -- <chave> <rótulo>` gera `out\ee_<rótulo>.png`.
- Comparação antes × depois: `out\ee_antes_depois.png`.
- Grade no Remotion: `out\rm_Bocas-3D-v3.png`.

**Reexportados, com os mesmos ids** (as versões de hoje cedo estão em `_to_delete\glb-ee-antigo-2026-12-01\`):

| GLB | Origem (gerada de novo) |
|---|---|
| `nico_v4` | `out\nico_v4.blend` |
| `nena_v4` | `out\nena_v4.blend` |
| `pipo_v3` | `out\pipo_v3b.blend` |
| `lupa_v3` | `out\lupa_v3b.blend` |

**Atenção, Lupa:** o `lupa_v3.glb` agora vem do código atual. Os sapatos dela saem do gerador comum `shoes.py` (estilo oxford, o mesmo desenho aprovado), e não mais do código antigo de `lupa_props`. O resto não muda.

**Ainda não conferido:**
- a transição E/I ↔ O/U em movimento: só vi quadros parados;
- Zeca e Pixel: não mudaram (o Zeca tem boca própria e o Pixel não tem `ee`).

### 3.7 Teste de fala com voz (2026-12-01, pedido do Tulio)

**Tempos por palavra:**
- A voz neural (msedge-tts) já entrega **o tempo de cada palavra** ("word boundary").
- Script novo: `node scripts/voice/speech-test.mjs` gera `public\voice\fala-teste\nico-pt.mp3` e `nico-en.mp3`, cada um com seu `.words.json` (`{ t, d, text }` em segundos). Usa as mesmas vozes do canal (`pt-BR-AntonioNeural` / `en-US-AndrewNeural`, +12%).

**Remotion:**
- `visemesFromWords(palavras, fps, quadroInicial)` em `expressions.ts`: espalha as formas de boca de cada palavra **dentro do tempo real da palavra** e fecha a boca nas pausas (> 0,08 s).
- Uso:
  ```tsx
  const cues = visemesFromWords(words, fps, INICIO_DO_AUDIO);
  <Cast3D id="nico_v4" morphs={{ ...mouthAt(frame, cues), blink: autoBlink(frame) }} />
  ```
- Composições `Fala-Teste-PT` e `Fala-Teste-EN` (`src\brand\SpeechTest.tsx`): Nico em close (1080×1350), com balanço leve de cabeça, piscada e legenda que acende a palavra falada.

**Vídeos:** `Films\Marca\fala-teste-PT.mp4` (9,8 s) e `fala-teste-EN.mp4` (6,8 s).

**Conferido:**
- o vídeo tem áudio, com volume médio −22 dB e pico 0,93;
- a voz começa em 0,6 s, como planejado;
- "Eu" cai em 1,7 s, batendo com o tempo da voz;
- em 3 quadros, a boca está fechada na pausa depois de "Oi!", aberta em "Nico" e redonda em "já".

**Não conferido:**
- se a sincronia "parece natural" ao ouvir: **o Tulio precisa assistir com som**;
- os fonemas são aproximados por letra (ex.: "qu", "ch", "lh", "nh" e o "e" mudo do inglês viram formas genéricas);
- a voz é a gratuita do Edge, não oficial, e pode parar de funcionar.

**Para episódio:**
- usar o mesmo script para gerar os tempos de cada fala;
- **ajustar o `generate-voice.mjs`** para salvar os `.words.json` junto com cada mp3, porque hoje ele não salva.

### 3.8 Peças soltas do esqueleto, cílios e narinas (2026-12-01, retorno do Tulio sobre o teste de fala)

**O que o Tulio viu:** "os furos do nariz ficam se mexendo junto com a fala" e "cílios muito grandes, aparecem e somem".

**Causa** (achada com `blender\trace_unbound.py`):
- `lib.Rig.tube` converte curva em malha com `bpy.ops.object.convert`, que converte **tudo o que estiver selecionado**.
- A peça criada logo antes ainda estava selecionada, era convertida junto e **perdia o modificador Armature**.
- No GLB, essas peças ficavam **paradas** quando a cabeça ou o corpo se mexia. No teste de fala, a cabeça balança: a narina "andava" e os cílios entravam e saíam da pele.

**Peças atingidas** (`blender\check_unbound.py` lista as soltas):
- todo o elenco novo: cílios, pálpebras, 1 narina e língua;
- Lupa: óculos, cachecol, "?", costura e bolso do jaleco, anel da lupa;
- Vó Nena: óculos;
- tênis e sapatos: cadarços, faixas e costuras;
- Pipo: nó do balão;
- Zeca: nariz, cordão e uma sarda;
- Pixel: nariz.

**Correções:**
1. `lib.py`: `tube` desmarca tudo antes de converter. Vale para tudo que for gerado daqui em diante.
2. Nico, Nena, Lupa e Pipo foram gerados de novo (`cast_build.py`). Zeca e Pixel foram corrigidos com `blender\bind_fix.py` (prende cada peça solta ao osso dela), em arquivos novos `out\zeca_v3.blend` e `out\pixel_v2.blend`.
3. `check_unbound` deu **0 peças soltas** nos seis.
4. Os seis GLB foram reexportados com os mesmos ids. As versões anteriores estão em `_to_delete\cast-solto-2026-12-01\`.
5. **Cílios mais finos:** raio 0,0042 → 0,0026 (`lash_r` por personagem, em `face_v3.py`).
6. `Cast3D`: o traço escuro do sorriso agora some também nas bocas de fala (`oh`/`ee`/`oo`). Antes, ele ficava atravessado sobre o lábio de cima.

**Conferência:**
- ficha `Elenco-3D-v3-pose-teste` (cabeça virada e inclinada, braço e perna): óculos, "?", cachecol e lupa acompanham;
- 3 quadros do teste de fala: narinas fixas, cílios presos, boca sem o traço atravessado;
- vídeos `Films\Marca\fala-teste-PT.mp4` e `-EN.mp4` renderizados de novo.

**Atenção:** os GLB antigos aprovados (`*_v2`, `nena_v3`) provavelmente têm o mesmo defeito, porque usavam o mesmo `tube`. Não foram mexidos. Quem usar esses ids com pose de cabeça pode ver peças paradas.

### 3.9 Lábio de cima na fala (2026-12-01, retorno do Tulio)

**O que o Tulio viu:** "lábio superior côncavo pra cima, estranho" quando o Nico fala.

**Causa:** nas bocas abertas (`open`, `openSmall`, `openWide`, `ee`), o lábio de cima continuava com a curva em "U" do sorriso. Ele só subia inteiro, então os cantos ficavam mais altos que o meio.

**Correção** (`face_v3.py`):
- Com a boca aberta, o lábio de cima faz um **arco "∩" suave** por cima da abertura: o meio fica na borda de cima da boca escura e os cantos descem um pouco.
- Ajustes no topo do arquivo: `UPPER_ARCH=0.8` (forma do arco; 0 desliga) e `UPPER_DROP=0.35` (quanto os cantos descem; 0,6 deixa mais arqueado).
- O lábio de baixo e a boca "O" não mudaram.

**Reexportados:** `nico_v4`, `nena_v4`, `lupa_v3`, `pipo_v3`. `check_unbound` deu 0 peças soltas nos quatro. As versões anteriores estão em `_to_delete\labio-u-2026-12-01\`.

**Arquivos de conferência:**
- `out\arco_zoom.png` (antes × reto);
- `out\arco_zoom2.png` (arco 0,35 × 0,6);
- `out\rm_fala3_rostos.png` (teste de fala);
- `out\rm_Bocas-3D-v3.png` (grade de bocas);
- vídeos `Films\Marca\fala-teste-PT.mp4` e `-EN.mp4` refeitos.

**Aprovado pelo Tulio (2026-12-01).**

### 3.10 Zeca e Pixel ficam + teste de fala do elenco (2026-12-01)

**Decisão do Tulio:** **não remodelar Zeca e Pixel** ("gostei deles assim"). Valem `zeca_v3` e `pixel_v2`.

**Teste de fala do elenco:**
- Composição `Fala-Teste-Elenco`, em grade 3×2: Nico, Lupa, Vó Nena, Pipo, Zeca e Pixel falam em sequência, com o quadro de quem fala destacado e a legenda acendendo a palavra.
- Vídeo: `Films\Marca\fala-teste-elenco.mp4` (~31 s).
- Gerado com `node scripts/voice/speech-test.mjs elenco`.
- Vozes de **teste** e expressões de base: ver `DEFINICOES-DO-PROJETO.md` §8.18.

**Conferido em quadros:**
- a boca mexe em todos, inclusive o Pixel ("Au" abre a boca);
- o enquadramento mostra a cabeça inteira de cada um.

**Não conferido:** se as vozes combinam com cada personagem e se a fala parece natural. Isso depende do Tulio ouvir.

**Lembrete:** pela identidade do canal, a Lupa não fala.

## 4. Elenco: estado de cada personagem

`CastId` é o tipo em `src\brand\Cast3D.tsx` que lista os personagens que o Remotion já reconhece.

**Atualizado em 2026-12-01:** todos estão exportados e reconhecidos pelo Remotion. A coluna do meio é **o id a usar nos episódios novos**.

| Personagem | Versão mais nova (Blender) | GLB / id no `Cast3D` | O que falta |
|---|---|---|---|
| **Nico** (protagonista, "você") | `out\nico_novo.blend`: v3 aprovado + mãos + tênis | **`nico_v4`** | Testar fala com locução real |
| **Lupa** (guia, não fala) | `out\lupa_v3.blend`. Fonte: `CHARS['lupa3']` | **`lupa_v3`** | Trocar no ep. 04 usando `GLASS_SCREEN_V3`/`LUPA_V3_HAND`; pose de repouso com a lente mais visível |
| **Vó Nena** | `out\nena_novo.blend`: v3 + punho consertado + mocassim | **`nena_v4`** (o `nena_v3` antigo continua) | Close do tricô |
| **Pipo** | `out\pipo_v3.blend`, gerado de `CHARS['pipo']` com o código atual | **`pipo_v3`** (cabelo reduzido só no GLB) | Conferir o cabelo em close grande |
| **Zeca** | `out\zeca_roupa.blend` (do Codex; **fora do `humans_v2.py`**) | **`zeca_v3`** (mesmos ossos do elenco) | Estilo destoa (rosto, altura); boca quase não muda (sorriso assado) |
| **Pixel** (cachorro) | `out\pixel_sem_coleira.blend` | **`pixel_v2`** (sem coleira) | Remodelar no estilo novo; não tem formas de fala |
| **As Mãos** (equipe) | `maos.glb` | sim | `maos` sim | Remodelar (P2, pendente) |
| **Órgãos** | `organs.glb` (olho, vesícula, pedras ocultas `Hid_`) | sim | `organs` sim | Órgão normal vs. doente, mais detalhe (P3) |

**Aprovados e intactos (não regravar):**
- `.blend`: `nico_v2`, `nico_v3`, `lupa_v2`, `nena_v2`, `pipo_v2`, `zeca_v2`;
- todos os GLB em `public\cast3d\`;
- cópia de segurança do Nico v2 em `my-film\_backup_pre_face_v3\`.

**Pontos fracos de modelagem que ainda existem** (nenhum impede começar a animar):
- **Lupa:**
  - leve amassado no alto do cabelo;
  - lapelas sutis;
  - calça lisa;
  - na vista 3/4 com o braço levantado, a lente cobre o rosto: é ajuste de pose, abrir o braço.
- **Sapatos:** sola levemente facetada; pontinho na ponta do mocassim.
- **Nico:**
  - mãos pequenas para o braço longo;
  - mechas da nuca "presas";
  - combinação "oh" + sorriso não testada.
- **Nena:** cabelo ainda com cara de "capacete".
- **Pipo:** boca é um traço fino; cadarços pouco visíveis.

**Papéis fixos do elenco** (`brand\cast.json`, `brand\identidade.md`):
- **Nico**: o espectador. Reage, sente curiosidade e medo.
- **Lupa**: entra na revelação e levanta a lupa; **a lente vira a transição** para o corte ou zoom anatômico. Não fala.
- **As Mãos**: a equipe cirúrgica aparece só como luvas e instrumentos.
- **Pipo**: a pergunta ingênua.
- **Vó Nena**: a calma e o conselho.
- **Zeca**: o alívio cômico.
- **Pixel**: reage com som e gesto.

## 5. Remotion: o que já existe para animar o elenco

- **Projeto:** `C:\Users\Tulio\Desktop\Films\my-film`, com Remotion 4.0.546, React 19, three.js e `@react-three/fiber`.
- **Componente** (`src\brand\Cast3D.tsx`):
  ```tsx
  <Cast3D id="nico_v2" pose={{ "upperarm.R": [-30, 0, 25] }} expression="happy" morphs={{ oh: 0.6 }}
          bodyOpacity={0.35} ik={{ "hand.L": { target: [0.2, 1.1, 0.3] } }} position={[0,0,0]} />
  ```
  - `pose`: por osso, `[rx,ry,rz]` em **graus**, nos eixos locais do osso, ou `{r, t, s}`. Os nomes dos ossos são os do Blender (`upperarm.R`, `forearm.R`, `hand.R`, `foot.L`...).
  - `ik`: IK de 2 ossos, com alvo em metros nos eixos do modelo (x = esquerda do personagem, y = cima, z = frente).
  - `rotY`: o padrão é π, porque o GLB olha para +z e a câmera do canal fica em −z.
  - `CAST_SCALE` vale 1,5.
  - `bodyOpacity`: deixa corpo e roupa translúcidos, para mostrar os órgãos. As peças com prefixo de cabeça (`HEAD_PARTS`) ficam opacas.
  - `show`: revela os objetos `Hid_` (pedras, lente opaca...).
  - `tint`: troca a cor de uma peça.
- **Expressões** (`src\brand\expressions.ts`): neutral, happy, laugh, surprised, worried, discomfort, scared, angry, sad, thinking, wink e blink, mais `autoBlink(frame)`.
- **Composições de ficha e teste** (abrir no Remotion Studio):
  - `Elenco-3D-ficha`;
  - `Elenco-3D-v2-ficha`;
  - `Expressoes-3D`;
  - `Orgaos-3D`;
  - `Corpo-Teste-15s`.
- **Episódios no motor novo** (`src\episodes\`, registro em `index.ts`): `catarata`, `catarata3d`, `stent`, `vesicula` e `vesicula3d`. O `vesicula3d` é o exemplo mais completo de cena 3D com elenco, lente da Lupa e corpo translúcido.

### 5.1 O que precisa ser feito no código antes de usar o elenco novo

> **Atualização 2026-12-01.** Itens 1, 2, 3, 5 e 7 **feitos e conferidos**, ver §3.5. Item 4 **medido**, mas o episódio ainda não foi trocado. Item 6 em aberto. A lista abaixo fica como histórico.

1. **Acrescentar os ids novos ao `CastId`**: `lupa_v3`, e também `nico_v4`, `nena_v4` e `pipo_v3` quando forem exportados.
2. **Expressões com os morphs novos:**
   - os GLB novos trazem `oh`, `ee` e `cheeks`;
   - o Zeca do Codex traz também `mbp` e `oo`;
   - o `expressions.ts` ainda não usa nenhum deles.
   - Eles servem para a **fala (visemas)** nos verticais com voz.
3. **`HEAD_PARTS` e translucidez:**
   - as peças novas têm nomes que talvez não entrem na lista: cachecol (`scarf`), "?", jaleco, lente da lupa, tricô;
   - **não foi conferido** como elas ficam com `bodyOpacity < 1`;
   - testar antes do primeiro episódio com corpo translúcido.
4. **`GLASS_SCREEN`** (`src\episodes\vesicula3d\story3d.ts:191`): a posição da lente na tela foi medida para a `lupa_v2`. A `lupa_v3` segura a lupa como tocha, então será preciso **remedir**, com `onPosed`, ou criar uma medição automática.
5. **Pose de "levantar a lupa"** para o Remotion:
   - os ângulos testados no Blender (§3.1) são o ponto de partida;
   - **não foi conferido** se dão o mesmo resultado em graus no `Cast3D`, porque a conversão de eixos do glTF pode mudar o sinal ou a ordem.
6. **Peso e desempenho:**
   - os GLB novos são maiores (lupa_v3 ~7,2 MB, nena_v3 ~5,2 MB, contra ~1 MB dos antigos);
   - com várias pessoas em cena, medir o tempo de render;
   - se pesar, usar Draco/meshopt ou atlas de textura (P3).
7. **Tricô** (`knit.py`, texturas embutidas no GLB da Nena): **não testado** no Remotion. Conferir cor e normal map com as luzes do canal (`lift=0.45`).

## 6. Cenário (kit no Blender)

**Feito**, com scripts em `my-film\blender\` e arquivos em `out\`:
- `kit_maca.py` (aprovada);
- `kit_monitor.py` (aprovado);
- `kit_sala.py` (sala de consulta);
- `kit_centro_cirurgico.py`;
- helpers em `kit_common.py`.

**Regras aprendidas:**
- nada flutua;
- placas do cenário sem texto, porque o texto vem do roteiro;
- o teto do centro cirúrgico só aparece visto de baixo.

**Falta:**
- **exportar o cenário em GLB** e montar a 1ª cena de teste no Remotion (paciente + maca + monitor; depois o centro cirúrgico);
- paciente coberto com campo cirúrgico;
- instrumentos detalhados;
- UTI e ambulância;
- corpo em camadas (pele → gordura → músculo → peritônio → órgãos);
- kit micro.

## 7. Comandos (PowerShell, na pasta `my-film`)

```powershell
# Blender sem janela (o MCP do Blender NÃO conecta, porta 9876)
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\char_preview.py -- nico nico_novo
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\export_glb.py -- lupa_v3
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\glb_check.py -- lupa_v3
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\elenco_junto.py
# Abrir um .blend na janela (fechar as outras antes)
Get-Process blender -ErrorAction SilentlyContinue | Stop-Process
Start-Process "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" "C:\Users\Tulio\Desktop\Films\my-film\blender\out\ARQUIVO.blend"
# Remotion
npx remotion studio
npx remotion render <Composicao> ..\Shorts\saida.mp4
npx tsc --noEmit
npm run sfx ; npm run voice ; npm run validate -- --platform youtube-shorts
```

**Scripts novos (2026-12-01):**
```powershell
# gera out\<saída>.blend de um personagem do CHARS (recusa nome que já existe)
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\cast_build.py -- pipo pipo_v3
# exporta .blend → GLB com nome novo (recusa sobrescrever; zera formas; reduz malhas > 60 mil pontos)
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\export_as.py -- nico_novo nico_v4
# resumo de um .blend (ossos, formas, modificadores, pontos, altura)
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b blender\out\zeca_roupa.blend -P blender\inspect_blend.py
# fichas do elenco novo e medição da lente (Remotion)
npx remotion still src/index.ts Elenco-3D-v3-ficha blender\out\rm_ficha.png --gl=angle
npx remotion still src/index.ts Lupa-Lente-Medida blender\out\rm_lente.png --gl=angle --log=verbose
```

**Como exportar um personagem novo:**
1. Gerar o `.blend` de repouso a partir do `CHARS`. Pode ser com `char_preview.py` ou com um script como `lupa_v3_build.py`, que salva `out\<nome>.blend` e confere que nenhuma forma de rosto ficou ligada.
2. Rodar `export_glb.py -- <nome>`, que grava `public\cast3d\<nome>.glb`.
3. Conferir com `glb_check.py -- <nome>`. A "altura 2,83 m" que aparece às vezes é o ícone do osso, não erro.

**Armadilhas conhecidas:**
- Os `.blend` antigos abrem com uma "bola vinho" na boca, porque as shape keys ficaram em 1,0. Use as cópias `*_vis` ou zere as chaves.
- Para o GLB ficar leve, o cabelo e o jaleco precisam de subsurf `levels=0`.
- Escala desigual com armature entorta a malha. Use `o.data.transform(...)` para "assar" a transformação.
- Scripts grandes: escrever com a ferramenta Write e depois rodar. Heredoc longo falha.

## 8. Próximos passos sugeridos (confirmar com o Tulio, um de cada vez)

Passos 2 a 4 da lista anterior (exportar, conectar no `Cast3D`, medir a lente) **feitos em 2026-12-01**, ver §3.5. Falta:

1. **O Tulio aprovar o elenco dentro do Remotion:** fichas `Elenco-3D-v3-*` e `Bocas-3D-v3`.
2. **Melhorar a boca do Zeca** (sorriso assado). As bocas `E`/`I` do rosto v3 já foram refeitas (§3.6).
3. ~~Decidir Zeca e Pixel~~: **decidido em 2026-12-01, ficam como estão.**
4. **Teste de fala feito** (§3.7). Falta o Tulio assistir com som. Depois, ligar os tempos por palavra no `generate-voice.mjs`, para que os episódios gerem os tempos junto com a locução.
5. **Exportar o kit de cenário** e montar uma cena de teste: paciente + maca + monitor.
6. **Implementar o padrão multi-plataforma:**
   - roteiro em beats com tiers;
   - HUD próprio;
   - cartão final;
   - janela circular;
   - volume-alvo.
7. **Refazer o ep. 04 (vesícula)** no padrão novo; só depois partir para episódios novos, via `/novo-video`.

## 9. Decisões ainda em aberto

- Remodelar Zeca e Pixel antes de animar?
- Nome e estilo do **HUD próprio**, sem copiar o das referências.
- Aplicar a nova qualidade só ao ep. 04 e aos novos (recomendado) ou também ao 03?
- Quais personagens ganham variações de idade e tom de pele primeiro.
- O que fazer com as pendências editoriais do `STATE.md`:
  - revisão médica dos ep. 03 e 04;
  - "Uso de IA";
  - INPI e nomes do elenco;
  - skills `remotion-*` duplicadas.

## 10. Primeira mensagem sugerida para a próxima sessão

"Leia `Films\HANDOFF-SESSAO-ANIMACAO.md` e continue. Quero preparar o elenco novo para animar no Remotion: comece me perguntando se refazemos Zeca e Pixel antes ou se já exportamos os GLB novos (Nico, Nena, Pipo) e conectamos no `Cast3D`."
