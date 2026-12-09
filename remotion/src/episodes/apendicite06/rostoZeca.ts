// Ep. 06 (Apendicite): rosto PREOCUPADO do Zeca (zeca_v3), compartilhado pelas cenas 1 e 2 (continuidade).
// Sem mexer no GLB nem no Cast3D: os pesos negativos entram pelo `onPosed`, depois do Cast3D posar.
import type * as THREE from "three";
import type { Morphs } from "../../brand/expressions";
import { falando } from "../catarata05/Mergulho";

/** Fala com a boca triste: o `frown` da base cede parte do lugar quando a boca abre (senão o lábio de baixo deforma),
 * mas nunca some — entre as palavras o canto da boca volta para baixo. */
export const falandoTriste = (base: Morphs, f: number, cues: Parameters<typeof falando>[2]): Morphs => {
  const m = falando({ ...base, frown: 0 }, f, cues);
  const abertura = Math.min(1, ["open", "openSmall", "openWide", "oh", "oo", "ee", "small", "mbp"].reduce((a, k) => a + (m[k] ?? 0), 0));
  return { ...m, frown: (base.frown ?? 0) * (1 - 0.3 * abertura) };
};

/** Quanto as morphs de boca estão abrindo (0..1), para passar a `bocaTriste`. */
export const aberturaDaBoca = (m: Morphs) => Math.min(1, ["open", "openSmall", "openWide", "oh", "oo", "ee"].reduce((a, k) => a + (m[k] ?? 0), 0) / 0.75);

/** A boca do zeca_v3 tem o sorriso feliz ASSADO na forma base (blender/zeca_feliz.py: smile 1.75, open 0.62, openWide 0.2),
 * então `frown` (≈ -smile) sozinho não chega à boca triste da ficha. Aqui desfazemos o assado com pesos
 * negativos na malha da boca (o Cast3D limita a 0..1, por isso entra pelo `onPosed`, depois dele).
 * `abertura` (0..1) = quanto a fala está abrindo a boca: a boca só fecha entre as palavras; na fala abre como antes.
 * `tristeza` (0..1) = quanto do sorriso assado é desfeito (1 = rosto preocupado da ficha). */
export const bocaTriste = (abertura: number, tristeza: number) => (root: THREE.Object3D) => {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const dict = mesh.morphTargetDictionary;
    const inf = mesh.morphTargetInfluences;
    if (!mesh.isMesh || !dict || !inf || !("mbp" in dict)) return;
    const fecha = 1 - abertura;
    inf[dict.open] -= 0.62 * fecha;
    inf[dict.openWide] -= 0.2 * fecha;
    inf[dict.smile] -= 1.75 * tristeza; // tira o sorriso da base; o `frown` das morphs (0..1) abaixa os cantos por cima
    inf[dict.frown] += 0.35 * tristeza * (0.5 + 0.5 * fecha); // um pouco além do limite 1 do frown (metade dele na fala)
  });
};

/** Rosto "triste/preocupado" das fichas de expressão do Zeca (2026-12-09): browSad, frown, squint leve. */
export const ZECA_PREOCUPADO: Morphs = { browSad: 1, browDown: 0.6, frown: 0.8, squint: 0.32, lookDown: 0.15 };
