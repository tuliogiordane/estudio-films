# Direção 1: auditoria de fatos e aprovação do roteiro (ep. 04, vesícula)
Data: 2026-11-23 · Plataforma: youtube-shorts · Só PT renderizado (EN fica no roteiro) · Arquivos: `01-pesquisa.md`, `02-roteiro.json`, `sources/vesicula.md`

## Veredito atual: APROVADO (reauditoria da 2ª volta, no fim deste arquivo)
O texto abaixo, até "Reauditoria", é o registro da 1ª volta.

## Veredito da 1ª volta: REPROVADO
Há dois motivos, e as duas correções são rápidas:
1. **O gancho e o título são falsos para o público brasileiro.** "Quase toda vesícula sai sem abrir a barriga" e o título "Tiram a vesícula de barriga aberta? NÃO" valem para os EUA: o NIDDK diz que "almost all surgeons" operam por laparoscopia. No SUS, porém, só **41,5%** das colecistectomias foram por vídeo em 2019. Em 2019, 58,5% ainda foram abertas, e 66,9% nas urgências (Olijnyk et al., *Rev Col Bras Cir* 2022, ver abaixo). Como o vídeo renderizado é em PT, a primeira frase seria desmentida por boa parte de quem assiste.
2. **Três fatos têm só uma fonte lida:** o ritual das "duas estruturas", os clipes e "viver normalmente sem a vesícula". O primeiro é a revelação central do episódio. A regra é "fato sem 2 fontes não passa".

O roteiro não foi editado. As correções estão listadas no fim. Depois delas, o roteiro volta para uma conferência rápida (não precisa de nova auditoria completa).

## Fontes que eu abri nesta auditoria (2026-11-23)
| Fonte | Status | O que confirma / desmente |
|---|---|---|
| NIDDK Treatment | lida | Cirurgia é o "usual treatment". "Almost all surgeons... laparoscopy". "Not an essential organ... live normally". A complicação mais comum é a lesão da via biliar. Pedras **sem sintoma**: "probably don't need treatment". **Não** cita CO2, cortes nem clipes |
| MedlinePlus 000117 | lida | De 1 a 4 cortes pequenos. Laparoscópio. Ombro dói pelo "gas still left in your belly" e melhora em "several days to a week". **Não** cita CO2 (enchimento), câmera, clipes nem vida sem vesícula. Na pesquisa, ela aparece como 2ª fonte de fatos que ela não sustenta |
| MedlinePlus 000273 | lida | A dor fica no "**middle to right upper** abdomen". Laparoscópica é a "most commonly used". Esvaziamento ruim da vesícula é fator de risco |
| FACS Bulletin mai/2025 | lida | Lesão de via biliar ≈ 3 por 1.000 (laparoscópica). "Two (and only two) structures". Pausa antes de clipar/cortar. Os nomes "ducto cístico e artéria cística" só aparecem de forma implícita |
| Yang et al., Sci Rep 2021 | lida | Pneumoperitônio com CO2. Gás residual irrita o nervo frênico. Dor no ombro em até ~50% (34,1% nesta coorte) |
| NHS Worcestershire (leaflet) | **lida agora** (antes era só resumo) | "Carbon dioxide gas may be used to inflate the abdomen, providing space for the surgeon to work". Laparoscópio "with a camera". A vesícula sai "through one of the incisions". Lesão de via biliar "less than 0.5%". **Não diz** "you can live normally": fala em mudança do hábito intestinal e síndrome pós-colecistectomia |
| **Olijnyk JG et al., Rev Col Bras Cir 2022;49:e20223180** ("Cohort cholecystectomies in the Brazilian public system: is access to laparoscopy universal after three decades?"), https://scielo.br/j/rcbc/a/VQ4m5HFKP8v7JWvDM6c3P8K/abstract/?lang=en | resumo lido | Taxa de laparoscópica no SUS de **41,5% em 2019** (24,7% em 2012), sem queda no número absoluto de abertas. Nos hospitais universitários, 91,96%. **Primeira fonte brasileira (revista do CBC); entra em `sources/vesicula.md`** |

