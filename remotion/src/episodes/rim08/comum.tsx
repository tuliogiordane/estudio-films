// Ep. 08 (pedra no rim): peças comuns dos modelos novos (paleta, fundo, câmera, luzes, vidro, tubos, caminho da urina).
// Tudo é animado por PROPS (progresso 0..1 ou valores acumulados), nunca por quadro fixo: os tempos finais vêm da locução.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];
export type Cam = { position: V3; target: V3; fov: number; up?: V3; roll?: number };

export const MENTA = "#5fe3b5";
export const MENTA_CLARO = "#bff7e3";
export const PETROLEO = "#0b3a40";
export const CONTORNO = "#0b3a40";
export const AMARELO = "#ffd84a";
/** Cristal da pedra (amarelo dourado, como Hid_Org_KidneyStone do organs.glb, mais vivo para ler no celular). */
export const PEDRA = "#f5c842";
/** Cores do organs.glb (Org_Kidney_R, Org_Ureter_R, Org_Bladder), clareadas para vidro sobre fundo petróleo. */
export const RIM = "#c25a50";
export const URETER = "#e6c27a";
export const BEXIGA = "#e6b0a0";
export const PELE = "#e2ad83";
export const CAMISA_NICO = "#d9cdb4";
export const OSSO = "#f3ead8";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const suave = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixV = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** Pop com folga (adesivos): t em quadros desde que apareceu. */
export const pop = (t: number, dur = 12, folga = 2.2) => interpolate(t, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(folga)) });
/** Pseudoaleatório determinístico (0..1). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Fundo do canal: petróleo em radial. */
export const FundoAtlas: React.FC<{ cy?: string; children?: React.ReactNode }> = ({ cy = "46%", children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% ${cy}, #1a6f73 0%, #0d5157 42%, #062d33 100%)` }}>{children}</AbsoluteFill>
);

/** Câmera controlada só por props (`roll` em graus = plano holandês). */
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

/** Projeta um ponto do mundo na tela (px), para rótulos presos a estruturas 3D. */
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

/** Luz de atlas do canal (para a maquete e os closes em fundo petróleo). */
export const LuzesAtlas: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.05 * forca]} />
    <ambientLight intensity={0.25 * forca} />
    <directionalLight position={[-6, 9, 10]} intensity={1.7 * forca} color="#fff4e6" />
    <directionalLight position={[8, 2, 6]} intensity={0.5 * forca} color="#cfeee6" />
    <directionalLight position={[3, 5, -9]} intensity={0.75 * forca} color={MENTA} />
  </>
);

/** Luz da casa da Lupa: sol de fim de tarde entrando pela janela (atrás do sofá, +z) e preenchimento quente. */
export const LuzesCasa: React.FC<{ forca?: number }> = ({ forca = 1 }) => (
  <>
    <hemisphereLight args={["#fff1dc", "#6b4a32", 0.95 * forca]} />
    <ambientLight intensity={0.22 * forca} color="#ffe9cc" />
    <directionalLight position={[2.5, 6, 9]} intensity={1.6 * forca} color="#ffd9a0" />
    <directionalLight position={[-5, 5, -8]} intensity={0.9 * forca} color="#fff3e2" />
    <pointLight position={[-2.6, 2.4, 1.6]} intensity={6 * forca} distance={7} decay={1.6} color="#ffcf8a" />
  </>
);

/** Tubo por uma lista de pontos (linhas, contornos, tubo fino). */
export const Tubo: React.FC<{ pts: V3[]; r: number; cor: string; opacidade?: number; brilho?: boolean; ordem?: number; suaviza?: boolean; sobrepor?: boolean }> = ({ pts, r, cor, opacidade = 1, brilho = true, ordem = 0, suaviza = false, sobrepor = false }) => {
  const geo = useMemo(() => {
    if (pts.length < 2) return null;
    if (suaviza) {
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      return new THREE.TubeGeometry(c, Math.max(8, pts.length * 8), r, 10, false);
    }
    const curva = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) curva.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    return new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, Math.max(2, pts.length * 2), r, 10, false);
  }, [pts, r, suaviza]);
  if (!geo || opacidade <= 0.001) return null;
  return (
    <mesh geometry={geo} renderOrder={ordem}>
      {brilho ? (
        <meshBasicMaterial color={cor} transparent opacity={opacidade} depthWrite={false} depthTest={!sobrepor} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={cor} transparent={opacidade < 1 || sobrepor} opacity={opacidade} roughness={0.45} depthTest={!sobrepor} />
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
      out.push(mixV(pts[i], pts[i + 1], t));
      break;
    }
  }
  return out;
};

