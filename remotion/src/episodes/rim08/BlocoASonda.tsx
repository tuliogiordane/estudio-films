// Ep. 08, BLOCO A: SONDA (só conferência e medição; não entra no vídeo). Sala da Lupa + elenco, câmera por props,
// e log de ossos/peças (`log`) para medir a posição da tampa com o Nico SENTADO.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { CamProps, LuzesCasa, type Cam, type V3 } from "./comum";
import { SalaLupa } from "./SalaLupa";
import { TampaCostas } from "./Tampa";

export const logOssos = (rotulo: string, filtro?: RegExp) => (root: THREE.Object3D) => {
  root.updateWorldMatrix(true, true);
  const linhas: string[] = [];
  root.traverse((o) => {
    if (!(o as THREE.Bone).isBone) return;
    if (filtro && !filtro.test(o.name)) return;
    const p = o.getWorldPosition(new THREE.Vector3());
    linhas.push(`${o.name}=${p.toArray().map((v) => v.toFixed(3)).join(",")}`);
  });
  console.log(`[${rotulo}] ${linhas.join(" | ")}`);
};

export const BlocoASonda: React.FC<{
  cam?: Cam;
  nicoPos?: V3; nicoRot?: number; nicoPose?: Pose; nicoIk?: Record<string, { target: V3; pole?: V3 }>;
  lupaPos?: V3; lupaRot?: number; lupaEsc?: number; lupaPose?: Pose;
  zecaPos?: V3; zecaRot?: number; zecaEsc?: number;
  tampa?: V3; abre?: number; log?: boolean; filtro?: string;
}> = ({ cam = { position: [0.3, 1.8, -4.5], target: [0, 1.25, 0], fov: 50 }, nicoPos = [0, 0, 0], nicoRot = Math.PI, nicoPose, nicoIk, lupaPos, lupaRot = Math.PI, lupaEsc = 1.56, lupaPose, zecaPos, zecaRot = Math.PI, zecaEsc = 1.2, tampa, abre = 0, log, filtro }) => {
  const { width, height } = useVideoConfig();
  const re = filtro ? new RegExp(filtro) : undefined;
  return (
    <AbsoluteFill style={{ background: "#3a2a20" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...cam} />
        <LuzesCasa />
        <SalaLupa />
        <Cast3D id="nico_v4" position={nicoPos} rotY={nicoRot} pose={nicoPose} ik={nicoIk} onPosed={log ? logOssos("nico", re) : undefined} />
        {lupaPos ? <Cast3D id="lupa_v3" scale={lupaEsc} position={lupaPos} rotY={lupaRot} pose={lupaPose} onPosed={log ? logOssos("lupa", re) : undefined} /> : null}
        {zecaPos ? <Cast3D id="zeca_v3" scale={zecaEsc} position={zecaPos} rotY={zecaRot} hide={["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"]} onPosed={log ? logOssos("zeca", re) : undefined} /> : null}
        {tampa ? (
          <group position={tampa}>
            <TampaCostas abre={abre} />
          </group>
        ) : null}
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, borderTop: "3px dashed rgba(255,120,120,.7)" }} />
    </AbsoluteFill>
  );
};
