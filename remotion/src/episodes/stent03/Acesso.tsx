// Agulha, introdutor e fio-guia do acesso radial (ep. 03 stent). Forma geral, sem marca.
// Referências: referencias/03-stent/C2 (agulha a 30–45°, introdutor no pulso, sequência de Seldinger) e E1/E2.
// Todos ao longo de +X, ponta em +X. Unidade da cena: 1 = ~1 cm de desenho (proporção ilustrativa, não medida).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";

const MENTA = "#5fe3b5";
const X_AXIS_TO_Z = new THREE.Vector3(0, 0, 1);

const Aco: React.FC<{ transparent?: boolean }> = () => <meshStandardMaterial color="#c9d4d1" metalness={0.85} roughness={0.28} />;
const Plastico: React.FC<{ cor?: string; op?: number }> = ({ cor = "#e9f6f3", op = 0.55 }) => (
  <meshPhysicalMaterial color={cor} roughness={0.2} transmission={0} transparent opacity={op} clearcoat={0.6} />
);

/** Cilindro ao longo de +X de x0 a x1. */
const Cil: React.FC<{ x0: number; x1: number; r: number; r1?: number; seg?: number; children: React.ReactNode }> = ({ x0, x1, r, r1, seg = 28, children }) => (
  <mesh position={[(x0 + x1) / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
    <cylinderGeometry args={[r1 ?? r, r, x1 - x0, seg, 1]} />
    {children}
  </mesh>
);

/** Agulha de punção: cânula com ponta em bisel + conector transparente. `x` = posição do conector. */
export const Agulha: React.FC<{ comp?: number }> = ({ comp = 1.6 }) => {
  const r = 0.04;
  const bisel = 0.15;
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(r, r, comp, 24, 1);
    g.rotateZ(-Math.PI / 2); // eixo vira +X; topo (y+) -> +X
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      if (p.getX(i) > 0) p.setX(i, p.getX(i) - ((p.getY(i) + r) / (2 * r)) * bisel); // corta a ponta na diagonal
    }
    g.computeVertexNormals();
    return g;
  }, [comp]);
  return (
    <group position={[comp / 2, 0, 0]}>
      <mesh geometry={geo} position={[0, 0, 0]}><Aco /></mesh>
      {/* conector (azul-menta transparente) e câmara de refluxo */}
      <Cil x0={-comp / 2 - 0.12} x1={-comp / 2 + 0.02} r={0.075} r1={0.05}><Plastico cor={MENTA} op={0.85} /></Cil>
      <Cil x0={-comp / 2 - 0.5} x1={-comp / 2 - 0.12} r={0.1}><Plastico /></Cil>
      <Cil x0={-comp / 2 - 0.56} x1={-comp / 2 - 0.5} r={0.115}><Plastico cor={MENTA} op={0.9} /></Cil>
      <Cil x0={-comp / 2 - 0.4} x1={-comp / 2 - 0.15} r={0.045}><meshStandardMaterial color="#ffdf6b" emissive="#ffdf6b" emissiveIntensity={0.25} /></Cil>
    </group>
  );
};

/** Introdutor (bainha curta com válvula e porta lateral), como em C2-2 (conector em cor viva). */
export const Introdutor: React.FC<{ comp?: number }> = ({ comp = 1.1 }) => {
  const porta = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.05, 0.14, 0.05), new THREE.Vector3(-0.2, 0.3, 0.12), new THREE.Vector3(-0.4, 0.34, 0.3),
  ]), 24, 0.022, 10, false), []);
  return (
    <group position={[comp / 2, 0, 0]}>
      <Cil x0={-comp / 2} x1={comp / 2} r={0.06}><Plastico cor="#f4fbf9" op={0.8} /></Cil>
      {/* ponta afilada */}
      <mesh position={[comp / 2 + 0.05, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.06, 0.1, 24]} /><Plastico cor="#f4fbf9" op={0.8} /></mesh>
      {/* conector com válvula hemostática */}
      <Cil x0={-comp / 2 - 0.34} x1={-comp / 2} r={0.13} r1={0.075}><meshStandardMaterial color={MENTA} roughness={0.35} /></Cil>
      <Cil x0={-comp / 2 - 0.42} x1={-comp / 2 - 0.34} r={0.15}><meshStandardMaterial color="#2f9e7e" roughness={0.4} /></Cil>
      <Cil x0={-comp / 2 - 0.46} x1={-comp / 2 - 0.42} r={0.115}><meshStandardMaterial color="#073e3a" roughness={0.6} /></Cil>
      {/* porta lateral */}
      <mesh geometry={porta} position={[-comp / 2 - 0.12, 0.08, 0]}><meshStandardMaterial color="#f4fbf9" roughness={0.4} /></mesh>
      <mesh position={[-comp / 2 - 0.52, 0.42, 0.3]}><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color={MENTA} roughness={0.3} /></mesh>
    </group>
  );
};

