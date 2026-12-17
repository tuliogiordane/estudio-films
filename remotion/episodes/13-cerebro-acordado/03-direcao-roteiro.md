# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 13, craniotomia acordada)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

O tema e o mecanismo (cérebro como mapa de luzes) são novos no canal e a curva de curiosidade funciona: a pergunta do gancho ("como não dói?") só é respondida no beat 8 de 12, depois do mapa, do estímulo e da fala travando. Foram corrigidos três pontos de fato (tempo acordado, anestesia das membranas, "sem tocá-las"), um pronome ambíguo, a ordem lógica tarefas → marca, duas repetições e o inglês pouco natural. Com isso, o roteiro passa. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
Todas foram abertas pela página, não pelo resumo.
- **S1** UCSF Brain Tumor Center, Awake Brain Mapping FAQ: sem receptores de dor no cérebro; "typically" sedado no começo e no fim, anestesia local o tempo todo; tarefas contar, ler, nomear figuras; o estímulo motor contrai músculos e o estímulo de linguagem faz errar ou parar de falar; meta de tirar o máximo do tumor preservando funções. Não fala de idade.
- **S2** Fontaine et al., *Brain* 2018: 93 eventos de dor em 53 pacientes; dor ao estimular a dura (base do crânio, foice) e a pia ou pequenos vasos; lidocaína na pele e na incisão; a dura da convexidade é anestesiada antes de ser aberta. Média de idade de 41 anos (adultos).
- **S3** Hull University Teaching Hospitals NHS, folheto: o cérebro não tem receptores de dor; anestésico no couro cabeludo; "in most cases" acordado a operação toda, podendo dormir na primeira e na última parte; tarefas mover partes do corpo, nomear figuras, ler palavras; não sente a corrente.
- **S4** Krambeck et al., *Rev. Col. Bras. Cir.* 2021: técnica dormindo-acordado-dormindo; bloqueio do couro cabeludo na 1ª fase; **também descreve a técnica acordado-acordado-acordado** ("the patient remains awake during the entire surgical time"); não informa parâmetros do estímulo.
- **S5** Bolzani et al., *Rev. Bras. Anestesiol.* 2013: bloqueio bilateral do couro cabeludo; lidocaína sobre a dura antes da incisão (sem isso, a incisão da dura dói); alterações motoras ou verbais no mapeamento. O "2 a 6 µs" da página é ambíguo (provável erro de unidade) e **não deve ser usado**.
- **S6 (nova)** National Brain Tumor Society, "What to expect during an awake craniotomy" (https://braintumor.org/news/what-to-expect-during-an-awake-craniotomy-for-brain-tumor-removal/): estímulo em "brief intervals" (em geral menos de 4 s); o paciente é acordado ao reduzir a sedação e sedado de novo depois do mapeamento; o cérebro não tem terminações de dor; tarefas como nomear figuras, ler e mover a mão.
- **S7 (nova)** Cambridge University Hospitals NHS, "Undergoing an awake craniotomy" (https://cuh.nhs.uk/patient-information/living-with-a-brain-tumour-undergoing-an-awake-craniotomy): anestesia geral na primeira parte e **acordado até o fim**; "a small electrical current"; o paciente não sente o estímulo; sem receptores de dor; anestésico no couro cabeludo; tarefas nomear objetos, contar até 20, mexer o braço.

**Ação para o roteirista:** acrescentar S6 e S7 em `sources/craniotomia-acordada.md` (não fiz para manter a regra de mexer só no roteiro e no parecer; está na pasta do episódio, pode ser feito sem custo).

## Conflito do tempo acordado (resolvido com redação verdadeira)
As fontes descrevem **três esquemas**, e nenhum é universal:
- dormindo → acordado → dormindo (S1, S4, S6);
- dormindo → acordado até o fim (S7);
- acordado o tempo todo, podendo cochilar no começo e no fim (S3; S4 também cita).

A única afirmação comum a todas é que **ele precisa estar acordado durante os testes**. A fala antiga ("Em geral, ele dorme no começo e no fim") era falsa para S3 e S7, e o callout "SÓ NA FASE DOS TESTES" era falso para S3. A nova fala diz só o que é comum e que o resto varia pela equipe.

## A frase sobre não doer
- O roteiro nunca diz "não sente nada" nem "não dói nada" (S2 mostra dor em parte dos pacientes, e S3 e S7 pedem que o paciente avise se doer). Bom.
- "O tecido do próprio cérebro não tem receptores de dor": OK (S1, S3, S7, S6). A palavra "tecido" evita contradizer S2 (a pia e os vasos doem).
- "Couro cabeludo e membranas recebem anestesia antes do corte": **corrigir**. O couro cabeludo é anestesiado antes da incisão da pele, mas a dura só antes de ser aberta (S2, S5), e a pia não é anestesiada. Nova fala: o couro cabeludo e **a membrana em volta do cérebro** (a dura) são sensíveis e recebem anestesia **antes de serem abertos**.
- A pergunta do gancho é respondida na imagem: o cérebro neutro, sem sinal de dor (`cerebro-sem-dor`), e as camadas ficando menta antes de abrir (`couro-anestesia`).

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | Operam o cérebro com o paciente conversando | S1, S3, S7 | OK |
| nome | Craniotomia acordada; consciente para ajudar a equipe | S1, S4 | OK |
| porque | Cada área cuida de uma função (fala, mão, sentir) | S1, S6 (estímulo sensorial dá formigamento) | OK |
| tumor | Tumor perto dessas áreas; tirar o máximo sem tocá-las | S1, S4 | **Corrigido**: o estímulo toca as áreas de propósito, então "tocá-las" vira "ferir" |
| estimulo | Estímulo elétrico curto e controlado | S6 (breve, menos de 4 s), S7 (corrente pequena), S1 | **Corrigido**: "controlado" sem fonte saiu; "ele" era ambíguo e virou "o cirurgião"; entrou "um ponto de cada vez" |
| tarefas | Conta, lê, nomeia figuras | S1, S3, S7 | OK. A frase "quando pedem, mexe a mão" saiu (ver marca) |
| marca | O estímulo trava a fala ou mexe a mão, e a área fica protegida | S1 (para de falar, músculo contrai), S5, S4 | **Corrigido**: "a mão se mexe sozinha" deixa claro que é o estímulo, não o pedido |
| sem-receptor | O tecido do cérebro não tem receptores de dor | S1, S3, S7 | OK (redação nova, ver anti-template) |
| anestesia | Couro e membranas anestesiados antes do corte | S1, S3, S5, S2 | **Corrigido** (ver acima) |
| fases | Em geral dorme no começo e no fim | S1, S4 × S3, S7 | **Corrigido** (ver conflito) |
| cta, fecho | Convite e aviso de saúde | regra do canal | OK |

Nenhum número, tempo de cirurgia, taxa, preço, lei, país ou sistema de saúde aparece no roteiro. Está conforme `brand/ressalvas-versoes-em-ingles.md`.

## Mudanças no `02-roteiro.json` (antes → depois)
A cópia do original está em `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\02-roteiro.antes.json`.

1. **gancho (EN)**: "So how doesn't it hurt?" → "So why doesn't it hurt?" e o callout "HOW DOESN'T IT HURT?" → "WHY DOESN'T IT HURT?". "How doesn't" não é natural em inglês.
2. **porque (EN)**: "each brain area handles something" → "each part of the brain has a job".
3. **tumor**: "sem tocá-las" → "sem ferir nenhuma delas"; EN "without touching them" → "without harming them".
4. **estimulo**: "ele usa um estímulo elétrico curto e controlado" → "o cirurgião dá um estímulo elétrico curto, um ponto de cada vez"; EN "he uses a short, controlled electrical pulse" → "the surgeon sends a brief electrical pulse, one spot at a time"; callout "SHORT PULSE" → "BRIEF PULSE".
5. **Ordem**: tarefas passou para antes de marca. O espectador precisa ver o paciente falando antes de entender a fala "travando".
6. **tarefas**: "O paciente conta, lê e nomeia figuras. Quando pedem, ele também mexe a mão." → "Enquanto isso, o paciente conta, lê e nomeia figuras." EN: "Meanwhile, the patient counts, reads and names pictures." A cena agora usa balões 2D com o que Nico diz, sem voz do paciente.
7. **marca**: "Se o estímulo trava a fala ou mexe a mão, a região acende e fica protegida." → "Se a fala trava ou a mão se mexe sozinha, aquele ponto acende e fica protegido." EN: "If he stumbles over words or his hand moves on its own, that spot lights up and stays protected." Isso também tira o "estímulo" repetido em falas seguidas.
8. **sem-receptor**: "A surpresa: o próprio tecido do cérebro não tem receptores para sentir dor." → "O segredo: o tecido do próprio cérebro não tem receptores de dor." EN: "Here's the secret: brain tissue itself has no pain receptors." O Ep. 11 já usa "olha a surpresa"; e com "sentir" aqui e "sentem" na fala seguinte, a palavra se repetia.
9. **anestesia**: "Mas o couro cabeludo e as membranas sentem. Por isso, recebem anestesia antes do corte." → "Mas o couro cabeludo e a membrana em volta do cérebro são sensíveis. Por isso, recebem anestesia antes de serem abertos." EN: "But the scalp and the membrane around the brain are sensitive. So both are numbed before they're opened." Callout "ANESTESIA ANTES DO CORTE / NUMBING BEFORE THE CUT" → "ANESTESIA ANTES DE ABRIR / NUMBED BEFORE OPENING".
10. **fases**: "Em geral, ele dorme no começo e no fim. O resto depende do hospital." → "Ele precisa estar acordado nos testes. No começo e no fim, pode dormir ou não: depende da equipe." EN: "He has to be awake for the tests. Whether he sleeps at the start and end depends on the team." Callout "SÓ NA FASE DOS TESTES / AWAKE ONLY FOR THE TESTS" → "ACORDADO NOS TESTES / AWAKE FOR THE TESTS". A cena mostra o bloco do meio fixo e os das pontas alternando.
11. **cta**: "manda pra quem já ouviu falar disso!" → "manda pra quem não ia acreditar nisso!"; EN "someone who's heard of it" → "someone who won't believe it". O convite antigo era fraco e soava estranho em inglês.
12. **_nota**: registra a revisão e as fontes S6 e S7.

## Checagens do portão
- **Gancho**: pergunta em 2ª pessoa no beat 0, com a capa no quadro 0. Forte: junta o absurdo (operar acordado) com a dúvida de qualquer pessoa (dor). OK.
- **Curva de curiosidade**: gancho → nome → mapa → ameaça (tumor) → como acham (estímulo) → paciente falando → fala trava e o ponto acende (clímax visual da inspiração) → resposta ao gancho (segredo) → ressalva (camadas sensíveis) → fases. OK.
- **CTA** só nos 2 últimos beats (validador: OK).
- **PT e EN equivalentes**: conferido beat a beat. OK.
- **Sem repetição** em falas seguidas: conferido depois das mudanças ("estímulo", "sentir/sentem" e "surpresa" foram resolvidos). Os callouts repetem a palavra-chave da fala, que é o padrão do canal.
- **Política**: sem pessoa real, sem sangue (cabeça coberta por pano, cérebro de blocos), aviso de saúde no fecho. OK.
- **Anti-template**: o mecanismo (mapa de luzes) e a estrutura com o paciente participando são únicos. Só o CTA e o fecho seguem o padrão do canal, de propósito.
- **Paciente Nico**: combina. A cirurgia acordada é feita em adultos que cooperam (S2: média de 41 anos). Nico é o adulto "você" do canal (`brand/cast.json`, sem idade fixa) e não precisa de voz. A Vó Nena também serviria, mas Nico reforça o "seu cérebro" do gancho. Pipo (6 anos) deve ficar fora, como a pesquisa já diz.
- **Validador** (`--platform youtube-shorts`): 0 erros, 6 avisos. Duração estimada de 73 s (ideal até 60 s, limite 180 s). Os beats tumor, estimulo, marca, anestesia e fases passam de 6 s: dividir em 2 planos na decupagem (exemplo: em anestesia, um plano para o couro cabeludo e outro para a membrana).

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 844 + EN 880 = 1.724.
- Depois: **PT 907 + EN 926 = 1.833** (teto 3.500).

## Notas para a decupagem
- O mapa de luzes acende para **função**, e o beat do segredo mostra **ausência de dor**. Usar códigos de cor diferentes para não confundir "acender" com "doer" (está anotado na cena).
- Em marca, a mão se mexe **sozinha** (movimento pequeno e humano, regra "movimento só humano").
- O pano azul cobre a cabeça. A janela no crânio, se aparecer, é de blocos e sem sangue.

## O que segue incerto
- Nenhuma revisão por neurocirurgião. Recomendo, antes de publicar, confirmar com um especialista a fala sobre as fases e a da membrana.
- O "2 a 6 µs" da S5 é ambíguo e fica fora do roteiro.
- O estímulo "curto" tem fonte forte só em S6 (ONG de pacientes, não hospital), apoiada por S7 (corrente pequena) e S1. Se quiser rigor máximo, trocar "curto" por "pequeno" (S7, S6).
- Mayo Clinic e Penn Medicine não abriram (403 ou página vazia), por isso não foram usadas.
- O nome do canal em inglês ("Suture in Pixels") segue os episódios anteriores. O @ é @sutureinpixels.
