# Ep. 15 · Vesícula — modelagem (2026-12-16)

Pedido do Tulio: mais realista com o BodyParts3D, sem perder a historinha. Planos, câmera, ritmo, popups e elenco seguem o `04c-plano-direcao.md` (ver a seção "Mudanças" no fim dele).

## Onde está
- Script Blender: `scripts/blender/tronco_nico_bp3d.py vesicula15`.
- Saída: `public/modelos/vesicula15/biliar.glb` (~1,0 MB, ~55 mil triângulos) + `biliar.json`. O JSON traz as linhas centrais dos canais (tronco, ramal e eixo da vesícula), a junção, a papila e os raios.
- Código em `src/episodes/vesicula15/`:
  - `Biliar.tsx`: `Prancha` (estado por plano), `VesiculaSolta`, `CAMINHOS` e `ESTACOES`.
  - `Mapa.tsx`: mapa do metrô em 2D, com ramal, portão, pedras, bolinha e pulso.
  - `Adesivos15.tsx`: interrogação, moldura da lupa, pratos, cartão vida, barriga inquieta e silhueta.
  - `Modelos.tsx`: quadros de teste.
  - `entry-modelos.tsx`: composição `Ep15-Modelos`, que fica fora do `Root.tsx`.
  - `text.ts`: textos em `pt`/`en`.
- O HUD, o tecido e o palco vêm de `src/episodes/rim14/`.
- A prancha usa o mesmo encaixe no Nico do Ep. 14, centrada e ampliada 10× (`PRANCHA`).

## Peças do BodyParts3D (CC BY 4.0, lista em `docs/licencas-modelos.md`)
- Vesícula (FJ2817).
- Ducto cístico (FJ3080).
- Ducto hepático comum (FJ3079). O BP3D não tem um colédoco separado; esse ducto desce até o duodeno e faz o papel dele.
- Ductos hepáticos direito e esquerdo (FJ3123, FJ3096).
- Duodeno, fígado, pâncreas, estômago, intestino delgado e cólon.

## Feito por nós
- **Bile:** o fio que corre nos canais, o nível dentro da vesícula (plano de recorte) e a bolinha da gordura.
- **Corte frontal da vesícula:** plano de recorte, sem sangue.
- **Achatamento prancha → mapa:** cada órgão encolhe até a sua estação. O mapa nasce dos mesmos pontos projetados, com a vesícula no ramal, como aprovado. Nos planos de mapa, a câmera sobe 0,11 m para a chamada do alto não cobrir a estação FÍGADO.
- **Véu do fígado:** um pré-passo de profundidade deixa ver só a face da frente, sem as fissuras internas do BP3D. Logo depois a profundidade é limpa, para os canais e a vesícula aparecerem por cima (prancha didática).

## Quadros de teste (`out/ep15/`)
Vistos e corrigidos:
- `capa-pt.png`
- `prancha.png`
- `bolsinha-2.png`
- `bile-3.png`
- `guarda-4.png`
- `solta-5.png`
- `achata-meio.png`
- `mapa-6a.png`
- `portao-6b.png`
- `mapa-7a-en.png`
- `mapa-7b.png`
- `sem-vesicula.png`
- `vida-8.png`
- `gordura-9.png`
- `dias-10.png`
- `cta-11.png`
- `cartao-en.png`

Também existem os quadros `capa-en`, `bolsinha-2-en`, `gordura-9-en`, `cartao-pt` e `aviso-en`. Para renderizar um deles:

`npx remotion still src/episodes/vesicula15/entry-modelos.tsx Ep15-Modelos out/ep15/<q>.png --props='{"q":"<q>"}' --concurrency=2 --gl=angle`

## Ainda fraco
- O ducto hepático comum termina na frente do duodeno (a ponta do tubo aparece) e não entra na parede dele. A papila do BP3D fica atrás.
- `sem-vesicula`: o coto do cístico some junto; a linha direta fica certa, mas não há marca de onde a vesícula estava.
- Capa: a vesícula ampliada ao lado do Nico ficou pequena e flutuando; dá para aumentar.
- O véu do fígado limpa a profundidade da cena. Se um plano da prancha tiver um personagem junto, a prancha precisa de outra camada (hoje nenhum tem).
- Cartão final: a palavra longa (GALLBLADDER) ganhou corpo menor (125 px contra 170 px) para caber na largura. O resto do cartão é igual ao do Ep. 14.
- O calendário do plano 10 fica sem números, como pede a decupagem (sem afirmar dias).
