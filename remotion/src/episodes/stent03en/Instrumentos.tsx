// Stent e cateter-balão (ep. 03). Forma geral, sem marca. Referências: referencias/03-stent/E5 (balão dobrado em asas), E6 e F1 (stent).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";

const MENTA = "#7fe3c4";

/** Malha do stent ao longo de +X. `expande` 0..1: raio de crimpado (0,16) até aberto (0,5). */
export const StentMalha: React.FC<{ expande?: number; comp?: number; opacidade?: number; rMin?: number; rMax?: number; brilho?: number }> = ({ expande = 1, comp = 1.8, opacidade = 1, rMin = 0.16, rMax = 0.5, brilho = 0 }) => {
  const r = rMin + (rMax - rMin) * expande;
  const aneis = 7;
  const picos = 9;
  const geos = useMemo(() => {
    const lista: THREE.BufferGeometry[] = [];
    const passo = comp / (aneis - 1);
    for (let k = 0; k < aneis; k++) {
      const x0 = -comp / 2 + k * passo;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= picos * 2; i++) {
        const a = (i / (picos * 2)) * Math.PI * 2;
        const dx = (i % 2 ? 1 : -1) * passo * 0.22;
        pts.push(new THREE.Vector3(x0 + dx, Math.cos(a) * r, Math.sin(a) * r));
      }
      lista.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.05), 220, 0.018, 8, true));
    }
    for (let k = 0; k < aneis - 1; k++) {
      for (let c = 0; c < 3; c++) {
        const a = (c / 3) * Math.PI * 2 + (k % 2) * 0.5;
        const x0 = -comp / 2 + k * passo;
        const p0 = new THREE.Vector3(x0 + passo * 0.22, Math.cos(a) * r, Math.sin(a) * r);
        const p1 = new THREE.Vector3(x0 + passo - passo * 0.22, Math.cos(a) * r, Math.sin(a) * r);
        lista.push(new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 4, 0.018, 8, false));
      }
    }
    return lista;
  }, [r, comp]);
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#aebfbb" metalness={0.75} roughness={0.35} transparent={opacidade < 1} opacity={opacidade} emissive="#7fe3c4" emissiveIntensity={brilho} />
        </mesh>
      ))}
    </group>
  );
};

/** Cateter-balão ao longo de +X. `infla` 0..1: 0 = dobrado em 3 asas coladas ao cateter, 1 = cilindro inflado. */
export const Balao: React.FC<{ infla?: number; comp?: number }> = ({ infla = 0, comp = 1.8 }) => {
  const rFio = 0.07;
  const rInf = 0.5;
  const asas = useMemo(() => [0, 1, 2], []);
  const cap = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const L = comp / 2;
    const n = 24;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = -L + 2 * L * t;
      const borda = Math.min(1, Math.min(t, 1 - t) / 0.14);
      pts.push(new THREE.Vector2(Math.max(rFio, Math.sqrt(1 - Math.pow(1 - Math.min(1, borda), 2)) * rInf), x));
    }
    return pts;
  }, [comp]);
  const dobrado = infla < 0.5;
  return (
    <group>
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[rFio, rFio, comp + 1.4, 20]} />
        <meshStandardMaterial color="#e8f0ef" roughness={0.4} />
      </mesh>
      {[-comp / 2, comp / 2].map((x) => (
        <mesh key={x} position={[x * 0.92, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[rFio * 1.45, rFio * 1.45, 0.07, 20]} />
          <meshStandardMaterial color={MENTA} metalness={0.4} roughness={0.35} />
        </mesh>
      ))}
      {dobrado ? (
        asas.map((i) => (
          <group key={i} rotation={[(i / 3) * Math.PI * 2 + infla * 2 * 0.4, 0, 0]}>
            <group position={[0, rFio + 0.02, 0]} rotation={[0.35 * (1 - infla * 2), 0, 0]}>
              <mesh position={[0, 0.1 + infla * 2 * 0.16, 0]}>
                <boxGeometry args={[comp * 0.88, 0.2 + infla * 2 * 0.32, 0.03]} />
                <meshStandardMaterial color="#d8fff0" roughness={0.35} transparent opacity={0.92} />
              </mesh>
            </group>
          </group>
        ))
      ) : (
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <latheGeometry args={[cap.map((p) => new THREE.Vector2(p.x, p.y)), 48]} />
          <meshStandardMaterial color="#d8fff0" roughness={0.25} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      )}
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
    camera.fov = FOV;
    camera.near = 0.5;
    camera.far = 200;
    camera.position.set(0.8, 0.9 - (105 / height) * alturaVisivel, d);
    camera.lookAt(0, -(105 / height) * alturaVisivel, 0);
    camera.updateProjectionMatrix();
  }, [camera, largura, width, height]);
  return null;
};

/** Quadro de aprovação: stent crimpado e aberto; balão dobrado e inflado. */
export const EstudoInstrumentos: React.FC<{ largura?: number }> = ({ largura = 3.4 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.15]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <group position={[0, 1.65, 0]}><StentMalha expande={0.15} /></group>
        <group position={[0, 0.55, 0]}><StentMalha expande={1} /></group>
        <group position={[0, -0.6, 0]}><Balao infla={0} /></group>
        <group position={[0, -1.75, 0]}><Balao infla={1} /></group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
