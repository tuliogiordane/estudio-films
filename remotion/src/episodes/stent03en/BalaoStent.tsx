// Beats "balao" (170 quadros) e "stent" (160 quadros) do ep. 03. Câmera lateral fixa sobre um corte longitudinal da coronária.
// balao: o cateter-balão (dobrado, com o stent crimpado por cima) chega à placa e infla; a placa é empurrada contra a parede.
// stent: o balão murcha e sai; a malha fica na parede (pulso de luz único); o vaso fica aberto. Sem sangue.
// Referências: referencias/03-stent/E5 (balão dobrado em asas), E6 e F1 (stent), B1/B2 (camadas da parede e placa).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { ModeloBlender } from "./ModelosBlender";
import { StentMalha } from "./Instrumentos";
import { R_LUZ } from "./Arteria";
import { AgulhaCroche, Croche, Novelo } from "./Humor";

export const FRAMES_BALAO = 170;
export const FRAMES_STENT = 160;
export const FRAMES_MAS = 149;
export const FRAMES_CROCHE = 135;

const MENTA = "#5fe3b5";
const COMP = 6.4; // comprimento do trecho de artéria (eixo local Z; depois gira para o eixo X do mundo)
const R_INT = 0.82, R_MED = 1.0, R_ADV = 1.2;
const K = 1.2; // escala dos instrumentos: balão inflado (0,633) × 1,2 = 0,76 = raio do lúmen
const R_DOB = 0.22; // raio do balão dobrado (as 3 asas)
const R_INFLADO = R_LUZ / K;
const R_STENT_MIN = 0.27, R_STENT_MAX = R_LUZ / K - 0.012;
const A0 = -Math.PI * 0.88, A1 = -Math.PI * 0.12; // arco da placa (embaixo), perfil definido no arco inteiro

/** Meio anel (só o lado de trás, local x>0) entre raios ri e re, extrudado ao longo de Z. */
const meioAnel = (ri: number, re: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, re, -Math.PI / 2, Math.PI / 2, false);
  s.absarc(0, 0, ri, Math.PI / 2, -Math.PI / 2, true);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: COMP, bevelEnabled: false, curveSegments: 64 });
};

const suaveCos = (d: number, cheio: number, zero: number) => (d <= cheio ? 1 : d >= zero ? 0 : 0.5 * (1 + Math.cos((Math.PI * (d - cheio)) / (zero - cheio))));
const L_PLACA = 2.6; // comprimento da placa (afina nas pontas)
const L_JANELA = 1.7; // trecho que o balão/stent comprime (comprimento do stent)

