// Coração translúcido com coronárias (ep. 03 stent). Forma de atlas, sem marca. Referência: referencias/03-stent/A1.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";

type V3 = [number, number, number];
const RX = 0.85, RY = 1.0, RZ = 0.75;
/** ponto na superfície do elipsoide (u = giro ao redor, v = de cima -1 a baixo... ) levemente para fora */
const sup = (u: number, v: number, fora = 1.02): V3 => {
  const y = RY * Math.cos(v);
  const r = Math.sin(v);
  return [RX * r * Math.sin(u) * fora, y * fora, RZ * r * Math.cos(u) * fora];
};
const Tubo: React.FC<{ pts: V3[]; raio: number; cor: string }> = ({ pts, raio, cor }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 80, raio, 12, false), [pts, raio]);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color={cor} roughness={0.45} emissive={cor} emissiveIntensity={0.18} />
    </mesh>
  );
};

export const Coracao: React.FC<{ destaque?: number }> = ({ destaque = 1 }) => {
  const da: V3[] = [0.25, 0.3, 0.38, 0.5, 0.62, 0.74, 0.86].map((t, k) => sup(-0.12 - k * 0.03, 0.35 + t * 1.55, 1.03));
  const cx: V3[] = [0, 1, 2, 3, 4, 5].map((k) => sup(-0.75 - k * 0.2, 0.62 + k * 0.1, 1.03));
  const cd: V3[] = [0, 1, 2, 3, 4, 5].map((k) => sup(0.9 + k * 0.22, 0.62 + k * 0.06, 1.03));
  const cor = destaque > 0.5 ? "#ffd166" : "#c9a860";
  return (
    <group rotation={[0, 0, 0.35]}>
      <mesh scale={[RX, RY, RZ]}>
        <sphereGeometry args={[1, 64, 48]} />
        <meshStandardMaterial color="#f2a7a0" roughness={0.6} emissive="#a04a4a" emissiveIntensity={0.35} transparent opacity={0.8} />
      </mesh>
      {/* aorta saindo do alto */}
      <Tubo pts={[[0.1, 0.8, 0.1], [0.12, 1.25, 0.1], [0.3, 1.55, 0.05], [0.7, 1.55, -0.05], [0.95, 1.15, -0.1]]} raio={0.17} cor="#e8aaa0" />
      <Tubo pts={da} raio={0.06} cor={cor} />
      <Tubo pts={cx} raio={0.055} cor={cor} />
      <Tubo pts={cd} raio={0.06} cor={cor} />
    </group>
  );
};

const Camera: React.FC<{ largura: number }> = ({ largura }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    const cy = -(105 / height) * alturaVisivel;
    camera.fov = FOV;
    camera.near = 0.5;
    camera.far = 200;
    camera.position.set(0, cy + 0.1, d);
    camera.lookAt(0, cy + 0.1, 0);
    camera.updateProjectionMatrix();
  }, [camera, largura, width, height]);
  return null;
};

export const EstudoCoracao: React.FC<{ largura?: number }> = ({ largura = 4.6 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.15]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Coracao />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
