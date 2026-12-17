// Punção radial (ep. 03 stent), beat "radial": a agulha chega, entra na artéria a ~35°, o fio-guia passa por dentro dela,
// a agulha sai (o fio fica) e o introdutor desliza sobre o fio. Sem sangue. Câmera quieta, de perfil (do lado de fora do braço direito).
// Referências: referencias/03-stent/C2 (agulha 30–45°, punho em extensão; sequência de Seldinger). Escala: 1 unidade do corpo = 57 mm.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Agulha, Introdutor } from "./Acesso";
import { Glb, PONTOS } from "./Braco";

const ESCALA = 0.42; // agulha ~4 cm de cânula: 1,6 unid. do desenho × 0,42 × 5,7 cm ≈ 3,8 cm
const MENTA = "#5fe3b5";
const ALVO = PONTOS[2].clone(); // artéria radial pouco acima da prega do punho
const RAIO_FIO = 0.014;

/** deixa os músculos do braço e a pele quase invisíveis para ver a artéria e a agulha. */
const vidro = (o: THREE.Object3D) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  if (m.name === "MusculosMembro" || m.name === "Pele") {
    const mat = (m.material as THREE.MeshStandardMaterial).clone();
    mat.transparent = true; mat.opacity = m.name === "Pele" ? 0.1 : 0.16; mat.depthWrite = false;
    m.material = mat;
  }
};

/** Posiciona uma peça de +X com a ponta (em `ponta` unid. locais) em p + dir*avanco, apontando para `dir`. */
const Peca: React.FC<{ dir: THREE.Vector3; ponta: number; avanco?: number; children: React.ReactNode }> = ({ dir, ponta, avanco = 0, children }) => {
  const d = useMemo(() => dir.clone().normalize(), [dir]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d), [d]);
  const pos = useMemo(() => ALVO.clone().addScaledVector(d, avanco), [d, avanco]);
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
    // perfil: câmera no lado de fora do braço direito (−X), quase de lado, para o ângulo da agulha aparecer verdadeiro
    camera.position.set(centro.x - d * 0.97, centro.y + d * 0.03, centro.z + d * 0.22);
    camera.up.set(0, 1, 0);
    camera.lookAt(centro); camera.updateProjectionMatrix();
  }, [camera, largura, centro, width, height]);
  return null;
};

/** Fio-guia: da ponta do cabo (fora, atrás da agulha) até a ponta, que avança pela artéria ao longo do caminho. */
const FioGuia: React.FC<{ dir: THREE.Vector3; avanco: number; cabo: number }> = ({ dir, avanco, cabo }) => {
  const d = dir.clone().normalize();
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [ALVO.clone().addScaledVector(d, -cabo)];
    pts.push(ALVO.clone().addScaledVector(d, -cabo * 0.5), ALVO.clone());
    // depois da ponta da agulha, o fio segue o caminho da artéria (PONTOS[3] em diante)
    for (let i = 3; i < Math.min(PONTOS.length, 22); i++) pts.push(PONTOS[i].clone());
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 500, RAIO_FIO, 8, false);
  }, [d, cabo]);
  const total = geo.index ? geo.index.count : 0;
  const mostrar = Math.floor((total * Math.max(0, Math.min(1, avanco))) / 48) * 48;
  geo.setDrawRange(0, mostrar);
  return (
    <mesh geometry={geo} renderOrder={5}>
      <meshStandardMaterial color="#e8f0ee" metalness={0.8} roughness={0.3} emissive="#7fe3c4" emissiveIntensity={0.12} />
    </mesh>
  );
};

export type CenaPuncaoProps = {
  /** distância da agulha à artéria em unid. do corpo (0 = ponta na artéria; >0 = ainda fora, no ar; <0 = mais fundo) */
  agulhaFora: number;
  agulhaVisivel: boolean;
  /** 0..1 avanço da ponta do fio */
  fio: number;
  /** quanto do cabo do fio fica à mostra do lado de fora (unid. do corpo) */
  cabo: number;
  introdutorFora: number | null; // null = escondido
  ponto: number; // 0..1 opacidade do ponto menta
  angulo: number;
  largura: number;
};