As páginas que falharam nesta auditoria foram StatPearls NBK448145 (verificação de navegador), nhs.uk (sem texto) e Cleveland Clinic e Gloucestershire (404). Elas **não** entram como prova. O limite de busca na web acabou antes de achar a 2ª fonte dos itens fracos, e isso fica para a correção.

## Auditoria beat a beat
| Beat | Afirmação | Fontes lidas | Decisão |
|---|---|---|---|
| hook | "quase toda vesícula sai sem abrir a barriga" | NIDDK (EUA) × Rev Col Bras Cir (SUS 41,5%) | **Corrigir.** Falso no Brasil. Tirar "quase toda". O callout PT "SEM ABRIR A BARRIGA" não equivale ao EN "NO BIG CUT" |
| stones | bile se acumula na vesícula; pedrinhas se formam nela | NIDDK + MedlinePlus 000273 | OK. Opcional: "A vesícula guarda a bile…" soa como função normal, não como doença |
| pain | dor "no meio ou no lado direito da barriga" | MedlinePlus 000273 + NIDDK | **Corrigir:** a fonte diz parte **de cima** (meio a direita, alto). Falta "de cima" em PT e EN |
| treatment | "O tratamento mais usado é tirar a vesícula, quase sempre por videolaparoscopia" | NIDDK + MedlinePlus 000273 | **Corrigir.** (a) "quase sempre" é falso no SUS (ver hook); (b) falta "quando dá sintoma": o NIDDK diz que pedra sem sintoma em geral não precisa de tratamento. Como está, o texto empurra para cirurgia quem tem pedra e não sente nada (risco de saúde do nicho) |
| gas | barriga enchida com CO2; cria espaço para a câmera | Yang 2021 + NHS Worcestershire (agora lida) | **OK** (deixou de ser fraco). Corrigir só a tabela da pesquisa: MedlinePlus 000117 não fala do enchimento |
| lupa | só duas estruturas ligam a vesícula; conferir antes de prender | FACS (lida). SAGES 2020 e Strasberg 2010 só em resumo | **Fraco, bloqueante.** É a revelação central e precisa de uma 2ª fonte **lida** (texto completo da diretriz SAGES/multissociedades, Strasberg & Brunt 2010 ou StatPearls). Texto: "A Lupa confere" põe a guia como quem opera. Prefira "a equipe confere" com a Lupa mostrando (o cast diz que ela não simula médico) |
| clip | clipes fecham as duas passagens; vesícula retirada do corpo | FACS (clipar antes de cortar). NHS Worcestershire (sai por um dos cortes) | Retirada: **OK**. Clipes: **fraco**, porque o NIDDK (dado como 2ª fonte) não fala em clipe, como conferi. Falta uma 2ª fonte lida |
| risk | via da bile lesada em ~3 a cada 1.000 | FACS (~3/1.000) + NHS Worcestershire (<0,5%, compatível) + NIDDK (é a complicação mais comum) | **OK.** Sugestão de clareza: dizer que o risco é **confundir** os tubos com a via principal, o que liga este beat ao da Lupa |
| shoulder | muita gente sente dor no ombro; gás que sobrou | MedlinePlus 000117 + Yang 2021 | **OK.** A cena tem erro de mecanismo (ver Cenas) |
| comment | dá para viver normalmente sem vesícula + CTA | NIDDK (lida). NHS Worcestershire **não** diz isso | **Fraco.** A 2ª fonte do Haiku vinha de um resumo errado. Achar uma 2ª fonte lida ou suavizar ("a maioria vive normalmente", mantendo o NIDDK + 2ª fonte). O NHS e o MedlinePlus citam alteração intestinal temporária |
| share | envio + aviso de saúde | política | Aviso OK. **Texto idêntico ao do ep. 03**: reescrever (ver Anti-template) |

