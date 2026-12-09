# Reconstruir um GLB do zero em three.js (método do estúdio) — v1, 2026-12-09

Objetivo: o Tulio traz **um GLB + uma imagem de referência**; o Claude entrega o mesmo objeto/personagem **construído em código three.js (R3F)**, limpo, leve, com pivôs e rig que servem à animação. O GLB é **instrumento de medição**, não ativo: nada de copiar a malha; reconstrói-se com primitivas, curvas e geometrias geradas, e se confere contra o original.

Inspiração estudada: projeto aberto *img2threejs* (código procedural em vez de malha; GLB como régua; gates de verificação; "olhe a imagem: se a métrica e o render discordam, o render está certo"). Usamos a ideia, não o pipeline pesado deles (voxel/Surface Nets, Tripo pago). Nossa ferramenta própria: `scripts/glb/analisar-glb.mjs`.

## 1. Medir (sempre antes de modelar)
Rodar `node scripts/glb/analisar-glb.mjs <arquivo.glb> --json out/<nome>.json`. Ele entrega, por parte:
- **dim** (x×y×z em metros, mundo), **centro**, min/max → posição e escala de cada primitiva.
- **hierarquia** de nós (pivôs e grupos), **skin** (nº de juntas, raiz), **morphs**, **animações**.
- **materiais** (cor sRGB em hex, metal, rugosidade, textura, alpha).
- **caixa orientada (PCA)**: extensões ao longo dos eixos principais e direção do eixo maior (para girar cilindros/cápsulas).
- **enchimento** = volume da malha ÷ volume da caixa orientada, e **perfil radial** (8 fatias ao longo do eixo maior).
- **palpite de primitiva** (heurística, é hipótese).

Regras de medida:
1. Escala real: o GLB do elenco tem 1 unidade = 1 m (Nico ≈ 1,81 m). Conferir a caixa geral antes de tudo.
2. Medir em **espaço mundo**, nunca pelo nome do nó (nomes mentem, "Cube.012"). Rótulos são hipótese até um render confirmar.
3. Malha skinada: as posições estão na **pose de bind**; o transform do nó é ignorado pelo glTF. Medir a pose de bind e reconstruir nela.
4. Simetria: partes `.L`/`.R` costumam ser reflexo (x → −x). Reconstruir uma e espelhar com `scale.x = -1` (e trocar a ordem dos triângulos/`side` para a luz não inverter) ou duas instâncias.
5. Anotar o menor detalhe relevante; não gastar triângulos abaixo dele.

## 2. Identificar a construção de cada parte
Tabela de decisão (use enchimento e perfil radial; confirme olhando a imagem):

| Sinal medido | Primitiva three.js |
|---|---|
| enchimento ≈ 0,52, 3 extensões diferentes | `SphereGeometry` com `scale` (elipsoide). Malha pequena de ~300–400 tris com enchimento 0,5 = esfera de baixa resolução (olhos, orelhas, sobrancelhas, lábios). |
| ≈ 0,78 e perfil constante com tampas | `CylinderGeometry` (cano, cateter, coluna). Raios diferentes nas pontas = cone/afunilado. |
| perfil de meio mais largo que as pontas, ≈ 0,6–0,75 | `CapsuleGeometry` ou esfera alongada (mão, dedo, braço). |
| ≈ 1 | `BoxGeometry` / caixa arredondada (`RoundedBoxGeometry`). |
| anel (buraco no meio, perfil oco) | `TorusGeometry` / `LatheGeometry` com perfil. |
| seção que gira em torno de um eixo, perfil variando | **`LatheGeometry`** a partir do perfil radial medido (garrafa, balão, bota, cano com colar). |
| seção constante que segue um caminho | `TubeGeometry` sobre `CatmullRomCurve3` (vasos, cateter, cabos, fios, cabelo em mechas). |
| contorno plano com espessura | `ExtrudeGeometry` (Shape 2D + profundidade + bevel): roupas planas, placas, asas. |
| superfície orgânica contínua (corpo, rosto, órgão) | **vértices gerados**: `BufferGeometry` por grade de seções (loft: anéis de pontos ao longo de uma espinha, raio/elipse medidos por fatia) ou esfera deformada por função de ruído/forma. |
| repetição (cadarço, fio de cabelo, botão) | `InstancedMesh` ou função geradora. |

