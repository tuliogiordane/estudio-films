# Ep. 07 (cesárea): Direção 1 (auditoria de fatos e roteiro)

Data: 2026-12-10 · Diretor: Opus 5.5 · Auditado: `02-roteiro.json` v1 (Haiku, 16 falas) · Fontes reabertas hoje: ver `sources/cesarea.md`.
Formato: TikTok vertical 1080x1920, só PT. Validador (v2): **0 erros**, 76 s na conta do validador; ~72 s estimados com as pausas de imagem.

## Veredito: **APROVADO COM AJUSTES (já aplicados no `02-roteiro.json` v2)**

O roteiro v1 tinha **um erro de fato grave**, um erro de elenco e cara de template. Tudo foi corrigido direto no JSON e no `sources/cesarea.md`. O dono revisa depois.

---

## 1. Auditoria de fatos

| # | Fato no v1 | O que achei nas fontes (lidas hoje) | Situação |
|---|---|---|---|
| 1 | "Sem indicação médica, a cesárea a pedido só vale a partir da 39ª semana", citando a **Resolução CFM 2.144/2016** | A 2.144/2016 foi **revogada** pela **Resolução CFM 2.284/2020** (DOU 24/05/2021). A regra atual fala em **39 semanas completas (273 dias)**. Confirmado no PDF do CFM e no protocolo do HU-UFGD (2024) | **Corrigido.** Fala: "só com 39 semanas completas. É regra do Conselho Federal de Medicina". Callout: `A PEDIDO: SÓ COM 39 SEMANAS` |
| 2 | "A indicação precisa ser médica, e a cesárea não é rotina" | **Errado como regra.** A 2.284/2020 diz que é **direito da gestante**, em situação eletiva, optar pela cesárea, depois de informada de riscos e benefícios. A fonte do "não é rotina" (Ministério, Portaria 306/2016) **não abriu** nem na pesquisa nem hoje | **Cortado.** Entram dois fatos verdadeiros: "a gestante também pode pedir a cesárea, bem informada dos riscos" e "a decisão é conversada com o obstetra" |
| 3 | Útero aberto na parte de baixo | MSD PT ("é mais comum"), Cleveland, Better Health | **OK** |
| 4 | "Anestesia na coluna mantém a paciente acordada" | Cleveland, NHS, MedlinePlus, Better Health. Todas dizem "em geral"; a anestesia geral existe (rara) | **Ajustado:** "Na maioria das vezes, sim. A anestesia é nas costas e adormece a parte de baixo do corpo." ("Na coluna" soa como agulha na medula para leigo; "nas costas" é o que as fontes leigas dizem) |
| 5 | "Pode acompanhar o nascimento" | NHS (bebê levantado para a mãe ver), Cleveland (vê e segura logo) | **OK, mais concreto:** "levanta ele pra você ver" |
| 6 | Corte na pele "logo acima do púbis" ficou fora por ter 1 fonte | Agora tem 2: MedlinePlus ("logo acima do púbis") e NHS ("abaixo da linha do biquíni", em geral horizontal) | **Entra** como surpresa 1 |
| 7 | (novo) Puxões, sem dor | NHS e Better Health | **Entra** (responde ao medo real da gestante e dá a piada) |
| 8 | (novo) Cirurgia toda leva cerca de 1 hora | MedlinePlus (~1 h), NHS (40-50 min), Cleveland (45-90 min), Better Health (30-60 min) | **Entra** com "cerca de" |
| 9 | Fala "Resumindo: corte no ventre, útero aberto embaixo e anestesia na coluna" | Repete 3 falas anteriores | **Cortada** (regra: roteiro sem redundância) |
| 10 | "Cada parto tem seu caminho" | Opinião, sem fato | Trocada por "a decisão é conversada com o obstetra" (neutra e verdadeira) |

**Continua sem confirmação (fora do roteiro):** nível exato da dormência (fontes divergem: cintura x peito), pano na frente (só NHS; aparece só na imagem), bebê em 5 a 10 min (só NHS), dias de internação (fontes divergem), "músculos afastados, não cortados" (nenhuma fonte lida).

