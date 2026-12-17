# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 14, transplante de rim)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O tema é forte e o gancho é bom, mas o roteiro original tinha três problemas: (1) falava de "o rim velho" no singular, quando a pessoa tem dois rins e os dois ficam; (2) a Lupa dizia "A lupa mostra os vasos", falando dela mesma na 3ª pessoa; (3) o beat `resumo` repetia `velho` e `lugar` quase palavra por palavra, e `internacao` repetia a ressalva do `mas` ("muda de um lugar para outro" / "muda de um caso para outro"). A troca do resumo por "três rins no corpo" dá ao episódio um clímax próprio que nenhum outro tem e responde ao gancho na imagem. Duração caiu de 68 s para 60 s. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
- **S1** URMC (Rochester), aberta: "donated kidney is placed in your lower abdomen"; "own kidneys are usually left in place"; 3 a 4 h; internação de 4 a 7 dias.
- **S2** UCSF Health, aberta: "placed in your pelvis rather than the usual location in the back"; "Your own kidneys will not be removed"; 2 a 4 h; artéria e veia ligadas a "two blood vessels in the pelvis"; ureter pela incisão na bexiga.
- **S3** Cedars-Sinai, aberta: "lower belly on the front side of the body"; "usually left in place"; artéria e veia renais costuradas na artéria e veia ilíacas externas; ureter ligado à bexiga; "several days in the hospital". Não fala de gelo nem de duração.
- **S4** BAUS (sociedade médica): o PDF deu timeout de novo. **Sai como base de fato**; fica só como referência.
- **S5** JOMI (caso único): não reaberto; deixa de ser necessário (S3 e S8 cobrem os vasos).
- **S6** Hosgood et al., *Transplantation* 2021, aberta: "flushed with cold preservation solution at approximately 4 °C" e "stored in solution on ice until transplanted"; armazenamento frio é o padrão há 50 anos e o principal para doador vivo, mas **está ficando menos comum para alguns doadores falecidos** (máquina de perfusão). Por isso a fala do gelo leva "costuma".
- **S7** NICE TA165: só resumo (403). **Sai**; substituída por S8 e S9.
- **S8 (nova)** St George's University Hospitals NHS FT (hospital universitário, Londres), livreto "Kidney Transplantation", 68 p., https://www.stgeorges.nhs.uk/wp-content/uploads/2025/05/RTS_KTG.pdf (texto extraído do PDF): rim "placed in the lower abdomen on either the right or left side at the front"; "usually connected to the blood vessels supplying the leg"; "usually no need to remove your own kidneys"; três ligações (artéria, veia, ureter na bexiga); operação de "about two to three hours"; "the length of time that the kidney is stored in ice"; internação "from four days to several weeks".
- **S9 (nova)** Guy's and St Thomas' NHS FT (hospital universitário, Londres), "Warm blood flow kidney transplantation (EVNP)", https://guysandstthomas.nhs.uk/health-information/warm-blood-flow-kidney-transplantation-or-evnp: o sangue é retirado "using a cold liquid", o rim fica "in a box of ice" até o transplante; é "the standard procedure used in most transplant centres around the world".

