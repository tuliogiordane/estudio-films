# Definições do projeto — canal de animação 3D de cirurgias (e outros nichos)

Documento de referência criado em 2026-11-30 a partir da sessão de trabalho com o Tulio. Reúne **o que o canal quer ser, o que já foi decidido, o que já foi feito e o que falta**.
Complementa (não substitui) os arquivos do projeto: `my-film/STATE.md` (estado técnico), `my-film/CLAUDE.md` (regras do canal) e `my-film/brand/referencias.md` (análise das referências).

---

## 1. Para que serve este projeto

- Canal de **educação em saúde por animação**: cada vídeo mostra como uma cirurgia comum é feita e responde a uma pergunta que qualquer pessoa teria antes de entrar na sala de operação.
- Princípio-guia: **revelar o que normalmente fica escondido** (anatomia por dentro), com personagens e cenários originais. Nunca copiar desenhos de outros canais; copiar só **técnicas** (ritmo, estrutura, recursos visuais).
- Objetivo de qualidade: chegar à **melhor qualidade possível e à maior chance de viralização**, sem prometer resultado (viralização e monetização não são garantidas).
- Público: **leigos** (não profissionais de saúde). Linguagem simples, mas com densidade de imagem tão boa quanto a das referências.
- Nichos previstos além de cirurgia (`my-film/config/niches.json`): corpo humano, como funciona, infantil/engraçado, religioso, curiosidades, dinheiro simples. Padrão: cirurgia.
- Fila de cirurgias: cesárea (sensível), pedra no rim, apendicite, implante dentário, miopia a laser, prótese de joelho, hérnia inguinal.

## 2. Regras que valem sempre

**Comunicação com o Tulio**
- Responder **em português**. Ele não é desenvolvedor: passos manuais curtos e numerados.
- Ser **parceiro crítico**: apontar pontos fracos, verificar fatos antes de afirmar, dizer quando não tem certeza e separar o que é verificado do que é hipótese.
- **Nunca apagar arquivos**: mover para `my-film/_to_delete/`.
- Ele quer **ver a criação acontecendo** para palpitar: abrir o Blender, mostrar cada peça, esperar a opinião, ajustar.
- Fechar as janelas do Blender que não serão usadas (o PC pode ser usado para isso).
- Nada vai para os vídeos nem para os arquivos aprovados sem a aprovação dele.

**Antes de cada episódio**
- A skill **`/novo-video`** pergunta primeiro o **formato/plataforma**. Só depois vêm assunto, inspiração de animação e idiomas.
- **A duração não é fixa.** Ela depende da plataforma/modelo escolhido e é definida **na hora do pedido de criação** pela `/novo-video`.
- Equipe de modelos (`my-film/config/equipe.json`): **Haiku** = pesquisa e roteiro; **Sonnet** = decupagem, voz e montagem; **Opus** = modelagem e direção. A sessão principal só orquestra.
- Toda informação médica passa por pesquisa com fontes (`sources/<episódio>.md`) e **auditoria** (Portão 1). Cirurgia sensível precisa de revisão por profissional de saúde antes de publicar.

**Marca e política**
- Fundo `#0b4a50` (teal), menta `#5fe3b5`, amarelo `#ffd23f`, fonte Inter. Nunca pessoa real simulada.
- Texto na tela sempre em arquivo de texto do episódio (`text.ts`/roteiro), nunca fixo na cena. Duas versões de idioma: PT-BR e EN.
- Zona segura dos Shorts: evitar y > ~1380; legendas por volta de y 1240.
- Política de monetização do YouTube (verificada em 2026-11-23, reconferir antes de decidir): o programa muda em 2027-02-01; conteúdo "inautêntico" exige variar roteiro, cena e revelação. **Variar elenco e cenários** é parte da defesa contra conteúdo repetitivo.
- Respostas de "Uso de IA" no YouTube Studio e postagem são **manuais**; não existe `upload.mjs`.

## 3. Análise das referências (5 Reels do @emtube_)

Pasta: `Films/Referencias/`. Detalhes em `my-film/brand/referencias.md`. Não ouvi a locução nem conheço as métricas desses vídeos.

| | Referências | Nosso (antes) |
|---|---|---|
| Duração | 152–178 s | 67 s e 150 s |
| Cortes duros | ~1 a cada 3 s | ~1 a cada 8–11 s |
| Volume médio | −17,4 dB | −21,4 dB |

**Técnicas a adotar (com visual próprio):**
1. Gancho = caso clínico em ação + título fixo no topo (2 linhas, 2ª em cor de acento) nos primeiros segundos.
2. HUD de jogo próprio (barras/contadores que sobem e descem: tensão, tempo, estado).
3. Legendas em frases curtas (2 linhas, 3–6 palavras) com palavra-chave destacada, fora da zona de conflito com o objeto principal.
4. Cenário completo (sala, props reais, profundidade) em vez de fundo liso.
5. Mergulho de escala por "janela circular" (do paciente ao órgão ao micro) com **cor por escala**.
6. **Uma analogia-objeto por conceito difícil**, escrita no roteiro.
7. Gráficos/curvas como personagem.
8. Personagens com olhos expressivos, idades e tons de pele variados.
9. Cartão final padronizado (marca + CTA + possível loop).
10. Câmera sempre em movimento, cortes a cada ~3 s, áudio ~4 dB mais alto.

**Cuidados:** as referências falam com profissionais (jargão); nós falamos com leigos. Ritmo rápido aumenta o risco de simplificar demais: manter pesquisa e revisão médica. A regra "câmera parada" do `CLAUDE.md` deve ser revista só para os formatos verticais.

## 4. Padrão de produção multi-plataforma

Um roteiro mestre, várias saídas. Nada de refazer a animação por plataforma.

1. **Roteiro mestre em beats** (JSON): cada beat tem `id`, `tier` (1 essencial, 2 importante, 3 enriquecimento), locução PT/EN, cena, câmera, texto na tela, estado do HUD, SFX e analogia-objeto.
2. **Perfis por plataforma** em `my-film/config/platforms.json`: proporção, duração-alvo, tiers incluídos, densidade de cortes, legenda, zona segura, volume-alvo, cartão final, regras de monetização. **Conferir limites atuais de cada plataforma antes de fixar** (mudam).
3. **Tiers geram durações**: tier 1 = versão curta; 1+2 = média; 1+2+3 = longa/YouTube.
4. **Camadas separadas**: cena 3D (câmera por proporção) · HUD · legendas · cartão final. 9:16 e 16:9 são compostas separadamente, não recortadas.
5. **Matriz de saída**: proporção × idioma (PT/EN) × (com voz | só legendas). Mesma animação e mesmo SFX.
6. **Checklist (`validate`) por vídeo**: gancho em ≤ 3 s, nenhum plano > 4 s sem movimento de câmera, volume no alvo, legenda na zona segura, fontes e revisão médica registradas, "Uso de IA" tratado.
7. Estrutura narrativa base: **Gancho (0–3 s) → Caso/stakes → Mecanismo (macro→micro) → O que a cirurgia muda → Mito derrubado/número → Fecho (CTA/loop)**.

