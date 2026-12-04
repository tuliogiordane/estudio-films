// Marcação da Lupa na cena "lupa" do ep. 04 v2 — CÓPIA dos valores de story3d.ts (makeStory3D), usada só pela medição
// LensProbe. Se mudar lá, mude aqui.
import type { V3 } from "../../common/anim";
import { fitCam } from "./story3d";

const ANG = (60 * Math.PI) / 180;
const gasDir = (a: number): V3 => [Math.sin(a), 0.06 + 0.1 * (a / ANG), -Math.cos(a)];
export const LUPA_END: V3 = [-0.0585, 0, -0.6013];
export const LENS_UP: V3 = [-0.0261, 1.0536, 0.3057];
export const LUPA_POLE: V3 = [-0.5, 0.9, -0.15];
export const LUPA_CAM = fitCam(0.0261, 0.2684, 1.8, 0.8, 420, 1150, 30, gasDir(ANG));
/** Valor em uso no episódio (medido com a Lupa antiga, id "lupa"). */
export const GLASS_SCREEN = { x: 409, y: 915, size: 165 };

/** Lupa NOVA (id "lupa_v3", pegada de tocha), medida em 2026-12-01 com LensProbe na mesma câmera/posição/IK:
 * com a pose do episódio (hand.R [90,0,0]) a lente fica DEITADA (59 px de altura, parece um prato);
 * com hand.R [0,0,0] ela fica de pé e de frente para a câmera. Usar este par ao trocar "lupa" por "lupa_v3". */
export const LUPA_V3_HAND: [number, number, number] = [0, 0, 0];
export const GLASS_SCREEN_V3 = { x: 468, y: 848, size: 170 };
