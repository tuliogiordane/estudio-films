# Direção 1: auditoria de fatos e aprovação do roteiro (Ep. 12, hérnia inguinal)

Diretor: Opus 5.5 (papel modelagem e direção). Data: 2026-12-16.
Formato: YouTube Shorts vertical 1080x1920 (serve Reels/TikTok), PT-BR e EN.
Parecer da versão antiga: `antigo/03-direcao-roteiro.md`. As notas da reescrita de hoje (antes desta auditoria) estão copiadas em `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep12-03-direcao.antes.md`; as decisões delas continuam abaixo.

## Veredito: APROVADO COM AJUSTES (ajustes já aplicados no `02-roteiro.json`)

Os fatos se sustentam: todos têm duas fontes abertas hoje. O roteiro tinha três problemas: (1) 73 s; (2) a piada do Zeca ("caroço preguiçoso, só aparece com força") repetia o beat do esforço, e a resposta da Lupa ("Ele dá trabalho, sim, filho") não dizia nada; (3) `urgencia` e `sinais` repetiam a mesma ordem duas vezes seguidas ("procure ajuda na hora" / "Emergência, já"), e `homem` ("observar com o médico") e `mas` ("vá ao médico") falavam do médico em sequência. Duração: 73 s → 59 s. Nada de voz, imagem ou crédito foi usado.

## Fontes abertas nesta auditoria (2026-12-16)
- **H1** NIDDK: caroço; piora com esforço, peso, tosse; melhora deitado. Homem com pouco ou nenhum sintoma pode adiar a cirurgia com segurança, vendo o médico com regularidade. Sinais: caroço que cresce de repente ou não volta mais, febre, vermelhidão, dor forte, náusea, vômito: procurar ajuda na hora.
- **H3** Kaiser Permanente: caroço aparece com peso, tosse, esforço; "flatten or disappear ... when you lie down"; estrangulamento: náusea, vômito, febre, dor forte; "Contact a doctor now". Esperar não vale para crianças.
- **H4** HealthLinkBC: "If your hernia doesn't bother you, you can probably wait"; estrangulamento é "medical emergency"; achata ou some deitado. Esperar não vale para crianças.
- **H5** NHS (reparo): "may not need treatment if it's not causing symptoms"; cirurgia quando há sintoma como dor.
- **H6** IQWiG: "Unlike men, women are advised to have surgery for symptom-free inguinal hernias too", risco maior, hérnia femoral escondida.
- **H7** Köckerling 2019 (PMC): "watchful waiting is not indicated in women"; emergência 3 a 4 vezes mais comum que em homens.
- **H2** NHS (definição): não reaberta; a definição também está em H3.

## Auditoria fato a fato

| Beat | Afirmação | Fontes | Status |
|---|---|---|---|
| gancho | Caroço na virilha que some deitado | H1, H3, H4 | OK; EN mais curto ("No surgery, then?") |
| o-que-e | Pedaço de dentro empurra por um ponto fraco da virilha | H2, H3 | OK |
| esforco | Aparece ou cresce com esforço, tosse, peso | H1, H3 | OK |
| deitado | Deitado, o pedaço volta para dentro | H3, H4, H1 | **Corrigido**: deixou de repetir "some deitado" do gancho; agora explica (escorrega de volta) |
| piada / resposta-piada | Humor | (sem fato) | **Cortados**: repetiam `esforco`; a resposta era vazia |
| homem | Homem sem sintoma pode esperar | H1, H4, H5 | **Corrigido**: frase mais curta; o acompanhamento passou para o `mas` (H1). Vale para adulto (H3, H4 excluem criança); Nico é adulto |
| mas | Esperar não é ignorar; ir ao médico de tempos em tempos | H1, H4 | **Movido** para logo depois de `homem`, onde faz sentido (antes vinha depois de `mulher`, que é "operar") |
| sintoma | Com dor ou incômodo, cirurgia costuma ser indicada | H5, H1 | **Corrigido**: "passa a ser a indicação" → "costuma ser indicada" (H5 diz "may be considered") |
| mulher | Em mulher, operar mesmo sem sintoma | H6, H7 | OK |
| urgencia | Preso e não volta mais: não espere | H1, H4 | **Corrigido**: só a ordem curta; os sinais ficam no beat seguinte |
| sinais | Dor forte, náusea, vômito, febre: emergência | H1, H3, H4 | **Corrigido**: sem repetir "na hora / já" |
| cta, fecho | Convite e aviso | regra do canal | CTA mais curto |

Fora do roteiro (uma fonte só): "70% dos homens operam em 5 anos" (H1), percentuais de emergência (H7).

## Mudanças no `02-roteiro.json` (antes → depois)
Cópia do original: `C:\Users\Tulio\AppData\Local\Temp\claude\s\921542939785\scratchpad\ep12-02-roteiro.antes.json`.

