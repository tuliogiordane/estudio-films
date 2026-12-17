// Ep. 08: TUBO FINO (ureteroscópio estilizado): tubo branco com contorno petróleo e luz menta na ponta, revelado por progresso
// ao longo de um caminho. Na maquete ele entra por baixo da bexiga e sobe pelo ureter até a pedra (ver Maquete, prop `tubo`).
import React from "react";
import { Brilho, CONTORNO, cortaPolilinha, MENTA, MENTA_CLARO, Tubo, type V3 } from "./comum";

export type TuboFinoProps = {
  /** Caminho completo (da entrada até o alvo). */
  pts: V3[];
  /** Quanto do caminho já foi percorrido (0..1). */
  progresso: number;
  /** Luz na ponta ao tocar a pedra (0..1). */
  toque?: number;
  /** Raio do tubo (unidades do mundo). */
  r?: number;
  ordem?: number;
};

export const TuboFino: React.FC<TuboFinoProps> = ({ pts, progresso, toque = 0, r = 0.036, ordem = 39 }) => {
  if (progresso <= 0.001) return null;
  const vis = cortaPolilinha(pts, progresso);
  if (vis.length < 2) return null;
  const ponta = vis[vis.length - 1];
  return (
    <group>
      <Tubo pts={vis} r={r * 1.4} cor={CONTORNO} brilho opacidade={0.8} ordem={ordem} />
      <Tubo pts={vis} r={r} cor="#f4fbfb" brilho={false} ordem={ordem + 1} />
      <mesh position={ponta} renderOrder={ordem + 2}>
        <sphereGeometry args={[r * 1.4, 16, 12]} />
        <meshBasicMaterial color={MENTA_CLARO} toneMapped={false} />
      </mesh>
      <Brilho pos={ponta} tam={r * (9 + 14 * toque)} cor={MENTA} opacidade={0.55 + 0.45 * toque} ordem={ordem + 3} />
    </group>
  );
};
