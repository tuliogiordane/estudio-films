// Ep. 13: palco 3D comum (canvas + câmera + luzes). Câmera por props, calculada pelo pai a partir do quadro.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { V3 } from "./Cerebro";

export type Cam = { position: V3; target: V3; fov: number; up?: V3; roll?: number };

export const Camera: React.FC<Cam> = ({ position, target, fov, up = [0, 1, 0], roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aplica = () => {
    camera.position.set(...position); camera.fov = fov; camera.near = 0.01; camera.far = 80;
    camera.up.set(...up);
    camera.lookAt(...target);
    if (roll) camera.rotateZ((roll * Math.PI) / 180);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  };
  aplica();
  useLayoutEffect(aplica);
  return null;
};

/** Luzes do "mapa de luzes": fundo noturno petróleo, luz fria de cima e um contorno menta. */
export const LuzesMapa: React.FC = () => (
  <>
    <hemisphereLight args={["#dffcff", "#0b2a33", 0.9]} />
    <ambientLight intensity={0.25} />
    <directionalLight position={[3, 4, 2]} intensity={1.5} color="#fffaf0" />
    <directionalLight position={[-2, 1, -3]} intensity={0.5} color="#5fe3b5" />
  </>
);

/** Luzes da sala (lâmpada cirúrgica suave, branca, de cima). Metros da sala (antes do CAST_SCALE). */
export const LuzesSala: React.FC = () => (
  <>
    <hemisphereLight args={["#e9fffb", "#2d6b6b", 0.85]} />
    <ambientLight intensity={0.3} />
    <directionalLight position={[2.5, 7, 4]} intensity={1.5} color="#fffaf0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-far={30} shadow-bias={-0.0004} />
    <directionalLight position={[-3, 3, 4]} intensity={0.3} color="#5fe3b5" />
    <pointLight position={[-0.6, 3.6, 0.6]} intensity={1.2} distance={5} color="#ffe9c4" />
  </>
);

export const Palco: React.FC<{ cam: Cam; fundo?: string; luzes?: "mapa" | "sala" | "nenhuma"; children?: React.ReactNode; sombras?: boolean }> = ({ cam, fundo = "#0b4a50", luzes = "mapa", children, sombras = true }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: fundo }}>
      <ThreeCanvas width={width} height={height} shadows={sombras}>
        <color attach="background" args={[fundo]} />
        <Camera {...cam} />
        {luzes === "mapa" && <LuzesMapa />}
        {luzes === "sala" && <LuzesSala />}
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
