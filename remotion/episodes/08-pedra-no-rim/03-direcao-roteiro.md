# Ep. 08 (pedra no rim): Direção 1 (auditoria de fatos e roteiro)

Data: 2026-12-10 · Diretor: Opus 5.5 · Auditado: `02-roteiro.json` v1 (Haiku, 17 falas) · Fontes reabertas hoje: ver `sources/pedra-no-rim.md`.
Formato: TikTok vertical 1080x1920, só PT. Validador (v2): **0 erros, 0 avisos**, 74 s na conta do validador; ~72 s estimados com as pausas de imagem.

## Veredito: **APROVADO COM AJUSTES (já aplicados no `02-roteiro.json` v2)**

Os fatos do v1 estavam quase todos certos, mas 4 das 7 fontes eram só resumo de busca e uma frase dizia mais do que as fontes. Troquei as fontes fracas por páginas lidas (SBN, MSD, NIDDK, NHS) e corrigi o texto.

---

## 1. Auditoria de fatos

| # | Fato no v1 | O que achei (lido hoje) | Situação |
|---|---|---|---|
| 1 | Pedra se forma no rim e desce pelo ureter | SBN, MSD, NIDDK | **OK** |
| 2 | Trava, a urina não passa direito, dor | MSD (bloqueio faz a urina voltar ao rim), SBN | **OK** |
| 3 | Dor de repente, forte, em ondas de 20 a 60 min | SBN e MSD, com as mesmas palavras | **OK** |
| 4 | "Ela pode irradiar e trazer náusea e vômito" | SBN, MSD | **OK no fato, ruim no texto:** "irradiar" é jargão. Fica "às vezes vem com enjoo e vômito"; a irradiação aparece só na imagem (seta até a virilha) |
| 5 | Algumas pedras nem doem, só aparecem em exame | SBN, MSD, NHS | **OK** |
| 6 | Pedra pequena costuma sair sozinha | SBN (até 80% < 5 mm), MSD, NIDDK, NHS | **OK**, + "pela urina" |
| 7 | "Pedras grandes **geralmente não saem** sozinhas" | MSD diz só que > 5 mm saem **menos**; NHS e NIDDK falam de tratamento para pedras maiores | **Corrigido:** "Se for maior, dá para tratar sem corte grande" |
| 8 | Ondas de choque de fora do corpo | MSD, NHS ("por fora do corpo"), NIDDK (quebra em pedaços que saem na urina) | **OK**, + "quebram a pedra em pedacinhos" |
| 9 | "Ureteroscopia, com um tubo fino e uma câmera" | MSD, NIDDK e NHS: o tubo entra pela uretra, passa pela bexiga e sobe o ureter. A câmera não estava nas páginas lidas | **Melhorado:** "um tubo bem fino sobe pelo próprio caminho da urina até a pedra". É a surpresa de verdade (não tem corte) e não repete a "câmera fina" do Ep. 06 |
| 10 | "Febre, calafrio ou dor forte nas costas pedem atendimento" + "pronto-socorro na hora" | SBN (febre: imagem imediata; pielonefrite obstrutiva grave), NHS (dor forte, febre ou calafrio: ajuda urgente) | **OK, juntei em uma fala:** "Mas febre, calafrio ou dor forte demais pedem atendimento na hora." |
| 11 | (novo) "O rim fica aqui atrás, perto da coluna" | NIDDK e MSD | **Entra**, porque explica a dor "nas costas" e justifica o mecanismo (abrir pelas costas) |

**Fontes da pesquisa que saíram:** BMJ (link de biblioteca belga com login), AMB e HC-UFMG (PDFs não reabertos), Medway (portal de cursinho). Nenhum fato depende delas agora.
**Continua fora:** água por dia, 1 em cada 10 pessoas, bebidas, tansulosina, hidratação, limite em mm, tipo de anestesia de cada tratamento, cirurgia pelas costas.

## 2. Anti-template
O v1 era o mesmo esqueleto do Ep. 07 v1 (ver o 03 da cesárea): "Eu mostro, com a lupa", "Surpresa um/dois/três" falado, "Quase isso, filho. Mas...", Lupa no gancho. No v2:
- O **paciente fala**: o gancho é o Nico com dor (voz Marcio, já aprovada), na sala da casa da Lupa, visitando o Zeca.
- "Surpresa um/dois/três" saiu da fala.
- A Lupa não responde a piada.
- Mecanismo próprio: **escotilha nas costas e o encanamento** (ver `04c-plano-direcao.md`).

## 3. Elenco
Nico é adulto e serve como paciente. Lupa explica, Zeca faz a piada e o CTA. Pixel pode aparecer no sofá (sem fala). Pipo e Nena fora. O v1 chamava o Nico de paciente "sem fala"; agora ele tem 2 falas curtas (80 caracteres).

