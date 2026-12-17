# Ep. 13 (craniotomia acordada): aprovação da decupagem e modelos novos

Data: 2026-12-16 · Opus (modelagem e direção). Sem voz, sem imagem de IA, sem créditos, sem sangue. Nada foi animado nem montado.

## 1. Direção 2: veredito da decupagem

**APROVADO COM AJUSTES.** O Tulio aprovou o plano em 2026-12-16: "o pano divide dois mundos" com grua; ~74 s; capa só com "COMO NÃO DÓI?"; fala travando em tela dividida; popup mudo do Zeca espantado no "sem receptores de dor"; PT e EN com as mesmas cenas, cada um no tempo da própria voz (PT primeiro).

**O que está certo**
- **Anatomia coerente.** Nico deita sobre o lado direito, então o hemisfério esquerdo fica para cima. A câmera zenital vê a face lateral esquerda, onde ficam a fala (giro frontal inferior, área de Broca), o movimento (giro pré-central) e a sensibilidade (giro pós-central). Quem mexe é a mão direita, porque o comando é cruzado. Testado nos quadros `t-mapa-*`.
- **Fotografia própria do tema.** A grua por cima do pano não repete a lupa que mergulha, a barriga de vidro nem a escotilha. Cada plano tem justificativa.
- **Ritmo.** Dentro do limite de 6 s por plano. Não há sangue, agulha nem seringa. Há um só pulso de luz (7B).

**Ajustes (para a montagem)**
1. **Capa:** só a pergunta, grande e centralizada (decisão do Tulio). A chave `capaTopo` saiu do `text.ts`. Tudo o que importa fica entre y300 e y1600 (ver `t-capa-pt/en.png`). O rosto ocupa y≈1130–1530: está dentro da área da capa, mas abaixo de y1380. Na capa não há legenda, então serve.
2. **Orientação do mapa no vertical:** o nariz fica no alto da tela (`up = +z`) e o comprimento do cérebro, na vertical. É exatamente o que a câmera zenital vê sobre o Nico deitado, então a passagem da grua para o mapa não gira nada. No plano 3, comece aberto (contorno inteiro da cabeça) e faça o dolly in. O cérebro de perfil "clássico" (nariz à esquerda) não cabe na largura de 1080.
3. **Não acender as três regiões juntas por muito tempo.** Pré-central e pós-central se encostam e o amarelo vira uma mancha só (`t-mapa-aceso.png`). Acenda uma de cada vez, nas palavras, com o ícone de cada uma. No fim do plano 3, se ficarem as três acesas, use os rótulos com fio (`Rotulo`).
4. **Plano 9B "perfil reto"** vira **perfil com plongée leve (~15°)**. Com a câmera reta, o cérebro fica escondido abaixo da borda do corte (`t-camadas-aberta.png` já usa a plongée).
5. **Plano 5B:** mostre o estimulador em escala real (1 m da sala = 6,25 unidades do cérebro) com a mão quase fora do quadro. Com a mão inteira em quadro, a luva tapa o cérebro.
6. **Pasta do código:** `src/episodes/cerebro13/`, não `craniotomia13/` como dizia a decupagem.
7. O arquivo `04b-analise-previa.md` não existe. A análise prévia está nas seções 5 e 6 do `04c`, que cobrem bem os riscos. Medidas novas estão abaixo (seção 3).

## 2. O que foi criado e onde

