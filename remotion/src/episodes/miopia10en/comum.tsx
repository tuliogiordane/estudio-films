// Ep. 10 (miopia a laser): peças comuns dos modelos novos (paleta, fundo, câmera, luzes, tubos).
// Tudo é animado por PROPS (progresso 0..1 ou valores físicos), nunca por quadro fixo: os tempos finais das falas vêm depois.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type Cam = { position: V3; target: V3; fov: number; up?: V3; roll?: number };

export const MENTA = "#5fe3b5";
export const PETROLEO = "#0b3a40";
export const FUNDO = "#0b4a50";
export const AMARELO = "#ffd84a";
/** Cor do laser (excimer é ultravioleta, invisível de verdade): violeta-claro esquemático, sem flash. */
export const LASER = "#c9b8ff";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const suave = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Fundo do canal: petróleo em radial, um pouco mais claro atrás do assunto. */
export const FundoAtlas: React.FC<{ cy?: string; children?: React.ReactNode }> = ({ cy = "46%", children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% ${cy}, #1a6f73 0%, #0d5157 42%, #062d33 100%)` }}>{children}</AbsoluteFill>
);

/** Câmera controlada só por props (com `roll` opcional em graus, girando em volta do eixo da lente). */
export const CamProps: React.FC<Cam & { near?: number; far?: number }> = ({ position, target, fov, up = [0, 1, 0], roll = 0, near = 0.05, far = 400 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aplica = () => {
    camera.up.set(...up);
    camera.position.set(...position);
    camera.fov = fov;
    camera.near = near;
    camera.far = far;
    camera.lookAt(...target);
    if (roll) camera.rotateZ((roll * Math.PI) / 180);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  aplica();
  useLayoutEffect(aplica);
  return null;
};

/** Projeta um ponto do mundo na tela (px), para rótulos e adesivos presos a estruturas 3D. */
export const naTela = (p: V3, cam: Cam, w = 1080, h = 1920): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.05, 400);
  c.up.set(...(cam.up ?? [0, 1, 0]));
  c.position.set(...cam.position);
  c.lookAt(...cam.target);
  if (cam.roll) c.rotateZ((cam.roll * Math.PI) / 180);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

/** Luz de atlas do canal (lâmpada branca suave + contraluz menta). */
export const LuzesAtlas: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.05 * forca]} />
    <ambientLight intensity={0.25 * forca} />
    <directionalLight position={[-6, 9, 10]} intensity={1.7 * forca} color="#fff4e6" />
    <directionalLight position={[8, 2, 6]} intensity={0.5 * forca} color="#cfeee6" />
    <directionalLight position={[3, 5, -9]} intensity={0.75 * forca} color={MENTA} />
  </>
);

/** Liga o recorte por planos (material.clippingPlanes). */
export const LigaRecorte: React.FC = () => {
  const gl = useThree((s) => s.gl);
  gl.localClippingEnabled = true;
  return null;
};

/** Tubo por uma lista de pontos (raios de luz, contornos). Linhas do WebGL têm 1 px; tubo tem espessura de verdade. */
export const Tubo: React.FC<{ pts: V3[]; r: number; cor: string; opacidade?: number; brilho?: boolean; ordem?: number; fechado?: boolean }> = ({ pts, r, cor, opacidade = 1, brilho = true, ordem = 0, fechado = false }) => {
  const geo = useMemo(() => {
    if (pts.length < 2) return null;
    const curva = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) curva.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    if (fechado) curva.add(new THREE.LineCurve3(new THREE.Vector3(...pts[pts.length - 1]), new THREE.Vector3(...pts[0])));
    return new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, Math.max(2, pts.length * 2), r, 8, false);
  }, [pts, r, fechado]);
  if (!geo || opacidade <= 0.001) return null;
  return (
    <mesh geometry={geo} renderOrder={ordem}>
      {brilho ? (
        <meshBasicMaterial color={cor} transparent opacity={opacidade} depthWrite={false} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={cor} transparent={opacidade < 1} opacity={opacidade} roughness={0.5} />
      )}
    </mesh>
  );
};

/** Corta uma polilinha em `progresso` (0..1) do comprimento total. */
export const cortaPolilinha = (pts: V3[], progresso: number): V3[] => {
  const p = clamp01(progresso);
  if (p >= 1) return pts;
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
    lens.push(l);
    total += l;
  }
  let resta = p * total;
  const out: V3[] = [pts[0]];
  for (let i = 0; i < lens.length; i++) {
    if (resta >= lens[i]) {
      out.push(pts[i + 1]);
      resta -= lens[i];
    } else {
      const t = lens[i] > 0 ? resta / lens[i] : 0;
      const a = pts[i], b = pts[i + 1];
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
      break;
    }
  }
  return out;
};

/** Textura de brilho radial (para pontos de luz em sprite). */
let _texBrilho: THREE.Texture | null = null;
export const texturaBrilho = () => {
  if (_texBrilho) return _texBrilho;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(255,255,255,0.55)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _texBrilho = new THREE.CanvasTexture(c);
  return _texBrilho;
};

/** Ponto de luz (sprite aditivo). */
export const Brilho: React.FC<{ pos: V3; tam: number; cor?: string; opacidade?: number; ordem?: number }> = ({ pos, tam, cor = "#ffffff", opacidade = 1, ordem = 50 }) => {
  if (opacidade <= 0.001 || tam <= 0) return null;
  return (
    <sprite position={pos} scale={[tam, tam, tam]} renderOrder={ordem}>
      <spriteMaterial map={texturaBrilho()} color={cor} transparent opacity={opacidade} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};