**Ainda não implementado:** os tiers, o HUD próprio, o cartão final padronizado, a janela circular e o ajuste de volume. Hoje existe só o diagnóstico e o plano.

## 5. Estado dos episódios existentes (resumo de `STATE.md`)

| # | Episódio | Estado |
|---|---|---|
| 01 | Catarata (YouTube 16:9) | pronto, aprovado |
| 02 | Catarata Reels 9:16 | v1 aprovada; v3D renderizada, ninguém ouviu ainda |
| 03 | Stent (Shorts) | pronto tecnicamente, **não publicado** (falta cardiologista, som, "Uso de IA") |
| 04 | Vesícula (Shorts) | v2 3D escolhida, **nada publicado**; vários pendentes (ver `STATE.md`) |

Recomendação registrada: refazer o ep. 04 (já está em 3D) com o padrão novo; deixar o 03 como está.

## 6. Elenco 3D (Blender → Remotion)

- Fonte única: scripts Python em `my-film/blender/` (Blender 5.2, roda sem interface com `blender -b -P arquivo.py`). Saídas em `blender/out/` e GLB em `public/cast3d/`. Guia em `blender/README.md`.
- Personagens: Nico, Lupa, Pipo, Vó Nena, Zeca (corpo remodelado `_v2`), Pixel (cachorro) e As Mãos. Voz neural: `pt-BR-AntonioNeural` / `en-US-AndrewNeural`.
- Expressões por *morph targets* (`blender/face.py`, `src/brand/expressions.ts`).
- **Regra de variedade:** episódio novo deve variar elenco e cenário; elenco paramétrico (`gen_v2.py`) permite idade, tom de pele, cabelo, óculos e roupa.
- **O Blender MCP não conecta** (porta 9876). O fluxo é: gerar a peça por script em lote, renderizar prévias, abrir o `.blend` na janela do Blender para o Tulio olhar; depois de ajustes, fechar a janela antiga e abrir a nova.

## 7. Prioridades de modelagem (decididas)

**P1 — destrava a qualidade percebida:** (1) rosto do Nico; (2) kit de cenário modular; (3) acabamento "massinha" (quinas arredondadas, ambient occlusion, luz de recorte).
**P2 — variedade:** elenco variado paramétrico; props com rótulo (seringa, frascos, instrumentos de videolaparoscopia); As Mãos e Pixel remodelados.
**P3 — profundidade:** corpo em camadas que descascam (pele→gordura→músculo→peritônio→órgãos); órgãos mais detalhados (normal vs. doente); kit micro (membrana, receptores, glóbulos, bactérias, cristais); exportação otimizada (Draco/atlas).

### 7.1 Kit de cenário — feito (scripts em `my-film/blender/`)

| Peça | Script | Arquivo | Estado |
|---|---|---|---|
| Maca hospitalar (rodízios, encosto articulado, grades, suporte de soro) | `kit_maca.py` | `out/kit_maca.blend` | **aprovada** (apoios flutuantes corrigidos) |
| Monitor multiparamétrico em pedestal (ECG, SpO2, resp., números, cabos longos ~2,5 m com conectores) | `kit_monitor.py` | `out/kit_monitor.blend` | **aprovado** |
| Sala de consulta (azulejo teal, porta, janela, armário, quadro, painel de gases) | `kit_sala.py` | `out/kit_sala.blend` | feita; relógio corrigido |
| **Centro cirúrgico moderno** (focos duplos em braços de teto, monitores em braço, torre de vídeo, mesa articulada, máquina de anestesia, carrinho, piso azul com rodapé curvo) | `kit_centro_cirurgico.py` | `out/kit_centro_cirurgico.blend` | feito (rodas da unidade eletrocirúrgica corrigidas, não reconferidas na janela) |
| Helpers comuns (formas, brilho, texto, **relógio analógico correto 10:10**) | `kit_common.py` | — | — |

Regras aprendidas: **nada flutua** (tudo preso por poste, flange ou haste); placas do cenário ficam sem texto e o texto do episódio vem do roteiro; o teto do centro cirúrgico só aparece por baixo (não esconde a câmera de cima).

### 7.2 Ainda não feito do kit
Paciente coberto com campo cirúrgico na mesa; instrumentos cirúrgicos detalhados; sala de emergência/UTI; ambulância; corpo em camadas; kit micro; versão do cenário para exportar (GLB) e usar no Remotion.

## 8. Nico v3 — decisões e estado

Arquivos: `blender/out/nico_v3.blend` (visualização), `blender/nico_face_lab.py` (rosto/expressões), `blender/nico_body_check.py` e `nico_body_close.py` (conferência de corpo, gola e barra), módulos `face_v3.py` e `hair_strands.py`, ativados em `humans_v2.py` pelos parâmetros do Nico (`face='v3'`, `hair_style='strands'`, `backpack=False`, `smile=0.012`).

**Atualização (2026-11-30): o Tulio APROVOU o Nico v3.** Falta exportar o GLB e conectar no Remotion. Próximo personagem a estilizar: **Vó Nena**.

**Segurança:** o Nico aprovado (v2: `out/nico_v2.blend`, `public/cast3d/nico_v2.glb`) está **intacto**, com cópia em `my-film/_backup_pre_face_v3/`. O Nico v3 só entra nos vídeos depois de aprovado, exportado em GLB e conectado no Remotion.

**Decisões do Tulio sobre o Nico**
- Referência visual: `Films/Nico-model-sheet.png` (estilo semi-realista de ilustração). O Blender deve **melhorar sem destoar muito do resto das animações**: chegar perto, sem tentar igualar a ilustração 2D.
- **Sem mochila** (removidos mochila, alças e fivelas).
- Olhos e boca "muito pouco realistas" → refeitos.
- Sobrancelhas não podem entrar no cabelo; nariz precisa ser suave; cabelo deve ser **em mechas**; mangas da camisa corretas; gola e barra melhores.

