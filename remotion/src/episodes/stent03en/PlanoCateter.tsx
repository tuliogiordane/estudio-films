// Beat "cateter" do ep. 03: plano contínuo de ~5 s. A câmera acompanha a ponta do cateter do pulso, pelo cotovelo e ombro,
// até a raiz da aorta, e termina fechando no coração. Corpo translúcido (BodyParts3D, CC BY 4.0).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cateter, CURVA, Glb } from "./Braco";

export const FRAMES_CATETER = 150;

/** músculos do braço e pele em vidro; no fim, esterno e costelas esmaecem para mostrar o coração (osso 1 = opaco). */
const fazVidro = (osso: number) => (o: THREE.Object3D) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  if (m.name === "MusculosMembro" || m.name === "Pele" || (osso < 1 && m.name === "Ossos")) {
    const mat = (m.material as THREE.MeshStandardMaterial).clone();
    mat.transparent = true; mat.depthWrite = false;
    mat.opacity = m.name === "Pele" ? 0.12 : m.name === "Ossos" ? osso : 0.32;
    m.material = mat;
  }
};
const osso = (f: number) => interpolate(f, [112, 140], [1, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** progresso do cateter 0..1 no quadro f: sobe devagar no braço, mais firme no ombro e chega parado na raiz da aorta. */
const prog = (f: number) => interpolate(f, [6, 128], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });

const CameraSegue: React.FC<{ largura: number; alvo: THREE.Vector3 }> = ({ largura, alvo }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const d = ((largura * height) / width / 2) / Math.tan((FOV * Math.PI) / 360);
    camera.fov = FOV; camera.near = 0.5; camera.far = 400;
    camera.position.set(alvo.x + 0.6, alvo.y + 0.25, alvo.z + d); // de frente, levemente do lado de fora
    camera.up.set(0, 1, 0);
    camera.lookAt(alvo); camera.updateProjectionMatrix();
  }, [camera, largura, alvo, width, height]);
  return null;
};

export const PlanoCateter: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const p = prog(f);
  const vidroAtual = useMemo(() => fazVidro(Math.round(osso(f) * 20) / 20), [Math.round(osso(f) * 20)]);
  // a câmera acompanha um pouco atrás da ponta (suavizada), e no fim fecha no coração
  const pc = prog(f - 5);
  const fim = interpolate(f, [118, 149], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const alvo = useMemo(() => {
    const ponta = CURVA.getPointAt(Math.max(0, Math.min(1, pc)));
    const coracao = new THREE.Vector3(0.35, 0.45, 0);
    return ponta.lerp(coracao, fim);
  }, [pc, fim]);
  const largura = interpolate(f, [0, 90, 118, 149], [2.6, 4.6, 4.6, 3.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <CameraSegue largura={largura} alvo={alvo} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-6, 9, 14]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[8, 2, 8]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Glb nome="corpo" vis={vidroAtual} />
        <Cateter progresso={p} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Quadro de aprovação de qualquer ponto do plano. */
export const EstudoPlanoCateter: React.FC<{ quadro?: number }> = ({ quadro = 70 }) => {
  const f = Math.max(0, Math.min(FRAMES_CATETER - 1, quadro));
  return <FrameFixo f={f} />;
};
const FrameFixo: React.FC<{ f: number }> = ({ f }) => {
  // Stills não avançam o relógio: repete a lógica do plano com o quadro pedido.
  const { width, height } = useVideoConfig();
  const p = prog(f), pc = prog(f - 5);
  const vidroAtual = useMemo(() => fazVidro(Math.round(osso(f) * 20) / 20), [f]);
  const fim = interpolate(f, [118, 149], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const alvo = CURVA.getPointAt(Math.max(0, Math.min(1, pc))).lerp(new THREE.Vector3(0.35, 0.45, 0), fim);
  const largura = interpolate(f, [0, 90, 118, 149], [2.6, 4.6, 4.6, 3.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <CameraSegue largura={largura} alvo={alvo} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-6, 9, 14]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[8, 2, 8]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Glb nome="corpo" vis={vidroAtual} />
        <Cateter progresso={p} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
