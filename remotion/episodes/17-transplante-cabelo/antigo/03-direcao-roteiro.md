# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 17, transplante de cabelo)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O fato central é ótimo (o fio de trás resiste ao DHT e leva essa resistência para a frente: "donor dominance"), mas o gancho original era longo (6,8 s) e pressupunha que o espectador já sabia a resposta ("Você já se perguntou por que o fio da nuca continua crescendo depois de mudar de lugar?"). Três outros problemas: (1) "nuca" está errado: as fontes falam da parte de trás e das laterais da cabeça (occipital), não do pescoço; (2) "aberturas pequenas" só tem uma fonte (NHS); (3) calendário e régua de meses repetem o calendário do Ep. 15 e a linha do tempo do Ep. 13. Agora o gancho é um paradoxo curto ("A calvície leva seu cabelo. Por que não leva o transplantado?") e a resposta visual é o escudo menta que vai junto com o fio. Duração: 74 s → 60 s. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
- **S1** URMC, aberta: doadora "back and sides of the head"; enxertos "moved to a bald or thinning area"; "falls out within a 1 to 2 months after surgery, which is normal and almost always temporary"; crescimento volta um mês ou mais depois; resultado final em até 2 anos (série completa).
- **S2** AAD, aberta: fios tirados de uma faixa ou um a um; queda entre 2 e 8 semanas, "This is normal"; resultados em 6 a 9 meses, 12 para alguns; a perda pode continuar ao redor depois da cirurgia. Não fala de DHT.
- **S3** NHS, aberta: "move hair to an area that's thin or bald"; doadora "back of your head"; "grafts are placed into tiny cuts made in the scalp"; queda em poucas semanas; cabelo novo depois de 4 meses; resultado completo em 10 a 18 meses.
- **S4** ISHRS, aberta: DHT miniaturiza os folículos sensíveis; doadora "occipital (back of the head)" resistente ao DHT; "DHT-resistant hairs transplanted into DHT-sensitive areas retain their donor characteristics"; enxertos "in most cases permanent".
- **S5** True 2021 (PMC): "donor dominance" e indicação caso a caso. Não reaberta (registrada como aberta pela pesquisa); entra só como segunda base de donor dominance, junto com S4.
- **S6** Punia et al. 2024 (PMC): occipital "naturally androgen resistant", "resistant to the effects of DHT". Não reaberta; segunda base do DHT, junto com S4.

As observações da reabertura foram acrescentadas em `sources/transplante-cabelo.md`.

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | A calvície leva o cabelo; o transplantado costuma ficar | S4, S6 | **Novo gancho** |
| nome | Os fios vêm da parte de trás da cabeça | S1, S3, S4 | **Corrigido**: "nuca" → "parte de trás da cabeça"; "região doadora" entrou aqui (o beat `doadora` foi absorvido) |
| dht | Na calvície comum, o DHT encolhe os fios sensíveis | S4, S6 | OK; "calvície comum" (alopecia androgenética) deixa claro que não é toda queda |
| resiste | Os fios de trás costumam resistir | S4, S6 | OK |
| planta | A equipe tira alguns desses fios e planta onde é mais ralo | S3, S1, S2 | **Corrigido**: "aberturas pequenas" saiu (só S3); "pequenos grupos" saiu (S2 e S3 também falam de fios um a um) |
| leva | No lugar novo, continuam resistentes | S4 (retain donor characteristics), S5 (donor dominance) | OK; "costumam" (S4: "in most cases") |
| queda | Nas primeiras semanas, muitos caem; é normal | S1, S2, S3 | **Corrigido**: "quase sempre temporário" saiu (a fala seguinte já mostra que volta) |
| volta | Meses depois, voltam a crescer | S3, S1 | **Corrigido**: "por volta do quarto mês" só é literal em S3; virou "meses depois" |
| final | O resultado completo pode levar um ano ou mais | S3 (10 a 18 meses), S2 (12 para alguns), S1 (até 2 anos) | OK |
| caso | Cada cabeça é diferente; a equipe avalia a área doadora | S5 | OK; reescrito para não repetir o "cada caso é um caso" dos outros episódios |
| cta, fecho | Convite e aviso | regra do canal | Reescritos |

