// Artéria coronária em corte transversal (ep. 03 stent, estrutura nova). Forma geral de atlas, sem marca.
// Referências de forma: referencias/03-stent/B1 (3 camadas) e B2 (placa: capa fibrosa + núcleo).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";

export const R_LUZ = 0.76; // raio do lúmen
const R_INT = 0.82;
const R_MED = 1.0;
const R_ADV = 1.2;
const COMP = 2.2; // comprimento do trecho

const anel = (ri: number, re: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, re, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absarc(0, 0, ri, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};
const extruda = (s: THREE.Shape, prof: number) => new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 72 });

const Camada: React.FC<{ ri: number; re: number; cor: string; z0?: number; prof?: number; brilho?: number }> = ({ ri, re, cor, z0 = 0, prof = COMP, brilho = 0.55 }) => {
  const g = useMemo(() => extruda(anel(ri, re), prof), [ri, re, prof]);
  return (
    <mesh geometry={g} position={[0, 0, z0]}>
      <meshStandardMaterial color={cor} roughness={brilho} metalness={0.02} />
    </mesh>
  );
};

/** Meia-lua de placa colada à parede entre os ângulos a0 e a1 (rad), com espessura máxima `esp` para dentro do lúmen. */
const luaDePlaca = (a0: number, a1: number, esp: number, rBase: number) => {
  const s = new THREE.Shape();
  const n = 48;
  const am = (a0 + a1) / 2;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = a0 + (a1 - a0) * t;
    pts.push(new THREE.Vector2(Math.cos(a) * rBase, Math.sin(a) * rBase));
  }
  s.moveTo(pts[0].x, pts[0].y);
  pts.forEach((p) => s.lineTo(p.x, p.y));
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const a = a0 + (a1 - a0) * t;
    const prof = Math.pow(Math.sin(Math.PI * t), 0.7) * esp; // 0 nas pontas, máx no meio
    const r = rBase - prof;
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  void am;
  return s;
};

export type ArteriaProps = { placa?: number; mostraNucleo?: boolean; rotacao?: number; fenda?: number; coagulo?: number };

/** Fenda na capa: corte fino escuro que atravessa a capa fibrosa e chega ao núcleo (0..1). */
const Fenda: React.FC<{ esp: number; t: number }> = ({ esp, t }) => {
  if (t <= 0.02) return null;
  const a = -Math.PI * 0.5 + 0.1;
  const prof = esp * (0.35 + 0.75 * t);
  const n = 4;
  return (
    <group>
      {Array.from({ length: n }).map((_, k) => {
        const f0 = k / n;
        const r = R_LUZ - esp + prof * (f0 + 0.5 / n);
        const da = (k % 2 ? 1 : -1) * 0.045;
        return (
          <mesh key={k} position={[Math.cos(a + da) * r, Math.sin(a + da) * r, COMP / 2]} rotation={[0, 0, a + Math.PI / 2 + (k % 2 ? 0.5 : -0.5)]}>
            <boxGeometry args={[0.028, (prof / n) * 1.5, COMP + 0.1]} />
            <meshStandardMaterial color="#4a3a0c" roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Coágulo: blocos arredondados escuros e foscos que crescem no lúmen e o fecham (0..1). */
const BLOCOS: [number, number, number][] = [
  [0, 0, 0.5], [0.42, 0, 0.42], [-0.42, 0, 0.42], [0.2, 0.38, 0.4], [-0.2, 0.38, 0.4], [0.2, -0.38, 0.4], [-0.2, -0.38, 0.4], [0, 0.55, 0.3], [0, -0.55, 0.3],
];
const Coagulo: React.FC<{ t: number }> = ({ t }) => {
  if (t <= 0.02) return null;
  return (
    <group position={[0, 0, COMP * 0.55]}>
      {BLOCOS.map(([x, y, r], i) => (
        <mesh key={i} position={[x * t, y * t, (i % 3) * 0.12 - 0.12]} scale={[Math.min(1, t * 1.3) * r * 2.1, Math.min(1, t * 1.3) * r * 2.1, 0.9 * r * 3]}>
          <icosahedronGeometry args={[0.5, 3]} />
          <meshStandardMaterial color={i % 2 ? "#8c2f39" : "#7d2833"} roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

/** `placa` 0..1: cresce para dentro do lúmen. Núcleo necrótico (amarelo escuro) sob a capa fibrosa (amarelo claro). */
export const Arteria: React.FC<ArteriaProps> = ({ placa = 1, mostraNucleo = true, rotacao = 0, fenda = 0, coagulo = 0 }) => {
  const esp = 0.42 * placa;
  const A0 = -Math.PI * 0.88;
  const A1 = -Math.PI * 0.12; // placa embaixo
  const capa = useMemo(() => extruda(luaDePlaca(A0, A1, Math.max(esp, 0.001), R_LUZ + 0.001), COMP + 0.02), [esp]);
  const miolo = useMemo(() => extruda(luaDePlaca(A0 + 0.45, A1 - 0.45, Math.max(esp * 0.72, 0.001), R_LUZ + 0.005), COMP + 0.04), [esp]);
  return (
    <group rotation={[0, rotacao, 0]}>
      <Camada ri={R_MED} re={R_ADV} cor="#e8b79a" brilho={0.8} />
      <Camada ri={R_INT} re={R_MED} cor="#c9575f" brilho={0.7} />
      <Camada ri={R_LUZ} re={R_INT} cor="#f3dcc8" brilho={0.5} />
      {placa > 0.02 ? (
        <group>
          <mesh geometry={capa} position={[0, 0, -0.01]}>
            <meshStandardMaterial color="#f4df8d" roughness={0.45} emissive="#7a6419" emissiveIntensity={0.25} />
          </mesh>
          {mostraNucleo ? (
            <mesh geometry={miolo} position={[0, 0, -0.02]}>
              <meshStandardMaterial color="#d9b13c" roughness={0.9} />
            </mesh>
          ) : null}
        </group>
      ) : null}
      <Fenda esp={esp} t={fenda} />
      <Coagulo t={coagulo} />
    </group>
  );
};

const Camera: React.FC<{ largura: number; elev: number; azim: number }> = ({ largura, elev, azim }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    const e = (elev * Math.PI) / 180;
    const a = (azim * Math.PI) / 180;
    const alvo = new THREE.Vector3(0, -(105 / height) * alturaVisivel, COMP / 2);
    camera.fov = FOV;
    camera.near = 0.5;
    camera.far = 200;
    camera.position.set(alvo.x + Math.sin(a) * d * Math.cos(e), alvo.y + Math.sin(e) * d, alvo.z + Math.cos(a) * d * Math.cos(e));
    camera.lookAt(alvo);
    camera.updateProjectionMatrix();
  }, [camera, largura, elev, azim, width, height]);
  return null;
};

export type EstudoArteriaProps = ArteriaProps & { largura?: number; elev?: number; azim?: number };

export const EstudoArteria: React.FC<EstudoArteriaProps> = ({ largura = 3.6, elev = 18, azim = 24, ...arteria }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} elev={elev} azim={azim} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.15]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Arteria {...arteria} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