/** Textura de brilho radial (sprites de luz). */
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

/** Ponto de luz (sprite aditivo, por cima de tudo). */
export const Brilho: React.FC<{ pos: V3; tam: number; cor?: string; opacidade?: number; ordem?: number }> = ({ pos, tam, cor = "#ffffff", opacidade = 1, ordem = 50 }) => {
  if (opacidade <= 0.001 || tam <= 0) return null;
  return (
    <sprite position={pos} scale={[tam, tam, tam]} renderOrder={ordem}>
      <spriteMaterial map={texturaBrilho()} color={cor} transparent opacity={opacidade} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

/** Vidro do canal: frente translúcida tingida + "casca" invertida clara (contorno nítido que lê no celular). */
export const Vidro: React.FC<{ geo: THREE.BufferGeometry; cor: string; opacidade?: number; contorno?: number; corContorno?: string; ordem?: number; sobrepor?: boolean; brilhoInterno?: number }> = ({
  geo,
  cor,
  opacidade = 0.32,
  contorno = 1.045,
  corContorno = "#eafff7",
  ordem = 10,
  sobrepor = false,
  brilhoInterno = 0.25,
}) => (
  <group>
    {contorno > 1 ? (
      <mesh geometry={geo} scale={contorno} renderOrder={ordem}>
        <meshBasicMaterial color={corContorno} side={THREE.BackSide} transparent opacity={0.85} depthWrite={false} depthTest={!sobrepor} toneMapped={false} />
      </mesh>
    ) : null}
    <mesh geometry={geo} renderOrder={ordem + 1}>
      <meshBasicMaterial color={cor} side={THREE.BackSide} transparent opacity={opacidade * 0.55} depthWrite={false} depthTest={!sobrepor} toneMapped={false} />
    </mesh>
    <mesh geometry={geo} renderOrder={ordem + 3}>
      <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={brilhoInterno} transparent opacity={opacidade} roughness={0.2} metalness={0} depthWrite={false} depthTest={!sobrepor} />
    </mesh>
  </group>
);

/** Caixa de cantos arredondados (estofado, almofadas, aparelho). Tamanho total [x, y, z]. */
export const geoCaixaRedonda = (x: number, y: number, z: number, r: number) => {
  const rr = Math.min(r, x / 2 - 1e-3, y / 2 - 1e-3, z / 2 - 1e-3);
  const s = new THREE.Shape();
  const w = x / 2 - rr, h = y / 2 - rr;
  s.moveTo(-w, -h - rr);
  s.lineTo(w, -h - rr);
  s.quadraticCurveTo(w + rr, -h - rr, w + rr, -h);
  s.lineTo(w + rr, h);
  s.quadraticCurveTo(w + rr, h + rr, w, h + rr);
  s.lineTo(-w, h + rr);
  s.quadraticCurveTo(-w - rr, h + rr, -w - rr, h);
  s.lineTo(-w - rr, -h);
  s.quadraticCurveTo(-w - rr, -h - rr, -w, -h - rr);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-3, z - 2 * rr), bevelEnabled: true, bevelThickness: rr, bevelSize: rr * 0.999, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(z - 2 * rr) / 2);
  g.computeVertexNormals();
  return g;
};

const _cacheCaixa = new Map<string, THREE.BufferGeometry>();
/** Bloco estofado (cantos arredondados). */
export const Fofo: React.FC<{ size: V3; position: V3; color: string; r?: number; rotation?: V3; rough?: number; emissive?: number }> = ({ size, position, color, r = 0.05, rotation, rough = 0.85, emissive = 0.08 }) => {
  const k = `${size.join(",")}|${r}`;
  if (!_cacheCaixa.has(k)) _cacheCaixa.set(k, geoCaixaRedonda(size[0], size[1], size[2], r));
  return (
    <mesh geometry={_cacheCaixa.get(k)!} position={position} rotation={rotation} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} emissive={color} emissiveIntensity={emissive} />
    </mesh>
  );
};

/** Bloco reto (madeira, parede, móveis). */
export const Bloco: React.FC<{ size: V3; position: V3; color: string; rotation?: V3; rough?: number; emissive?: number; opacity?: number }> = ({ size, position, color, rotation, rough = 0.75, emissive = 0.06, opacity }) => (
  <mesh position={position} rotation={rotation} castShadow={opacity === undefined} receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={rough} emissive={color} emissiveIntensity={emissive} transparent={opacity !== undefined} opacity={opacity ?? 1} />
  </mesh>
);