**O que foi feito**
- **Olhos:** amendoados, com placa de pele (pálpebra) em malha própria, cílios superiores grossos, pálpebra inferior sutil, íris redonda parcialmente coberta, pupila e dois brilhos; piscada com pálpebra móvel e cílios em arco; *wink* funciona.
- **Sobrancelhas:** abaixadas e avançadas para ficar sobre a pele, mais curtas.
- **Nariz:** um único relevo suave (ponte, ponta, asas) fundido à pele; narinas pequenas.
- **Boca:** lábios com volume (superior fino, inferior cheio) por malha paramétrica, linha de junção escura, sorriso neutro discreto; boca aberta com dentes e língua; visemas de fala `oh` (anel de lábios fechado) e `ee`; lábios acompanham todas as expressões.
- **Cabelo:** base lisa em superelipsoide com linha do cabelo alta + 21 mechas afuniladas em 3 tons (franja, topete, laterais, nuca).
- **Camisa:** abas ao longo dos braços corrigidas (mangas curtas limpas); **gola polo** (faixa + duas abas em V + aba de trás + carcela com 2 botões); **barra** com anel de acabamento e fundo alisado.
- **Bug corrigido:** as formas de boca nasciam todas ligadas (valor 1.0), o que mostrava uma "bola vinho" na boca ao renderizar no Blender. Agora nascem em 0 (`face.py`).

**Pontos fracos conhecidos (a melhorar)**
- Mechas da nuca parecem "presas"; cabelo mais regular que o da ficha, sem fios soltos; franja lê como "repartido" mais que como topete.
- Pálpebra deixa leve "bolsão" em volta do olho; sobrancelhas ainda em formato de pílula.
- Sorriso ainda "desenhado" (sem vinco nos cantos); rosto ainda lembra caixa arredondada (falta queixo e bochecha definidos).
- Nariz com ponte um pouco reta e asa lendo como volume separado em alguns ângulos.
- Manga sem dobra no cotovelo.
- A combinação "oh" + sorriso ainda não foi testada.

## 8.1 Vó Nena (em estilização — 2026-11-30)

Referência: `Films/vo-nena.png`. Arquivo de visualização: `blender/out/nena_atual.blend` (gerado por `blender/nena_preview.py`; o `nena_v2.blend`/GLB aprovados NÃO foram alterados). Sequência aprovada: poncho → cabelo → rosto → corpo e roupa → calçado/acessórios.
- **Poncho** (`nena_poncho.py`): peça única de tecido ajustada ao corpo por raycast; faixas, losangos em relevo (frente/costas, alinhados), gola mostarda e franjas coloridas.
- **Cabelo** (`hair_strands.py`, estilo `strands_nena`): mechas brancas/cinza com ondas na testa e coque atrás. Ainda fino, a melhorar.
- **Rosto** (base `face_v3.py`, decisões do Tulio): óculos finos ovais dourados; rugas leves; sorriso acolhedor de lábios fechados. Rugas e linhas de sorriso agora são fitas de dobra de pele; covinhas nos cantos da boca; curva do sorriso em "U" natural.
- **Corpo de idosa (~70 anos):** quadril, barriga e busto mais cheios (parâmetros `hip`, `belly`, `bust`); suéter com punhos canelados; calça com barras; sapatos com bico e tira com fivela.
- **Removido:** o livro na cintura (era um "quadrado" sobre o quadril).
- **Estrutura do corpo (decisão do Tulio, ref. `vo-nena.png`):** silhueta em **losango em pé** (estreita no pescoço/ombros, mais larga na barriga/quadril, afunilando até os tornozelos) e **bem mais baixa** que Nico e Zeca (por falta de sustentação muscular da coluna). Implementado em 1ª versão: altura total ≈ 1,33 m (≈ 75% do Nico, ≈ 68% do Zeca), ombros estreitos, barriga/quadril largos, braços levemente afastados, coxas que afinam, suéter com mangas 3/4 e punhos. **O losango não funcionou bem e o Tulio pediu para voltar ao normal** (2026-11-30): poncho em tamanho original (só 18% menos alto, proporcional à altura nova), tronco "normal" e **mais baixa** (altura ≈ 1,33 m, ≈ 75% do Nico). Corpo: largura original, comprimento vertical reduzido; barriga/quadril levemente cheios; mangas 3/4 com punhos; calça reta com barras. A tentativa de losango (ombros estreitos, barriga larga, coxas afinando) ficou registrada no histórico de `humans_v2.py`/`nena_poncho.py` como parâmetros (`pel_r`, `bel_r`, `che_r`, `hp_r`, `poncho_scale`); pode ser retomada.
- **Mãos com dedos** (`hands_fingers.py`, `hands='fingers'`): palma + 4 dedos de 2 falanges levemente curvos + polegar, presos ao osso `hand.X`; braços com raios suaves (`arm_r`). Primeira versão: ainda "gordinhas e em gomos".
- **Textura de tricô** (`knit.py`): mapa de cor + normal gerados em código (pontos em "V"), UV por projeção em caixa, aplicados no suéter, calça e poncho (`knit=True`). PNGs em `blender/out/knit_color.png` e `knit_normal.png`. Ainda não testada na exportação GLB/Remotion.
- **Cabelo cheio** (`hair_strands.py`, `_nena_locks`): ondas geradas por código na franja, topo, laterais e nuca, coque maior com 3 anéis, testa menos alta e têmporas cobertas. Com defeitos (blocos brancos nas pontas das mechas do topo/laterais).
- **A melhorar:** cabelo com mais volume, estampa de tricô, braços ainda em "tubo", mãos, proporção mais gordinha.

