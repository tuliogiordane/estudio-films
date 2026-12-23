# Ep. 19 (amígdalas em criança): modelagem

Data: 2026-12-17. Produção em lote, sem portão por cena. Nada de voz, imagem de IA ou créditos gastos. `Root.tsx` não foi mexido.

## O que foi criado

| Arquivo | O que é |
|---|---|
| `scripts/blender/lote_18_19_11_bp3d.py` (modo `amigdalas19`) | Gera a garganta do BodyParts3D (1 unidade = 100 mm, úvula na origem) |
| `public/modelos/amigdalas19/garganta.glb` + `.json` | Lingua, Palato (só as duas metades do meio do palato mole), Uvula, Mandibula (no GLB, não usada). JSON: úvula, ponta da úvula, lugar das amígdalas E/D, pontos da língua e do palato |
| `src/episodes/amigdalas19/text.ts` | Todos os textos PT/EN (chaves da decupagem + `anoTitulo`, `pipo`) |
| `src/episodes/amigdalas19/Quarto19.tsx` | Quarto de blocos (cama, coberta, travesseiro, abajur com luz de noite, janela, porta com batente); Pipo de pijama sentado ou deitado; Lupa na beirada da cama (escolhe o cotovelo para o vidro ficar de frente, pegada fixa); Zeca no batente (sem skate) |
| `src/episodes/amigdalas19/Garganta.tsx` | `BocaAberta` (vista de frente com as amígdalas que acendem em menta), `Labios`, `PerfilGarganta` (corte de lado com o fio do ar que corre, aperta e pausa) |
| `src/episodes/amigdalas19/Adesivos19.tsx` | Página do caderno (tracinhos, 4 selos, régua com o 7, anos seguidos, marcas do Pipo e o vão que acende), trator, motorzinho, sorvete |
| `src/episodes/amigdalas19/Modelos.tsx`, `entry-modelos.tsx` | Folha de quadros de teste (comp `Ep19-Modelos`) |

## Personagem deitado (pedido do Tulio: braço que some)

Pipo deitado de costas: a coberta vai só até a cintura e as duas mãos repousam no peito, por cima dela; cotovelos ao lado do corpo, acima do colchão. Conferido de frente/3/4 (sono-12-inicio, sono-12-meio), de cima nos ombros (sono-12-ombros) e de lado (sono-12-lado), com a respiração em −1 e +1 (coluna ±2°). Nenhum pedaço do braço entra na coberta. Pijama inteiro (camiseta e short), sem sapato.

## Quadros de teste (`out/ep19/`)

capa-pt, capa-en, onde-2, onde-3, caderno-4, conta-5, conta-5-en, regra-7, quantas-8, espera-9, espera-10, ronco-11, sono-12-inicio, sono-12-meio, sono-12-ombros, sono-12-lado, sono-13, sono-13-pausa, piada-14, piada-14-34, piada-15, fim-16, cta-17, fecho-18, cartao-pt, cartao-en.

## Pontos fracos / dúvidas

- O BodyParts3D 4.0 não tem amígdala palatina: as amígdalas, os lábios, o céu da boca duro e a parede da garganta são nossos.
- Perfil (sono-13): é esquemático (palato mole e nariz como tubos nossos; língua e úvula reais). O fio do ar passa por cima de tudo para ler.
- onde-2 (POV da lupa na boca): a lente fica ~5 cm fora do alvo (limite do braço sentado); a cabeça do Pipo pode inclinar um pouco mais para trás no corte.
- Braços cruzados (piada-14): antebraço direito por cima; de frente e 3/4 sem atravessar, mas vale olhar no movimento.
- capa: mão do Pipo no pescoço; a lupa da Lupa fica baixada fora do quadro.
- fecho-18: Zeca perto da câmera fica grande em relação aos outros.