### Fatos fora do roteiro (confirmei que não entraram)
Taxa de conversão para aberta, dias de recuperação, número fixo de cortes, mm dos cortes, pressão do gás e tipo de clipe. Está correto.

## Formato, plataforma e regras
- **Duração de 62 s** (validador: 1 aviso). Meta de ≤ 60 s. Para encurtar: tirar "Só então elas são presas." do beat `lupa`, porque o beat `clip` já diz isso.
- Gancho no beat 0. CTA só nos 2 últimos beats. PT/EN equivalentes, exceto o callout do hook e os beats `pain`/`treatment` (corrigir nos dois idiomas).
- **Título** "Tiram a vesícula de barriga aberta? NÃO": **trocar** (mesmo problema do hook no Brasil). Sugestão: **"Vesícula tirada por FURINHOS na barriga"** (38 caracteres, 1 palavra em maiúscula).
- Riscos do nicho (`niches.json`): sem pessoa real (só Nico, Lupa, As Mãos). Sem sangue nas descrições. Aviso "não substitui consulta" presente. Fontes em `sources/`. OK.
- CLAUDE.md / identidade:
  - **Cor da vesícula** em "verde-menta clara" choca com o acento menta `#5fe3b5`, que guia o olhar, e com a regra de "cores naturais de tecido". Usar verde-oliva/bile, separado do acento.
  - **Pulso de luz único:** já existe em `two-tubes-window`. Em `gas-shoulder`, o "contorno que pulsa" não pode ser um 2º pulso de luz. Usar brilho suave e contínuo.
  - **Pergunta em 3 s com a imagem que a provoca:** o beat `hook` usa a cena `react` (Nico). Mostrar junto a barriga/vesícula (ou um corte grande × furinhos) para a pergunta ter imagem.
  - **Marco anatômico ao mudar de escala:** manter o fígado visível de `pear-stalk-cut` até `clip-lift-out`.

## Cenas (correções de precisão)
- `two-tubes-window`: "um tubo fino e um tubo menor" é vago. As duas estruturas são o **ducto cístico** (bile) e a **artéria cística**, que devem ter cores distintas. A **via biliar principal** deve ficar visível e translúcida ao lado, senão o beat `risk` não tem imagem. A visão crítica inclui o terço inferior da vesícula **solto do fígado**: mostrar isso antes do pulso.
- `gas-shoulder`: o gás **não** vai até o ombro. Ele fica sob o diafragma e irrita o nervo frênico, e a dor é **referida** no ombro (Yang 2021). Mostrar a nuvem sob o diafragma e uma linha fina (nervo) acendendo até o ombro.
- `clip-lift-out`: a ordem é clipar → cortar entre os clipes → soltar a vesícula do fígado → sair por um dos cortes. Pode simplificar, mas não inverter. Sem som de corte (CLAUDE.md).
- `pear-stalk-cut`: a vesícula deve ficar na cor natural (ver acima). As pedrinhas cinza podem ficar (estilizadas).

## Anti-template (comparação com 03-stent)
- **O que é próprio:** a tenda de gás (espaço criado por CO2), a janela das "duas e só duas estruturas" com pausa antes de clipar e o ombro que dói por gás. São seis cenas novas, nenhuma reaproveitada do stent. O mecanismo de revelação é outro: no stent, o acesso é distante do órgão (pulso → coração); aqui, o espaço é criado dentro da barriga e há uma checagem de identidade antes do corte. **Passa no mecanismo.**
- **O que repete (corrigir):**
  1. O beat `share` é **palavra por palavra** igual ao do ep. 03 ("Manda pra quem precisa ver. Isto não substitui consulta médica."). A Direção do ep. 03 já pediu variação.
  2. O hook abre de novo com "Você sabia que…" (ep. 03 também). Variar a fórmula.
  3. O beat `comment` repete a estrutura "E aí, … comenta uma palavra". Aceitável como marca, desde que o resto mude.
  4. "A Lupa confere:" espelha "A Lupa mostra:" do ep. 03. A Lupa como transição é marca, mas a frase pode ser outra.