### 8.2 Exportação e Zeca (2026-11-30)
- **Vó Nena exportada:** `public/cast3d/nena_v3.glb` (5,4 MB; 98 malhas, 1 esqueleto, 23 morph targets incl. `oh`, `ee`, `cheeks`; tricô embutido). Fonte: `blender/out/nena_v3.blend` (cópia do `nena_atual.blend`). O `nena_v2.glb` aprovado segue intacto. **Ainda não conectada no Remotion** (`Cast3D.tsx`) nem testada em vídeo.
- **Nico v3 aprovado, mas ainda não exportado em GLB.**
- **Zeca alterado pelo Tulio** (feito em outra ferramenta, "Codex"): arquivo mais recente `C:\Users\Tulio\Desktop\Zeca-fala.blend` (outros em `Documents\Codex\2026-11-30\...\outputs\`). Contém: boca própria com formas de fala (`mbp`, `oo`, `oh`, `ee`...), mãos com dedos (palma, indicador, médio, anelar, mínimo, polegar), tênis detalhados (cabedal, cadarços, vira, piso, meia), camisa e bermuda, boné virado, skate segurado, cabelo cacheado. Em revisão com o Tulio; ainda não incorporado ao pipeline (`humans_v2.py`) nem exportado.

### 8.3 Zeca, Pixel e Pipo (2026-11-30)
- **Zeca feliz** (`blender/zeca_feliz.py` → `out/zeca_feliz.blend`): expressão jovem/faceira assada na forma base (sorriso largo aberto, olhos abertos e apertados, sobrancelhas levantadas e desiguais), bochechas coradas e sardas; a animação de teste dos lábios foi removida. Origem: `Desktop\Zeca-fala.blend` (feito pelo Tulio no Codex), que não foi alterado.
- **Zeca roupa** (`blender/zeca_roupa.py` → `out/zeca_roupa.blend`): camiseta solta e boxy com barra enrolada e caída, mangas largas com barra, gola canelada, bermuda larga com barras dobradas, cós e cordão. Defeitos: pequenas fendas nas mangas; bolsos ainda não feitos.
- **Pixel sem a "haste"** (`out/pixel_sem_coleira.blend`): removidos `collar` (coleira, que de lado parecia uma haste entre cabeça e tronco) e `tag` (plaquinha). Se a haste era outra coisa, avisar.
- **Pipo novo** (`out/pipo_novo.blend`, `blender/pipo_preview.py`): macacão-short de verdade (peitilho moldado no peito com bolso e botões, alças sobre os ombros, painel nas costas), barras dobradas no short, punhos nas mangas, tênis com cadarço e faixa laranja. Rosto infantil suave (`face_v3` com `nose_scale`, `lip_scale`, `mouth_w`, `eye_scale`, `head_bevel`): boca e nariz bem pequenos. Cabelo cacheado em cachinhos (`build_hair_pipo`). Mãos com dedos em escala menor. Nada exportado em GLB.
- **Ajustes seguintes:** pontas das mangas do Zeca sem fendas (transição suave tronco→manga); Pipo sem os blocos laranja da cintura (short cortado na cintura, `pants_top`), cachos menores e em espiral definida (~130), moldura dos olhos suavizada (`plate_k`, sem pálpebra inferior), boca com traço mais grosso (`mouth_r`).

### 8.4 Pipo (continuação, 2026-11-30)
- Sobrancelhas arqueadas e afiladas (`brow_arch`), cós laranja do macacão (`ov_cos`), sem anel de barra da camiseta (`no_hem`), cabelo em mechas grossas com franja de contorno e cachos (`build_hair_pipo2`, `hair_vol=0.85`) e **tênis do Zeca reaproveitado e recolorido** (`tenis_zeca=True`, `out/tenis_zeca.blend`).
- Próxima etapa decidida pelo Tulio: **mudanças visuais da Lupa** em nova sessão; ver `Films\HANDOFF-SESSAO-LUPA.md`.

### 8.5 Lupa nova — etapa 1: rosto, óculos e cabelo (2026-11-30, aguardando opinião do Tulio)
- Pedido do Tulio: Lupa "extremamente parecida" com `Lupa-model-sheet.png`, sem destoar do elenco; analisar parte por parte (rosto/óculos/cabelo → jaleco/cachecol/calça → mãos/sapatos/lupa).
- Nova entrada `CHARS['lupa3']` + `lupa3_extra` em `humans_v2.py` (a `'lupa'` antiga continua intacta e é a fonte do `lupa_v2` aprovado). Prévia: `blender/lupa_preview.py` → `out/lupa_novo.blend` + `out/lupa_novo_*.png`.
- Rosto v3 (íris castanha, sobrancelhas grossas arqueadas, sorriso fechado pequeno, cabeça mais arredondada `head_bevel=0.50`); óculos redondos grandes de aro fino menta com hastes; "?" menta no topo.
- Cabelo: mechas soltas (finas → "tentáculos"; gordas → "almofadas") foram descartadas. Ficou uma **casca única de 'bob'** (`_bob_shell` em `hair_strands.py`): volume que cresce até a orelha e volta para dentro na ponta, gomos em S esculpidos, borda de baixo em gomos, franja diagonal a partir da risca, orelhas cobertas.
- Pontos fracos: pequeno amassado no alto da cabeça (convergência dos gomos), franja ainda sem a "onda" grossa da ficha, cabelo menos volumoso no topo que a ficha.

- **Etapa 1 aprovada pelo Tulio** (rosto, óculos, cabelo).

### 8.6 Lupa nova — etapa 2: jaleco e cachecol (2026-11-30, aguardando opinião)
- Módulo novo `blender/lupa_coat.py` (`build_coat`, `build_scarf`), chamado por `lupa3_extra`. Removidos o "coat_skirt" (efeito body/fralda), o bolso solto e a "gravata" cinza.
- Jaleco: peça única do ombro ao meio da coxa (`coat_hem`, padrão H−0,22), levemente evasê; seção em superelipse empurrada para fora do corpo (sem atravessar); decote em V com borda lisa mostrando a **blusa cinza** (tronco da camisa recolorido); **lapelas** em tiras sobre o peito com recorte; gola atrás; **3 botões**; **bolso no peito** do lado esquerdo dela; **costura nas costas**; fenda na frente abaixo do quadril; **punhos dobrados**. Pesos copiados do corpo (acompanha as pernas na pose).
- Cachecol: 3 voltas onduladas (tubos fechados com onda), caindo um pouco na frente.
- Pontos fracos: lapelas sutis; bolso um pouco "colado" em placa no perfil; punhos lisos; jaleco rígido nos ombros (sem dobras); costas parecem menta só por causa da luz de recorte da cena de prévia.

- **Etapa 2 aprovada pelo Tulio** (jaleco e cachecol).

### 8.7 Lupa nova — etapa 3: mãos, lupa, sapatos e calça (2026-11-30, aguardando opinião)
- Módulo novo `blender/lupa_props.py` (`build_magnifier`, `build_shoes`, `build_trouser_hems`), chamado por `lupa3_extra`; `CHARS['lupa3']` ganhou `hands='fingers'`, `hand_scale=0.95`, `curl_R=1.7` (mão direita mais fechada; `hands_fingers.py` aceita `curl_L`/`curl_R`) e `custom_shoes=True` (`humans_v2.build` pula o sapato padrão).
- **Lupa (objeto):** aro quadrado de cantos bem redondos em menta claro, lente azulada com 2 brilhos, gargalo e anel menta, cabo escuro com ponteira menta; cabo entre o polegar e os dedos da mão direita, lente acima da mão, inclinada para fora e para a frente (mesma ideia da v2, para não quebrar o `GLASS_SCREEN` dos episódios).
- **Sapatos:** blocos de "bolhas" descartados (flutuavam sobre a sola). Agora oxford em peça única varrida da ponta ao calcanhar (fundo reto), sola recortada no contorno, costura da biqueira, abertura do cadarço e 3 cadarços.
- **Calça:** barra reta discreta. Punhos do jaleco medidos pelo braço (não ficam mais "arruela").
- Pontos fracos: mão segura a lupa de lado (na ficha o braço está levantado — isso é pose, não modelo); dedos da mão esquerda finos e pontudos (mesmo módulo de Nena/Pipo); pontinho na ponta do sapato; sola levemente facetada; calça ainda lisa (sem vinco).

- **Etapa 3 aprovada pelo Tulio.**

### 8.8 Lupa nova — teste de pose (2026-11-30)
- Script `blender/lupa_pose_test.py` → `out/lupa_novo_pose.blend` + `out/lupa_novo_pose_*.png`: braço direito levantado como na ficha (ângulos achados por busca: upperarm.R (−30°, 0, 25°), forearm.R (−115°, 0, −15°), hand.R (45°, 0, 15°)).
- **Pegada da lupa mudou para "tocha"** (`mag_grip='torch'`, padrão): o cabo atravessa a mão fechada e a lente fica à frente do polegar. Em repouso a lupa aponta para a frente; com o braço levantado ela fica de pé, de frente para a câmera. A pegada antiga (lente acima da mão, como na v2) virava de cabeça para baixo ao levantar o braço; continua disponível com `mag_grip='side'`.
- **Jaleco não segue mais os ossos do braço** (`_bind_like_body(no_arms=True)`): antes rasgava em "leque" ao levantar o braço.
- Pontos fracos: na vista 3/4 a lente cobre o rosto (braço poderia abrir mais para fora — ajuste de pose); ficam alguns "fios" brancos finos entre a axila e o jaleco, vindos da casca da camisa (`shirt_v2`, código comum a todo o elenco em `humans_v2.skin_body`); ainda sem exportação GLB.

### 8.9 Lupa nova — conserto dos "fios" na axila (2026-11-30)
- Diagnóstico medido no Blender (arestas que esticam da pose de repouso para a pose de braço levantado): os fios vinham do **`shirt_hem`** (anel da barra da camisa no quadril), que pegava peso do braço porque a mão pendurada passa ao lado dele; parte vinha da casca `shirt_v2`.
- Correção, ligada **só na Lupa nova** (`clean_armpit=True` em `CHARS['lupa3']`; os outros personagens não mudam): pontos da camisa longe do eixo do braço (`_far_from_arm`) e a barra não recebem peso dos ossos do braço. Também `no_hem=True` (o anel da barra, medido junto com as mangas longas, ficava largo e saía para fora do jaleco; o jaleco cobre essa barra). Tentativa descartada: forçar a manga a copiar só pontos do braço (abria buracos cinza no jaleco).
- Brilhos da lente "assados" na malha (escala desigual + osso girando entortava).
- Resultado: nenhuma aresta esticada na pose de teste; prévias `out/lupa_novo_pose_*.png`.
- **Aplicada a todo o elenco** (aprovação do Tulio, 2026-11-30): `clean_armpit=True` agora é padrão em `BASE` de `humans_v2.py`; a calça também nunca segue o braço. Teste `blender/cast_armpit_test.py` (braço direito levantado; conta arestas que esticam; salva `out/<nome>_axila.blend` + prévias, sem regravar aprovados):
  - Nico: barra 26 → 0. Zeca (corpo `zeca_v2`): barra 24 → 0. Lupa nova: 0.
  - Vó Nena: barra 34 → 0, calça 15 → 0; restam 28 arestas na camisa (sob o poncho) e o **punho da manga 3/4 vira um anel largo solto** ao levantar o braço (defeito antigo, medido pela casca da manga; mesma correção feita nos punhos do jaleco da Lupa resolveria).
  - Pipo: restam 8 arestas esticadas na manga curta perto do ombro (pequeno rasgo).
  - Tentativa descartada: prender a manga só a pontos do braço (piorou Pipo 8 → 13 e Lupa 0 → 13).
- **Punho da Vó Nena consertado** (2026-11-30): agora medido pelo braço (`_arm_ring` em `humans_v2.py`), não pela casca da manga; acompanha a manga em repouso e com o braço levantado (`out/nena_axila_frente.png`, `out/nena_axila_repouso.png`). O `nena_v3.blend`/GLB exportados não foram regravados.
- **Rasgo do Pipo consertado** (2026-11-30): eram pontos da lateral do tronco, abaixo do fim da manga curta, que pegavam peso do antebraço (o braço do Pipo fica colado ao corpo). Regra nova: abaixo do fim da manga é sempre tronco. Pipo 8 → 0; Lupa, Nico e Zeca continuam 0; Nena 28 → 25 (sob o poncho).
- Também corrigido `knit.py`: o cache das imagens de tricô quebrava ao montar dois personagens no mesmo processo.
- Arquivos aprovados (`*_v2.blend`, `nico_v3.blend`, GLBs) **não foram regravados**; a correção vale para as próximas gerações/exportações.

### 8.10 Lupa nova exportada (2026-11-30)
- `blender/lupa_v3_build.py` → `out/lupa_v3.blend` (repouso, código atual; conferido: nenhuma forma de rosto ligada) → `blender/export_glb.py -- lupa_v3` → **`public/cast3d/lupa_v3.glb` (7,5 MB; 90 malhas; 1 esqueleto; 23 morphs incl. `oh`, `ee`, `cheeks`)**. `lupa_v2.blend`/`lupa_v2.glb` aprovados intactos.
- 1ª exportação deu 19 MB: cabelo (144 mil pontos) e jaleco (68 mil) levavam a suavização da janela; agora `levels=0` na janela/GLB e `render_levels=2` nas renders.
- Conferido reimportando o GLB e renderizando (`blender/glb_check.py -- lupa_v3` → `out/lupa_v3_glb_*.png`): cores, lente, cabelo e roupa ok; altura 0 → 1,83 m (ponta do "?").
- **Ainda não conectado no Remotion** (`src/brand/Cast3D.tsx`, id `lupa_v3`) nem testado em vídeo; `GLASS_SCREEN` (`story3d.ts`) precisará ser remedido, porque a lupa agora é segurada como tocha (em repouso aponta para a frente).

### 8.11 Elenco junto, mãos do Nico e sapatos do Nico e da Vó Nena (2026-11-30)
- Foto de grupo: `blender/elenco_junto.py` → `out/elenco_junto_frente.png`, `_tq.png`, `elenco_junto.blend` (só lê os .blend; zera expressões). Alturas: Zeca 1,95 · Nico 1,81 · Lupa 1,83 (com "?") · Nena 1,37 · Pipo 1,23 · Pixel 0,72 m. O que mais destoa: **Zeca** (rosto de outro estilo, alto e magro demais) e **Pixel** (estilo antigo).
- Pedido do Tulio: mãos no Nico, sapatos no Nico e na Vó Nena.
- **Gerador de sapatos comum** `blender/shoes.py` (`build_shoes(R, P, style)`): peça única varrida + sola recortada; estilos `oxford` (Lupa), `sneaker` (Nico: lona azul-marinho, biqueira/calcanhar e faixa creme, 4 cadarços creme, sola clara — ficha `Nico-model-sheet.png`), `loafer` (Nena: mocassim marrom baixo, costura em U, sem cadarço — ficha `vo-nena.png`). Ativado por `shoe_style` em `CHARS`; `lupa_props.build_shoes` agora usa o mesmo gerador.
- `CHARS['nico']`: `hands='fingers'`, `shoe_style='sneaker'`. `CHARS['nena']`: `shoe_style='loafer'`, `foot=0.92` (sem os sapatos antigos de bolhas + tira + fivela).
- Prévias em arquivos novos: `blender/char_preview.py -- <chave> <saída>` → `out/nico_novo.blend`, `out/nena_novo.blend` (+ `_ficha`, `_maos`, `_sapatos`...). `nico_v3.blend` (aprovado) e `nena_atual`/`nena_v3` não foram regravados.
- Pontos fracos: sola com bordas levemente facetadas; pontinho na ponta do mocassim; mãos do Nico ainda pequenas em relação ao braço; nada exportado em GLB.
- **Aprovado pelo Tulio (2026-12-01):** mãos do Nico, tênis do Nico e mocassim da Vó Nena.

### 8.12 Elenco novo em GLB e no Remotion (2026-12-01, pedido do Tulio)
- **GLB** (nomes novos, nada aprovado regravado):
  - `nico_v4` (5,2 MB);
  - `nena_v4` (6,0 MB);
  - `pipo_v3` (6,4 MB; cabelo reduzido só no GLB, de 366 mil para ~60 mil pontos);
  - `zeca_v3` (2,4 MB);
  - `pixel_v2` (0,5 MB);
  - `lupa_v3` (já existia).
  - Scripts: `cast_build.py`, `export_as.py`, `inspect_blend.py`.
- **Remotion:**
  - `CastId` com os ids novos;
  - visemas de fala (`VISEMES`, `visemesFromText`, `mouthAt`) e trocas automáticas para quem não tem a forma (`MORPH_FALLBACK`);
  - cor do tricô corrigida: no GLB ele saía branco;
  - fichas `Elenco-3D-v3-ficha`, `-translucido`, `-braco`, `Bocas-3D-v3` e `Lupa-Lente-Medida`.
- **Lente da Lupa nova** na cena do ep. 04: com a pose atual ela fica deitada. Com `hand.R [0,0,0]` fica de pé em x 468 · y 848 · 170 px (`lupaStage.ts`). O episódio não foi alterado.
- **Conferido:** corpo translúcido, tricô, braço levantado (mesma pose do Blender) e grade de bocas.
- **Fracos:**
  - bocas E/I com cara de careta;
  - Zeca quase sem mudança de boca;
  - Pixel sem formas de fala;
  - lente de lado na Lupa em repouso;
  - aviso "body_skin is not valid" no Nico e no Zeca (render normal).
- **Ainda não testado:** fala com locução real; vídeo com vários personagens novos juntos.

### 8.13 Bocas E/I refeitas (2026-12-01, pedido do Tulio)
- **Antes:** o `ee` do `face_v3.py` achatava os lábios numa reta e parecia careta.
- **Agora:**
  - estica 1,14× e mantém a curva do sorriso;
  - os lábios se afastam 0,32 e a boca escura abre 0,60;
  - aparecem os dentes de cima.
- **Pipo:** `ee_hole_w=0.62` e `ee_curve=0.55`.
- **Remotion:** E = `ee .8 + openSmall .2`, I = `ee 1`.
- **Reexportados:** `nico_v4`, `nena_v4`, `pipo_v3`, `lupa_v3` (as versões anteriores estão em `_to_delete\glb-ee-antigo-2026-12-01\`). O `lupa_v3` agora usa o sapato do `shoes.py` (mesmo desenho).
- **Comparação:** `blender\out\ee_antes_depois.png`.
- **Não conferido:** o movimento entre as formas.

### 8.14 Teste de fala com voz (2026-12-01)
- **Tempos por palavra:** a voz neural entrega o tempo de cada palavra. `scripts/voice/speech-test.mjs` gera mp3 + `.words.json`.
- **Remotion:**
  - `visemesFromWords` + `mouthAt` sincronizam a boca com a voz;
  - composições `Fala-Teste-PT` e `Fala-Teste-EN` (Nico em close).
- **Vídeos:** `Films\Marca\fala-teste-PT.mp4` e `fala-teste-EN.mp4`.
- **Conferido:** áudio presente; início e palavras nos tempos certos; boca fechando nas pausas.
- **Falta:**
  - o Tulio ouvir e aprovar a sincronia;
  - salvar os tempos por palavra também no `generate-voice.mjs` dos episódios.

### 8.15 Peças que não seguiam o esqueleto + cílios (2026-12-01, retorno do Tulio)
- **Defeito:** narinas "andando" e cílios aparecendo e sumindo na fala.
- **Causa:** bug em `lib.Rig.tube`. A conversão de curva levava junto a peça selecionada anterior, que perdia o Armature.
- **Peças atingidas:** cílios, pálpebras, narina e língua; óculos, cachecol e "?" da Lupa; cadarços; nariz do Pixel e do Zeca.
- **Corrigido:**
  - no `lib.py`;
  - os seis personagens novos foram gerados de novo ou consertados (`bind_fix.py` para Zeca e Pixel) e reexportados;
  - `check_unbound.py` deu 0 peças soltas.
- **Também:**
  - cílios mais finos (`lash_r` 0,0026);
  - o traço do sorriso some nas bocas de fala.
- **Antigos:** os GLB aprovados (`*_v2`, `nena_v3`) não foram mexidos e provavelmente têm o mesmo defeito.

### 8.16 Lábio de cima na fala (2026-12-01, retorno do Tulio)
- **Antes:** com a boca aberta, o lábio de cima ficava em "U" ("côncavo pra cima, estranho").
- **Agora:** faz um arco suave "∩" sobre a abertura (`UPPER_ARCH=0.8`, `UPPER_DROP=0.35` em `face_v3.py`).
- **Reexportados:** Nico, Nena, Lupa e Pipo.
- **Vídeos de teste de fala:** refeitos.
- **Aprovado pelo Tulio (2026-12-01):** lábio de cima em arco na fala ("Ficou bom").

### 8.17 Decisão: Zeca e Pixel ficam como estão (2026-12-01)
- O Tulio decidiu: "Não irei remodelar o Zeca e o Pixel, gostei deles assim."
- Valem as versões `zeca_v3` (do Codex, peças presas) e `pixel_v2` (sem coleira).
- Não propor remodelagem deles de novo, salvo pedido.

### 8.18 Teste de fala do elenco todo (2026-12-01)
- **Composição:** `Fala-Teste-Elenco` (`src\brand\CastSpeechTest.tsx`), grade 3×2 em que cada um fala uma frase em sequência, com a boca sincronizada pelo tempo de cada palavra.
- **Vídeo:** `Films\Marca\fala-teste-elenco.mp4`.
- **Vozes de TESTE** (`node scripts/voice/speech-test.mjs elenco`); só a do Nico é a voz definida do canal:

| Personagem | Voz | Ajuste |
|---|---|---|
| Nico | Antonio | +12% |
| Lupa | Thalita | +8% |
| Vó Nena | Francisca | velocidade −8%, tom −10% (**a inicial**). Versões mais lentas e graves foram testadas (−18%/−22% e −24%/−30%), e o Tulio achou ambas "péssimas" e pior que a inicial. Não envelhecer a voz baixando tom e velocidade. |

- **Regra da Vó Nena (pedido do Tulio, 2026-12-01; no briefing dela em `brand/cast.json` → `voz`):** a idade dela vem do **roteiro**, não do som da voz:
  - pausas e ritmo de quem conta história;
  - expressões de avó, como "ai, meu filho…", "no meu tempo…", "senta aqui, que eu te conto…";
  - no máximo uma expressão por fala, sem caricatura.
| Pipo | Thalita | tom +22% |
| Zeca | Antonio | mais rápido, tom +12% |
| Pixel | Thalita | tom +30%, "Au! Au au!" |

- **Expressão de base enquanto fala:**
  - Nico: sorriso leve;
  - Lupa: sorriso e sobrancelha;
  - Nena: sorriso, bochechas e olhar apertado;
  - Pipo: sobrancelhas altas e olhos abertos;
  - Zeca: o sorriso próprio dele;
  - Pixel: sobrancelhas.
- ~~Pela identidade a Lupa não fala~~: **mudou em 2026-12-02**, ver §8.19.
- **Decisão aberta:** voz definitiva de cada personagem.

### 8.19 Lupa é a head doctor e fala; cenário e teste na maca (2026-12-02)
- **Decisão do Tulio:** "Lupa será nossa head doctor especialista em tudo. Ela que explicará cada etapa dos procedimentos extremamente detalhados."
  - Ela **fala**, em todos os nichos. Atualizados `brand/cast.json` e `brand/identidade.md`.
  - Consequências: roteiro com mais explicação por etapa (cuidar do ritmo nos Shorts); voz definitiva da Lupa ainda a escolher (a de teste é Thalita +8%); a pose do ep. 04 com `GLASS_SCREEN_V3` continua valendo.
- **Tempos por palavra:** `generate-voice.mjs` agora grava `<beat>.words.json` junto de cada mp3 (testado em pasta temporária; os áudios dos episódios não foram regravados).
- **Cenário em GLB:** `public\cast3d\cenario_sala_v1.glb` (12,9 MB) e `cenario_centro_v1.glb` (9,9 MB), exportados dos `kit_sala` e `kit_centro_cirurgico` sem mexer nos `.blend`. Componente `Cenario3D` em `src\brand\CenarioTeste.tsx`; stills `Cenario-Sala-Teste` e `Cenario-Centro-Teste`.
- **Teste na maca** (still `Maca-Teste`, `props {"id": ...}`; Pixel fora por ser cachorro): Nico, Lupa, Vó Nena, Pipo e Zeca deitados de costas, tronco no encosto (`spine` +32°, `head` −16°). Imagens: `blender\out\rm_maca_<nome>.png` e `rm_maca_todos.png`.
  - **Regra (pedido do Tulio, 2026-12-02):** a **cabeça de todos cai sempre no descanso de cabeça**; se sobrar corpo, passam do pé da maca os **pés**, nunca a cabeça. O posicionamento parte da cabeça: `OSSOS` em `CenarioTeste.tsx` guarda, por personagem, a altura do pivô do tronco e a distância dali ao centro da cabeça; o pivô vai para a junta do encosto (ou um pouco acima, para quem é menor) e o tronco sobe o encosto a ~31,6°. Conferido em vista lateral baixa (`out\rm_lado_todos.png`): cabeças no travesseiro, pernas apoiadas; os pés do Zeca passam um pouco do pé da maca.
  - **Zeca:** o skate (preso à mão direita) e suas rodas ficam **escondidos** na maca, porque atravessariam o colchão. O braço dele não atravessa mais.
  - **Pipo:** o balão do modelo fica escondido e entra o `BalaoHelio`: amarrado na grade da maca (lado da câmera, perto da cabeceira), fio esticado para cima e balão que balança de leve, como hélio.
  - Ainda fracos: o balanço do balão só foi visto em 1 quadro.
- **A lupa da Lupa (decisão do Tulio, 2026-12-02):** serve para o **efeito de zoom** no paciente, no procedimento ou nos órgãos, para mostrar com precisão o que será feito. Ou seja, a lente é a transição para o close/corte anatômico. Ela não aparece na maca (a Lupa deitada é só teste).
- **Folga corrigida (2026-12-02):** "é extremamente importante que o corpo fique alinhado à maca, com efeito de conforto". Agora cada personagem tem espessura medida (`perna`, `tronco`, em `OSSOS`) e o **encosto da maca é regulado por personagem** (`encostoPara(id)` e `Cenario3D encosto={graus}`: gira `BackFrame`, `Mattress_Back` e `Pillow` em torno da junta): costas no encosto, pernas no colchão e cabeça no travesseiro ao mesmo tempo. Ângulos: Nico ~19°, Lupa ~27°, Zeca ~13°, Nena e Pipo com o encosto quase deitado. Conferido em vista lateral baixa (`out\rm_lado_todos.png`).
- **Skate do Zeca:** fica **encostado na ponta esquerda do armário branco** (longe da maca e do caminho da Lupa). Verde-petróleo sobre azulejo da mesma cor sumia, por isso o armário. Para isso o `Cast3D` passou a casar os prefixos de `hide`/`only` também com o grupo-pai (peças com 2+ materiais viram grupo no `GLTFLoader`; antes o skate nunca era escondido nem isolado direito). Nomes vêm com `_` no lugar de espaço (`Base_do_truck`).
- **Zeca (decisão do Tulio, 2026-12-02):** jovem extremamente irreverente, **nunca terá expressão séria**; se algum dia tiver, será por algo triste que ele esteja vivendo. Em `brand/cast.json` → `personalidade`. Por isso a boca de sorriso assado deixa de ser defeito: worried/sad/angry alegres são o esperado.
- **Teste de fala na maca** (2026-12-02, com voz): `node scripts/voice/speech-test.mjs maca` gera `public\voice\fala-teste\maca-<nome>.mp3` + `.words.json`; composições `Fala-Maca-<nome>` (`src\brand\FalaMaca.tsx`, close do rosto deitado, legenda com a palavra acesa). Vídeos: `Films\Marca\fala-maca-<nome>.mp4` (6,6 a 8,2 s, 720×720; Nico, Lupa, Vó Nena, Pipo e Zeca). Vozes de TESTE (as mesmas de §8.18; a fala da Lupa é a "doutora Lupa, chefe da equipe"). Conferido: todos têm áudio (volume médio −20 a −24 dB, pico −3,8 a −7,5 dB) e a boca muda de forma ao longo da fala, com a palavra acesa na legenda em sincronia. **Não conferido:** ouvir a naturalidade e se a boca "parece" bater, que só o Tulio pode julgar com som.
  - **APROVADO pelo Tulio (2026-12-02):** a fala na maca (voz de teste + sincronia da boca) está aprovada. Vozes definitivas de Lupa, Vó Nena, Pipo e Zeca seguem em aberto (§10).
- **Teste de expressões em vídeo** (`Films\Marca\expressoes-maca-<nome>.mp4`, 14 s, 720×720, close do rosto deitado): 12 expressões (neutral, happy, laugh, surprised, worried, discomfort, scared, angry, sad, thinking, wink, proud) + uma fala. Composição `Expressoes-Maca` (`src\brand\CenarioTeste.tsx`). Folhas de contato: `blender\out\rm_expr_<nome>.png`.
  - **Sem erro grave.** Observações: (1) **Zeca:** a boca é um sorriso grande assado; worried, sad e angry continuam parecendo alegres (só sobrancelha/olhos mudam); (2) **neutral** de Nico, Lupa, Nena e Pipo já traz um sorriso leve (base do rosto v3); (3) **piscar** cai nos mesmos quadros para todos (`autoBlink` sem `offset`): numa cena com vários, dar um `offset` diferente a cada um; (4) "surprised" parece de olho meio fechado em 1 quadro só porque coincide com o piscar (conferido nos quadros vizinhos); (5) olhos de todos olham "para cima" da câmera, porque estão deitados (esperado).
  - **Não conferido:** a sincronia da fala com áudio (a fala do teste usa só letras, sem voz) e o vídeo inteiro assistido em movimento: só vi quadros.

## 9. Próximos passos (atualizado em 2026-12-01)

**Etapa 1 concluída: elenco.**
- Rosto, mãos, sapatos e roupas do elenco novo foram feitos e aprovados.
- Os seis personagens estão em GLB e no Remotion: `nico_v4`, `lupa_v3`, `nena_v4`, `pipo_v3`, `zeca_v3` e `pixel_v2`.
- A boca sincroniza com a voz e o lábio de cima em arco foi aprovado.
- Zeca e Pixel ficam como estão.
- Detalhes em §8.5–8.18 e no `HANDOFF-SESSAO-ANIMACAO.md`.

**Segunda etapa (sugestão de ordem; decidir com o Tulio):**
1. **Locução dos episódios com tempo por palavra:** o `generate-voice.mjs` deve salvar `.words.json` junto com cada mp3, como faz o `speech-test.mjs`, para a boca sincronizar nos episódios.
2. **Vozes definitivas:** hoje só a do Nico está definida (Antonio). Faltam as dos outros e a decisão sobre se a Lupa fala, já que pela identidade ela não fala. A regra da Vó Nena já está no `cast.json`: a idade vem do roteiro, não do som.
3. **Cenário no Remotion:** exportar o kit (maca, monitor, sala, centro cirúrgico) em GLB e montar a primeira cena de teste com o elenco novo.
4. **Padrão multi-plataforma:** roteiro mestre com tiers, perfis em `platforms.json`, HUD próprio, cartão final, janela circular e volume-alvo.
5. **Refazer o ep. 04 (vesícula)** com o elenco novo e o padrão novo. Para trocar a Lupa, usar `lupa_v3` com `GLASS_SCREEN_V3`/`LUPA_V3_HAND` (`lupaStage.ts`). Só depois partir para episódios novos, via `/novo-video`.
6. **Pendências gerais do `STATE.md`:**
   - revisão médica dos ep. 03 e 04;
   - "Uso de IA";
   - nomes do elenco e registro no INPI;
   - skills `remotion-*` duplicadas.

**Atenção:** os GLB antigos aprovados (`*_v2`, `nena_v3`) provavelmente têm peças que não seguem o esqueleto (§8.15). Nos episódios novos, usar só os ids novos.

## 10. Decisões ainda em aberto
- Nome e estilo do **HUD próprio**, sem copiar o das referências.
- Aplicar a nova qualidade também ao ep. 03, ou só ao 04 e aos novos (recomendação: só 04 e novos).
- ~~Vozes definitivas~~ **DEFINIDAS pelo Tulio (2026-12-02)**, ouvidas lado a lado: Nico = Antonio (+12%); **Lupa = Thalita** (sem ajuste de tom); **Pipo = Thalita** (+10%, tom +22%); **Zeca = Antonio** (+20%, tom +12%); **Vó Nena = Francisca** (−8%, tom −10%). Detalhes em `brand/cast.json` → `voz`. Ajuste fino por episódio é permitido, a voz-base não muda.
- Quais personagens ganham variações de idade e tom de pele primeiro.
- Bordões dos personagens: em `cast.json`, todos estão "A definir".

## 11. Mapa de arquivos importantes

```
Films/
  DEFINICOES-DO-PROJETO.md        <- este arquivo
  Referencias/                    <- 5 Reels do @emtube_ + foto de centro cirúrgico
  Nico-model-sheet.png, Lupa-..., Pipo-..., Zeca-..., vo-nena.png, as-maos.png, Pixel.png  <- fichas de referência dos personagens
  Reels/, Shorts/, Capas/, Marca/ <- vídeos e imagens já renderizados
  my-film/
    STATE.md  CLAUDE.md           <- estado técnico e regras do canal
    brand/identidade.md  brand/cast.json  brand/referencias.md
    config/platforms.json  niches.json  equipe.json
    blender/                      <- scripts do elenco e do kit de cenário
      kit_maca.py kit_monitor.py kit_sala.py kit_centro_cirurgico.py kit_common.py
      face_v3.py hair_strands.py humans_v2.py nico_face_lab.py nico_body_check.py nico_body_close.py
      out/                        <- .blend e imagens de prévia
    _backup_pre_face_v3/          <- cópia do Nico v2 aprovado
    _to_delete/                   <- arquivos temporários movidos (nunca apagar)
    src/ public/cast3d/           <- Remotion e GLB dos personagens
    episodes/                     <- um episódio por pasta
```

**Como rodar uma peça** (PowerShell, na pasta `my-film`):
```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\kit_centro_cirurgico.py
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\nico_face_lab.py
```
