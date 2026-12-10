// Ep. 10 (miopia a laser): a VISÃO DO NICO (POV) — rua de blocos com uma placa de PONTO DE ÔNIBUS lá na frente (cenas 1 e 16).
// Capa do episódio (quadro 0): a placa borrada, ilegível. No CTA a mesma vista volta NÍTIDA e a placa se lê.
// Placa desenhada do zero em português (forma guiada pela referência 10-4-2: placa retangular presa num poste), com a linha e o
// destino que borram e depois ficam nítidos. Sem óculos em lugar nenhum (o Nico usava lentes de contato): nada de armação na borda.
//
// Desfoque: a miopia borra o que está LONGE; nada fica perto da câmera nesta vista, então a cena inteira recebe o mesmo desfoque
// (CSS blur no canvas; o quadro é ampliado um pouco para a borda borrada não aparecer).
// Unidades: metros. Rua ao longo de −z a partir da câmera; calçada da direita em x 2,6..5,5.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, useVideoConfig } from "remotion";
import * as THREE from "three";
import { FONT } from "../../common/fonts";
import { CamProps, type Cam, type V3 } from "./comum";

/** Onde fica a placa (centro da chapa), para a câmera e os rótulos. */
export const PLACA: V3 = [3.0, 2.55, -9.5];
/** POV do Nico parado na calçada, olhando a placa lá na frente. */
export const CAM_POV: Cam = { position: [3.75, 1.65, 2.2], target: [3.0, 2.0, -9.5], fov: 42 };

/* ───────────── textura da placa (Inter carregada antes de desenhar) ───────────── */
const usaFonte = () => {
  const [pronta, setPronta] = useState(false);
  const [h] = useState(() => delayRender("fonte da placa"));
  useEffect(() => {
    Promise.all([document.fonts.load(`900 120px ${FONT}`), document.fonts.load(`800 80px ${FONT}`)])
      .catch(() => undefined)
      .then(() => {
        setPronta(true);
        continueRender(h);
      });
  }, [h]);
  return pronta;
};