Nota: enchimento > 1 ou ~0 indica malha **aberta/dupla-face** (volume não confiável): decidir pelo perfil e pela imagem.

Contagem de triângulos é assinatura: esferas e cilindros de código têm contagem previsível (esfera `w×h`: `2·w·(h−1)`; cilindro: `2·w` laterais + tampas). Se o GLB tem 360/960/etc. e enchimento 0,5, quase certamente foi gerado por primitiva: reproduzir os mesmos segmentos dá resultado idêntico.

## 3. Hierarquia, pivôs e rig
- Cada articulação = um `<group>` com pivô **na junta** (medir a posição da junta no GLB: o osso, não o centro da malha). Filhos em coordenadas locais.
- Se o GLB tem skin (ex.: Nico 18 juntas, raiz `hips`): reconstruir o **esqueleto** como hierarquia de grupos com a mesma posição/ordem de juntas e os mesmos nomes, para a biblioteca de poses/IK do estúdio (`Cast3D`: `pose`, `ik`, `aimBone`) continuar funcionando. Com `SkinnedMesh` só se for realmente preciso; para o estilo do canal, **partes rígidas por junta + malhas orgânicas com pesos simples** funcionam e são mais controláveis.
- Morph targets (expressões, visemas): manter os **mesmos nomes** (`blink`, `smile`, `open`, `oh`, `ee`...) para compatibilizar com `EXPRESSIONS`/`VISEMES` em `src/brand/expressions.ts`. Se o GLB não tem morphs, não inventar: perguntar.
- Se o GLB tiver skin/animação e o pedido for só "reconstruir a forma", **parar e perguntar** o que se quer (é outro entregável).

## 4. Materiais e cor
- Cor base: converter sRGB para o `color` do material (`MeshStandardMaterial`/`MeshToonMaterial`, conforme o estilo do canal) com os fatores do GLB; textura de detalhe só se necessária; detalhe abaixo da célula (trama, grão) é **procedural e deve ser descrito como autorado**.
- Respeitar a paleta e iluminação do canal (`Lights` do BlockKit; lift das cores escuras).

## 5. Procedimento de reconstrução (checklist)
1. Receber GLB + imagem. Rodar o analisador. Ler hierarquia, dimensões, materiais.
2. Olhar a imagem de referência e **listar as partes e a ordem de construção** (do maior para o menor; primeiro a silhueta, depois volumes, depois detalhes).
3. Para cada parte: escolher primitiva (tabela), fixar dimensões/posição **vindas das medidas** (nada "a olho").
4. Montar em `src/…/<Nome>.tsx` como componente R3F com props de pose/expressão; manter nomes iguais aos nós do GLB.
5. **Verificar** com `npx remotion still`: lado a lado (original × reconstruído) nas mesmas câmeras (frente, lado, costas, 3/4). Comparar: altura total, proporções por faixa (largura em 5–10 alturas), posição das juntas, cor.
6. Corrigir só o que difere visivelmente. Parar quando a diferença for menor que o detalhe relevante (não perseguir métrica).
7. Entregar: componente, tabela "parte → primitiva → medida", e lista honesta do que **não** bate (ex.: cabelo simplificado).

## 6. Armadilhas (aprendidas do método estudado + nossas)
- Rótulo por nome é hipótese; conferir por render.
- Esquerda/direita é reflexão, não rotação (cuidado com luz invertida).
- Silhueta sozinha engana (IoU alta mesmo sem rosto): comparar **dentro** da silhueta e em ângulos diferentes.
- Não declarar "pronto" quando é "melhorado".
- Não reescrever tudo para melhorar uma região: corrigir a região.
- Pivô errado = animação errada: medir a junta, não o centro da malha.
- Movimento só humano (regra do canal): o rig reconstruído não pode permitir junta além do real.

## 7. Limitações da ferramenta atual (`analisar-glb.mjs`)
Sem dependências; lê posições e índices; não lê texturas nem morph deltas (só conta); palpites são heurísticos (teste em Nico v4: esferas de 360 tris e a cabeça saíram bem; roupas e sapatos caem em "forma livre", como esperado). Próximos passos possíveis: script que renderiza original × reconstrução lado a lado; leitura dos ossos (posição das juntas) como JSON pronto para a hierarquia; exportar o esqueleto de código (JSX) inicial a partir do JSON.