Nenhuma promessa de resultado, taxa, preço, técnica comercial (FUE/FUT), clínica, remédio ou país.

## Mudanças no `02-roteiro.json` (antes → depois)
Cópia do original: `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep17-02-roteiro.antes.json`.

1. **gancho**: "Você já se perguntou por que o fio da nuca continua crescendo depois de mudar de lugar?" → "A calvície leva seu cabelo. Por que não leva o transplantado?"; EN "Have you ever wondered why nape hair keeps growing after it moves to a new spot?" → "Baldness takes your hair. So why not the transplanted hair?" Callout "POR QUE O FIO CONTINUA CRESCENDO? / WHY DOES THE HAIR KEEP GROWING?" → "POR QUE O TRANSPLANTADO FICA? / WHY DOES IT STAY?". Capa: Nico de frente, entradas ralas.
2. **nome**: "É o transplante de cabelo: grupos de folículos são levados a um ponto mais falho." → "No transplante de cabelo, os fios vêm da parte de trás da cabeça."; EN "It's a transplant: small groups of follicles move to a thinner area." → "In a hair transplant, the hair comes from the back of the head."
3. **doadora**: cortado (absorvido por `nome`).
4. **dht** dividido em **dht** e **resiste**: "Um hormônio, o DHT, encolhe os fios sensíveis. Os da nuca aguentam bem." → "Na calvície comum, um hormônio, o DHT, vai encolhendo os fios sensíveis." + "Só que os fios de trás costumam resistir a ele."; EN "A hormone, DHT, shrinks sensitive strands. Those from the nape handle it well." → "In common baldness, a hormone called DHT slowly shrinks sensitive hairs." + "But the hairs at the back usually resist it." Callout novo "RESISTENTES AO DHT / DHT-RESISTANT".
5. **encaixe** → **planta** (antes da revelação): "A equipe encaixa os fios em aberturas pequenas, onde há menos cabelo." → "A equipe tira alguns desses fios e planta onde o cabelo é mais ralo."; EN "The team places the grafts in tiny openings, where there's less hair." → "The team takes some of these hairs and plants them where the hair is thinner." Callout "ABERTURAS PEQUENAS / TINY OPENINGS" → "DE TRÁS PARA A FRENTE / FROM BACK TO FRONT". Quem fala: Lupa (estava "maos"; As Mãos não falam).
6. **mudanca** → **leva**: "Ao ir para a frente, o fio leva essa característica junto e mantém o padrão de origem." → "E, no lugar novo, eles costumam continuar resistentes."; EN "When it moves forward, it keeps that trait and the pattern of its origin." → "And in their new spot, they usually stay resistant." Callout "O FIO LEVA O PADRÃO / THE HAIR KEEPS ITS PATTERN" → "O FIO LEVA A RESISTÊNCIA / THE HAIR KEEPS ITS SHIELD". Cena nova `escudo-frente` (a névoa do DHT desce e os fios plantados ficam inteiros; único pulso de luz).
7. **queda**: "Mas calma: nas primeiras semanas, eles costumam cair. É normal e quase sempre temporário." → "Mas, nas primeiras semanas, muitos desses fios caem. É normal."; EN "But relax: early on, these strands often fall out. That's normal and almost always temporary." → "But in the first few weeks, many of them fall out. That's normal." Callout "QUEDA TEMPORÁRIA / TEMPORARY SHEDDING" → "QUEDA NORMAL / NORMAL SHEDDING". Cena: fios caem como folhas de outono.
8. **volta**: "Depois, por volta do quarto mês, surgem os primeiros brotos novos." → "Meses depois, eles voltam a crescer."; EN "After that, the first new growth usually shows up around the fourth month." → "Months later, they grow back." Callout "QUARTO MÊS / FOURTH MONTH" → "VOLTAM A CRESCER / THEY GROW BACK".
9. **final**: "Em alguns casos, o resultado final leva mais de um ano para aparecer." → "O resultado completo pode levar um ano ou mais."; EN "In some cases, the final result takes over a year to appear." → "The full result can take a year or more." Callout "MAIS DE UM ANO / OVER A YEAR" → "UM ANO OU MAIS / A YEAR OR MORE". Cena `tempo-final` (régua) → `jardim-cresce` (broto, muda, fio; luz de inverno a verão; frente com densidade moderada, sem prometer cabeleira).
10. **caso**: "Cada caso é um caso. A equipe avalia a sua área doadora e explica o plano." → "Cada cabeça é diferente: a equipe avalia a área doadora e explica o plano."; EN "Every case differs. The team checks your donor zone and explains the plan." → "Every head is different: the team checks the donor area and explains the plan."
11. **cta**: "Comenta NUCA e manda pra quem já olhou a própria nuca no espelho!" → "Comenta RAIZ e manda pra quem confere o cabelo em todo espelho!"; EN "Comment NAPE and send this to someone who has checked their nape in a mirror!" → "Comment ROOTS and send this to someone who checks their hair in every mirror!" Callout "COMENTE: RAIZ / COMMENT: ROOTS".
12. **fecho**: "Este vídeo é educativo e não substitui consulta médica." → "Este vídeo não substitui consulta médica." (igual aos outros episódios); EN idem.
13. **cenasNovas** refeitas: saíram `nuca-mapa`, `dht-escudo`, `maos-aberturas`, `fios-caem-voltam`, `tempo-final`, `cta-nuca`; entraram `frente-rala`, `faixa-de-tras`, `dht-nevoa`, `escudo-frente`, `outono-broto`, `jardim-cresce`, `cta-raiz`. Ficaram `muda-vaso` e `lupa-jardim`.