/** Placa em metade de vaso (lado de trás), com espessura variando ao longo do comprimento. `compressao` 1 = cheia, ~0.12 = achatada sob o stent. */
const placaGeo = (esp: number, compressao: number) => {
  const na = 44, nz = 160;
  const pos: number[] = [], idx: number[] = [];
  const aIni = -Math.PI / 2;
  const prof = (a: number) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (a - A0) / (A1 - A0)))), 0.7);
  const th = (z: number) => {
    const d = Math.abs(z - COMP / 2);
    return esp * suaveCos(d, L_PLACA / 2 - 0.6, L_PLACA / 2) * (1 - (1 - compressao) * suaveCos(d, L_JANELA / 2 - 0.1, L_JANELA / 2 + 0.3));
  };
  for (let iz = 0; iz <= nz; iz++) {
    const z = (iz / nz) * COMP, t = th(z);
    for (let ia = 0; ia <= na; ia++) {
      const a = aIni + (A1 - aIni) * (ia / na);
      const r = R_LUZ + 0.001 - prof(a) * t;
      pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
    }
  }
  for (let iz = 0; iz < nz; iz++) for (let ia = 0; ia < na; ia++) {
    const a0 = iz * (na + 1) + ia, a1 = a0 + 1, b0 = a0 + na + 1, b1 = b0 + 1;
    idx.push(a0, b0, a1, a1, b0, b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // faixas da face de corte (plano x=0): capa (28% da espessura, voltada ao lúmen) e núcleo (o resto, junto à parede)
  const faixa = (f0: number, f1: number) => {
    const p: number[] = [], ix: number[] = [];
    for (let iz = 0; iz <= nz; iz++) {
      const z = (iz / nz) * COMP, t = th(z);
      p.push(0, -(R_LUZ + 0.001 - t * f0), z, 0, -(R_LUZ + 0.001 - t * f1), z);
    }
    for (let iz = 0; iz < nz; iz++) { const a = iz * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const h = new THREE.BufferGeometry();
    h.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); h.setIndex(ix); h.computeVertexNormals();
    return h;
  };
  return { superficie: g, capa: faixa(1, 0.72), nucleo: faixa(0.72, 0) };
};

/** Artéria cortada ao meio no sentido do comprimento; `compressao` 1 = placa cheia, ~0.12 = placa achatada contra a parede. */
const ArteriaCorte: React.FC<{ compressao: number }> = ({ compressao }) => {
  const adv = useMemo(() => meioAnel(R_MED, R_ADV), []);
  const med = useMemo(() => meioAnel(R_INT, R_MED), []);
  const int = useMemo(() => meioAnel(R_LUZ, R_INT), []);
  const q = Math.round(compressao * 100) / 100;
  const placa = useMemo(() => placaGeo(0.46, q), [q]);
  return (
    // gira o eixo Z local para o eixo X do mundo; o lado removido (x local < 0) é o que ficaria voltado para a câmera
    <group rotation={[0, Math.PI / 2, 0]} position={[-COMP / 2, 0, 0]}>
      <mesh geometry={adv}><meshStandardMaterial color="#e8b79a" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={med}><meshStandardMaterial color="#c9575f" roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={int}><meshStandardMaterial color="#f0c6b3" roughness={0.32} emissive="#7a3f33" emissiveIntensity={0.22} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={placa.superficie}><meshStandardMaterial color="#f4df8d" roughness={0.4} emissive="#7a6419" emissiveIntensity={0.25} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={placa.capa}><meshStandardMaterial color="#f4df8d" roughness={0.45} emissive="#7a6419" emissiveIntensity={0.2} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={placa.nucleo}><meshStandardMaterial color="#cf9f2c" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Balão inflado: lathe ao longo de +X, raio entre o dobrado e R_INFLADO. */
const BalaoInflado: React.FC<{ infla: number; opacidade: number }> = ({ infla, opacidade }) => {
  const comp = 1.6;
  const r = R_DOB + (R_INFLADO - R_DOB) * infla;
  const perfil = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const n = 28, L = comp / 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const borda = Math.min(1, Math.min(t, 1 - t) / 0.16);
      pts.push(new THREE.Vector2(Math.max(0.07, Math.sqrt(1 - Math.pow(1 - borda, 2)) * r), -L + 2 * L * t));
    }
    return pts;
  }, [r]);
  if (opacidade < 0.01) return null;
  return (
    <mesh rotation={[0, 0, -Math.PI / 2]}>
      <latheGeometry args={[perfil, 56]} />
      <meshStandardMaterial color="#d8fff0" roughness={0.25} transparent opacity={opacidade} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

/** Cateter-balão: GLB dobrado (aparece quando infla ≈ 0) e balão inflado (cresce a partir das asas). */
const CateterBalao: React.FC<{ infla: number }> = ({ infla }) => {
  const dobrado = interpolate(infla, [0, 0.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inflado = interpolate(infla, [0, 0.1], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <group>
      {dobrado > 0.01 ? <ModeloBlender id="balao-dobrado" /> : null}
      <BalaoInflado infla={infla} opacidade={inflado} />
      {/* eixo do cateter continua visível quando o GLB some */}
      {dobrado <= 0.01 ? (
        <mesh rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 3.4, 20]} /><meshStandardMaterial color="#e8f0ef" roughness={0.4} /></mesh>
      ) : null}
    </group>
  );
};

/** Tecido novo (neoíntima): camada fina rosada que cresce por dentro do stent, cobrindo as hastes e estreitando de leve o vaso. t 0..1. */
const NEO_MAX = 0.34; // raio perdido no ponto máximo (~45% do lúmen): o estreitamento precisa ser visível
const Neointima: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => {
    const nz = 100, na = 28, esp = NEO_MAX * t;
    const pos: number[] = [], idx: number[] = [];
    for (let iz = 0; iz <= nz; iz++) {
      const z = (iz / nz) * COMP, d = Math.abs(z - COMP / 2);
      const f = suaveCos(d, L_JANELA / 2 - 0.1, L_JANELA / 2 + 0.25);
      for (let ia = 0; ia <= na; ia++) {
        const a = -Math.PI / 2 + Math.PI * (ia / na);
        const r = R_LUZ - 0.004 - esp * f;
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
      }
    }
    for (let iz = 0; iz < nz; iz++) for (let ia = 0; ia < na; ia++) {
      const a0 = iz * (na + 1) + ia, b0 = a0 + na + 1;
      idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [t]);
  if (t <= 0.01) return null;
  return (
    <group rotation={[0, Math.PI / 2, 0]} position={[-COMP / 2, 0, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#f0a9a6" roughness={0.45} emissive="#8a3b3b" emissiveIntensity={0.18} transparent opacity={0.88} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Pulso de luz único: anel menta que se expande ao longo da artéria. t 0..1. */
const Pulso: React.FC<{ t: number }> = ({ t }) => {
  if (t <= 0 || t >= 1) return null;
  const e = Easing.out(Easing.cubic)(t);
  return (
    <mesh rotation={[0, Math.PI / 2, 0]} scale={[0.6 + e * 0.7, 0.6 + e * 0.7, 1]} renderOrder={20}>
      <torusGeometry args={[1, 0.035, 12, 96]} />
      <meshBasicMaterial color={MENTA} transparent opacity={(1 - t) * 0.9} depthTest={false} />
    </mesh>
  );
};

const Camera: React.FC<{ largura: number; elev: number }> = ({ largura, elev }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const FOV = 18;
    const d = ((largura * height) / width / 2) / Math.tan((FOV * Math.PI) / 360);
    const e = (elev * Math.PI) / 180; // vista um pouco de cima, para ver o fundo do vaso e a placa
    camera.fov = FOV; camera.near = 0.5; camera.far = 200;
    camera.position.set(0.15, Math.sin(e) * d, Math.cos(e) * d);
    camera.lookAt(0, -0.1, 0); camera.updateProjectionMatrix();
  }, [camera, largura, elev, width, height]);
  return null;
};

export type EstadoCena = {
  /** posição x do cateter-balão (0 = centrado na placa) */
  x: number;
  infla: number; // 0 dobrado .. 1 inflado
  compressao: number; // placa
  stentE: number; // 0 crimpado .. 1 aberto
  stentVisivel: boolean;
  balaoVisivel: boolean;
  pulso: number; // 0..1 (0 = sem pulso)
  brilho: number;
  largura: number;
  elev?: number;
  /** 0..1 espessura do tecido novo dentro do stent */
  neo?: number;
  /** piada do crochê: a malha vira crochê (com agulha e novelo) */
  croche?: number;
};

export const CenaBalaoStent: React.FC<EstadoCena> = ({ x, infla, compressao, stentE, stentVisivel, balaoVisivel, pulso, brilho, largura, elev = 24, neo = 0, croche = 0 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ alpha: true, antialias: true }}>
        <Camera largura={largura} elev={elev} />
        <hemisphereLight args={["#eaf6f4", "#2a3d3f", 1.2]} />
        <directionalLight position={[-5, 8, 9]} intensity={1.8} color="#fff4e6" />
        <directionalLight position={[6, 2, 6]} intensity={0.55} color="#cfeee6" />
        <directionalLight position={[3, 5, -9]} intensity={0.8} color="#5fe3b5" />
        <ArteriaCorte compressao={compressao} />
        {croche > 0 ? (
          <group scale={K * (1 + 0.04 * Math.max(0, 1 - croche))} rotation={[croche * 0.6, 0, 0]}>
            <Croche comp={1.4} raio={0.6} />
          </group>
        ) : null}
        {croche > 0 ? <group position={[-1.0, -2.1, 0.6]} rotation={[0, 0, 0.1]}><Novelo /></group> : null}
        {croche > 0 ? <group position={[0.9, -2.35, 0.6]} rotation={[0, 0, 0.9 + 0.12 * Math.sin(croche * 14)]}><AgulhaCroche /></group> : null}
        {stentVisivel && croche <= 0 ? (
          <group scale={K}>
            <StentMalha expande={stentE} comp={1.4} rMin={R_STENT_MIN} rMax={R_STENT_MAX} brilho={brilho} />
          </group>
        ) : null}
        {balaoVisivel ? <group position={[x, 0, 0]} scale={K}><CateterBalao infla={infla} /></group> : null}
        <Neointima t={neo} />
        <Pulso t={pulso} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const ent = (f: number, a: number, b: number, de: number, para: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [de, para], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Estado em cada quadro. beat "balao": 0–45 chega · 60–140 infla · resto fica. beat "stent": 0–40 murcha · 40–110 sai · pulso 30–52. */
export const estadoBalao = (f: number): EstadoCena => {
  const infla = ent(f, 60, 140, 0, 1);
  return {
    x: ent(f, 0, 45, -3.4, 0, Easing.out(Easing.cubic)), infla, compressao: 1 - 0.88 * ent(f, 66, 140, 0, 1),
    stentE: infla, stentVisivel: f >= 10, balaoVisivel: true, pulso: 0, brilho: 0, largura: 3.0,
  };
};
export const estadoStent = (f: number): EstadoCena => ({
  x: ent(f, 40, 110, 0, -3.6, Easing.in(Easing.quad)), infla: ent(f, 0, 40, 1, 0), compressao: 0.12,
  stentE: 1, stentVisivel: true, balaoVisivel: f < 112,
  pulso: f >= 36 && f < 58 ? (f - 36) / 22 : 0,
  brilho: interpolate(f, [34, 40, 58], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), largura: 3.0,
});

/** beat "mas" (149 quadros): stent já no lugar; tecido novo cresce por dentro (20–110) enquanto a câmera recua e sobe de leve. */
export const estadoMas = (f: number): EstadoCena => ({
  x: 0, infla: 0, compressao: 0.12, stentE: 1, stentVisivel: true, balaoVisivel: false, pulso: 0, brilho: 0,
  neo: ent(f, 20, 125, 0, 1, Easing.inOut(Easing.quad)),
  largura: ent(f, 0, 149, 3.0, 3.8, Easing.inOut(Easing.cubic)), elev: ent(f, 0, 149, 24, 28, Easing.inOut(Easing.cubic)),
});

/** piada do crochê (135 quadros): stent parado, corta para a malha de crochê (30–82) e volta ao stent. A Nena entra na montagem. */
export const estadoCroche = (f: number): EstadoCena => ({
  ...estadoMas(0), compressao: 0.12, neo: 0, largura: 3.0, elev: 24,
  croche: f >= 30 && f < 82 ? (f - 30) / 52 + 0.02 : 0,
});

export const SequenciaCroche: React.FC = () => <CenaBalaoStent {...estadoCroche(useCurrentFrame())} />;
export const SequenciaBalao: React.FC = () => <CenaBalaoStent {...estadoBalao(useCurrentFrame())} />;
export const SequenciaMas: React.FC = () => <CenaBalaoStent {...estadoMas(useCurrentFrame())} />;
export const SequenciaStent: React.FC = () => <CenaBalaoStent {...estadoStent(useCurrentFrame())} />;

/** Quadro de aprovação de qualquer ponto de qualquer um dos dois beats. */
export const EstudoBalaoStent: React.FC<{ beat?: "balao" | "stent" | "mas" | "croche"; quadro?: number }> = ({ beat = "balao", quadro = 100 }) => {
  const f = Math.max(0, quadro);
  return <CenaBalaoStent {...(beat === "balao" ? estadoBalao(f) : beat === "stent" ? estadoStent(f) : beat === "croche" ? estadoCroche(f) : estadoMas(f))} />;
};
