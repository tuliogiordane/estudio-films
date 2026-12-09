# Ep. 03 (stent), roteiro v3: Direção 1 (auditoria de fatos e aprovação)

Data: 2026-12-09 · Diretor: Opus 5.5 · Arquivo auditado: `02-roteiro-v3.json` (18 falas, PT)
Base: `01b-pesquisa-v3.md`, `01-pesquisa.md`, `sources/stent.md`, `AGENTE.md`, `fotografia.md` (regras-mãe), `config/niches.json` (riscos de cirurgia).
Formato: Shorts + Reels + TikTok, vertical, PT, 60 a 90 s. Elenco do Tulio: Lupa explica, Vó Nena é a paciente, Nico é o acompanhante cômico.

## Veredito: **APROVADO COM AJUSTES**

Os fatos médicos estão certos e têm 2 fontes lidas hoje. O texto fica dentro do teto (1109 caracteres de 2000), a duração cabe e não há sangue. Antes da voz, faltam 6 ajustes obrigatórios: lógica (Nico e Nena falam de coisas que ainda não foram ditas), redundância entre falas seguidas, uma frase médica absoluta demais e uma piada que repete o v2. Também há 2 ajustes recomendados. O texto exato vai abaixo.

---

## 1. Auditoria de fatos (fontes abertas na web em 2026-12-09)

| # | Fala (beat) | Fato | Fonte 1 (lida hoje) | Fonte 2 (lida hoje) | Situação |
|---|---|---|---|---|---|
| 1 | coronaria | Coronárias levam sangue ao músculo do coração | MedlinePlus, Coronary Artery Disease ("carry blood and oxygen to your heart muscle") | NHLBI, Coronary Heart Disease (registrada em 2026-12-08) | **OK** |
| 2 | placa | Gordura e colesterol se acumulam na parede: placa | MedlinePlus 007473 ("fat and cholesterol that builds up on the inside of artery walls") | MedlinePlus CAD (placa de gordura, colesterol, cálcio); Harvard Health, plaque ("fatty plaque") | **OK** |
| 3 | estreita | A placa estreita e chega menos sangue | MedlinePlus CAD (estreita e pode bloquear o fluxo) | NHLBI CHD causes (registrada em 2026-12-08) | **OK** |
| 4 | racha | A placa racha e forma um coágulo que bloqueia o vaso | NHLBI, Heart Attack Causes (a placa rompe, o coágulo se forma e, **se crescer o bastante**, bloqueia o fluxo) | Harvard Health, plaque (a ruptura causa um coágulo que bloqueia o fluxo) | **Corrigir:** "que bloqueia" é absoluto. A NHLBI condiciona ao tamanho do coágulo (texto no ajuste A4) |
| 5 | pulso | Cateter fino pelo pulso sobe pelo braço até o coração | Texas Heart (radial no punho; cateter fino pelas artérias do braço até o peito) | MedlinePlus 007473 ("arm or wrist, or … groin") | **OK.** Obs.: o link Harvard "Wrist artery" continua 404 e não conta como fonte |
| 6 | balao | O balão empurra a placa contra a parede | MedlinePlus, série 100160_5 ("compress the blockage against the artery wall") | Cleveland Clinic, Angioplasty ("forces plaque against your artery wall") | **OK** |
| 7 | stent | Stent é um tubo de malha metálica que mantém a artéria aberta | MedlinePlus 000091/007473 ("small, metal mesh tube") | AHA, Stent ("tiny wire mesh tube that keeps an artery propped open"); NHLBI Stents | **OK** |
| 8 | mas | Não cura a causa e a artéria pode voltar a estreitar | MedlinePlus 007473/000091 ("does not cure the cause… may become narrow again") | AHA, Stent (reestenose: "the artery narrows again") | **OK** |
| 9 | antiplaqueta | Antiplaquetários para evitar coágulo no stent | MedlinePlus 000091 (aspirina + clopidogrel/prasugrel/ticagrelor, para evitar coágulo na artéria e no stent) | NHLBI Stents (antiplaquetário para evitar coágulo no stent); AHA | **OK** |
| 10 | antiplaqueta | "Não pare sozinho" | MedlinePlus 000091 (não parar sem falar com o médico) | Cleveland Clinic (falar com o médico antes de parar); AHA (parar aumenta o risco) | **OK** |
| 11 | hook / resposta | Dá para reabrir a artéria sem abrir o peito | NHLBI Stents (procedimento por cateter, "not considered major surgery", sem incisão grande) | Cleveland Clinic ("less invasive than … bypass surgery") | **OK.** Estas duas fontes valem para "sem abrir o peito", que no `01b` constava só como derivação. **Registrar NHLBI Stents e Cleveland como fontes desta frase em `sources/stent.md`** (não editei) |

