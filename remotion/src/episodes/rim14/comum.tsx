// Ep. 14: palco 3D comum (canvas + câmera + luzes), medidas do mundo e utilidades de animação.
// Mundo em METROS do nico_v4 (Cast3D com scale = 1). Nico em pé na origem, de frente para +z (rotY = 0).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CamProps, LigaRecorte } from "../miopia10/comum";

export type V3 = [number, number, number];
export type Cam = { position: V3; target: V3; fov: number; up?: V3; roll?: number };
export const FUNDO = "#0b4a50";
export const MENTA = "#5fe3b5";
export const AMARELO = "#ffd84a";
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const suave = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ position: mix3(a.position, b.position, t), target: mix3(a.target, b.target, t), fov: mix(a.fov, b.fov, t) });

/** Luz de atlas: lâmpada branca suave de cima/frente, preenchimento frio e contraluz menta. */
export const Luzes: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    <hemisphereLight args={["#eaf6f4", "#2a3d3f", 0.95 * forca]} />
    <ambientLight intensity={0.28 * forca} />
    <directionalLight position={[-3, 6, 7]} intensity={1.65 * forca} color="#fff4e6" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0004} />
    <directionalLight position={[5, 2, 4]} intensity={0.45 * forca} color="#cfeee6" />
    <directionalLight position={[2, 4, -6]} intensity={0.8 * forca} color={MENTA} />
  </>
);

export const Palco: React.FC<{ cam: Cam; forca?: number; children?: React.ReactNode }> = ({ cam, forca = 1, children }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% 48%, #1a6f73 0%, #0d5157 42%, #062d33 100%)` }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamProps {...cam} near={0.01} far={60} />
        <LigaRecorte />
        <Luzes forca={forca} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Chão: disco escuro que recebe a sombra (o personagem não flutua). */
export const Chao: React.FC<{ r?: number; y?: number }> = ({ r = 2.4, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.001, 0]} receiveShadow>
    <circleGeometry args={[r, 64]} />
    <meshStandardMaterial color="#0e5a5f" roughness={0.95} transparent opacity={0.85} />
  </mesh>
);