- O esqueleto (reação do Nico → corte → Lupa → Mãos → "mas" → consultório/CTA) é o mesmo. Isso só é aceitável porque cena, pergunta e lição mudam. Nos próximos episódios, convém mudar a posição do "mas" ou da Lupa.

## Lista objetiva de correções (para o Haiku; não editei o roteiro)
1. **hook** – Trocar a afirmação universal. Sugestão PT: "Você sabia que dá pra tirar a vesícula por furinhos na barriga?". EN: "Did you know a gallbladder can come out through tiny cuts?". Callout PT/EN equivalente: "POR FURINHOS" / "TINY CUTS". Variar a abertura em relação ao ep. 03, se possível (ex.: "Dá pra tirar um órgão por furinhos?").
2. **pain** – PT: "…a dor aparece na parte de cima da barriga, no meio ou à direita." EN: "…pain shows up in the upper belly, middle or right."
3. **treatment** – PT: "Quando as pedras dão sintoma, o tratamento usual é tirar a vesícula, muitas vezes por vídeo." EN: "When stones cause symptoms, the usual fix is removing the gallbladder, often by laparoscopy." Manter o callout VIDEOLAPAROSCOPIA.
4. **lupa** – Achar e **ler** uma 2ª fonte para "duas e só duas estruturas / pausa antes de clipar" (SAGES 2020 completa, Strasberg & Brunt 2010 ou StatPearls). Trocar o sujeito para a equipe: "A equipe confere: só duas estruturas chegam à vesícula." Tirar "Só então elas são presas." (isso também resolve a duração).
5. **clip** – Achar e **ler** uma 2ª fonte para os clipes. Corrigir na pesquisa: o NIDDK não fala em clipe.
6. **risk** – (opcional) "Mas há risco: confundir os tubos e lesar a via da bile, em cerca de 3 a cada 1.000." Conferir o limite de duração.
7. **comment** – Achar uma 2ª fonte **lida** para "viver normalmente sem vesícula" ou suavizar para "a maioria vive bem sem ela". Corrigir `sources/vesicula.md`: o NHS Worcestershire não diz isso.
8. **share** – Reescrever, diferente do ep. 03, mantendo o aviso. Ex.: "Manda pra quem vai operar. Isto não substitui consulta médica." / "Send it to someone facing surgery. This doesn't replace a doctor's visit."
9. **Título** – Trocar por algo como "Vesícula tirada por FURINHOS na barriga".
10. **Duração** – Ficar em ≤ 60 s. Rodar de novo `node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/04-vesicula/02-roteiro.json --title "<novo>"`.
11. **Cenas** – Aplicar as correções de precisão acima: vesícula em cor natural; via biliar principal visível; terço inferior solto do fígado; dor no ombro referida pelo nervo, sem gás no ombro; um único pulso de luz.
12. **Pesquisa/fontes** – Corrigir a tabela de `01-pesquisa.md`: o MedlinePlus 000117 não cita o enchimento com CO2. O NHS Worcestershire agora conta como lido para CO2, retirada pelo corte e lesão <0,5%. Incluir Olijnyk et al. 2022 (Rev Col Bras Cir) em `sources/vesicula.md`. Isso cobre em parte a lacuna de fonte brasileira, com dado epidemiológico e não diretriz técnica.

## Precisa de revisão humana (cirurgião geral) antes de publicar
1. Se "por furinhos" e "por vídeo" soam bem para quem vai operar pelo SUS, onde a aberta ainda é maioria.
2. Se a simplificação visual da visão crítica de segurança (duas estruturas + fígado) está correta.
3. O tom de "viver normalmente", dado o relato de alteração intestinal no pós-operatório.
4. Se há diretriz ou material do CBC/SBCD para paciente que possa substituir as fontes dos EUA/Reino Unido.

