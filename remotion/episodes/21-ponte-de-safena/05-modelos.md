# Ep. 21 (ponte de safena, a Vó Nena): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Não gastei crédito em voz, imagem de IA ou outro serviço. `Root.tsx` ficou intacto.

## O que foi criado

| Arquivo | O que é |
|---|---|
| `scripts/blender/lote_20_21_22_bp3d.py` (modos `coracao21`, `perna21`) | Gera o coração e a perna a partir do BodyParts3D |
| `public/modelos/ponte21/coracao.glb` + `.json` | Maquete do coração (escala 2). Malhas: Musculo (envelope de 5 mm), Coronarias, CoronariasEstreita (a DA apertada a 33% do comprimento), VeiasCardiacas, Aorta, TroncoPulmonar, CavaSup. Os vasos foram empurrados para fora do músculo (0,6 mm). O JSON traz o eixo da DA (48 pontos), o ponto do estreitamento, o ponto da ponte, o caminho da ponte (26 pontos, por fora de tudo) e a saída da aorta |
| `public/modelos/ponte21/perna.glb` + `.json` | Perna direita no espaço do `nena_v4`. Malhas: Femur, Patela, Tibia, Fibula, Safena (coxa, perna, trecho que sai, coxa alta) e veias Profundas (coxa e perna). As veias ficam dentro da pele da Nena e foram engrossadas para ler na lente |
| `src/episodes/safena21/text.ts` | Todos os textos PT/EN (chaves da decupagem + `obra`, `stent`, `remedio`, `caminhada`) |
| `src/episodes/safena21/Coracao21.tsx` | `CoracaoMaquete`: estreito ou normal, placa, DA em menta, a ponte que cresce, bolinhas do sangue que travam ou desviam e um pulso único suave |
| `src/episodes/safena21/Perna21.tsx` | `usePernaNaNena`: ossos e veias presos aos ossos thigh.R e shin.R. Com o joelho dobrado, um tubo liga as metades da veia por trás do joelho. O trecho da safena sai inteiro, sem corte |
| `src/episodes/safena21/Cenas21.tsx` | Sala (poltrona, mesinha, banquinho, janela, quadro), Nena sentada e presets de mãos, Pipo de pé, carrinho, cancela com texto |
| `src/episodes/safena21/Adesivos21.tsx` | Coraçãozinho, faixa OBRA, tubinho, marcador, remédio e tênis, cartão dividido (stent por dentro e ponte por fora, com vasos 3D) |
| `src/episodes/safena21/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep21-Modelos`) |

## Quadros de teste (`out/ep21/`)

Capas e cartões: capa-pt, capa-en, cartao-pt, cartao-en.

Planos:
- Início: nena-2, coracao-3, aperto-4 (e as variantes aperto-a/b/c), aperto-4-longe, pipo-5, cartao-6, cartao-7-en.
- Ponte: ponte-8, ponte-9, ponte-junta.
- Perna: origem-10, safena-11, safena-11-dentro, safena-11-joelho, reserva-13.
- Recuperação: vizinho-15, mas-16, remedio-17, carrinho-18, carrinho-19.
- Final: pedagio-20, pedagio-20-lado, pedagio-20-cima, abertos-20, cta-21, fecho-22.

Giros da maquete: ponte-giro-frente, ponte-giro-esq, ponte-giro-dir, ponte-giro-cima.

## Conferências

- **Ponte:** sai da aorta, passa por cima do tronco pulmonar e encosta na DA depois do aperto. Conferida nos quatro giros; não atravessa o músculo nem os vasos.
- **Músculo:** os buracos do envelope antigo sumiram. As coronárias, que o envelope novo engolia, foram empurradas para a superfície.
- **Abraço (pedagio-20):** é o abraço simples. Pipo fica encostado na frente e à esquerda da Nena, e a mão esquerda dela fica nas costas dele, por fora da camiseta. Os dois braços estão inteiros.
- **Braços:** sentada, a Nena tem as mãos sempre sobre as coxas ou o peito, por fora do poncho.

## Pontos fracos / dúvidas

- **aperto-4:** o close mostra a DA com o aperto e a faixa OBRA. É um close de superfície; dá para ler, mas não é tão nítido quanto o giro.
- **pedagio-20-lado:** de lado, o rosto do Pipo fica perto da câmera e esconde parte do abraço. Ajustei a câmera mas não voltei a renderizar este quadro. De frente, o abraço lê bem.
- **Lente da perna (safena-11):** as veias ficam finas mesmo engrossadas. A safena acesa em menta lê; as profundas são discretas.
- **Proporção:** o Pipo de pé ao lado da Nena sentada fica com a cabeça bem acima da dela (capa, cta). É a escala real dos dois modelos.