| Modelo (`modelosNovos`) | Arquivo / componente | Notas |
|---|---|---|
| Cérebro-mapa (hemisfério esquerdo em blocos) | `scripts/blender/cerebro_bp3d.py` → `public/modelos/cerebro13/cerebro-esquerdo.glb`; `Cerebro.tsx` → `CerebroMapa` (`modo="mapa"`) | **BodyParts3D** (CC BY 4.0), crédito em `../docs/licencas-modelos.md`. Base do córtex (FJ1758) + 11 giros separados (cada um pode acender). Regiões: `fala`=G_FrontalInf, `mover`=G_PreCentral, `sentir`=G_PosCentral. Contorno de desenho (casca invertida). |
| Cérebro-neutro | mesmo componente, `modo="neutro"` | Bege-rosado fosco, sem brilho. `modo="holo"` = holograma translúcido da capa. `espelho` desenha os dois lados (só na maquete). |
| Contorno da cabeça (nariz e orelha) | `Cerebro.tsx` → `ContornoCabeca` | Linha menta-clara em tubo; escala 0,86 (cérebro ≈ 0,8 do comprimento da cabeça). |
| Pontos do mapa | `Cerebro.tsx` → `usePontoNoGiro`, `PONTOS`, `PontoMarcado`, `AnelToque` | O ponto é achado por raio na superfície do giro, nunca "no ar". `PONTOS.mao` = parte média-alta do pré-central (região da mão). Anel branco sem clarão. |
| Tumor em blocos | `Cerebro.tsx` → `TumorBlocos` | Cinza-arroxeado, facetado, no giro frontal médio, encostado na fala e no pré-central sem cobrir. `cresce` (escala) e `contornoBranco` (4B). |
| Sala (mesa, apoio de cabeça e de braço) | `Sala.tsx` → `SalaCenario`, `Apoios`, `NicoDeitado` | A mesa do Ep. 07 v2 (`cenario_centro_v1`) **serve**. Foram acrescentados colchão, anel de gel com coluna, tábua de braço à frente do peito e manta (cobre pernas e travesseiro). Nico `nico_v4` com avental liso `#a9cfe3`. `punho` = movimento do punho direito, de 0 a 15°. |
| Pano cirúrgico em tenda | `Sala.tsx` → `Tenda` | Pano varrido por perfil: desce atrás da cabeça, passa por cima e avança em toldo até o arco de metal na frente do rosto. Bainha escura e **janela** no alto (`janela` 0..1 acende em menta; é por onde a grua "atravessa"). |
| Estimulador de duas pontas | `Aderecos.tsx` → `Estimulador` | Caneta clara, anel menta, duas hastes paralelas com bolinhas (rombas). `ponta` 0..1 faz as bolinhas brilharem. Mão: `Mao` de `cesarea07v2/Maos.tsx` (luva azul), reaproveitada como peça técnica. |
| Antena de dor | `Aderecos.tsx` → `Antena`, `CampoAntenas` | **Dois desenhos para o Tulio escolher:** `pino` (haste e bolinha) e `ramo` (terminação nervosa que se abre em três, menos "inseto"). `deitada` 0..1; cor menta quando anestesiada. |
| Maquete da cabeça em camadas | `Aderecos.tsx` → `CabecaCamadas` | Couro (com cabelo), osso fino sem rótulo, membrana lilás translúcida e cérebro neutro (espelhado). `tampa` sobe couro e osso juntos; `membrana` sobe depois. `pontosLinha` = pontos menta numa linha curva (anestesia local, sem agulha). |
| Tablet em suporte | `Aderecos.tsx` → `Tablet` | Tela em canvas: `numeros` (1 2 3), `palavra` (vem de `text.ts`: CASA/HOUSE), `banana`. Braço articulado opcional. Na sala: tela virada para o rosto e girada 90° (o Nico está deitado). |
| Adesivos e HUD 2D | `Hud.tsx` | `IconeFuncao` (fala/mão/sentir), `Rotulo` com fio, `Balao` (normal e `travado` "BANA..."), `BalaoReticencias` (capa), `Banana`, `BandeiraEscudo`, `Contador`, `Etapa`, `MiniCabeca`, `LinhaTempo` (lua/sol; o bloco do meio é fixo), `CaixaComentario`, `TituloCapa` e **`PopupZecaEspanto`** (popup mudo, `zeca_v3` com expressão `surprised`). |
| Textos | `text.ts` (`TEXT.pt` / `TEXT.en`, `T(lang)`) | Vêm da decupagem. Saiu `capaTopo`; entrou `comentario` (texto da caixa do CTA). |
| Palco | `Palco.tsx` → `Palco`, `Camera`, `LuzesMapa`, `LuzesSala` | A câmera aceita `up` (necessário no zenital). |
| Quadros de teste | `Modelos.tsx` + `entry-modelos.tsx` (composição `Ep13-Modelos`, prop `q`) | Fora do `Root.tsx`. |

Comando: `npx remotion still src/episodes/cerebro13/entry-modelos.tsx Ep13-Modelos out/ep13/<nome>.png --props=<json com {"q":"<quadro>"}>`. Quadros disponíveis: `capa-pt`, `capa-en`, `hud-pt`, `hud-en`, `sala-geral`, `sala-sem-tenda`, `sala-capa`, `sala-tablet`, `sala-cima`, `mapa`, `mapa-aceso`, `mapa-fala`, `mapa-borda`, `mapa-estimulo`, `mapa-marca`, `neutro`, `holo`, `antenas`, `tablet`, `camadas-topo`, `camadas-tampa`, `camadas-aberta`.
`npx tsc --noEmit`: nenhum erro em `cerebro13` (os erros que aparecem são antigos, de `apendicite06` e `stent03`).

