# Ep. 07 · Preparação do primeiro corte

Base de trabalho: [roteiro v3](02-roteiro.json), [decupagem](04-decupagem.json) e [plano aprovado](04c-plano-direcao.md). TikTok vertical, 1080 × 1920, 30 fps, em português. O corte C1 abrange cinco falas e demora cerca de 22 segundos na estimativa do plano. A locução define o tempo de montagem.

| Cena | O que deve aparecer | Verificação em quadro isolado |
|---|---|---|
| Gancho | Pipo à esquerda, Bel reclinada e barriga no terço direito. A pergunta inteira aparece no quadro 0. | Rosto de Pipo, barriga e frase devem ser legíveis na capa. Conferir apoio da Bel no encosto e mãos do Pipo livres da maca. |
| Bel passa a pergunta | Sorriso leve, breve gesto com o queixo em direção à Lupa. O giro de câmera faz a transição. | Conferir o olhar da Bel para a Lupa e se cabelo, colar e encosto ficam bem assentados. Usar o sorriso da ficha como referência. |
| Lente de perfil | A lupa vertical se aproxima da barriga. A fatia aparece dentro da moldura; a Bel continua opaca fora dela. | Medir a lente com a pose final e conferir no quadro o cabo, a mão, a moldura, o sentido da câmera e o limite do recorte. |
| Scanner | A câmera desce junto à lupa e a marca menta aparece no ponto previsto no roteiro. | Ver quadros no início, no meio e no final. A passagem da máscara deve acompanhar a lente e a marca deve ficar restrita à camada indicada. |
| Fatia inteira | A maquete parada diferencia as camadas e encerra a explicação de perfil. | Conferir leitura da geometria e rótulos em tela pequena, contraste sem aspecto gráfico e legenda acima da faixa inferior. |

## Materiais e pendências

- A Bel v11 já existe em [Blender](../../blender/out/tia-bel-prototipo/v11/Tia-Bel-v11.blend). A pose reclinada e a fala precisam de teste próprio. As [expressões](../../brand/fichas/expressoes/tiabel.jpg) são referência de atuação. O [vídeo de caminhada](../../brand/fichas/walk-cycles/Tiabel-frente.mp4) tem cerca de quatro segundos, a 24 fps, com vistas frontal, lateral e traseira. É referência de movimento; o início aprovado usa a Bel já reclinada.
- Lupa, Pipo, consultório e centro cirúrgico já têm arquivos GLB. Para o C1, preparar o encosto reclinável, a pose da Lupa com a lente vertical, a máscara e a maquete de perfil prevista na decupagem. Mostrar as aberturas com marcas gráficas, sem instrumentos.
- Raquel e Nandinha estão definidas no roteiro. Tulio escolheu Sofia para a Bel e autorizou até 500 créditos para o C1. Foram geradas as cinco falas em uma passada, com 320 caracteres enviados. A fala de humor da Bel já pode ser ouvida. A pergunta “E eu vou estar acordada?” pertence ao C2 e ainda precisa ser gravada.
- A decupagem JSON identifica o [único pulso de luz](04-decupagem.json) pelo nome do beat, `nascimento`, que é a cena 13. A menção à cena 10 no resumo do plano é divergente; a descrição detalhada da cena 13 também coloca o pulso na subida do bebê acima do pano.

## Validação do roteiro

O validador local de TikTok retornou zero erros. Sua estimativa é de 91 segundos; ele sinalizou duas falas acima de 6,5 segundos (`surpresa2a` e `surpresa3b`) e registrou que o título não foi informado. O C1 tem cinco falas e 320 caracteres no JSON, contando as marcas de emoção. A duração da montagem e o consumo real de créditos ainda dependem da locução.

## Preparação executada

Sofia registrada no roteiro com o ID `n2a9VtkZLl8j1FSXHsL7`. Os cinco áudios do C1 e os tempos por palavra estão em `public/voice/cesarea/pt-v4/`. As durações somam 20,88 segundos. Os originais estão em `pt-v4-bruto/`. O teto autorizado foi 500 créditos; 320 é a contagem de caracteres enviada, e o débito final de conta não foi consultado.

A Bel foi exportada para `public/cast3d/bel_v11.glb`, com a estampa embutida e os controles do rosto. No exportador, os vértices novos dos cabedais recebem o peso do respectivo pé. O teste Remotion `src/episodes/cesarea07/entry-preparo.tsx` renderizou a personagem em pé com `Gestação avançada: 1`. Foi necessário suprimir a emissão de material com cor por vértice em `Cast3D.tsx`, pois a emissão branca clareava a pele. O quadro corrigido está em `out/testes/ep07/bel-remotion-v11-cor.png`. A pose reclinada e a maquete do C1 ainda não foram implementadas.

O TypeScript do projeto apontou um erro em arquivo preexistente, `src/episodes/stent03/StentCorte1.tsx:58`, variável `solta` sem uso. O empacotamento e o quadro do teste da Bel passaram.