Fatos cortados: nenhum. Nada novo sem fonte entrou no roteiro. A paciente acordada, a anestesia local, o raio-X, as porcentagens e os prazos continuam de fora, como deve ser.

Ressalva de honestidade, que não reprova: nem todo caso pode ser tratado por cateter, porque depende da artéria e do paciente (Harvard: artérias finas ou tortuosas; Hopkins só em resumo de busca). O roteiro diz "dá pra", não "sempre", então pode seguir. Não transformar isso em "sempre" na legenda nem na descrição.

Pendências que continuam (não bloqueiam a voz; bloqueiam a publicação): revisão de cardiologista intervencionista, leitura da diretriz SBC/SBHCI e citar a Harvard pelo domínio que abre (harvardhealth.org abriu hoje com o artigo de placa; o "Wrist artery" dá 404).

---

## 2. Checagens de roteiro

| Item | Resultado |
|---|---|
| Gancho | Pergunta honesta e com bom eixo novo ("sem abrir o peito"). Falada, tem 56 caracteres e leva cerca de 3,5 a 4 s. Para estar **inteira na tela no quadro 0** (capa), o texto da capa precisa trazer a pergunta toda; o callout atual "SEM ABRIR O PEITO?" é só metade. Ver ajuste B1 |
| Problema → solução → "mas…" | Ok: coronária → placa → estreita → racha/coágulo → pulso/cateter → balão → stent → **"Mas o stent não cura a causa"** → remédio |
| Resposta à promessa | Ok: o beat `resposta` devolve a pergunta do gancho antes do CTA |
| CTA só nos 2 últimos beats | Ok: `comment` (Nico) e `share` (Lupa) |
| Aviso de saúde | Ok: "Isso não substitui consulta médica." no último beat, com o aviso também no rodapé (cena) |
| Sangue | Ok: coágulo "cinza claro, sem líquido", pontinhos claros no fluxo, sem corte de tecido |
| Humor do Nico | Não zomba da doença nem muda fatos. **Mas** "Atalho pelo pulso?" (beat 3) revela o pulso 6 falas antes de a Lupa explicar, e o Nico não teria como saber disso. Ver A1 |
| Redundância entre falas seguidas | **Falha em 3 pontos:** (a) "artéria" em 4 falas seguidas (balao → stent → mola → mas); (b) "Então…" abre as duas perguntas preocupadas da Nena; (c) "Dá pra / Dá para" no gancho, no pulso e na resposta. Ver A2, A5 e A6 |
| Lógica | **Falha:** a Nena pergunta "o remédio vai ser pra sempre?" antes de alguém falar em remédio, e a Lupa não responde ao "pra sempre". Ver A5 |
| Distribuição | Lupa 11 falas (847 caracteres, 76%); Nena 3 (123); Nico 3 (139). Os papéis estão certos (Lupa explica, Nena é paciente, Nico faz humor). A Nena ainda não se apresenta como paciente: só a mão no peito sugere isso. Ver A3 |
| Caracteres falados (sem marcas) | **1109 / 2000.** Com os ajustes: cerca de 1090 |
| Duração estimada | ~200 palavras. Com a ElevenLabs v4 em PT (~14 a 16 caracteres/s), são 70 a 79 s de fala e mais ~5 s de respiros entre 18 falas: **~75 a 85 s**. Cabe em 60 a 90 s |
| Política e nicho | Personagens originais, sem médico real, sem sangue, com aviso. Ok |
| Adereços | O adesivo 2D da mola está ok (regra de popup). O comprimido "de blocos" é cenário, não fica na mão de ninguém. Ok |