S8 e S9 foram acrescentadas em `sources/transplante-rim.md`.

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | Os rins antigos continuam no corpo | S1, S2, S3, S8 | **Corrigido**: plural ("os antigos") |
| nome | O rim novo vem de um doador | S1, S3, S8 | OK |
| velho | Na maioria das vezes, os rins doentes ficam | S1, S3, S8 ("usually"); S2 ("will not be removed") | **Corrigido**: plural |
| lugar | Parte de baixo da barriga, na frente, perto da bacia | S1, S3 ("front side"), S8 ("at the front"), S2 (pelve) | **Corrigido**: entrou "na frente"; EN "near the pelvis" virou "near the hip bone" (a parte de baixo da barriga já é a pelve; a frase antiga soava redundante) |
| caixa | Espera no gelo, numa solução fria | S6, S9, S8 | **Corrigido**: "fica guardado ... até a hora de ser usado" → "costuma esperar" (há máquina de perfusão em parte dos casos, S6, S9) |
| vasos | Artéria e veia ligadas aos vasos que levam sangue para a perna | S8 (vasos da perna), S3 (ilíacas externas), S2 | **Corrigido**: tirou "A lupa mostra" e entrou o fato concreto e surpreendente da perna |
| ureter | Ureter costurado na bexiga | S2, S3, S8 | OK |
| tempo | De duas a quatro horas | S2 (2 a 4), S1 (3 a 4), S8 (2 a 3) | OK: a faixa cobre as três |
| internacao | Alguns dias | S1 (4 a 7), S3 (vários dias) × S8 (4 dias a várias semanas) | **Cortado**: "alguns dias" é falso para parte dos pacientes (S8) e repetia a ressalva do `mas` |
| tres-rins (novo) | Em geral, a pessoa fica com três rins no corpo | consequência direta de S1, S3, S8 (os dois ficam) + o novo | **Novo** |
| mas | Detalhes mudam; a equipe explica | regra do canal; S8 (lado direito ou esquerdo) | **Corrigido**: "o caminho" era vago; "seu hospital" virou "a equipe" |
| cta, fecho | Convite e aviso | regra do canal | CTA reescrito (ver abaixo) |

Nenhum país, lei, fila, lista de espera, preço, taxa, remédio ou lado do corpo aparece. Conforme `brand/ressalvas-versoes-em-ingles.md`.

## Mudanças no `02-roteiro.json` (antes → depois)
Cópia do original: `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep14-02-roteiro.antes.json`.

1. **gancho**: "se o velho continua dentro de você?" → "se os antigos continuam dentro de você?"; EN "if the old one is still inside you?" → "if your old ones stay inside you?". Cena: a caixa térmica fechada entra na capa (planta a curiosidade do beat `caixa`).
2. **nome**: texto igual. A cena era idêntica à do `velho`; agora a Lupa bate na tampa da caixa térmica (`lupa-explica`).
3. **velho**: "o rim doente fica onde está" → "os rins doentes ficam onde estão"; EN "the diseased kidney stays where it is" → "the diseased kidneys stay where they are". Cena: lente nas costas, rins no alto perto da coluna (coerência com o Ep. 08, que mostrou o rim atrás).
4. **lugar**: "Então o rim novo entra na parte de baixo da barriga, perto da bacia." → "Então o rim novo vai para a parte de baixo da barriga, na frente, perto da bacia."; EN "goes into the lower belly, near the pelvis" → "goes into the lower belly, at the front, near the hip bone". Cena: saiu "do lado oposto ao rim velho" (não faz sentido com dois rins, e lado não entra).
5. **caixa**: "Antes, ele fica guardado no gelo, numa solução fria, até a hora de ser usado." → "Antes, ele costuma esperar no gelo, numa solução fria."; EN "Before that, it's kept on ice in a cold solution, until it's needed." → "Before that, it usually waits on ice, in a cold solution."
6. **vasos**: "A lupa mostra os vasos da pelve. A artéria e a veia do rim novo são ligadas a eles." → "Ali passam os vasos que levam sangue para a perna. A artéria e a veia do rim novo são ligadas a eles."; EN "Lupa shows the pelvic vessels. ... get connected to them." → "Right there run the blood vessels to the leg. The new kidney's artery and vein are joined to them." Callout "VASOS DA PELVE / PELVIC VESSELS" → "VASOS DA PERNA / VESSELS TO THE LEG". Cena `vasos-pelve` → `vasos-perna`.
7. **internacao**: cortado.
8. **resumo** ("Então o rim velho fica no seu lugar, e o novo ganha um cantinho próprio, embaixo.") → cortado e substituído por **tres-rins**: "Ou seja: em geral, a pessoa fica com três rins no corpo." EN "In other words, most people end up with three kidneys." Callout "TRÊS RINS / THREE KIDNEYS". Cena nova `tres-rins` (contornos acendem 1, 2, 3). Entra depois de `tempo`, como clímax antes da ressalva.
9. **mas**: "Mas o caminho pode mudar de um caso para outro. O seu hospital explica o plano." → "Mas os detalhes mudam de um caso para outro, e a equipe explica o plano."; EN "But the route can change from case to case. Your hospital explains the plan." → "But the details vary from case to case, and the team explains the plan." Cena: saiu o calendário (cortado).
10. **cta**: "Comenta CAIXA e manda pra quem nunca imaginou isso!" → "Comenta TRÊS e manda pra quem nunca imaginou isso!"; EN "Comment COOLER ..." → "Comment THREE ...". Callout "COMENTE: TRÊS / COMMENT: THREE". A palavra agora resume a surpresa do episódio. Cena: três rins ao fundo.
11. **cenasNovas**: saiu `dias-internado`; entrou `tres-rins`; `vasos-pelve` → `vasos-perna`; `corpo-transparente` e `rim-novo-baixo` com posição anatômica explícita.
12. **_nota**: registra a revisão.

