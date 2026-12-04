# Ep. 02 (Reels da catarata) — v2 com o elenco 3D

Data: 2026-11-24 · Opus (modelagem e direção) · Instagram Reels 1080x1920, 30 fps, PT e EN, com voz e só com legendas · NADA FOI PUBLICADO.

## O que mudou (e o que NÃO mudou)
- **Não mudou:** roteiro e tempos (`src/reels/narration.json`), voz (`public/voice/`, não regerada), timeline `TR`, SFX (lista idêntica à do v1), callouts, legendas palavra por palavra, HUD (medidor VISÃO, rewind, "grande demais", vista de frente) e cartão final. Tudo isso é importado de `src/episodes/catarata/`, sem cópia.
- **Não foi tocado:** o v1 (`src/episodes/catarata/`, `Films\Reels\Reels-Catarata-*.mp4`, `Reels-Cataract-*.mp4`) e o 16:9 (`src/cataract/`). O v2 só importa de `src/cataract/` (EyeWorld, `useChartTexture`, `Lights`, `TEAL_BG`, `TLProvider`).
- **Mudou:** as cenas com o paciente e a equipe. Antes eram blocos (BlockKit). Agora:
  1. **Nico 3D como paciente** (`Cast3D "nico"`) com avental azul-claro. O avental é feito assim: a camisa recebe a cor do avental (`tint`), a gola fica num azul mais escuro e uma saia em código (cilindro aberto com barra) vai do quadril ao joelho. As pernas ficam cor de pele, sem mochila.
     - A pupila direita fica leitosa antes da cirurgia (`cloudy`). Ela volta ao normal no protetor, no CTA e no "share".
     - Ele pisca automaticamente (`autoBlink`).
     - Tem expressão por beat:

       | Beat | Expressão |
       |---|---|
       | hook | preocupado + olhos arregalados; anel menta no olho operado |
       | glasses | semicerrando os olhos, preocupado; a mão direita (IK) vai à haste dos óculos |
       | drops | piscada reflexa do olho direito quando a gota cai, depois relaxa e sorri |
       | noPain | o microscópio entra; ele aperta um pouco os olhos com a luz e sorri |
       | how | leve preocupação |
       | react | `surprised`, que vira `laugh` em "a parte mais genial" |
       | home | `happy`, com protetor ocular |
       | comment | surpreso e curioso, com a mão levantada ("e você?") |
       | share | piscadela |
  2. **Peças 3D em código** (`NicoPatient.tsx`), presas em pontos fixos do modelo. Cabeça, pescoço e coluna nunca são posados, por isso as peças acompanham o rosto. São elas:
     - óculos (aros teal escuro, lentes claras, hastes até as orelhas);
     - protetor ocular transparente com furinhos e duas fitas brancas;
     - anel menta.
  3. **Centro cirúrgico novo** (`Worlds3D.tsx`, formas arredondadas com `RBox`):
     - mesa com apoio de cabeça;
     - campo cirúrgico azul (lençol macio do peito aos pés, rosto livre);
     - carrinho de instrumentos;
     - microscópio oftálmico de chão: braço, cabeça óptica com oculares e anel de luz. Ele fica estacionado ao lado e só gira para cima do olho no `noPain`, com um cone de luz suave.
     - O Nico deitado é o mesmo modelo, dentro de `<group rotation={[-π/2,0,0]}>`, com o topo da cabeça para −z.
  4. **Mão da equipe** (`Cast3D "maos"`, só a mão direita, `only=`): a luva lilás tem os dedos curvados (osso `fXa/fXb.R`, eixo x+ = fechar) em volta de um frasco de colírio feito em código. Ela entra pela direita/alto, pinga e sai. A gota e a onda na superfície do olho seguem `TR.drop`. Os instrumentos do `maos.glb` são laparoscópicos, por isso não foram usados.
  5. **Consultório** (`Clinic3D`): o mesmo quadro de letras (textura do v1) com moldura arredondada, um carrinho com monitor e uma planta. Os planos POV (borrado/nítido) não mostram o Nico.
  6. **EyeWorld** (corte do olho): reaproveitado sem mudança, porque é o ponto forte. O olho do `organs.glb` não ficaria claramente melhor.
  7. **Lupa:** não aparece no roteiro deste episódio, então não foi usada.