const texturaPlaca = (linha: string, destino: string) => {
  const W = 720, H = 1080;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const ret = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  // chapa: borda branca, metade de cima azul (ponto), metade de baixo branca (linha e destino)
  g.fillStyle = "#f4f6f6";
  ret(0, 0, W, H, 48);
  g.fill();
  g.fillStyle = "#1f5fae";
  ret(22, 22, W - 44, 560, 34);
  g.fill();
  // pictograma de ônibus (frente), branco
  g.fillStyle = "#ffffff";
  ret(240, 70, 240, 230, 34);
  g.fill();
  g.fillStyle = "#1f5fae";
  ret(270, 104, 180, 92, 14);
  g.fill();
  g.beginPath();
  g.arc(290, 250, 20, 0, Math.PI * 2);
  g.arc(430, 250, 20, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffffff";
  g.fillRect(262, 300, 40, 34);
  g.fillRect(418, 300, 40, 34);
  // PONTO DE ÔNIBUS
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `900 112px ${FONT}`;
  g.fillText("PONTO", W / 2, 448);
  g.font = `800 66px ${FONT}`;
  g.fillText("DE ÔNIBUS", W / 2, 540);
  // linha e destino
  g.fillStyle = "#0b3a40";
  g.font = `900 250px ${FONT}`;
  g.fillText(linha, W / 2, 850);
  g.fillStyle = "#e8eef0";
  ret(60, 900, W - 120, 130, 22);
  g.fill();
  g.fillStyle = "#0b3a40";
  g.font = `900 92px ${FONT}`;
  g.fillText(destino, W / 2, 998);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/* ───────────── cidade de blocos ───────────── */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CORES_PREDIO = ["#f2e3c6", "#f3c6b0", "#cfe7dc", "#f6ecd4", "#e6d1e8", "#d9e8f2", "#f1d7a6"];

const Predio: React.FC<{ x: number; z: number; w: number; d: number; h: number; cor: string; ladoRua: 1 | -1; semente: number }> = ({ x, z, w, d, h, cor, ladoRua, semente }) => {
  const andares = Math.max(1, Math.floor((h - 1) / 3.1));
  const colunas = Math.max(1, Math.floor(d / 2.4));
  const janelas: React.ReactNode[] = [];
  for (let a = 0; a < andares; a++) {
    for (let c = 0; c < colunas; c++) {
      if (rand(semente * 31 + a * 7 + c) < 0.12) continue;
      const zz = z - d / 2 + (c + 0.5) * (d / colunas);
      const yy = 2.2 + a * 3.1;
      const acesa = rand(semente + a * 3 + c * 5) > 0.82;
      janelas.push(
        <mesh key={`${a}-${c}`} position={[x + ladoRua * (w / 2 + 0.01), yy, zz]} rotation={[0, ladoRua * (Math.PI / 2), 0]}>
          <planeGeometry args={[1.3, 1.6]} />
          <meshStandardMaterial color={acesa ? "#ffe9a8" : "#6d9bb0"} emissive={acesa ? "#ffe9a8" : "#3b6d82"} emissiveIntensity={acesa ? 0.6 : 0.15} roughness={0.2} metalness={0.1} />
        </mesh>,
      );
    }
  }
  return (
    <group>
      <mesh position={[x, h / 2, z]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={cor} roughness={0.85} />
      </mesh>
      {/* faixa do térreo e platibanda */}
      <mesh position={[x + ladoRua * (w / 2 + 0.02), 0.6, z]} rotation={[0, ladoRua * (Math.PI / 2), 0]}>
        <planeGeometry args={[d * 0.96, 1.2]} />
        <meshStandardMaterial color="#5c6f78" roughness={0.6} />
      </mesh>
      <mesh position={[x, h + 0.15, z]}>
        <boxGeometry args={[w + 0.3, 0.3, d + 0.3]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>
      {janelas}
    </group>
  );
};

const Arvore: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 2.4, 10]} />
      <meshStandardMaterial color="#8a6648" roughness={0.9} />
    </mesh>
    <mesh position={[0, 3.1, 0]}>
      <sphereGeometry args={[1.35, 20, 14]} />
      <meshStandardMaterial color="#5fb06e" roughness={0.9} />
    </mesh>
    <mesh position={[0.5, 3.6, 0.3]}>
      <sphereGeometry args={[0.85, 16, 12]} />
      <meshStandardMaterial color="#6fc07a" roughness={0.9} />
    </mesh>
  </group>
);

const Cidade: React.FC = () => {
  const predios = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; h: number; cor: string; lado: 1 | -1; s: number }[] = [];
    for (const lado of [1, -1] as const) {
      let z = 6;
      let i = lado === 1 ? 0 : 100;
      while (z > -120) {
        const d = 7 + rand(i) * 7;
        const h = 7 + rand(i + 50) * 16;
        const w = 10;
        out.push({ x: lado === 1 ? 5.5 + w / 2 + 0.6 : -7 - w / 2 - 0.6, z: z - d / 2, w, d, h, cor: CORES_PREDIO[Math.floor(rand(i + 9) * CORES_PREDIO.length)], lado: (lado === 1 ? -1 : 1) as 1 | -1, s: i });
        z -= d + 0.4;
        i++;
      }
    }
    return out;
  }, []);
  const faixas = useMemo(() => Array.from({ length: 30 }, (_, i) => 4 - i * 5), []);
  return (
    <group>
      {/* asfalto, calçadas e meio-fio */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.7, 0, -60]}>
        <planeGeometry args={[6.6, 140]} />
        <meshStandardMaterial color="#5b6670" roughness={0.95} />
      </mesh>
      {[[4.05, 2.9], [-5.5, 3.0]].map(([x, w], i) => (
        <mesh key={i} position={[x, 0.08, -60]}>
          <boxGeometry args={[w, 0.16, 140]} />
          <meshStandardMaterial color="#d8d6cf" roughness={0.9} />
        </mesh>
      ))}
      {faixas.map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[-0.7, 0.01, z]}>
          <planeGeometry args={[0.14, 2.4]} />
          <meshStandardMaterial color="#f4f1e6" roughness={0.8} />
        </mesh>
      ))}
      {predios.map((p) => (
        <Predio key={`${p.s}`} x={p.x} z={p.z} w={p.w} d={p.d} h={p.h} cor={p.cor} ladoRua={p.lado} semente={p.s} />
      ))}
      <Arvore p={[4.95, 0.16, -15]} />
      <Arvore p={[4.95, 0.16, -27]} s={1.1} />
      <Arvore p={[4.9, 0.16, -40]} />
      <Arvore p={[-5.2, 0.16, -14]} s={1.05} />
      <Arvore p={[-5.2, 0.16, -34]} />
      {/* um carro parado (blocos), do outro lado */}
      <group position={[-3.0, 0, -30]}>{[[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].map(([wx, wz], i) => (<mesh key={i} position={[wx, 0.34, wz]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.34, 0.34, 0.22, 18]} /><meshStandardMaterial color="#2c3338" roughness={0.8} /></mesh>))}
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[1.8, 0.8, 4.2]} />
          <meshStandardMaterial color="#e2574c" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.3, 0.2]}>
          <boxGeometry args={[1.6, 0.6, 2.2]} />
          <meshStandardMaterial color="#9cc9da" roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