export const CenaPuncao: React.FC<CenaPuncaoProps> = ({ agulhaFora, agulhaVisivel, fio, cabo, introdutorFora, ponto, angulo, largura }) => {
  const { width, height } = useVideoConfig();
  const a = (angulo * Math.PI) / 180;
  // aponta para cima (rumo ao coração, +y) e para dentro do braço (a artéria fica atrás da pele palmar, −z)
  const dir = useMemo(() => new THREE.Vector3(0, Math.cos(a), -Math.sin(a)).normalize(), [a]);
  const dirIntro = useMemo(() => new THREE.Vector3(0, Math.cos(a * 0.55), -Math.sin(a * 0.55)).normalize(), [a]);
  const centro = useMemo(() => ALVO.clone().add(new THREE.Vector3(0, 0.15, 0)), []);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} centro={centro} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-9, 6, 4]} intensity={1.9} color="#fff4e6" />
        <directionalLight position={[2, 4, 8]} intensity={0.6} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <Glb nome="corpo" vis={vidro} />
        {agulhaVisivel ? <Peca dir={dir} ponta={1.55} avanco={-agulhaFora}><Agulha /></Peca> : null}
        {introdutorFora !== null ? <Peca dir={dirIntro} ponta={1.2} avanco={-introdutorFora}><Introdutor /></Peca> : null}
        <FioGuia dir={dir} avanco={fio} cabo={cabo} />
        {ponto > 0.01 ? (
          <mesh position={ALVO}>
            <sphereGeometry args={[0.022, 16, 16]} />
            <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={1.3} transparent opacity={ponto} depthTest={false} />
          </mesh>
        ) : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const suave = (f: number, a: number, b: number, de: number, para: number) =>
  interpolate(f, [a, b], [de, para], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/** Roteiro do beat "radial" (149 quadros, 30 fps):
 *  0–34 agulha chega à pele · 34–52 entra na artéria (ponto menta) · 52–98 fio-guia passa pela agulha e sobe
 *  98–122 agulha sai, o fio fica · 122–149 introdutor desliza sobre o fio */
export const FRAMES_PUNCAO = 149;
export const SequenciaPuncao: React.FC<{ angulo?: number; largura?: number }> = ({ angulo = 35, largura = 1.7 }) => {
  const f = useCurrentFrame();
  const agulhaVisivel = f < 124;
  const chega = suave(f, 0, 34, 1.1, 0.12); // 0,12 = ponta logo acima da pele
  const entra = suave(f, 34, 52, 0.12, 0); // entra na artéria
  const sai = suave(f, 98, 122, 0, 1.3); // recua para fora (o fio fica)
  const agulhaFora = f < 34 ? chega : f < 98 ? entra : sai;
  const fio = suave(f, 56, 98, 0, 0.55);
  const cabo = 0.9;
  const intro = f < 122 ? null : suave(f, 122, 148, 1.0, 0.05);
  const ponto = suave(f, 30, 40, 0, 1) * (f < 125 ? 1 : suave(f, 125, 140, 1, 0));
  return <CenaPuncao agulhaFora={agulhaFora} agulhaVisivel={agulhaVisivel} fio={fio} cabo={cabo} introdutorFora={intro} ponto={ponto} angulo={angulo} largura={largura} />;
};

export type PuncaoProps = { quadro?: number; angulo?: number; largura?: number };
/** Quadro de aprovação de qualquer ponto da sequência. */
export const EstudoPuncao: React.FC<PuncaoProps> = ({ quadro = 70, angulo = 35, largura = 1.7 }) => {
  const f = Math.max(0, Math.min(FRAMES_PUNCAO - 1, quadro));
  const agulhaVisivel = f < 124;
  const agulhaFora = f < 34 ? suave(f, 0, 34, 1.1, 0.12) : f < 98 ? suave(f, 34, 52, 0.12, 0) : suave(f, 98, 122, 0, 1.3);
  return (
    <CenaPuncao
      agulhaFora={agulhaFora} agulhaVisivel={agulhaVisivel} fio={suave(f, 56, 98, 0, 0.55)} cabo={0.9}
      introdutorFora={f < 122 ? null : suave(f, 122, 148, 1.0, 0.05)}
      ponto={suave(f, 30, 40, 0, 1) * (f < 125 ? 1 : suave(f, 125, 140, 1, 0))} angulo={angulo} largura={largura}
    />
  );
};