---

# Reauditoria (Portão 1, 2ª volta) · 2026-11-23

## Veredito: APROVADO
O roteiro (`02-roteiro.json`, revisão 2) pode seguir para a decupagem. Conferi os arquivos diretamente, sem usar o relatório do Haiku como base. As 12 correções foram aplicadas no roteiro. As fontes novas que abri sustentam as frases do roteiro. Sobram **3 ajustes de documentação** (fontes e pesquisa, não o roteiro). Eles não bloqueiam a decupagem, mas precisam ser feitos antes de publicar (ver "Ajustes restantes"). O mais sério: uma citação da Cleveland Clinic foi posta entre aspas, mas não existe na página.

Validador: `node scripts/publish/validate.mjs --platform youtube-shorts --narration episodes/04-vesicula/02-roteiro.json --title "Vesícula pode sair por FURINHOS na barriga"` deu **0 erros e 0 avisos**. Duração de 58 s, gancho no beat 0 (pergunta), CTA só nos 2 últimos beats e título com 42 caracteres.

## Correção por correção
| # | Pedido | Estado no arquivo | Resultado |
|---|---|---|---|
| 1 | Gancho sem afirmação universal, com callout equivalente e abertura diferente do ep. 03 | "Dá para tirar a vesícula por furinhos na barriga?" / "Can a gallbladder come out through tiny holes in the belly?". Callout "POR FURINHOS" / "TINY HOLES". Sem "Você sabia". A cena nova `belly-holes` (corte grande × furinhos) dá imagem à pergunta nos 3 s | **OK** |
| 2 | Dor "em cima" da barriga | PT "em cima da barriga, no meio ou à direita". EN "upper belly, middle or right" | **OK** (MedlinePlus 000273, "middle to right upper") |
| 3 | Tratamento só com sintoma; "muitas vezes" | "Quando as pedras dão sintoma, o tratamento usual é tirar a vesícula, muitas vezes por vídeo." EN equivalente | **OK** |
| 4 | Lupa: 2ª fonte lida, sujeito "a equipe", cortar "Só então elas são presas" | "A equipe confere: só duas estruturas chegam à vesícula." A frase foi cortada. Fontes: Gupta 2023 e Sebastian 2020, que abri | **OK** |
| 5 | Clipes: 2ª fonte lida; tirar o NIDDK como fonte de clipe | FACS + Gupta 2023 ("The cystic duct and artery are clipped and divided") + Cochrane 2022. O NIDDK saiu dessa linha | **OK** |
| 6 | (opcional) Risco como "confundir os tubos" | Não aplicado. A ligação visual fica com a cena `two-tubes-window`, que agora mostra a via biliar principal | Aceito (era opcional) |
| 7 | "Viver normalmente": 2ª fonte lida ou suavizar; corrigir NHS | O texto passou a ser "Em geral, dá para viver normalmente sem ela". O NHS foi retirado como fonte disso. Cleveland Clinic entrou como 2ª fonte | **OK no roteiro.** A citação está errada na documentação (ver Ajuste A) |
| 8 | `share` diferente do ep. 03 | "Manda pra quem vai operar. Isto não substitui consulta médica." Aviso mantido | **OK** |
| 9 | Título | "Vesícula pode sair por FURINHOS na barriga" (42 caracteres, 1 palavra em maiúscula). Não afirma que é a maioria | **OK** |
| 10 | ≤ 60 s | 58 s | **OK** |
| 11 | Cenas | Vesícula verde-oliva, separada do menta. Via biliar principal translúcida. Terço inferior solto antes do pulso. Ducto e artéria em cores distintas. Ordem clipar → cortar → soltar → retirar. Sem som de corte. Dor referida pelo nervo frênico, com brilho contínuo e um único pulso (em `two-tubes-window`). Fígado como marco de `pear-stalk-cut` a `clip-lift-out` | **OK** |
| 12 | Pesquisa e fontes | MedlinePlus 000117 não aparece mais como fonte do CO2. NHS Worcestershire registrado como lido. Olijnyk 2022 incluído | **OK**, com pequenos erros de atribuição (Ajuste C) |