/* ───────────── placa ───────────── */
const Placa: React.FC<{ linha: string; destino: string }> = ({ linha, destino }) => {
  const tex = useMemo(() => texturaPlaca(linha, destino), [linha, destino]);
  const [x, y, z] = PLACA;
  const H = 1.2, W = 0.8;
  return (
    <group position={[x, 0.16, z]} rotation={[0, 0.12, 0]}>
      {/* poste */}
      <mesh position={[0, 1.6, -0.05]}>
        <cylinderGeometry args={[0.045, 0.05, 3.2, 14]} />
        <meshStandardMaterial color="#8d969c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.22, -0.05]}>
        <sphereGeometry args={[0.06, 12, 8]} />
        <meshStandardMaterial color="#6d767c" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* chapa com a arte na frente */}
      <mesh position={[0, y - 0.16, 0.01]}>
        <boxGeometry args={[W + 0.02, H + 0.02, 0.025]} />
        <meshStandardMaterial color="#b9c0c4" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, y - 0.16, 0.024]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={tex} roughness={0.55} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.18} />
      </mesh>
    </group>
  );
};

export type VisaoPlacaProps = {
  /** Desfoque em px (0 = nítido; ~18 a 26 = miopia: a placa não se lê). */
  desfoque?: number;
  linha?: string;
  destino?: string;
  /** Câmera (padrão: POV do Nico na calçada). */
  cam?: Cam;
  /** 0..1 escurece as bordas (o olhar apertado do Nico). */
  aperta?: number;
};

/** A vista do Nico (tela cheia). Use dentro de uma <AbsoluteFill> ou de um quadro com overflow hidden. */
export const VisaoPlaca: React.FC<VisaoPlacaProps> = ({ desfoque = 0, linha = "107", destino = "CENTRO", cam = CAM_POV, aperta = 0 }) => {
  const { width, height } = useVideoConfig();
  const pronta = usaFonte();
  const margem = 1 + Math.min(0.12, desfoque * 0.004);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(#9fd3ea 0%, #cfeaf2 55%, #e9f2ea 100%)" }}>
      <div style={{ position: "absolute", inset: 0, filter: desfoque > 0.05 ? `blur(${desfoque}px)` : undefined, transform: `scale(${margem})` }}>
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }}>
          <CamProps {...cam} far={300} />
          <hemisphereLight args={["#eaf6ff", "#9a8f7a", 1.1]} />
          <directionalLight position={[-20, 30, 10]} intensity={1.8} color="#fff3df" />
          <ambientLight intensity={0.25} />
          <fog attach="fog" args={["#d8eef2", 40, 140]} />
          <Cidade />
          {pronta ? <Placa linha={linha} destino={destino} /> : null}
        </ThreeCanvas>
      </div>
      {aperta > 0.001 ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% ${62 - 22 * aperta}% at 50% 45%, rgba(0,0,0,0) 60%, rgba(6,30,34,${0.75 * aperta}) 100%)` }} /> : null}
    </div>
  );
};

/** O "filme" na tela do olho-cinema: a mesma vista dentro de uma moldura de tela de cinema (2D), para por ao lado do olho. */
export const TelaFilme: React.FC<{ x: number; y: number; w: number; desfoque: number; o?: number }> = ({ x, y, w, desfoque, o = 1 }) => {
  if (o <= 0.001) return null;
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, borderRadius: 18, background: "#0b3a40", padding: 10, boxSizing: "border-box", boxShadow: "0 18px 40px rgba(0,0,0,.55)", border: "4px solid #5fe3b5" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${(w - 28) / 1080 * 1.6}) translate(-${1080 * 0.2}px, -${1920 * 0.28}px)`, transformOrigin: "0 0" }}>
          <VisaoPlaca desfoque={desfoque} />
        </div>
      </div>
    </div>
  );
};
