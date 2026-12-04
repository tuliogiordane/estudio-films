# Elenco 3D (Blender → Remotion)

Fonte única: scripts Python em `blender/` (rodam o Blender 5.2 sem abrir a interface).

| Arquivo | O que faz |
|---|---|
| `lib.py` | peças, rig (ossos + vertex groups), cena de render |
| `humans.py` | Nico, Lupa, Pipo, Vó Nena, Zeca (`-- nico zeca` para só alguns) |
| `pixel.py`, `hands.py`, `organs.py` | cachorro, luvas + instrumentos, órgãos + olho |
| `export_glb.py` | exporta os `.blend` para `public/cast3d/*.glb` |

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\humans.py -- zeca
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P blender\export_glb.py
```

Saídas: `blender/out/*.blend` e fichas `*_ficha.png`; GLBs em `public/cast3d/`.

## No Remotion
`src/brand/Cast3D.tsx`: `<Cast3D id="nico" pose={{"upperarm.R":[0,0,-130]}} />` dentro de um `ThreeCanvas`.
- `pose`: graus (x,y,z) por osso, eixos locais do osso, mesmos nomes do Blender (`upperarm.L`, `forearm.R`, `head`, `hand.L`, `thigh.L`, `shin.R`...).
- Pixel: `foreleg.L`, `hindleg.R`, `tail1..3`, `ear.L`, `head`, `neck`. Mãos: `forearm.L`, `palm.R`, `f0a.L`/`f0b.L` (dedos), `thumb_a.L`.
- Órgãos: sem rig, objetos `Org_*` (use `hide={["BodyGhost"]}` para tirar a casca do corpo).
- Ficha de teste: `npx remotion still src/index.ts Elenco-3D-ficha ../Marca/elenco-3d-ficha.png`.

Convenções: GLB olha para +z (por isso `rotY=π`), escala 1.5 (`CAST_SCALE`) para casar com o elenco antigo (`Crew.tsx`).

## Rostos e expressões (morph targets)
Humanos e Pixel têm morph targets (`blender/face.py`). Em `Cast3D`: `expression="happy"` ou pesos soltos `morphs={{blinkL:1, lookUp:0.5}}`.
- Presets em `src/brand/expressions.ts`: neutral, happy, laugh, surprised, worried, discomfort (Nico, ep. 04), scared, angry, sad, thinking, wink, blink.
- Chaves: olhos `blink blinkL blinkR squint wide`; pupilas `lookLeft/Right/Up/Down`; sobrancelhas `browUp browDown browAngry browSad`; boca `smile frown small flat`; boca aberta `open openSmall openWide`.
- Piscada automática: `autoBlink(frame)` devolve 0..1 → `morphs={{blink: autoBlink(frame)}}`.
- Ficha: `npx remotion still src/index.ts Expressoes-3D ../Marca/expressoes-3d.png`.

## Órgãos com rig (`organs.glb`)
Um osso por órgão (`Heart`, `Liver`, `Gallbladder`, `Stomach`, `Kidney_R`...), cadeias que dobram (`SI_0..6` intestino delgado, `LI_0..6` grosso, `Bile_*`, `Cystic_*`, `Panc_*`, `Aorta_*`, `UrR_*`, `UrL_*`, `App_*`, `FtL_*`, `FtR_*`) e osso `Organs_Root` para mover tudo.
- Pose: `{ Heart: { s: 1.2 }, Liver: { r:[0,-12,0], t:[0,0.03,0] } }` (r = graus, t = metros nos eixos do modelo, s = escala).
- Ocultos por padrão (mostre com `show`): `Hid_Org_GallStone` (pedras na vesícula), `Hid_Org_KidneyStone`, `Hid_Org_AppendixInflamed`, `Hid_Org_Eye_LensCloudy` (catarata). `hide={["BodyGhost"]}` tira a casca translúcida.
- Olho: `Eye`, `Eye_Iris`, `Eye_Pupil` (escala = dilatar), `Eye_Lens`.
- Ficha: `Orgaos-3D`.

## Cor
`Cast3D` aceita `lift` (padrão 0,45): realça cores escuras para casar com o Blender sob as luzes do canal.

## Corpo remodelado (v2) — aprovado em 2026-11-24
`nico_v2`, `lupa_v2`, `pipo_v2`, `nena_v2`, `zeca_v2` (GLB em `public/cast3d/`, fonte `blender/humans_v2.py`, gerado por `python blender/gen_v2.py`): corpo em malha contínua (Skin modifier + Subsurf, pesos automáticos) e roupa em cascas, sem esferas nas juntas. Mesmos ossos, rosto e morph targets dos modelos antigos (`nico`, `lupa`...), então `<Cast3D id="nico_v2" ... />` é troca direta. Pixel não mudou (animal). Os antigos continuam salvos e válidos (episódios feitos usam eles). Eixos: `upperarm.R` com z+ abre o braço para o lado, `forearm.R` x− dobra o cotovelo. Ficha: `Elenco-3D-v2-ficha`. Em episódios novos, prefira os `_v2`.
