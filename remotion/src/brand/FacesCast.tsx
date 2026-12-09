// Rosto de frente de cada personagem do elenco atual (para fichas de expressão). Usa só o que já existe em Cast3D.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Lights } from "../cataract/BlockKit";
import { Cast3D, CAST_SCALE, type CastId } from "./Cast3D";
import type { ExpressionName } from "./expressions";

type V3 = [number, number, number];
export const FACES: Record<string, { id: CastId; cam: V3; alvo: V3; fov: number }> = {
  nico: { id: "nico_v4", cam: [0, 2.3, 2.5], alvo: [0, 2.24, 0], fov: 21 },
  lupa: { id: "lupa_v3", cam: [0, 2.2, 2.5], alvo: [0, 2.1, 0], fov: 22 },
  nena: { id: "nena_v4", cam: [0, 1.8, 2.5], alvo: [0, 1.72, 0], fov: 20 },
  pipo: { id: "pipo_v3", cam: [0, 1.6, 2.5], alvo: [0, 1.56, 0], fov: 21 },
  zeca: { id: "zeca_v3", cam: [0, 2.6, 2.5], alvo: [0, 2.5, 0], fov: 21 },
  pixel: { id: "pixel_v2", cam: [0, 0.7, 2.5], alvo: [0, 0.6, 0], fov: 21 },
};

const Cam: React.FC<{ p: V3; t: V3; fov: number }> = ({ p, t, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...p); camera.fov = fov; camera.near = 0.05; camera.far = 80;
    camera.lookAt(...t); camera.updateProjectionMatrix();
  });
  return null;
};

export const FaceCast: React.FC<{ quem: string; expressao?: ExpressionName }> = ({ quem, expressao = "neutral" }) => {
  const { width, height } = useVideoConfig();
  const c = FACES[quem];
  return (
    <AbsoluteFill style={{ background: "#8fc9c2" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <Cam p={c.cam} t={c.alvo} fov={c.fov} />
        <color attach="background" args={["#8fc9c2"]} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <group scale={CAST_SCALE}>
          <Cast3D id={c.id} scale={1} rotY={0} expression={expressao} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Corpo inteiro (frente/lado/costas) para fichas de walk cycle. `altura` = metros visíveis; `centro` = y do meio do quadro. */
const CORPOS: Record<string, { id: CastId; centro: number; altura: number }> = {
  nico: { id: "nico_v4", centro: 1.3, altura: 3.0 },
  lupa: { id: "lupa_v3", centro: 1.3, altura: 3.0 },
  nena: { id: "nena_v4", centro: 0.98, altura: 2.3 },
  pipo: { id: "pipo_v3", centro: 0.88, altura: 2.0 },
  zeca: { id: "zeca_v3", centro: 1.45, altura: 3.3 },
  pixel: { id: "pixel_v2", centro: 0.7, altura: 3.2 },
};
export const CorpoCast: React.FC<{ quem: string; vista?: "frente" | "lado" | "costas" }> = ({ quem, vista = "frente" }) => {
  const { width, height } = useVideoConfig();
  const c = CORPOS[quem];
  const fov = 25;
  const dist = c.altura / 2 / Math.tan((fov / 2) * (Math.PI / 180));
  const rotY = vista === "frente" ? 0 : vista === "lado" ? Math.PI / 2 : Math.PI;
  return (
    <AbsoluteFill style={{ background: "#8fc9c2" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <Cam p={[0, c.centro, dist]} t={[0, c.centro, 0]} fov={fov} />
        <color attach="background" args={["#8fc9c2"]} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <group scale={CAST_SCALE}>
          <Cast3D id={c.id} scale={1} rotY={rotY} expression="neutral" />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