### Não é remake? (comparação com `02-roteiro.json` e `02-roteiro-v2-comico.md`)
- **Novo:** o eixo do gancho ("sem abrir o peito" em vez de "pelo pulso"); a dramaturgia guiada pelas perguntas da Nena paciente (medo, remédio); o beat explícito de resposta; o beat da coronária; o Nico na janela com piadas novas (relógio, mola de caderno, em vez de encanador e crochê). Fica aprovado.
- **Repetido do v2:** (1) a fala 2 da Nena, "achava que era cirurgia grande", é o mesmo mal-entendido do v2 ("Achei que abriam o peito todo!"), na mesma posição, logo depois do gancho. (2) A analogia visual da malha logo depois do stent (crochê no v2, mola agora) ocupa a mesma vaga. A mola pode ficar: a piada e quem fala mudaram. A fala da Nena precisa mudar (A3).
- As frases médicas de placa, estreita e "mas" são quase literais do v1/v2. Aceito porque é o texto já auditado. A cadeia científica é a mesma porque o procedimento é o mesmo; o que torna o episódio único é a pergunta "sem abrir o peito" e a Nena paciente puxando a explicação.

---

## 3. Ajustes

### Obrigatórios (antes de gerar voz)

**A1 · `atalho` (Nico)**: não revelar o pulso antes da hora. A piada vira uma pergunta que a Lupa responde no beat `pulso`.
- De: `[amused] Atalho pelo pulso? O relógio fica com ciúme!`
- Para: `[amused] E entra por onde? Pela orelha?`
- (Se o Tulio quiser manter o relógio, ele entra **depois** do beat `pulso`, sem repetir "pulso": `[amused] Ih, meu relógio vai ficar com ciúme!`. Nesse caso o `atalho` sai, para o Nico não ter 4 falas.)
- Cena: Nico na janela, apontando para a própria orelha, com cara de dúvida. Nada de objeto 3D.

**A2 · `pulso` (Lupa)**: responder ao Nico e tirar o "Dá para", que repete o gancho.
- De: `Dá para agir pelo pulso: por ali, um cateter fino sobe pelo braço até o coração.`
- Para: `Pelo pulso! Por ali, um cateter fino sobe pelo braço até o coração.`

**A3 · `susto` (Nena)**: a fala atual repete o mal-entendido do v2. A nova fala apresenta a Nena como paciente e traz humor de reação, sem dado médico.
- De: `[surprised] Como assim? Eu achava que era sempre cirurgia grande!`
- Para: `[surprised] Ué! Meu médico falou em stent, e eu já fui rezar um terço!`
- (É uma sugestão de texto: as piadas são do Tulio. A regra fixa é não repetir o "achei que abriam o peito" e deixar claro que ela é a paciente.)

**A4 · `racha` (Lupa)**: precisão (o coágulo bloqueia **se crescer o bastante**, segundo a NHLBI) e resposta direta ao "pode fechar de vez?".
- De: `Sim, quando a placa racha, forma-se um coágulo que bloqueia o vaso.`
- Para: `Sim. Se a placa racha, forma-se um coágulo, e ele chega a bloquear o vaso.`

**A5 · `remedio` (Nena) + `antiplaqueta` (Lupa)**: a Nena não pode falar de um remédio que ninguém citou, e a resposta tem de responder a pergunta. Sai também o "Então" repetido e o "pra sempre", que ficaria sem resposta: o prazo depende do caso e não entra no roteiro.
- `remedio` de: `[worried] Então o remédio vai ser pra sempre?`
- Para: `[worried] E depois, vou ter que tomar remédio?`
- `antiplaqueta` de: `O médico receita antiplaquetários para evitar coágulo no stent. Não pare sozinho.`
- Para: `O médico vai receitar antiplaquetários, para evitar coágulo no stent. Não pare sozinho.`

**A6 · Tirar "artéria" de 4 falas seguidas** (balao → stent → mola → mas).
- `balao` de: `O médico infla um balão, que empurra a placa contra a parede da artéria.`
- Para: `O médico infla um balão, que empurra a placa contra a parede.`
- `mola` (Nico) de: `[amused] Parece mola de caderno, só que dentro de uma artéria!`
- Para: `[amused] Parece mola de caderno! Só falta a folha.`
- (Assim, "artéria" fica só em `stent` e em `mas`, separados pela piada.)

### Recomendados

**B1 · Capa / callout do `hook`**: a pergunta tem de estar inteira na tela no quadro 0 (regra da capa no `AGENTE.md`).
- Callout de: `SEM ABRIR O PEITO?`
- Para (2 linhas): `REABRIR UMA ARTÉRIA DO CORAÇÃO` / `SEM ABRIR O PEITO?`