/** Fio-guia: núcleo fino + mola enrolada, ponta flexível em J. */
export const FioGuia: React.FC<{ comp?: number }> = ({ comp = 2.6 }) => {
  const curva = useMemo(() => {
    // trecho reto amostrado a cada ~0,06 e arco do J com passo parecido: sem saltos de espaçamento, a curva fica contínua na emenda
    const pts: THREE.Vector3[] = [];
    const reto = comp - 0.34;
    const nReto = Math.ceil(reto / 0.06);
    for (let i = 0; i < nReto; i++) pts.push(new THREE.Vector3((i / nReto) * reto, 0, 0));
    const R = 0.12, ang = Math.PI * 1.15;
    const nArco = Math.ceil((R * ang) / 0.025);
    for (let i = 0; i <= nArco; i++) {
      const a = (i / nArco) * ang;
      pts.push(new THREE.Vector3(reto + Math.sin(a) * R, -(1 - Math.cos(a)) * R, 0));
    }
    return new THREE.CatmullRomCurve3(pts, false, "centripetal");
  }, [comp]);
  const nucleo = useMemo(() => new THREE.TubeGeometry(curva, 220, 0.012, 8, false), [curva]);
  const N = 190;
  const refs = useMemo(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    const arr: THREE.Matrix4[] = [];
    for (let i = 0; i < N; i++) {
      const u = 0.02 + (i / (N - 1)) * 0.98;
      const p = curva.getPointAt(Math.min(1, u)), t = curva.getTangentAt(Math.min(1, u));
      q.setFromUnitVectors(X_AXIS_TO_Z, t);
      arr.push(m.clone().compose(p, q, s));
    }
    return arr;
  }, [curva]);
  return (
    <group>
      <mesh geometry={nucleo}><meshStandardMaterial color="#8fa3a0" metalness={0.8} roughness={0.35} /></mesh>
      <instancedMesh args={[undefined, undefined, N]} ref={(m) => { if (m) refs.forEach((mx, i) => m.setMatrixAt(i, mx)); if (m) m.instanceMatrix.needsUpdate = true; }}>
        <torusGeometry args={[0.02, 0.0075, 6, 12]} />
        <meshStandardMaterial color="#dfe9e7" metalness={0.9} roughness={0.25} />
      </instancedMesh>
      <mesh position={[0.0, 0, 0]}><sphereGeometry args={[0.02, 10, 10]} /><meshStandardMaterial color="#8fa3a0" metalness={0.8} roughness={0.35} /></mesh>
    </group>
  );
};

const Camera: React.FC<{ largura: number; centro: [number, number] }> = ({ largura, centro }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const alturaVisivel = (largura * height) / width;
    const d = alturaVisivel / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.fov = FOV; camera.near = 0.5; camera.far = 200;
    camera.position.set(centro[0] + 0.25, centro[1] + 0.45, d);
    camera.lookAt(centro[0], centro[1], 0); camera.updateProjectionMatrix();
  }, [camera, largura, centro, width, height]);
  return null;
};

export type AcessoProps = { largura?: number; centro?: [number, number]; so?: "agulha" | "introdutor" | "fio" };
/** Quadro de aprovação: agulha, introdutor e fio-guia empilhados. */
export const EstudoAcesso: React.FC<AcessoProps> = ({ largura = 3.0, centro = [0, 0], so }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} centro={centro} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.15]} />
        <directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff4e6" />
        <directionalLight position={[8, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        {so !== "introdutor" && so !== "fio" ? <group position={[so ? -0.5 : -0.8, so ? 0 : 1.1, 0]}><Agulha /></group> : null}
        {so !== "agulha" && so !== "fio" ? <group position={[so ? -0.5 : -0.6, 0, 0]}><Introdutor /></group> : null}
        {so !== "agulha" && so !== "introdutor" ? <group position={[so ? -1.3 : -1.3, so ? 0 : -1.1, 0]}><FioGuia /></group> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
