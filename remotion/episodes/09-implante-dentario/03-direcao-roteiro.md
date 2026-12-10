# Ep. 09 (implante dentário): Direção 1, auditoria do roteiro

Data: 2026-12-10 · Direção (Opus). O dono revisa depois; as correções já foram aplicadas em `02-roteiro.json` (v2) e `sources/implante-dentario.md`.

**Veredito: APROVADO COM AJUSTES (aplicados).** Validador: 0 erros, 0 avisos, ~83 s pela régua do validador e ~71 s pela régua da voz v4 (18 falas, 966 caracteres sem marcas). Título: "Por que o IMPLANTE demora meses?" (32 caracteres).

## 1. Fatos: o que mudou
| Fala (v1) | Problema | O que ficou (v2) |
|---|---|---|
| "colocado dentro do osso **da mandíbula**" | Errado em parte: implante vai no osso de cima (maxila) ou de baixo (mandíbula) (ADA: "upper or lower jaw") | "um parafuso no osso, **no lugar da raiz**" |
| "Por isso ele fica escondido" | "Por isso" não decorria da fala anterior | Cortado; a ideia "fica embaixo da gengiva" passou para a resposta da Lupa no início |
| "Essa união leva **alguns meses**" | Vago demais para responder a pergunta do gancho | "Em geral, leva de **quatro a seis meses**" (UFPel + Protocolo da Prefeitura de SP 2024: 4 meses embaixo, 6 em cima). Cleveland dá faixa maior (3 a 9), daí o "em geral" |
| "o dentista faz a coroa personalizada" | OK no fato, mas a coroa é feita com laboratório | "vem a coroa, feita sob medida, encaixada por cima" |
| "Ela devolve estética e função" | Fato fraco (só UFPel; frase de folheto) | Cortado |
| "Fumar e diabetes sem controle prejudicam a cura" | OK | Mantido, com 3 fontes (ADA, Cleveland, Protocolo SP exclui tabagistas) |
| "Não é só a idade que decide" | OK (ADA, Cleveland) | Mantido, agora na boca da Lupa respondendo à Vó Nena |
| (novo) enxerto | | "E se a base for fina, às vezes dá pra reforçar com um enxerto antes" (Cleveland + Protocolo SP) |

Fonte brasileira nova e oficial: **Protocolo de Implantodontia da Prefeitura de São Paulo, 4ª ed., ago/2024** (lido em PDF). CFO, ABO e SBI: nenhuma página de orientação ao paciente encontrada.

## 2. Continua sem confirmação (fora do roteiro)
- Implante e dente no mesmo dia (carga imediata): só a ADA cita. O roteiro diz "em geral" para não prometer espera em todos os casos.
- "Pilar" (peça entre parafuso e coroa): existe, mas foi omitido para simplificar. Se o dentista revisor achar que a omissão engana, entra como uma palavra no rótulo da cena 12.
- Duração da cirurgia, anestesia, dor: não usados.

## 3. Revisão profissional necessária
Um **cirurgião-dentista (de preferência implantodontista)** deve ler as 18 falas antes de publicar, com atenção a: (a) "4 a 6 meses, em geral"; (b) se é preciso falar da carga imediata; (c) a frase do enxerto; (d) "metal que o corpo aceita bem".

## 4. Elenco (coerência)
- **Nico** é o paciente (adulto, coerente com a idade mínima de 18 anos citada pela Cleveland e pelo Protocolo SP).
- **Vó Nena** entra para a pergunta da idade (a fala "A idade sozinha não decide" ganha um rosto; e atende ao pedido de "mais Nena"). Lupa a chama de "Vó", sem definir parentesco novo.
- **Pixel** aparece sem fala: levanta as orelhas na palavra "osso" (adesivo 2D de ossinho). Humor visual, sem tirar tempo da voz.
- Zeca e Pipo não entram (Pipo é criança; Zeca não serve à história).

## 5. Piada (a v1 era fraca)
"Agora eu sou móvel de loja!" pedia uma ligação que o espectador não faz rápido. **Escolhida:** "Parafuso? Então meu sorriso vem com manual de montagem!" (adesivo 2D de um folheto de montagem). Alternativas para o dono escolher:
1. "Parafuso? Então meu sorriso vem com manual de montagem!" (escolhida)
2. "Parafuso na boca? Vou passar no detector de metal sorrindo?" (boa, mas o detector pode gerar a dúvida "apita mesmo?"; não confirmado)
3. "Então o dentista também é marceneiro?"
4. Só visual: Pixel ouve "osso" e abana o rabo (já está no roteiro, como segunda graça)

## 6. Checagens do canal
- Gancho em 3 s, pergunta na tela no quadro 0 (Nico com o buraco no sorriso). OK.
- Resposta à pergunta antes do fecho: fala `resposta` + reação do Nico "Então a espera é o osso trabalhando!". OK.
- CTA só nos 2 últimos beats ("Comente RAIZ"). OK.
- Sem sangue: a gengiva "levanta" como tampa de terreno, sem corte; o osso é desenho em camadas. OK.
- Redundância: tirei "Boa pergunta, Nico" + "Vamos por partes, Nico" (duas falas seguidas com o nome dele) e "Agora vem a parte do osso" + "Depois, o osso cresce". Restou "osso" em falas não seguidas.
- Aviso de saúde no fim (falado) e escrito no alto da tela, não no rodapé (a legenda ocupa y 1240 a 1350).
- Anti-template: mecanismo novo (ver `04c-plano-direcao.md`): **"o dente-casa levantado do alicerce" + time-lapse do osso**. Diferente do Stent (raio-X e túnel), da catarata (mergulho no olho), da apendicite (barriga de vidro) e do ep. 10 (olho-cinema e mapa).