## Fontes novas: o que abri hoje
| Fonte | Aberta? | Sustenta | Observação |
|---|---|---|---|
| Gupta V., *Ann Hepatobiliary Pancreat Surg* 2023;27(2):201-210 (Europe PMC, texto completo) | sim | "only two tubular structures (cystic duct and cystic artery)". "time-out is adopted before proceeding with clipping and division". "The cystic duct and artery are clipped and divided" | Sustenta os beats `lupa` e `clip` |
| Sebastian M et al., *World J Surg* 2020 (Europe PMC, texto completo) | sim | "Two and only two structures should be seen entering the gallbladder" (critério III da visão crítica). Fotos "before clipping and cutting" | Sustenta o beat `lupa` |
| Cochrane CD006807 (2022), resumo para leigos | sim | 3 ensaios, 255 pacientes. Clipes metálicos são o método tradicional de fechar o ducto cístico. "We are unable to determine the benefits and harms…" | Sustenta que existem clipes, **não** que são melhores. O roteiro não diz que são |
| Cleveland Clinic, 2024-12-06 (Christine Lee, MD) | sim | A vesícula "is not an organ that's necessary for life". O corpo "can typically adjust to life without" ela. "a luxury, not a necessity". A diarreia é o efeito mais comum | Sustenta "em geral, dá para viver normalmente" junto com o NIDDK ("live normally"). **Mas a frase "people can generally live normally without one", citada entre aspas em `sources/vesicula.md`, não está na página.** Procurei "normal", "normally" e "generally" e nenhuma aparece |
| NHS Worcestershire (leaflet) | sim | "Carbon dioxide gas may be used to inflate the abdomen…". Laparoscópio "with a camera". Vesícula "removed… through one of the incisions". Lesão de via biliar "less than 0.5%". Mudança do hábito intestinal | Confere com o registro. Não fala da dor no ombro (o registro também não diz que fala) |
| Olijnyk JG et al., *Rev Col Bras Cir* 2022;49:e20223180 (SciELO, resumo **e texto completo**) | sim | 41,5% de laparoscópica no SUS em 2019 (24,7% em 2012). Aberta = 58,5% em 2019 e 66,9% nas emergências. Hospitais universitários com 91,96% | Os números de 2012, 58,5% e 66,9% estão no **texto completo**, não no resumo. Estão corretos, mas o registro diz "resumo lido" |

As fontes da 1ª volta (NIDDK, MedlinePlus 000117/000273, FACS 2025, Yang 2021) não mudaram de uso e não foram reabertas.

## Fatos do roteiro: situação final
Todos os fatos narrados têm 2 fontes lidas: stones, pain, treatment, gas, lupa, clip, risk (FACS ~3/1.000 + NHS <0,5%), shoulder e comment. **Nenhum precisa ser corrigido ou cortado.**

## Anti-template (contra 03-stent)
- Os 4 pontos da 1ª volta foram resolvidos ou aceitos. O gancho não começa mais com "Você sabia". O `share` foi reescrito. "A Lupa mostra:" deu lugar a "A equipe confere:". O "E aí, … comenta uma palavra" fica como marca (o ep. 03 dizia "E aí, você sabia? Comenta aqui…").
- O mecanismo continua próprio: o espaço é criado por gás, há uma checagem de identidade das duas estruturas antes de prender e o ombro dói por dor referida. As 7 cenas são novas, e nenhuma vem do stent. **Passa.**
- Para o ep. 05, fica o aviso: o esqueleto (gancho → problema → Lupa → Mãos → "mas" → consultório/CTA) é o mesmo pela 2ª vez. Mude a posição do "mas" ou da Lupa.