## 4. Piada (uma só)
v1: "Então a pedrinha tem paciência, igual eu na fila do pão!" O fato é "sai sozinha **com o tempo**", e a piada fala de paciência; funciona pouco e exigiu outra fala da Lupa ("nem toda pedra tem essa paciência").
**Três alternativas (escolha do Tulio):**
1. **Recomendada (no JSON):** `[amused] Sai sozinha? Tipo visita que entende a indireta!` Universal, curta, casa com "sai sozinha", não ri da dor de ninguém. Popup 2D da visita pegando o chapéu.
2. `[amused] Então a pedra é igual a mim no domingo: uma hora ela levanta e vai!` Autoironia do Zeca; um pouco longa.
3. `[amused] Nico, você tá colecionando pedra agora?` Mexe com o amigo (Zeca irreverente), mas ri de quem está com dor: só se o Tulio achar leve.

## 5. Revisão médica necessária (urologista ou nefrologista; bloqueia a publicação, não a voz)
1. "Pedra pequena costuma sair sozinha": confirmar se a frase sem número não leva alguém a esperar demais.
2. "Febre, calafrio ou dor forte demais pedem atendimento na hora": confirmar o gatilho (incluir rim único, gestação, sem urinar?).
3. "Se for maior, dá para tratar sem corte grande": confirmar que litotripsia e ureteroscopia são as opções de primeira linha no Brasil, e que não esconde a cirurgia percutânea.
4. Imagem do ureter "apertando em ondas" atrás da pedra: é ilustração da cólica; confirmar se não ensina algo errado.
5. Fonte brasileira de urologia (SBU) para os tratamentos (hoje: MSD, NIDDK, NHS).

## 6. Roteiro v2 (já no JSON)
| # | Quem | Fala | Texto na tela |
|---|---|---|---|
| 1 | Nico | Ai! Como uma pedrinha tão pequena pode doer tanto? | POR QUE DÓI TANTO? |
| 2 | Lupa | Pode ser pedra no rim. E o rim fica aqui atrás, perto da coluna. | |
| 3 | Lupa | A pedra se forma dentro do rim e pode descer pelo ureter, o tubo da urina. | URETER: O TUBO DA URINA |
| 4 | Lupa | Quando ela trava no caminho, a urina não passa direito, e vem a dor. | |
| 5 | Lupa | Ela chega de repente, forte, e vem em ondas. | A DOR VEM EM ONDAS |
| 6 | Lupa | Cada onda pode durar de 20 a 60 minutos, e às vezes vem com enjoo e vômito. | |
| 7 | Lupa | Já outras são tão pequenas que nem doem, e só aparecem num exame. | |
| 8 | Nico | E a minha, vai ter que operar? | |
| 9 | Lupa | Nem sempre. Pedra pequena costuma sair sozinha, pela urina. | PEDRA PEQUENA COSTUMA SAIR SOZINHA |
| 10 | Zeca | Sai sozinha? Tipo visita que entende a indireta! | |
| 11 | Lupa | Se for maior, dá para tratar sem corte grande. | |
| 12 | Lupa | Ondas de choque, aplicadas por fora do corpo, quebram a pedra em pedacinhos. | ONDAS DE CHOQUE POR FORA |
| 13 | Lupa | Ou um tubo bem fino sobe pelo próprio caminho da urina até a pedra. | URETEROSCOPIA |
| 14 | Lupa | Mas febre, calafrio ou dor forte demais pedem atendimento na hora. | FEBRE + DOR = URGÊNCIA |
| 15 | Zeca | Comente PEDRINHA e mande pra quem já passou por isso! | COMENTE: PEDRINHA |
| 16 | Lupa | Este vídeo não substitui consulta médica. Sutura em Pixel. | (aviso no alto) |

943 caracteres falados (sem marcas). Título sugerido para validar: "Pedra no rim: por que DÓI tanto?" (32 caracteres).
Nota: o fato 7 ("Já outras...") vem logo depois das ondas de dor; o "Já" faz o contraste com "dói tanto" do gancho.

## 7. Respostas do Tulio (2026-12-10)
- Cenário: começa na **casa da Lupa** e vai ao **consultório** em "pergunta-nico" (depois de "só aparecem num exame": o ícone do exame vira a tela na parede). Casa: cenas 1 a 7. Consultório: 8 a 16 (as maquetes continuam como inserções).
- Piada (substitui a da visita): **"Nico, tá colecionando pedra?"** (Zeca), com popup de pote "COLEÇÃO DO NICO".
- Fala ajustada para não repetir "pedra" antes da piada: **"Nem sempre. Quando é pequena, costuma sair sozinha, pela urina."** (tela igual).
- Imagem torta na dor: aprovada. **Pixel não aparece.**
- 927 caracteres falados.
