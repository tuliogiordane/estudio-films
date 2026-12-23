# Ep. 20 (amígdalas, parte 2: a cirurgia do Pipo): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Não gastei crédito em voz, imagem de IA ou outro serviço. `Root.tsx` ficou intacto e nenhum arquivo de `amigdalas19` foi editado: só importo dele (`G19`, `Labios`, `Sorvete`, `MAOS_NO_PEITO`, `PIJAMA`).

## O que foi criado

| Arquivo | O que é |
|---|---|
| `public/modelos/amigdalas19/garganta.glb` (reaproveitado) | Língua, palato mole e úvula do BodyParts3D, os mesmos do Ep. 19 |
| `src/episodes/amigdalas20/text.ts` | Todos os textos PT/EN (chaves da decupagem + `pipo`, `tracinhos`, `ultima`, `semanas`, `gelatina`, `picole`, `sorvete`) |
| `src/episodes/amigdalas20/Garganta20.tsx` | `BocaSaida` com carregador próprio, amígdalas em amêndoa com 9 criptas e saída pela boca. As amígdalas vão para o meio, deitam (giram 90°) e passam no vão entre a língua e o céu da boca, uma de cada vez. Depois fica o leito liso e fechado, com pulso único. Sem instrumento e sem corte à mostra |
| `src/episodes/amigdalas20/Cenas20.tsx` | Os cenários e o elenco, listados abaixo |
| `src/episodes/amigdalas20/Adesivos20.tsx` | Página com 7 tracinhos e régua "7 NUM ANO", última página com o adesivo e a capa que fecha, estrelas de sono, casinha, copo que enche, picolé, gelatina, salgadinho com a placa DEPOIS, interrogação, cartão de alerta (gotinha vermelha lisa e seta até o HOSPITAL) |
| `src/episodes/amigdalas20/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep20-Modelos`) |

O que tem em `Cenas20.tsx`:
- **Consultório:** porta com estetoscópio, maca, balcão. Pipo sentado na maca com o travesseiro no colo e as mãos em cima dele. Mão de luva com a lanterninha.
- **Sala de cirurgia:** mesa infantil, travesseiro, lençol até o peito e luz redonda suave. Pipo deitado de pijama, com a pose aprovada no Ep. 19 (mãos no peito, por cima do lençol).
- **Sala de casa:** sofá, cobertor dobrado sobre as pernas do Pipo, mesinha, batente. Lupa sentada ao lado. Zeca no batente sem skate. Caderno 3D aberto.

## Quadros de teste (`out/ep20/`)

Capas e cartões: capa-pt, capa-en, cartao-pt, cartao-en.

Consulta: caderno-2, porta-3, consulta-5, medo-6, maca-lado.

Cirurgia:
- Anestesia: anestesia-7a, anestesia-7b, anestesia-7c (0%, 50% e 100% da grua) e anestesia-8.
- Mesa: mesa-lado, mesa-braco, como-11.
- Boca: como-9 e a saída quadro a quadro (saida-00, saida-20, saida-40, saida-60, saida-80, saida-100).

Em casa: sofa-12, sofa-lado, sofa-cima, recuperacao-13, premio-14, gelado-16, zeca-17.

Aviso e final: alerta-18, alerta-19, fim-20, fim-20-fecha, mesinha-caderno, cta-21, fecho-22.

## Conferências

- **Pipo deitado:** os braços ficam inteiros e por cima do lençol nos três pontos da grua (7a, 7b, 7c), de cima (anestesia-8) e de lado (mesa-lado, como-11). O rosto fica calmo e sorrindo, sem instrumento na mesa.
- **Saída das amígdalas:** confere nos 6 quadros. Nenhuma amígdala atravessa língua ou palato, e as duas não se encostam.
  - A esquerda do paciente sai primeiro e a direita só começa quando a primeira já passou do meio.
  - O caminho fica entre y −0,01 e +0,04. Deitada, a amígdala vai de −0,05 a +0,05 em volta dele: fica abaixo do céu da boca duro (y 0,074) e acima da língua (−0,06).
- **Sofá:** de frente, de lado e de cima, as pernas do Pipo ficam sob o cobertor e as mãos por cima dele. A Lupa sentada não atravessa o sofá.
- **Roupa:** o Pipo está sempre de camiseta ou pijama.

## Pontos fracos / dúvidas

- **Saída de cima (saida-cima-40/70):** a câmera ficou dentro do céu da boca e o quadro não serve. A conferência vale pela vista de frente.
- **consulta-5:** a lanterninha ficou grande, perto da câmera, apontando para cima e não para a boca. Precisa girar a mão no corte. A luz agora é só um ponto (tirei o cone translúcido, que cobria o rosto).
- **Lupa sentada (sofa-cima):** com o joelho dobrado a 90°, a calça mostra manchas claras nos joelhos. Vale olhar de perto.
- **Cobertor:** é de blocos (caixa + aba), sem dobra macia.
- **premio-14:** o close do rosto deixa pouco espaço; o sorvete encosta na bochecha.
- **zeca-17:** é contra-plongée baixo; o Zeca fica de lado no batente.
- **como-11:** de lado, o braço sobre o peito aparece dobrado para cima. Não atravessa nada, mas fica pouco natural.