## Regras do canal e do nicho
- `niches.json` (cirurgia): sem rosto ou voz de pessoa real (Nico, Lupa e As Mãos são originais). Aviso "não substitui consulta" presente. Fontes em `sources/vesicula.md`. **OK.**
- CLAUDE.md: pergunta em ≤ 3 s com imagem; um único pulso de luz; marco anatômico na troca de escala; equipe só como luvas e instrumentos; sem sangue; sem som de corte; vista externa (`belly-holes`, `belly-gas-tent`) antes do close. **OK.**
- Notas para a decupagem (não bloqueiam):
  - Em `two-tubes-window`, o campo `personagens` diz "Lupa… confere as duas estruturas". Pelo `cast.json`, a Lupa **mostra** e não faz papel de médico. Na animação, quem age é a equipe (As Mãos); a Lupa só aponta.
  - Em `belly-holes`, o "corte grande e aberto" deve ser uma linha de incisão fechada e estilizada, não uma ferida aberta (nada perturbador).
  - "Manda pra quem vai operar" tem sentido ambíguo em PT (pode soar como o cirurgião). Se a locução ficar estranha, use "pra quem vai se operar". O sentido do EN já está certo.

## Ajustes restantes (documentação; o Haiku faz antes de publicar, sem mexer no roteiro)
- **A. Citação inexistente (Cleveland Clinic).** Em `sources/vesicula.md` e em `01-pesquisa.md` (linha 44), trocar "people can generally live normally without one" / "can generally live normally" pelas frases reais: "not an organ that's necessary for life" e "your body can typically adjust to life without". "a luxury, not a necessity" e "learning curve" existem e podem ficar. Regra para o futuro: nada entre aspas sem ter sido copiado da página.
- **B. Olijnyk 2022.** Mudar o status de "resumo lido" para "texto completo lido (SciELO)" e indicar que 24,7%, 58,5% e 66,9% vêm do texto completo (Resultados/Discussão).
- **C. Atribuições em `01-pesquisa.md`.** Na linha 42, a 2ª fonte de "vesícula sai por um dos cortes" não é o NIDDK. Usar só o NHS Worcestershire ou acrescentar outra fonte lida. Nas linhas 43 e 56, a 2ª fonte do número "3 por 1.000" deve ser o NHS Worcestershire ("less than 0.5%"). O NIDDK só diz que é a complicação mais comum, sem número.

## O que o cirurgião geral precisa conferir antes de publicar
1. **Gancho e título no contexto do SUS:** "Dá para tirar a vesícula por furinhos?" e "Vesícula pode sair por FURINHOS na barriga" são corretos, mas no SUS a maioria (58,5% em 2019) ainda é aberta. Vale acrescentar algo como "nem sempre é possível"?
2. **"Quando as pedras dão sintoma, o tratamento usual é tirar a vesícula":** a frase serve para o público leigo? Ela não omite exceções importantes, como pedra sem sintoma ou paciente sem condição cirúrgica?
3. **"Só duas estruturas chegam à vesícula":** isso é o critério da visão crítica de segurança, não uma regra anatômica (há variações, como artéria posterior e ducto acessório). A frase "a equipe confere" deixa isso claro?
4. **A animação das duas estruturas:** ducto cístico e artéria cística em cores distintas, via biliar principal ao lado, terço inferior solto do fígado e a ordem clipar → cortar → soltar → retirar.
5. **Risco de "cerca de 3 a cada 1.000"** (FACS, laparoscópica, EUA; NHS <0,5%): o número serve para o Brasil?
6. **Dor no ombro "comum", por gás que sobrou** (dor referida pelo nervo frênico): o tom está bom?
7. **"Em geral, dá para viver normalmente sem ela":** o tom está bom, considerando a diarreia ou alteração intestinal, que costuma ser temporária?
8. Se existe material do CBC ou da SBCD para pacientes que possa substituir ou complementar as fontes dos EUA e do Reino Unido.
