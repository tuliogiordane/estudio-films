// Ep. 03, beat "nico-encanador" (110 quadros): corte curto, Nico olha o "cano entupido" (o corte da artéria visto como cano),
// mima o conserto com chave inglesa (mão direita) e depois com desentupidor (mão esquerda). Só gestos de ombro/cotovelo/pescoço.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { CanoEntupido, ChaveInglesa, Desentupidor } from "./Humor";

export const FRAMES_NICO_ENCANADOR = 110;
const FPS = 30;
type V = [number, number, number];
const t = (f: number, a: number, b: number, de = 0, para = 1) => interpolate(f, [a, b], [de, para], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
const NICO_POS: V = [0.05, 0, 0.72];
const NICO_ROT = 0.12;

const Cam: React.FC<{ position: V; target: V; fov: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { camera.position.set(...position); camera.fov = fov; camera.near = 0.05; camera.far = 80; camera.lookAt(...target); camera.updateProjectionMatrix(); });
  return null;
};

export const NicoEncanador: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // 0–20 olha o cano · 20–60 chave (mão D sobe e gira) · 56–100 desentupidor (mão E sobe e bombeia) · 100+ segura
  const olha = 1 - t(f, 14, 24);
  const chave = t(f, 18, 32) * (1 - t(f, 56, 66));
  const gira = Math.sin(((f - 30) / 14) * Math.PI * 2) * 0.35 * chave;
  const pia = t(f, 58, 68) * (1 - t(f, 100, 108));
  const bomba = Math.abs(Math.sin(((f - 66) / 16) * Math.PI)) * 0.1 * pia;
  const maoD: V = [-0.2 - 0.04 * chave, 0.66 + 0.5 * chave, 0.04 + 0.24 * chave];
  const maoE: V = [0.2 + 0.04 * pia, 0.66 + 0.42 * pia - bomba, 0.04 + 0.22 * pia];
  const nico: Morphs = { smile: 0.5 + 0.3 * pia, browUp: 0.5, blink: autoBlink(f, FPS, 61) };
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <Cam position={[0, 2.5, 6.7]} target={[0.35, 1.9, 0.75]} fov={36} />
        <Lights lamp={[0.6, 4.2, 1.4]} />
        <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
        <group scale={CAST_SCALE}>
          <Cast3D id="nico_v4" scale={1} position={NICO_POS} rotY={NICO_ROT} morphs={nico}
            pose={{ head: [3, 24 * olha + 2, 0] }}
            ik={{ "hand.R": { target: maoD, pole: [-0.55, 0.75, -0.25] }, "hand.L": { target: maoE, pole: [0.55, 0.75, -0.25] } }} />
          <group position={NICO_POS} rotation={[0, NICO_ROT, 0]}>
            <group position={[0.66, 0.95, 0.3]} rotation={[0.1, -0.45, 0]} scale={1.25}><CanoEntupido /></group>
            {chave > 0.02 ? <group position={[maoD[0], maoD[1] - 0.06, maoD[2] + 0.02]} rotation={[0.25, 0, gira]}><ChaveInglesa abre={0.02 + 0.01 * Math.sin(f * 0.4)} /></group> : null}
            {pia > 0.02 ? <group position={[maoE[0], maoE[1] - 0.2, maoE[2] + 0.02]}><Desentupidor /></group> : null}
          </group>
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