- **Câmeras:**
  - deitado: vista de cima do peito para o rosto, com o rosto em pé na tela, entre o callout (top 400) e a legenda (1240);
  - plano largo (`common`): visto de cima (planta da sala), com o corpo inteiro na vertical;
  - mergulho (`how`): do rosto até o olho direito;
  - callout do `drops`: desceu para `top 1460` (sobre o campo), porque a luva entra por cima;
  - CTA: enquadrado para a cabeça ficar abaixo do callout.

## Arquivos
- `src/episodes/catarata3d/index.tsx`: EpisodeDef `catarata3d`, com as cenas, os SFX (cópia idêntica do v1) e a posição dos callouts.
- `src/episodes/catarata3d/NicoPatient.tsx`: Nico paciente (avental, óculos, protetor, anel, olho opaco, `mixFaces`).
- `src/episodes/catarata3d/Worlds3D.tsx`: `Clinic3D`, `OR3D`, `DropperHand`, `RBox`.
- Registro:
  - `src/episodes/index.ts` (`catarata3d`);
  - `src/Root.tsx`, pasta `Reels-Catarata3D` (`Reels-Catarata3D-PT-Voz`, `Reels-Catarata3D-PT-Legendas`, `Reels-Cataract3D-EN-Voice`, `Reels-Cataract3D-EN-Captions`).
- `Cast3D.tsx` não foi alterado.

## Comandos
```
npx tsc --noEmit
npx remotion still src/index.ts Reels-Catarata3D-PT-Legendas ../Marca/catarata3d-revisao/x.png --frame=1170
npx remotion render Reels-Catarata3D-PT-Voz ../Reels/Reels-Catarata3D-PT-Voz.mp4
npx remotion render Reels-Catarata3D-PT-Legendas ../Reels/Reels-Catarata3D-PT-Legendas.mp4
npx remotion render Reels-Cataract3D-EN-Voice ../Reels/Reels-Cataract3D-EN-Voice.mp4
npx remotion render Reels-Cataract3D-EN-Captions ../Reels/Reels-Cataract3D-EN-Captions.mp4
```
Medidas do GLB (espaço do modelo, metros; x = esquerda dele, y = cima, z = frente):
- centro da cabeça (0; 1,62; 0), raio ≈ 0,15;
- pupila direita (−0,061; 1,632; 0,142);
- orelhas em x ±0,15.

Para medir de novo: `Vesicula3D-Lab` com `probe` (os nomes das malhas no three perdem o ponto: `eyeR`, `pupilR`, `palmR_1`).

## Vídeos
Os quatro arquivos estão em `Films\Reels\`:
- `Reels-Catarata3D-PT-Voz.mp4`
- `Reels-Catarata3D-PT-Legendas.mp4`
- `Reels-Cataract3D-EN-Voice.mp4`
- `Reels-Cataract3D-EN-Captions.mp4`

Conferido com ffprobe: os quatro têm 149,87 s, 1080x1920, 30 fps, vídeo h264 e áudio AAC. As versões com voz têm volume médio de cerca de −21 dB e as só com legendas, −26 dB, o que confirma que a narração entrou. Cada render levou ~6 min nesta máquina. Quadros tirados do vídeo final estão em `Marca\catarata3d-revisao\video\`.

## Stills de revisão
`Films\Marca\catarata3d-revisao\`:
- `final\`: um still por beat, PT e alguns EN;
- `final-sheet.png`: folha de contato;
- `v1\`: referência do v1;
- `it1..it7`: iterações.

## Pontos em aberto
- **Corpo:** o modelo ainda é o boneco articulado do `nico.glb` (esferas nos ombros, cotovelos e joelhos). Com o avental, os ombros viram mangas bufantes. O corpo novo do orquestrador (`public/cast3d/nico_v2.glb`) ainda não está ligado. Quando estiver, basta trocar o `id` em `NicoPatient.tsx` (há um único `<Cast3D id="nico">`). Antes, confira as medidas da cabeça e dos olhos (óculos/protetor) e os nomes das malhas do `tint`/`hide`.
- **Antebraço da luva:** é longo e grosso (é a luva do `maos.glb`) e domina o canto no `drops`.
- **Mergulho (`how`):** termina muito perto do olho (íris lisa, sem textura) antes do corte para o EyeWorld.
- **Pupila "leitosa":** é só uma troca de cor (cinza), não uma lente opaca com brilho.
- **Plano largo de cima:** lê como planta da sala, mas o rosto fica pequeno.
- **Ninguém ouviu com som:** os SFX e a voz são os do v1 e os tempos são idênticos.
