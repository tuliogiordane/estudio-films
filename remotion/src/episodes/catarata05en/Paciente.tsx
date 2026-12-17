// Vó Nena como paciente na mesa do centro cirúrgico (ep. 05): sem óculos, sem poncho, avental e campo cirúrgico.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, CAST_SCALE } from "../../brand/Cast3D";
import { Cenario3D } from "../../brand/CenarioTeste";
import type { ExpressionName, Morphs } from "../../brand/expressions";
import { Lights } from "../../cataract/BlockKit";
import { CameraRig } from "../../common/three-helpers";

/** Medidas (m) da mesa do centro cirúrgico e da Vó Nena (pés → centro da cabeça = 1,195). */
export const MESA = { topo: 0.97, cabecaX: 1.1 };
const PES_X = MESA.cabecaX - 1.195;
const ALTURA = MESA.topo + 0.13;

const AVENTAL = "#a8d5cf";
// pernas, pés e mãos ficam sob o campo
const SEM = ["poncho", "glasses", "pants", "shoe", "sole", "trouser", "hand", "cuff", "body_skin"];

/** Campo cirúrgico do peito aos pés, caindo pelos lados da mesa. */
const Campo: React.FC = () => {
  const g = useMemo(() => {
    const NX = 90;
    const NZ = 90;
    const x0 = -0.42;
    const x1 = MESA.cabecaX - 0.3;
    const geo = new THREE.PlaneGeometry(1, 1, NX, NZ);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = x0 + (p.getX(i) + 0.5) * (x1 - x0);
      const u = p.getY(i) * 2; // -1..1 na largura
      const z = u * 0.56;
      const doPeito = Math.min(1, Math.max(0, (x - 0.05) / 0.55));
      const corpo = 0.13 + 0.14 * doPeito; // altura do corpo acima da mesa
      const larg = 0.2 + 0.07 * doPeito;
      let y = MESA.topo + 0.025 + corpo * Math.sqrt(Math.max(0, 1 - (z / (larg + 0.07)) ** 2));
      const fora = Math.max(0, Math.abs(z) - 0.3);
      y -= fora * 1.9;
      y += Math.sin(x * 23 + z * 9) * 0.006 + Math.sin(z * 41) * 0.012 * Math.min(1, fora * 9);
      p.setXYZ(i, x, y, Math.sign(z) * (Math.min(Math.abs(z), 0.3) + fora * 0.35));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color="#2f7f86" emissive="#2f7f86" emissiveIntensity={0.22} roughness={0.92} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const NenaPaciente: React.FC<{ expression?: ExpressionName; morphs?: Morphs; onPosed?: (root: THREE.Object3D) => void }> = ({ expression = "neutral", morphs, onPosed }) => (
  <group scale={CAST_SCALE}>
    <group position={[PES_X, ALTURA, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <Cast3D id="nena_v4" scale={1} rotY={0} expression={expression} morphs={morphs} hide={SEM} tint={{ shirt: AVENTAL, cuff: AVENTAL }} pose={{ head: [-4, 0, 0] }} onPosed={onPosed} />
      </group>
    </group>
    <mesh position={[MESA.cabecaX, MESA.topo + 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.105, 0.045, 20, 48]} />
      <meshStandardMaterial color="#2c6f78" roughness={0.6} />
    </mesh>
    <Campo />
  </group>
);

type V3 = [number, number, number];
export type PacienteProps = { cam?: { position: V3; target: V3; fov: number }; expression?: ExpressionName; morphs?: Morphs };

export const CenaPaciente: React.FC<PacienteProps> = ({ cam = { position: [-1.4, 3.9, 3.9], target: [0.65, 1.55, 0], fov: 36 }, expression, morphs }) => (
  <>
    <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
    <Lights lamp={[0.6, 4.2, 1.4]} />
    <Cenario3D id="cenario_centro_v1" hide={["Ceiling", "CeilPanel"]} />
    <NenaPaciente expression={expression} morphs={morphs} />
  </>
);

export const EstudoPaciente: React.FC<PacienteProps> = (props) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CenaPaciente {...props} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