## Checagens do portão
- **Gancho**: pergunta em 2ª pessoa no beat 0, capa no quadro 0. Forte (paradoxo: o órgão novo entra, os velhos não saem). Respondido na imagem duas vezes: trajeto menta (`lugar`) e três contornos (`tres-rins`). OK.
- **Curva**: pergunta → nome → os velhos ficam → para onde vai o novo (revelação) → de onde vem (gelo) → como liga (vasos, ureter) → duração → três rins (clímax) → ressalva → CTA → aviso. OK.
- **Sem repetição** em falas seguidas: conferido ("costuma" em `caixa` e `tempo` não são vizinhos; "Então" ficou só em `lugar`). OK.
- **Sem país/lei/preço/fila**: OK. "Doador" sem dizer vivo ou falecido nem regra de doação.
- **Inglês natural**: conferido frase a frase; "Lupa shows" (3ª pessoa da própria narradora) e "stays a few days in hospital" saíram.
- **Sem sangue**: rim em cor neutra, vasos em menta de diagrama, sem incisão aberta. OK.
- **Personagens**: Nico (adulto) combina; transplante de rim é feito também em crianças, mas o corpo translúcido com órgão interno pede o "você" adulto do canal. Lupa narra; Zeca só no CTA. Pipo fora. OK.
- **Ideias visuais diferentes entre si**: corpo translúcido, caixa térmica com gelo, vasos descendo para a perna, ureter na bexiga, relógio, contador 1-2-3. Nenhuma se repete. Diferente do Ep. 13 (mapa de luzes, linha do tempo acordado/dormindo) e do Ep. 08 (rim atrás, pedra, ondas de choque). O relógio 2D é o único recurso parecido com a linha do tempo do Ep. 13; a decupagem deve dar a ele outra forma (mostrador analógico, não barra).
- **Anti-template**: o clímax "três rins" é exclusivo deste episódio. OK.
- **Validador** (`--platform youtube-shorts`): 0 erros, 2 avisos: duração 60 s (no limite da faixa ideal) e `vasos` com 7,1 s. Dividir `vasos` em 2 planos na decupagem (1: os vasos descendo para a perna; 2: artéria e veia do rim novo encostando).

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 853 + EN 891 = 1.744.
- Depois: **PT 755 + EN 778 = 1.533**.

## Pendências para o Tulio
1. Paciente Nico (proposto e aprovado aqui) ou Vó Nena.
2. CTA "TRÊS / THREE" no lugar de "CAIXA / COOLER". Confirmar.
3. A fala "em geral, a pessoa fica com três rins" é dedução direta das fontes (os dois ficam + o novo), não uma frase literal de uma delas. Está correta, mas vale um ok de nefrologista ou cirurgião de transplante antes de publicar.
4. Nenhuma fonte brasileira (ABTO, SBN, HC-FMUSP) foi aberta; as bases agora são três hospitais universitários dos EUA e dois do Reino Unido, mais uma revisão por pares.
5. Os callouts listados em `01-pesquisa.md` ficaram desatualizados (saíram "VASOS DA PELVE", "COMENTE: CAIXA"); o JSON é a versão que vale.
