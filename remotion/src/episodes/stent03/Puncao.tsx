// Punção radial (ep. 03 stent): agulha entra na artéria do pulso a ~35°, depois o fio-guia segue pelo caminho do cateter.
// Referência: referencias/03-stent/C2 (agulha 30–45°, punho em extensão). Escala: 1 unidade do corpo = 57 mm.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Agulha, FioGuia, Introdutor } from "./Acesso";
import { CURVA, Glb, PONTOS } from "./Braco";

/** deixa os músculos do braço quase invisíveis para ver a artéria e a agulha. */
const vidro = (o: THREE.Object3D) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  if (m.name === "MusculosMembro" || m.name === "Pele") {
    const mat = (m.material as THREE.MeshStandardMaterial).clone();
    mat.transparent = true; mat.opacity = m.name === "Pele" ? 0.1 : 0.16; mat.depthWrite = false;
    m.material = mat;
  }
};

const ESCALA = 0.42; // agulha ~4 cm de cânula: 1,6 unid. do desenho × 0,42 × 5,7 cm ≈ 3,8 cm

/** Posiciona uma peça de +X (ponta em `ponta` unid. locais) com a ponta em `p` e apontando para `dir`. */
const Peca: React.FC<{ p: THREE.Vector3; dir: THREE.Vector3; ponta: number; recuo?: number; children: React.ReactNode }> = ({ p, dir, ponta, recuo = 0, children }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize()), [dir]);
  const pos = useMemo(() => p.clone().addScaledVector(dir.clone().normalize(), recuo), [p, dir, recuo]);
  return (
    <group position={pos} quaternion={q} scale={ESCALA}>
      <group position={[-ponta, 0, 0]}>{children}</group>
    </group>
  );
};

const Camera: React.FC<{ largura: number; centro: THREE.Vector3 }> = ({ largura, centro }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const d = ((largura * height) / width / 2) / Math.tan((FOV * Math.PI) / 360);
    camera.fov = FOV; camera.near = 0.2; camera.far = 200;
    camera.position.set(centro.x - d * 0.45, centro.y + d * 0.05, centro.z + d * 0.89); // 3/4: de frente e do lado de fora do braço direito
    camera.up.set(0, 1, 0);
    camera.lookAt(centro); camera.updateProjectionMatrix();
  }, [camera, largura, centro, width, height]);
  return null;
};

export type PuncaoProps = { fase?: "agulha" | "fio" | "introdutor"; largura?: number; angulo?: number; fio?: number };
/** fase "agulha": agulha dentro da artéria; "fio": fio-guia avançando (fio 0..1); "introdutor": bainha no lugar. */
export const EstudoPuncao: React.FC<PuncaoProps> = ({ fase = "agulha", largura = 1.8, angulo = 35, fio = 0.5 }) => {
  const { width, height } = useVideoConfig();
  const alvo = PONTOS[2].clone(); // artéria radial pouco acima da prega do punho
  const a = (angulo * Math.PI) / 180;
  // a agulha aponta para cima (rumo ao coração = +y) e para dentro (−z na vista do corpo: a artéria fica atrás da pele palmar)
  const dir = new THREE.Vector3(0, Math.cos(a), -Math.sin(a)).normalize();
  const centro = alvo.clone().add(new THREE.Vector3(0, 0.15, 0));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} centro={centro} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-9, 6, 4]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[2, 4, 8]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Glb nome="corpo" vis={vidro} />
        {fase === "agulha" ? <Peca p={alvo} dir={dir} ponta={1.55}><Agulha /></Peca> : null}
        {fase === "introdutor" ? <Peca p={alvo} dir={dir} ponta={1.2} recuo={0}><Introdutor /></Peca> : null}
        {fase === "fio" ? <FioNoCaminho progresso={fio} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Fio-guia desenhado como linha fina com mola ao longo do caminho, até `progresso`. */
const FioNoCaminho: React.FC<{ progresso: number }> = ({ progresso }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(CURVA, 400, 0.012, 8, false), []);
  const total = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((total * Math.max(0, Math.min(1, progresso))) / 48) * 48);
  return (
    <mesh geometry={geo} renderOrder={10}>
      <meshStandardMaterial color="#dfe9e7" metalness={0.8} roughness={0.3} depthTest={false} transparent />
    </mesh>
  );
};
export { FioGuia };