## 2. Anti-template (comparado com o Ep. 06 e o Ep. 08)
O v1 do Ep. 07 e o v1 do Ep. 08 eram o mesmo esqueleto: "Eu mostro, com a lupa" no gancho, "Surpresa um/dois/três" falado, "Quase isso, filho. Mas..." depois da piada, "Resumindo", CTA do Zeca apontando a tela. **Reprovado como estava.** No v2:
- Gancho da **família** (Zeca pergunta à tia grávida), não da Lupa para a câmera.
- "Surpresa um/dois/três" saiu da fala (a surpresa é a imagem, não o anúncio).
- A Lupa não responde a piada (um único momento cômico).
- Mecanismo de revelação próprio: **a lente de perfil** (ver `04c-plano-direcao.md`).

## 3. Elenco: a paciente tem de ser mulher adulta
O v1 punha o **Nico** como paciente de cesárea: erro. No elenco atual não há adulta compatível: Lupa é a médica, Vó Nena é idosa, Pipo é criança.
**Proposta (precisa do sim do Tulio antes de modelar):** personagem nova **Tia Bel** (nome provisório), **irmã da Lupa**, tia do Zeca e do Pipo, adulta, grávida.
- Arquétipo: a gestante calma e bem-humorada; faz a pergunta que a paciente faria.
- Silhueta/cor/adereço sugeridos: mesmas proporções do elenco, cabelo cacheado preso, bata de gestante coral (cor que ninguém do elenco usa), adereço: lenço de cabelo menta (liga à família da Lupa). Barriga de grávida como shape key (some no futuro, se ela voltar).
- Voz: **a definir** (feminina adulta, diferente da Raquel). 2 falas curtas (61 caracteres).
- Entra em `brand/cast.json` **só depois** do sim do Tulio (não editei o cast).
- Alternativas se o Tulio não quiser personagem nova: (a) a Lupa conta como o **Pipo nasceu** (ela é a mãe), em flashback, com a Lupa grávida em imagem de "lembrança"; (b) gestante sem rosto (só silhueta), o que esfria o vídeo. Recomendo a Tia Bel: ganha um rosto para histórias de gravidez e pós-parto.
- Pipo fica fora (tema de parto). Pixel fora (centro cirúrgico).

## 4. Piada (uma só)
v1: "Então é tipo o meu pé depois de horas no videogame!" Liga "dormência" a pé dormente, mas a anestesia não é "pé formigando", e a Lupa precisou corrigir (segunda fala só para desfazer a piada). Fraca.
**Três alternativas (escolha do Tulio):**
1. **Recomendada (no JSON):** `[amused] Puxão sem dor? Igual a mãe me tirando da cama!` Usa o fato novo ("puxões, sem dor"), a relação mãe e filho e a irreverência do Zeca. Popup 2D com a Lupa puxando o cobertor; ninguém corrige.
2. `[amused] Tia, se você vai estar acordada, pede pra filmarem o primeiro "oi" do meu primo!` Doce, mas longa e sem fato.
3. `[amused] Nasce pela linha do biquíni? Esse primo já chega de férias!` Liga ao corte baixo; risco: brincar com o corpo da gestante (testar com o Tulio).

## 5. Revisão médica necessária (obstetra e anestesista; bloqueia a publicação, não a voz)
1. "Na maioria das vezes" acordada: confirmar a proporção raqui/peridural x geral no Brasil (SUS e privado).
2. "Corte deitado, quase na linha do biquíni" e "abertura do útero na parte de baixo": confirmar se é a regra na prática brasileira.
3. "Puxões, mas sem dor": confirmar que não promete ausência total de desconforto.
4. "Levanta o bebê pra você ver": confirmar se é prática comum aqui (algumas equipes avaliam o bebê antes).
5. "Cerca de uma hora": confirmar.
6. Regra do CFM: confirmar que a **2.284/2020** segue vigente em 2026 e a redação "39 semanas completas".
7. Pedir uma fonte brasileira de obstetrícia (Febrasgo ou Ministério) para os fatos 2 a 5 (hoje só fontes estrangeiras e o MSD PT).

