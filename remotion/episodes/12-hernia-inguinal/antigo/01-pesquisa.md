# Episódio 12: hérnia inguinal. Pesquisa

Data da consulta: 2026-12-10. Plataforma: Shorts/Reels/TikTok (vertical, só PT-BR). Duração-alvo 70 a 88 s (~1.000 a 1.150 caracteres de fala). Episódio novo, escrito para este tema.
Fontes e links: `sources/hernia-inguinal.md`.

## Fato central
A hérnia inguinal é um caroço na virilha, em geral indolor ou com desconforto leve. A cirurgia depende de sexo e de sintomas. Homens sem sintomas podem só observar. Em mulheres, a cirurgia é indicada mesmo sem sintomas. Hérnia presa ou estrangulada é urgência (H1, H2, H3, H4).

## Pergunta do espectador
"Preciso operar esse caroço na virilha?" Resposta visual: o fluxo de decisão (homem ou mulher, com ou sem sintoma) e o caso de urgência.

## Escolha do paciente
Nico, o "você" do canal, adulto. A hérnia inguinal atinge adultos. Lupa explica.

## Problema → solução → mas
- Problema: o caroço na virilha, que cresce em pé (H2, H4).
- Solução: a cirurgia é indicada em mulheres e em homens com sintomas (H1, H3).
- Mas: homens sem sintomas podem só observar (H1, H3). E hérnia presa ou estrangulada é urgência (H1, H3, H4).

## Três surpresas para o espectador
1. O caroço muda com a posição: cresce em pé, diminui deitado (H2, H4, H3).
2. Homem sem sintomas pode só observar. Mulher é operada mesmo sem sintomas (H1, H2, H3).
3. Hérnia presa ou estrangulada é urgência, e a dor forte que não volta pede pronto-socorro (H1, H3, H4).

## Termos técnicos (para callouts)
- Hérnia inguinal (caroço na virilha).
- Virilha.
- Hérnia presa (encarcerada) e estrangulada.
- Observação (vigilância sem cirurgia).
- Pronto-socorro.

## Erros comuns que NÃO devem ser ditos
- "A cirurgia precisa ser feita em até 4 horas": só resultado de busca, NÃO CONFIRMADO. Não usado.
- "Hérnia sem sintoma nunca precisa de cirurgia": errado para mulheres (H1, H2).
- Técnica (aberta, laparoscópica, malha): não lida em página. Não usado.
- Probabilidade de sintoma em 2 anos (70%): só H1. Não usado.
- Recuperação em dias ou semanas: não confirmado. Não usado.
- Qualquer dado de hospital universitário brasileiro: não encontrado. Não usado.

## Piadas: 8 opções (uma só no episódio)
1. Zeca: "Então o caroço pode ganhar nome? Vou chamar de Gustavo!" Lupa: "Pode, meu filho. Mas ele precisa da avaliação do médico, mesmo assim." (usada)
2. Zeca: "Se ele for do time do Corinthians, a gente faz torcida?" Lupa: "Torcida, não. Consulta, sim."
3. Zeca: "Ele tem nome de caroço de bolo, então?" Lupa: "Bolo não, meu filho. Caroço, só na virilha."
4. Zeca: "Posso dar um apelido, tipo Juvenal?" Lupa: "Pode, mas agenda a consulta antes."
5. Zeca: "E se ele ficar com saudade e voltar sozinho?" Lupa: "Ele volta sozinho pra dentro, sim. Por isso ele some deitado."
6. Zeca: "Então é um caroço tímido, que se esconde quando eu me deito?" Lupa: "Ele se esconde, sim. Mas não some pro médico."
7. Zeca: "Vou correr com ele e ver se ele cansa primeiro." Lupa: "Ele cansa de você. Mas o cansaço não é diagnóstico."
8. Zeca: "Ele pode ser meu segundo coração?" Lupa: "Não, meu filho. Coração é um só, e ele é de outra história."

Melhor opção: nº 1. É a que tem o caroço como personagem e a resposta fala do ponto central (avaliação médica). Opção 5 explica a mudança com o corpo deitado, mas é mais longa e repete o que a cena já mostra.

## Autoverificação (cada fato do roteiro → fonte 1 → fonte 2)

| Fato no roteiro | Fonte 1 | Fonte 2 | Status |
|---|---|---|---|
| Caroço na virilha, em geral indolor ou com desconforto leve | H2 | H4 | ok |
| Cresce em pé | H2 (aumenta em pé) | H4 (piora com esforço) | ok, H4 diz "esforço" |
| Diminui deitado, volta para dentro | H2 | H3 | ok |
| Homem sem sintomas: observação | H1 | H3 | ok |
| Homem com sintomas: cirurgia | H1 | H3 | ok |
| Mulher: cirurgia mesmo sem sintomas | H1 | H2 | ok |
| Hérnia presa ou estrangulada é urgência | H1 | H3 | ok |
| Dor forte que não volta, com náusea ou vômito: pronto-socorro | H3 | H4 | ok |
| Aviso "não substitui consulta" | regra do canal | | ok |

Frases sem fonte, retiradas: "A cirurgia é feita logo" foi mantida só como "urgência" (H3, H4). "Quem decide é o seu cirurgião": regra do canal.
Nota: H2 e H3 são da mesma editora (MSD). Tratar como parcialmente independentes.

## Validação
`node scripts/publish/validate.mjs --platform tiktok --narration episodes/12-hernia-inguinal/02-roteiro.json`: 0 erros, 15 beats, 75 s.

## Pendências
- Sem fonte universitária brasileira lida para hérnia. Não encontrei protocolo de hospital universitário. Buscar nos sites de HU-UFJF, HUCFF, Unicamp ou no Hospital de Clínicas (sites de cirurgia geral).
- Voz do Nico (ElevenLabs v4) ainda não aprovada.
- Técnicas e recuperação não confirmadas: não entram no roteiro.