## Checagens do portão
- **Gancho**: paradoxo em 2ª pessoa, 5,1 s. Respondido na imagem: o escudo menta vai junto com o fio e a névoa do DHT não o afina (`escudo-frente`). OK.
- **Curva**: pergunta → de onde vêm os fios → o que causa a calvície → por que os de trás resistem → a mudança → resposta (continuam resistentes) → mas: caem no começo → voltam → resultado leva tempo → ressalva → CTA → aviso. OK.
- **Sem repetição** em falas seguidas: conferido ("costumam" em `leva` e `queda` vizinhos foi trocado; "resistir/resistentes" em `resiste` e `leva` é o eco da revelação, separados por `planta`).
- **Sem país/lei/preço**: OK. NHS, AAD e URMC entram só como fato médico.
- **Inglês natural**: conferido frase a frase ("strands" e "nape" saíram).
- **Sem sangue**: sem incisão; só fios, névoa e vasos de blocos.
- **Sem tom de propaganda**: sem promessa, sem "antes e depois" de clínica; a cena final mostra densidade moderada; "pode levar", "costumam", "cada cabeça é diferente".
- **Ideias visuais**: canteiro, névoa e escudo, muda no vaso, outono e brotos, estágios de planta. Diferentes entre si e dos Eps. 13 (mapa de luzes, linha do tempo), 14 (corpo translúcido, gelo, três rins) e 15 (metrô, calendário).
- **Validador** (`--platform youtube-shorts`, PT e EN): 0 erros, 1 aviso (título não informado). Duração 60 s.

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 892 + EN 894 = 1.786.
- Depois: **PT 707 + EN 724 = 1.431**.

## Pendências para o Tulio
1. Gancho novo ("A calvície leva seu cabelo. Por que não leva o transplantado?"): confirmar.
2. CTA "RAIZ / ROOTS" no lugar de "NUCA / NAPE" (a área doadora não é a nuca).
3. Paciente Nico: transplante de cabelo também é feito em mulheres; o roteiro não fala de sexo. Manter Nico?
4. Revisão de um dermatologista ou cirurgião de restauração capilar antes de publicar; nenhuma fonte brasileira (SBD, HC-FMUSP) foi lida.
5. Os callouts e a autoverificação de `01-pesquisa.md` ficaram desatualizados; o JSON é a versão que vale.