**B2 · `placa` (Lupa)**: "nessa parede" aponta para uma parede que ninguém citou (a fala anterior fala de artérias).
- De: `Com os anos, gordura e colesterol se acumulam nessa parede: é a placa.`
- Para: `Com os anos, gordura e colesterol se acumulam na parede delas: é a placa.`

### Nota para a decupagem (não é ajuste de roteiro)
O Nico foi definido como **acompanhante** da Nena, mas o roteiro o põe sozinho na janela redonda. A decupagem deve decidir se ele aparece ao lado da Nena (two-shot) pelo menos uma vez, para o papel de acompanhante ficar visível. Isso é dúvida de direção: perguntar ao Tulio antes.

---

## 4. Roteiro com os ajustes (para conferência; o JSON não foi editado)

| # | Quem | Fala (com marca) |
|---|---|---|
| hook | Lupa | [curious] Dá pra reabrir uma artéria do coração sem abrir o peito? |
| susto | Nena | [surprised] Ué! Meu médico falou em stent, e eu já fui rezar um terço! |
| atalho | Nico | [amused] E entra por onde? Pela orelha? |
| coronaria | Lupa | Essas artérias são as coronárias. Elas levam sangue ao músculo do coração. |
| placa | Lupa | Com os anos, gordura e colesterol se acumulam na parede delas: é a placa. |
| estreita | Lupa | A placa estreita o caminho, e chega menos sangue ao coração. |
| medo | Nena | [worried] Então a artéria pode fechar de vez? |
| racha | Lupa | Sim. Se a placa racha, forma-se um coágulo, e ele chega a bloquear o vaso. |
| pulso | Lupa | Pelo pulso! Por ali, um cateter fino sobe pelo braço até o coração. |
| balao | Lupa | O médico infla um balão, que empurra a placa contra a parede. |
| stent | Lupa | Depois, fica no lugar um stent: um tubo de malha metálica que mantém a artéria aberta. |
| mola | Nico | [amused] Parece mola de caderno! Só falta a folha. |
| mas | Lupa | Mas o stent não cura a causa. A artéria pode voltar a estreitar. |
| remedio | Nena | [worried] E depois, vou ter que tomar remédio? |
| antiplaqueta | Lupa | O médico vai receitar antiplaquetários, para evitar coágulo no stent. Não pare sozinho. |
| resposta | Lupa | A resposta: dá para reabrir a artéria pelo pulso, sem abrir o peito. |
| comment | Nico | [warmly] Quer ver mais? Comenta PULSO aqui embaixo! |
| share | Lupa | [warmly] Isso não substitui consulta médica. Envie para quem precisa entender. |

Com todos os ajustes: **~1090 caracteres falados**, duração estimada de 75 a 85 s. O "dá para" da resposta ecoa o gancho de propósito: é a devolução da promessa, e as duas falas ficam longe uma da outra.

## Fontes abertas nesta Direção (2026-12-09)
- MedlinePlus 007473: https://medlineplus.gov/ency/article/007473.htm
- MedlinePlus 000091: https://medlineplus.gov/ency/patientinstructions/000091.htm
- MedlinePlus série 100160_5: https://www.medlineplus.gov/ency/presentations/100160_5.htm
- MedlinePlus Coronary Artery Disease: https://medlineplus.gov/coronaryarterydisease.html
- AHA, Stent: https://www.heart.org/en/health-topics/heart-attack/treatment-of-a-heart-attack/stent
- NHLBI, Heart Attack Causes: https://www.nhlbi.nih.gov/health/heart-attack/causes
- NHLBI, Stents: https://www.nhlbi.nih.gov/health/stents
- Texas Heart Institute, Radial Artery Access: https://texasheart.org/heart-health/heart-information-center/topics/radial-artery-access
- Cleveland Clinic, Angioplasty: https://my.clevelandclinic.org/health/treatments/22060-angioplasty
- Harvard Health, plaque (harvardhealth.org, 14/07/2023, resto do texto sob assinatura): https://www.harvardhealth.org/heart-health/our-evolving-understanding-of-the-problem-with-plaque
- Falhou: Johns Hopkins, Angioplasty and Stent Placement (403). Não conta como fonte.
