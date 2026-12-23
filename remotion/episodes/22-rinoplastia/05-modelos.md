# Ep. 22 (rinoplastia, a Tia Bel): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Não gastei crédito em voz, imagem de IA ou outro serviço. `Root.tsx` ficou intacto.

## O que foi criado

| Arquivo | O que é |
|---|---|
| `blender/tia_bel_v15.py` → `public/cast3d/bel_v15.glb` (+ `blender/out/tia-bel-prototipo/v15/`) | **Bel sem barriga.** Parte do `Tia-Bel-v14.blend` (só leitura) e tira o shape key 'Gestação avançada'. O vestido, que tinha sido modelado para a barriga, é puxado para perto do corpo na frente do tronco e ganha uma saia em A desde o quadril. Renders de frente, de lado e em 3/4 estão em `v15/`. **O `bel_v14.glb` não foi mexido** |
| `src/brand/Cast3D.tsx` | Única mudança: o id `"bel_v15"` entrou no tipo `CastId` (só acréscimo) |
| `scripts/blender/lote_20_21_22_bp3d.py` (modo `nariz22`) → `public/modelos/rinoplastia22/nariz.glb` + `.json` | Diorama do nariz (1 unidade = 100 mm). Malhas: Septo (cartilagem, vômer e lâmina do etmoide), SeptoTorto (desvio em C para a esquerda do paciente, a 1 mm do corneto), ossos nasais, cartilagens laterais e alares, cornetos, maxilas. O JSON traz as narinas e os corredores do ar, reto e torto |
| `scripts/blender/aderecos22.py` → `public/modelos/rinoplastia22/bel_aderecos.glb` + `.json` | Adereços moldados na malha do `bel_v15`: Tala (placa branca de 3,5 mm entre os olhos), Roxo_E/D (película do arroxeado sob os olhos) e Alca_E/D (alça da câmera, 2 cm à frente do vestido e do colar, que some sob o cabelo) |
| `src/episodes/rinoplastia22/text.ts` | Todos os textos PT/EN (chaves da decupagem + `semana`, `mes`, `ano`, `spray`) |
| `src/episodes/rinoplastia22/Nariz22.tsx` | `NarizDiorama`: corte de frente (plano coronal), septo reto/torto/endireitado, destaque menta, pulso único, bolinhas de ar (o lado esquerdo trava com o septo torto), marcas por dentro das narinas, pontas da luva. Também a placa `PlacaMao` (MÃO ÚNICA/DUPLA) |
| `src/episodes/rinoplastia22/Cenas22.tsx` | Estúdio (fundo de papel curvo, softbox, porta, tripé com câmera, banquinho, skate no chão). `BelEstudio` (de pé ou sentada) traz câmera no pescoço, tala e arroxeado presos aos ossos spine e head. Também `ZecaPorta22` (sem skate na mão) e `CameraBloco` |
| `src/episodes/rinoplastia22/Adesivos22.tsx` | Visor (cantos de foco, REC, botão, obturador), silhueta do rosto, polaroide com a foto do vôlei, spray que murcha, cartão FORMATO/RESPIRAÇÃO, setas de ar, régua (semanas até 1 ano, com folhinhas), placa de texto, popup do bebê (bebe_v4 de manta e touca, esticando a mão) |
| `src/episodes/rinoplastia22/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep22-Modelos`) |

## Quadros de teste (`out/ep22/`)

Capas e cartão: capa-pt, capa-en, cartao-pt.

Conferências do modelo:
- Corpo: bel-frente, bel-lado, bel-sentada-frente, bel-sentada-lado.
- Câmera no pescoço: camera-34, camera-lado.
- Mão perto do nariz: dedo-lado, dedo-ponta-lado.
- Tala em vários ângulos: tala-frente, tala-45e, tala-45d, tala-perfil, tala-baixo, tala-cabeca-gira.
- Estados do nariz: nariz-reto, nariz-torto, nariz-inteiro.

Planos:
- Começo: mao-unica-2, septo-3, septo-4, bolada-5, bolada-6, spray-7.
- Problema: nao-8, nao-9, dentro-10, dentro-11, dentro-12.
- Conversa: zeca-13, gosta-14.
- Depois: tala-15, tala-16, mas-17, mas-18.
- Final: auto-19, auto-20, cta-21, fecho-22.

## Conferências

- **Vestido de frente e de lado (em pé):** a barriga sumiu e o vestido cai reto. Não sobra volume.
- **Câmera no pescoço:** o corpo da câmera fica 1,4 cm à frente do peito. A alça sobe pelo peito, à frente do colar, e entra sob o cabelo. Não atravessa o vestido nem o colar (camera-34).
- **Tala:** acompanha a cabeça girada (tala-cabeca-gira) e não flutua de frente, a 45° nem de baixo. De perfil, o cabelo cobre o rosto.
- **Arroxeado:** é suave, lilás e fica só sob os olhos (tala-frente, mas-17).
- **Bebê:** sempre de manta, touca e gola.

## Pontos fracos / dúvidas

- **Sentada:** o vestido do modelo não acompanha as coxas e a saia fica pendurada atrás das pernas (bel-sentada-frente/lado). Nos planos sentados usei só PP/PM da cintura para cima (tala-15, tala-16, mas-17). Se o Tulio quiser plano aberto sentada, é preciso refazer a saia no Blender ou deixar a Bel em pé.
- **Dedo no nariz (mao-unica-2, gosta-14, capa):** a mão da Bel não tem dedos articulados. Ela fica parada a alguns centímetros do rosto, à frente da boca, e lê mais como "mão perto da boca" do que como "dedo na narina". Sugestão para a montagem: trocar a ação por um adesivo 2D (seta ou dedinho) ao lado do nariz.
- **Luvas no visor (dentro-10):** as pontas da luva não aparecem no corte de frente; ficam atrás da maxila. O plano mostra só o septo endireitando. Pode virar um adesivo 2D de luva na borda do visor.
- **mas-17:** a mão aberta da Lupa saiu do quadro, então o plano ficou sem ela. Falta reposicionar.
- **Nariz por dentro:** o reto e o torto diferem pouco de frente (o desvio é de 5 mm). As bolinhas de ar e a placa fazem a leitura. Dá para exagerar o desvio no script se precisar.
- **dentro-12 (vista de baixo):** confuso por causa da maxila. As marcas menta aparecem, mas pode ser melhor fazer em 2D.
- **septo-3:** a Lupa aparece de lado e cortada; a lupa encosta no visor do tripé.
- **Capa:** o título fica bem perto da cabeça do Zeca. A última correção de câmera (personagens mais baixos) não foi renderizada.
