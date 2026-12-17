import { useLoader } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Bebê recém-nascido v4 (filho da Tia Bel) (blender/bebe_v4_build.py → public/cast3d/bebe_v4.glb).
 * Eixos do modelo: y = cima, z = frente, x = esquerda do bebê. Altura ≈ 0,38 m (cabeça ≈ 0,15 m). */
export type BebeProps = {
  /** 0 = rosto calmo, boca fechadinha · 1 = chorando (boca aberta, olhos espremidos, bochechas sobem). */
  choro?: number;
  /** 0 = mãozinhas junto ao queixo · 1 = braços abertos para os lados. Número único ou [esquerdo, direito]. */
  bracos?: number | [number, number];
  /** Agitação dos bracinhos (0..1), oscilação curta quadro a quadro (choro). */
  agita?: number;
  /** "fechados" (traço com cílios) ou "abertos" (olhinhos escuros com brilho). */
  olhos?: "fechados" | "abertos";
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

const NOME = { cabeca: "cabeca", olhosF: "olhosFechados", olhosA: "olhosAbertos", boca: "boca", esq: "bracoEsq", dir: "bracoDir" };

export const Bebe: React.FC<BebeProps> = ({ choro = 0, bracos = 0, agita = 0, olhos = "fechados", position, rotation, scale = 1 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("cast3d/bebe_v4.glb"));
  const root = useMemo(() => gltf.scene.clone(true), [gltf]);
  const frame = useCurrentFrame();

  useLayoutEffect(() => {
    const [bE, bD] = Array.isArray(bracos) ? bracos : [bracos, bracos];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
        const i = mesh.morphTargetDictionary.choro;
        if (i !== undefined) mesh.morphTargetInfluences[i] = Math.max(0, Math.min(1, choro));
      }
      if (o.name === NOME.olhosA) o.visible = olhos === "abertos";
      if (o.name === NOME.olhosF) o.visible = olhos === "fechados";
      if (o.name === NOME.esq || o.name === NOME.dir) {
        const s = o.name === NOME.esq ? 1 : -1;
        const a = o.name === NOME.esq ? bE : bD;
        const w = agita * (Math.sin(frame * 0.9 + (s > 0 ? 0 : 1.7)) * 0.18 + Math.sin(frame * 0.37 + s) * 0.08);
        // gira no ombro: abre para o lado (eixo vertical) e levanta; mesma convenção do render de aprovação
        o.rotation.set(-0.5 * a - w * 0.5, s * (0.9 * a + w), 0);
      }
    });
  }, [root, choro, bracos, agita, olhos, frame]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={root} />
    </group>
  );
};
