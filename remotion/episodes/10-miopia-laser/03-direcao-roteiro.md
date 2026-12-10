# Ep. 10 (miopia a laser): Direção 1, auditoria do roteiro

Data: 2026-12-10 · Direção (Opus). Correções já aplicadas em `02-roteiro.json` (v2) e `sources/miopia-laser.md`.

**Veredito: APROVADO COM AJUSTES (aplicados).** Validador: 0 erros, 0 avisos, ~81 s pela régua do validador e ~71 s pela régua da voz v4 (17 falas, ~1.000 caracteres sem marcas). Título: "Dá pra tirar o grau com LASER?" (30 caracteres).

## 1. Elenco: paciente trocado
- O cast **não** define o Zeca como adulto: é "jovem", filho da Lupa, irmão mais velho do Pipo (6 anos), e no Ep. 06 chama a Lupa de "Mãe". A cirurgia exige **18 anos ou mais e grau estável há pelo menos 1 ano** (MSD, ANS, Univ. of Iowa; MedlinePlus diz 18, às vezes 21).
- **Paciente agora é o Nico** (adulto, o "você"). O Zeca entra só no beat da idade, como piada: "Mãe, eu também quero laser no olho!" / Lupa: "Calma, filho: precisa ter 18 anos ou mais e o grau parado há um ano." A fala não diz a idade do Zeca (serve para menor de idade ou para grau ainda mudando).

## 2. Fatos: o que mudou
| Fala (v1) | Problema | O que ficou (v2) |
|---|---|---|
| "A córnea é uma cúpula transparente..." | OK, mas abstrato | Metáfora do cinema: "a córnea é a janela, a retina é a tela" |
| "Na miopia, o ponto de luz cai antes da retina. Por isso, de longe, tudo fica embaçado." (28 palavras com a seguinte) | Longa | Dividida em duas falas + **causa nova**: "olho comprido demais ou córnea curva demais" (NEI + Iowa) |
| "tira camadas microscópicas e remodela a curva" | Vago: remodela como? | "deixa o centro dela **mais plano**" (AAFP + Iowa; MedlinePlus e MSD: muda a curvatura) |
| "o médico cria antes um retalho fino" | OK | Mantido em linguagem simples ("tampinha fina"); rótulo mantém "RETALHO" |
| "Na PRK, não há retalho" | OK | Mantido; a camada de cima (epitélio) sai antes (MSD, Iowa) |
| Riscos numa fala só (28 palavras) | Longa demais | Dividida em duas: olho seco e halos (comuns, costumam passar) / pode ser preciso outra cirurgia |
| Halos: só NEI (mesma instituição duas vezes) | Faltava fonte independente | MSD profissional confirma (auréolas, ofuscamento, olho seco, temporários) |
| "Não é para todo mundo. Quem faz precisa ter 18 anos ou mais." | Faltava o grau estável | "18 anos ou mais e o grau parado há um ano" (MSD, ANS, Iowa) |
| Fonte brasileira de 1997 | Técnica antiga, não sustentava fala nenhuma | Saiu; entrou o **Parecer Técnico ANS nº 08/2018** (critério de cobertura: mais de 18 anos e grau estável há 1 ano) |

CBO e SBO: nenhuma página de orientação ao paciente encontrada nas buscas de 2026-12-10.

## 3. Continua sem confirmação (fora do roteiro)
- SMILE (outra técnica): existe, não entrou.
- "Volta ao trabalho em 1 a 3 dias", percentual de sucesso, presbiopia: fora.
- 18 x 21 anos: o roteiro fala o mínimo (18). Alguns serviços pedem 21.

## 4. Revisão médica necessária
Um **oftalmologista** (de preferência cirurgião refrativo) deve ler as 17 falas, com atenção a: (a) "nada é trocado dentro do olho"; (b) a metáfora do cinema; (c) "centro mais plano"; (d) "tampinha" para o retalho; (e) "costumam passar" para olho seco e halos.

## 5. Piada (a v1 era fraca)
"Então meu olho é um sorvete de casquinha mal feito?" não tinha ligação clara com a imagem nem com o fato. **Escolhida:** sobre o mapa de relevo da córnea, Nico: "Meu olho tem mapa? Cadê o 'você está aqui'?" (adesivo 2D de alfinete de mapa). Alternativas:
1. "Meu olho tem mapa? Cadê o 'você está aqui'?" (escolhida)
2. "Então meu olho estava focando no lugar errado esse tempo todo?"
3. "Então o laser passa a plaina na minha córnea?" (engraçada, mas "plaina" pode assustar)
Segunda graça: o Zeca pedindo laser e a Lupa freando (beat da idade).

## 6. Checagens do canal
- Gancho em 3 s, pergunta na tela no quadro 0 (visão borrada do Nico). OK.
- Resposta visual antes do fecho: o foco cai na tela (pulso único) e a placa fica nítida. OK.
- CTA só nos 2 últimos beats ("Comente FOCO"). OK.
- Sem sangue e sem olho aberto com instrumento: o laser é desenho sobre um mapa; o retalho é uma "capa de livro" num esquema lateral. OK.
- Redundância: tirei "tampinha" repetida em falas seguidas ("Na PRK, nada se abre") e "córnea" em falas seguidas.
- Anti-template: **olho-cinema + mapa de relevo da córnea**, diferente do Stent (raio-X/túnel), da catarata (mergulho no olho em corte), da apendicite (barriga de vidro) e do Ep. 09 (corte de terreno lateral + time-lapse).

## 7. Ajustes do Tulio (2026-12-10)
- **Lentes de contato, nenhum óculos.** gancho: "Lupa, dá pra largar a lente de contato com laser?"; CTA: "Comente FOCO e mande pra quem vive apertando os olhos!"; sem moldura de óculos na visão borrada; adesivos 2D de lente e estojo. A armação menta da Lupa fica (assinatura fixa do personagem em `brand/cast.json`).
- **"Halos" saiu.** Fala: "Olho seco e um brilho em volta das luzes à noite são comuns, e costumam passar." Tela: OLHO SECO E BRILHO NAS LUZES.
- **Fala nova (lente-exame), depois da idade:** "Nico, antes do exame, fica um tempo sem a lente de contato. O médico diz quanto." Fontes J e K em `sources/miopia-laser.md`.
- Aprovados: Nico paciente, Zeca na idade, voz do Zeca, cinema no olho, piada do mapa.
- **Voz gerada** (18 falas, `scripts/voice/miopia-gerar.py`). Duração real 88,3 s (fala + 0,3 s por cena). As seguradas extras (`slotExtra`) saíram: o pulso cai na palavra "retina".
- Revisão do oftalmologista passa a cobrir 18 falas, incluindo a da lente.
