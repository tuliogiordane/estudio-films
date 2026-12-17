# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 15, vida sem vesícula)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O ângulo é novo em relação ao Ep. 04 (que tratou da técnica: furinhos, gás, clipes, risco da via biliar) e o mapa de metrô é uma boa revelação. O roteiro original tinha quatro problemas: (1) o gancho respondia a si mesmo ("Sim. Um deles é a vesícula.") e matava a curiosidade em 3 s; (2) a ideia "dá para viver sem" aparecia três vezes (gancho, `bolsinha`, `vida`) e o CTA a repetia uma quarta vez; (3) "ajudar a digerir a gordura" repetia em `bile` e `solta`; (4) dois fatos não se sustentavam como escritos: "caminho mais curto" (nenhuma fonte diz isso; elas dizem "direto") e "Prefira porções menores" (conselho que nenhuma fonte dá nessa forma; S2 diz até "pode comer o que quiser"). A ordem também mudou: a pedra (por que tiram) vem antes do caminho direto (o que acontece sem ela), e o mapa de metrô nasce no beat da pedra. Duração caiu de 69 s para 62 s. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
- **S1** MedlinePlus, "Gallbladder Diseases", aberta: "pear-shaped organ under your liver"; "stores bile, a fluid made by your liver to digest fat"; libera bile durante a digestão; "Many gallbladder problems get better with removal"; "you can live without a gallbladder"; "Bile has other ways of reaching your small intestine".
- **S2** UNC School of Medicine, Cirurgia GI, aberta: "normal, healthy life without the gallbladder"; bile "spilled directly into the small intestine from the liver"; "You are permitted to eat what you would like"; diarreia é **"infrequent"**, pode passar em dias ou durar semanas, tratável com remédio. **Não fala de gordura.**
- **S3** MSD Manuals, aberta: "storage sac that holds bile"; contrai quando o alimento chega ao intestino; "although useful, is not necessary"; bile "can move directly from the liver to the small intestine"; cálculos podem "block the flow of bile from the gallbladder".
- **S4** Cleveland Clinic, aberta: "not an organ that's necessary for life"; a bile "no longer gets stored between meals" e vai do fígado direto ao intestino; "You shouldn't have a big surge of fatty, greasy, oily or buttery food"; diarreia é "the most common side effect" e "temporary" para a maioria (semanas a alguns meses).
- **S5 (nova)** MedlinePlus, alta de colecistectomia laparoscópica (https://medlineplus.gov/ency/patientinstructions/000117.htm): "avoid greasy or spicy foods for a while"; fezes soltas "may last 4 to 8 weeks"; raramente continua.
- **S6 (nova)** Augusta University, Medical College of Georgia, Departamento de Cirurgia (https://www.augusta.edu/mcg/surgery/mis/patient-education/gallbladder-surgery.php): "avoid some foods, especially food high in fat"; diarreia "almost always get better on its own in 1-2 weeks".
- Tentadas sem sucesso: American College of Surgeons (folheto em PDF com erro de certificado; página antiga 404), SAGES e Colégio Brasileiro de Cirurgiões (não abertas). Nenhuma sociedade médica sustenta fatos do roteiro; o hospital universitário (UNC, Augusta) e o NIH (MedlinePlus) cobrem tudo.

S5 e S6 foram acrescentadas em `sources/vesicula-sem-bolsa.md`.

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | Dá para viver sem a vesícula | S1, S3, S4, S2 | **Corrigido**: a resposta virou "Sem este aqui, dá", com a bolsinha fora do corpo na capa; a dúvida "como?" fica aberta até `caminho` |
| bolsinha | Bolsinha logo abaixo do fígado | S1, S3 | OK. Saiu "não é essencial para viver" (repetia o gancho) |
| bile | O fígado produz bile, que ajuda a digerir gordura | S1, S3 | OK |
| guarda | Entre as refeições, guarda a bile como reservatório | S3, S4, S1 | OK. Cena: saiu "o líquido escurece" (concentração da bile foi retirada da pesquisa por falta de 2ª fonte; a imagem não pode afirmar o que a fala não sustenta) |
| solta | Ao comer, aperta e solta a bile no intestino | S1, S3 | **Corrigido**: saiu a 2ª menção a "digerir a gordura" |
| pedra | Pedrinhas travam a saída; tirar costuma ajudar | S1 (bloqueio; "get better with removal"), S3 | OK, com o inglês reescrito |
| caminho | Sem a vesícula, a bile vai direto do fígado ao intestino | S1, S2, S3, S4 | **Corrigido**: "por um caminho mais curto" → "sem parada" (sem fonte para "mais curto") |
| vida | Para muita gente, a vida continua quase igual | S2, S1 | OK. Saiu "sem a bolsinha" |
| gordura | No começo, muita gordura de uma vez pode cair mal | S4, S5, S6 | **Corrigido**: S2 não sustentava; "Prefira porções menores" saiu (conselho sem fonte e em tom de prescrição) |
| diarreia | Pode aparecer e em geral passa com o tempo | S4, S6, S5, S2 | **Corrigido**: "passar em dias ou durar semanas" é verdade, mas as fontes vão de 1-2 semanas (S6) a meses (S4); "em geral passa com o tempo" cobre todas. Nenhum número de frequência (S2 "infrequent" × S4 "most common") |
| cta, fecho | Convite e aviso | regra do canal | CTA reescrito |

Nenhum país, lei, preço, sistema de saúde, tempo de cirurgia ou de internação aparece. Conforme `brand/ressalvas-versoes-em-ingles.md`.

## Mudanças no `02-roteiro.json` (antes → depois)
Cópia do original: `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep15-02-roteiro.antes.json`.

1. **gancho**: "Dá para viver sem um órgão inteiro? Sim. Um deles é a vesícula." → "Dá para viver sem um órgão inteiro? Sem este aqui, dá."; EN "Can you live without a whole organ? Yes. The gallbladder is one." → "Can you live without a whole organ? Without this one, you can." Capa: a bolsinha verde flutua fora do corpo de Nico com "?" (a capa antiga era só Nico sorrindo, sem imagem que provocasse a pergunta).
2. **bolsinha**: "Ela é uma bolsinha logo abaixo do fígado, e não é essencial para viver." → "É a vesícula, uma bolsinha logo abaixo do fígado."; EN "It's a small pouch right under the liver, and it isn't essential for life." → "It's the gallbladder, a small pouch right under the liver." Cena: a bolsinha volta para o lugar.
3. **guarda**: "... guarda a bile, como um reservatório, até ela ser necessária." → "... guarda essa bile, como um reservatório."; EN "stores bile, like a reservoir, until it is needed." → "stores it, like a reservoir." Cena `guarda-concentra` → `guarda-reservatorio` (enche como caixa d'água, sem escurecer).
4. **solta**: "Quando você come, ela aperta e solta a bile no intestino, para ajudar a digerir a gordura." → "Quando você come, ela aperta e solta a bile no intestino."; EN "... releases bile into the intestine, to help digest fat." → "... sends the bile into the intestine." (o aviso de 6,8 s do validador sumiu).
5. **Ordem**: `pedra` passou para antes de `caminho`. O espectador vê por que tiram (portão travado) e logo depois o que acontece sem a estação (linha direta). O mapa de metrô nasce em `pedra`.
6. **pedra**: "Às vezes, pedrinhas travam essa saída da bile, e tirar a vesícula costuma ajudar." → "Às vezes, pedrinhas travam a saída da vesícula, e tirá-la costuma ajudar."; EN "Sometimes, stones block that bile exit, ..." → "Sometimes little stones block the gallbladder's exit, and removing it often helps." Callout "PORTÃO TRAVADO / BLOCKED GATE" → "SAÍDA TRAVADA / BLOCKED EXIT".
7. **caminho**: "Sem a vesícula, a bile vai direto ao intestino, por um caminho mais curto." → "Sem a vesícula, a bile desce direto do fígado para o intestino, sem parada."; EN "Without it, bile goes straight to the intestine, by a shorter route." → "Without it, bile flows straight from the liver to the intestine, with no stop."
8. **vida**: "Para muita gente, a vida continua quase igual, sem a bolsinha." → "Para muita gente, a vida continua quase igual."; EN "life stays almost the same without the pouch." → "life goes on almost the same."
9. **gordura**: "Mas, no começo, a gordura pode pedir cuidado. Prefira porções menores." → "Mas, no começo, muita gordura de uma vez pode cair mal."; EN "But at first, fatty food may need care. Choose smaller portions." → "But at first, a lot of fat at once may not sit well." Callout "GORDURA COM CUIDADO / CARE WITH FAT" → "GORDURA AOS POUCOS / GO EASY ON FAT". Cena: pouco × transbordando de gordura.
10. **diarreia**: "Diarreia também pode aparecer, e pode passar em dias ou durar semanas." → "Diarreia também pode aparecer, e em geral passa com o tempo."; EN "... and it may pass within days or last for weeks." → "Diarrhea can show up too, and it usually passes with time." Cena: saíram os "dez dias marcados" (número sem fonte).
11. **cta**: "Comenta ÓRGÃO e manda pra quem achava que não dava pra viver sem um!" → "Comenta ÓRGÃO e manda pra quem já tirou a vesícula!"; EN "... someone who thought you can't live without one!" → "... someone who's had their gallbladder out!"
12. **cenasNovas** atualizadas e **_nota** registra a revisão.

## Checagens do portão
- **Gancho**: pergunta no beat 0, capa no quadro 0 com a imagem que a provoca. A resposta "sim" é dada, mas o "como?" só se resolve no mapa (`caminho`, beat 7 de 12). Respondido visualmente. OK.
- **Curva**: pergunta → qual órgão → o que o fígado faz → guardar → soltar → por que tiram (portão) → linha direta (revelação) → vida normal → duas ressalvas → CTA → aviso. OK.
- **Sem repetição**: "viver sem" agora só no gancho; "digerir a gordura" só em `bile`; "gordura" em `bile` e `gordura`, separados por 5 beats. OK.
- **Sem país/lei/preço/fila**: OK.
- **Inglês natural**: "that bile exit", "CARE WITH FAT" e "BLOCKED GATE" saíram. OK.
- **Sem sangue**: corte de blocos, metrô em diagrama, pratos 2D. Diarreia só como ícone de barriga inquieta. OK.
- **Personagens**: Nico adulto combina (a cirurgia é quase sempre em adultos). Lupa narra; Zeca no CTA. OK.
- **Ideias visuais diferentes entre si**: bolsinha flutuando, corte em blocos, fio de bile, caixa d'água enchendo, prato e jato, mapa de metrô com portão, cartão VIDA, dois pratos, calendário. Diferente do Ep. 04 (furinhos, tenda de gás, janela das duas estruturas, clipes, dor no ombro) e do Ep. 13 (mapa de luzes, linha do tempo). Atenção na decupagem: o "mapa de metrô" é diagrama de linhas e estações, não pode lembrar o mapa de luzes do Ep. 13 (nada de regiões acendendo).
- **Validador** (`--platform youtube-shorts`): 0 erros, 1 aviso (duração 62 s, 2 s acima da faixa ideal e bem abaixo do teto de 70 s). Uma reprovação intermediária ("a vida **segue**" foi lido como CTA de seguir) foi resolvida voltando para "continua".

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 877 + EN 860 = 1.737.
- Depois: **PT 727 + EN 762 = 1.489**.

## Pendências para o Tulio
1. Nenhuma sociedade médica sustenta o roteiro (ACS, SAGES e CBC não abriram). A base é NIH (MedlinePlus, 2 páginas), dois hospitais universitários (UNC, Augusta/MCG), MSD e Cleveland Clinic. Confirmar se basta.
2. Frequência da diarreia: as fontes divergem ("infrequent" na UNC × "most common" na Cleveland). O roteiro não dá número nem diz se é comum.
3. Paciente Nico (proposto e aprovado aqui) ou Vó Nena.
4. Os callouts e a contagem de caracteres em `01-pesquisa.md` ficaram desatualizados; o JSON é a versão que vale.