1. **gancho**: PT igual. EN "A groin lump that vanishes when you lie down. So no surgery needed?" → "... when you lie down. No surgery, then?"; callout EN "NO SURGERY NEEDED?" → "NO SURGERY, THEN?".
2. **deitado**: "Deitado, ele tende a sumir: o pedaço volta para dentro." → "Ao deitar, o pedaço escorrega de volta para dentro."; EN "Lying down, it tends to fade: the piece slips back in." → "When you lie down, the piece slips back inside." Callout "DEITADO, TENDE A SUMIR" → "VOLTA PARA DENTRO / IT SLIPS BACK IN". Cena: Nico deitado de costas (não de lado).
3. **piada** e **resposta-piada**: cortados.
4. **homem**: "Em homem sem sintoma, observar com o médico costuma ser seguro." → "Em homem sem sintomas, dá para esperar."; EN "For a man with no symptoms, watching it with a doctor is usually considered safe." → "For a man with no symptoms, waiting is an option." Callout "HOMEM SEM SINTOMA: PODE ESPERAR / MEN, NO SYMPTOMS: CAN WAIT".
5. **mas**: movido para depois de `homem`. "Esperar não é ignorar: vá ao médico de tempos em tempos." → "Mas esperar não é ignorar: vá ao médico de tempos em tempos."; EN "Waiting isn't ignoring it: see a doctor every now and then." → "But waiting isn't ignoring it: get it checked regularly." Cena passa a ser na bifurcação (placa com estetoscópio no caminho ESPERAR).
6. **sintoma**: "a cirurgia passa a ser a indicação" → "a cirurgia costuma ser indicada"; EN "surgery becomes the recommended step" → "surgery is usually recommended".
7. **mulher**: PT igual. EN "In women, surgery is advised..." → "For women, surgery is advised..."; callout EN → "WOMEN: SURGERY, EVEN WITH NO SYMPTOMS".
8. **urgencia**: "Se o pedaço fica preso e dói forte, procure ajuda na hora." → "Se o caroço fica preso e não volta mais, não espere."; EN → "If the lump gets stuck and won't go back in, don't wait." Callout "PRESO: NÃO ESPERE / STUCK: DON'T WAIT". Cena: a porta fecha e prende o pedaço que ficou fora (pinça), em âmbar; **sem blocos cinza travando a passagem**, que é a imagem do portão travado do Ep. 15.
9. **sinais**: "Náusea, vômito, febre ou inchaço que cresce de repente? Emergência, já." → "Dor forte, náusea, vômito ou febre junto? É emergência."; EN → "Severe pain, nausea, vomiting or fever as well? That's an emergency." Cena: quatro ícones acendem um a um.
10. **cta**: "manda pra quem está adiando o exame!" → "manda pra quem está adiando o médico!"; EN "someone who keeps delaying a visit" → "someone putting off a checkup".
11. **voices**: saiu a voz do Nico (ele não fala). **cenasNovas** atualizadas; `consultorio-lupa` saiu.

## Checagens do portão
- **Gancho**: dúvida real com fato curioso ("some deitado, então não opera?"). Respondido na imagem: a porta fecha quando ele deita (`deitado`) e a bifurcação mostra que depende (`dois-caminhos`). OK.
- **Curva**: pergunta → o que é → por que aparece → por que some → dois caminhos (homem espera, com ressalva; com sintoma opera; mulher opera) → quando é emergência → CTA → aviso. OK.
- **Sem repetição** em falas seguidas: conferido ("médico" só no `mas`; "esperar" aparece em `homem` e `mas` de propósito, é o eco da ressalva; "sintoma" em `homem` e `mulher`, separados por dois beats).
- **Sem país/lei/preço**: OK. NHS, Kaiser, HealthLinkBC e IQWiG entram só como fato médico.
- **Inglês natural**: conferido frase a frase.
- **Sem sangue**: tecido bege, alerta em âmbar, sem incisão.
- **Sem tom de propaganda**: não fala de técnica, tela, clínica ou resultado.
- **Ideias visuais**: porta de vaivém, gravidade, bifurcação com placas, porta que prende, entrada de emergência. Diferentes entre si e dos Eps. 13 (mapa de luzes), 14 (corpo translúcido, caixa de gelo, três rins) e 15 (metrô e portão travado por pedras; ver item 8).
- **Validador** (`--platform youtube-shorts`, PT e EN): 0 erros, 1 aviso (título não informado). Duração 59 s.

## Caracteres de fala (sem as marcas de emoção)
- Antes: PT 836 + EN 900 = 1.736.
- Depois: **PT 682 + EN 725 = 1.407**.

## Pendências para o Tulio
1. Metáfora da porta de vaivém: aprovar antes de modelar (pendência da reescrita).
2. Palavra do CTA: CAROÇO / LUMP.
3. Sem a piada, o Zeca só aparece no CTA. Se quiser humor de volta, uma piada nova que não repita o esforço custa uns 5 s (o vídeo vai a ~64 s).
4. Revisão de um cirurgião geral antes de publicar; nenhuma fonte brasileira foi lida.
5. `04-decupagem.json`, `04c-plano-direcao.md` e `06-roteiro-e-decupagem.md` são da versão antiga; a decupagem tem de ser refeita a partir deste roteiro. Os callouts de `01-pesquisa.md` também ficaram desatualizados; o JSON é o que vale.