## 3. Medidas (metros da sala; o pai aplica `CAST_SCALE` 1,5)
- Tampo da mesa: y = 0,97 (`MESA`). Cabeceira usada: ponta −x. Colchão com 0,04 de espessura.
- Nico (`nico_v4`, escala 1): cabeça 0,30 × 0,31 × 0,28, centro a 1,62 dos pés; ombros com 0,52 de largura. Eixo da coluna em y = 1,26 (`EIXO_Y`). Topo da cabeça em x = −0,74. Rosto virado para +z.
- `CABECA` = (−0,74 + 1,812 − 1,62, 1,26, 0) ≈ (−0,55; 1,26; 0). A face lateral esquerda (onde é a cirurgia) fica em y ≈ 1,41.
- Toldo: de x −0,92 a −0,12. Altura acima do centro da cabeça: +0,34 no topo e +0,27 na borda da frente (z = 0,6). Janela em y = `EIXO_Y` + 0,39. Arco: raio 0,4, preso na mesa.
- Tábua de braço: centro em (−0,24; 1,05; 0,42).
- Cérebro: 1 unidade = 159 mm (comprimento do hemisfério no BP3D). Tumor: 0,075 de raio.
- Capa: câmera em `CABECA` + (0,20; 0,62; 2,15), alvo `CABECA` + (0,12; 0,26; 0,1), fov 34. Holograma com escala 0,27 em `CABECA` + (0,08; 0,47; 0,12), de perfil para a câmera.

## 4. Quadros de teste (inspecionados)
Pasta `out/ep13/`. Folhas de contato: `folha-1.jpg` (mapa, borda, estímulo, antenas), `folha-2.jpg` (estímulo, antenas, neutro, holo), `folha-3.jpg` (maquete: topo, tampa, aberta), `folha-4.jpg` (capas PT/EN, tablet antigo, HUD PT).
Quadros isolados: `t-capa-pt.png`, `t-capa-en.png`, `t-hud-pt.png`, `t-hud-en.png`, `t-sala-capa.png`, `t-sala-geral.png`, `t-sala-sem-tenda.png`, `t-sala-cima.png`, `t-sala-tablet.png`, `t-mapa-aceso.png`, `t-mapa-lado.png`, `t-mapa-borda.png`, `t-mapa-estimulo.png`, `t-neutro.png`, `t-holo.png`, `t-antenas.png`, `t-tablet.png`, `t-camadas-topo.png`, `t-camadas-tampa.png`, `t-camadas-aberta.png`. Em `out/ep13/probe/` estão as sondas das peças do BP3D.

## 5. O que ficou fraco (para o Tulio e a montagem)
- **Rosto de lado:** o Nico deitado mostra o rosto girado 90°. Os olhos estão abertos e o sorriso aparece, mas na capa o rosto pode ler "torto". Opção: um *roll* leve da câmera (15 a 25°). Decidir na capa.
- **Toldo:** a frente do pano é uma faixa azul lisa e grande. Lê como "divisão", mas não tem dobra nem textura.
- **Holograma da capa:** dá para reconhecer o cérebro, mas ele fica lavado sobre a parede clara e encosta no "DÓI?". Talvez escurecer o fundo atrás dele na montagem.
- **Três regiões acesas juntas** viram uma mancha amarela (ver ajuste 3).
- **Pernas:** a flexão de quadril e joelho quase não aparece. A manta resolve, então os planos abertos devem usar `manta` ligada.
- **Mão direita:** fica de palma para cima sobre a tábua. O movimento de punho (`punho`, até 15°) ainda não foi testado em 3 quadros (antes, durante, depois). Isso fica para o corte C3.
- **Maquete:** a cabeça é uma esfera simples (nariz e orelhas são bolinhas). Funciona como maquete de vitrine, mas é genérica. O cérebro de dentro é o esquerdo espelhado, não a anatomia real do lado direito.
- **Antenas:** falta o Tulio escolher entre `pino` e `ramo` (`t-antenas.png`). Deitadas em menta sobre a calota, viram "gravetos" pequenos. Talvez aumentar o tamanho no plano 9A.
- **Tablet:** a banana do canvas é simples. Em telas pequenas, o texto da palavra depende da Inter já carregada; se não carregou, aparece Arial.
- **Popup do Zeca:** o rosto fica pequeno na janela (o boné ocupa o alto). Dá para fechar mais a câmera (fov 20).
- **Não testado:** a passagem da grua por cima do pano em movimento (início, meio e fim), a tela dividida do 7A e a Lupa em cena (posição e IK da lupa). Esses testes ficam para os cortes.