## 6. Roteiro v2 (já no JSON)
| # | Quem | Fala | Texto na tela |
|---|---|---|---|
| 1 | Zeca | Tia Bel, o bebê vai nascer de cesárea? Mas por onde ele sai? | POR ONDE O BEBÊ SAI? |
| 2 | Bel | Pergunta pra sua mãe, ela é a médica! | |
| 3 | Lupa | Na cesárea, o bebê nasce por um corte na barriga e outro no útero. | |
| 4 | Lupa | O corte da pele costuma ser deitado, lá embaixo, quase na linha do biquíni. | CORTE BAIXO E DEITADO |
| 5 | Lupa | No útero também: em geral, a abertura fica na parte de baixo. | ÚTERO ABERTO EMBAIXO |
| 6 | Bel | E eu vou estar acordada? | |
| 7 | Lupa | Na maioria das vezes, sim. A anestesia é nas costas e adormece a parte de baixo do corpo. | ANESTESIA NAS COSTAS |
| 8 | Lupa | Dá para sentir uns puxões, mas sem dor. | PUXÃO, SIM. DOR, NÃO. |
| 9 | Zeca | Puxão sem dor? Igual a mãe me tirando da cama! | |
| 10 | Lupa | Aí a equipe tira o bebê pela abertura e levanta ele pra você ver. | |
| 11 | Lupa | A cirurgia toda leva cerca de uma hora. | |
| 12 | Lupa | Sem motivo médico, a gestante também pode pedir a cesárea, bem informada dos riscos. | |
| 13 | Lupa | Mas, numa gravidez sem risco, só com 39 semanas completas. É regra do Conselho Federal de Medicina. | A PEDIDO: SÓ COM 39 SEMANAS |
| 14 | Lupa | Parto normal ou cesárea: a decisão é conversada com o obstetra. | DECIDA COM O OBSTETRA |
| 15 | Zeca | Comente BEBÊ e mande pra quem está esperando um! | COMENTE: BEBÊ |
| 16 | Lupa | Este vídeo não substitui consulta médica. Sutura em Pixel. | (aviso no alto) |

953 caracteres falados (sem marcas). Título sugerido para validar: "Cesárea: por onde o BEBÊ sai?" (29 caracteres).

## 7. Respostas do Tulio (2026-12-10)
- **Pipo** (6 anos, voz Nandinha `2X9Z76WMMBAwEqPIZQjd`) substitui o Zeca em roteiro, decupagem e direção. As seções acima que citam o Zeca são histórico.
- Falas novas ou trocadas:
  - gancho (Pipo): "Tia Bel, o que é cesárea? Por onde o bebê sai?"
  - cuidado1 (Lupa): "E a equipe deve cuidar de você com respeito do começo ao fim." Tela: CUIDADO E RESPEITO
  - cuidado2 (Lupa): "Na prática: explicar cada passo antes, ouvir a gestante e preservar a privacidade." Tela: EXPLICAR, OUVIR, PRESERVAR
  - cuidado3 (Lupa): "Por lei, ela também pode ter ao lado um acompanhante que escolher." Tela: ACOMPANHANTE É DIREITO
  - nascimento (Lupa): "Aí o bebê sai pela abertura, e levantam ele pra você ver." (para não repetir "equipe")
  - cta (Pipo): "Comenta BEBÊ e manda pra quem vai ganhar um priminho!"
- Fontes dos fatos novos: C8 a C11 em `sources/cesarea.md`.
- Tia Bel aprovada; voz só depois da personagem pronta. POV da mãe e selo "como vai ser" aprovados.
- **Último a produzir.** 1145 caracteres falados; ~88 s estimados.
- **Para a revisão médica/jurídica:** a Lei 14.737/2023 permite, em centro cirúrgico com restrição justificada pela equipe, só acompanhante que seja profissional de saúde. A fala usa "pode ter" e a imagem mostra a Lupa (médica) como acompanhante; confirmar se a frase precisa dessa ressalva.

## Tia Bel: decisão do Tulio (2026-12-10)
- Traços da Lupa (mesma pele #c98a63 e cabelo escuro #2b2d42), não ruiva. Irmã da Lupa, grávida.
- Referências em `../Referencias-Visuais/07-cesarea/` só para barriga, vestido e penteado.
- Bebê: o enrolado na manta (07-3-1) como guia. Selo: só "COMO VAI SER", grande.
- Voz: escolher depois do personagem pronto.
- **Atualização (mesmo dia):** o Tulio achou a referência muito ruim. A Tia Bel será criada **do zero, junto com ele**, em etapas com aprovação. Não usar 07-1 nem 07-2.
