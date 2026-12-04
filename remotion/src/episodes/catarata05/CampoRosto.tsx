// Campo estéril colado no rosto da Vó Nena, em volta do olho (ep. 05): o pano acompanha testa, sobrancelha,
// nariz, maçã do rosto, o outro olho, boca e queixo, e a cabeça arredonda para os lados.
// Mundo: centro do olho operado na origem, rosto olhando +Z, nariz para −X. Unidade ≈ mm.
import React, { useMemo } from "react";
import * as THREE from "three";
import { ESCANCARADO, pele } from "./OlhoExterno";

const MEIO = -31; // linha do meio do rosto
const g = (v: number, c: number, l: number) => Math.exp(-(((v - c) / l) ** 2));
const passo = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Altura do rosto (z) em cada ponto. */
export const rosto = (x: number, y: number) => {
  const m = x - MEIO;
  // cabeça arredondada
  const q = 1 - (m / 80) ** 2 - ((y + 8) / 122) ** 2;
  let z = -56 + 71 * Math.sqrt(Math.max(q, 0.02));
  // nariz: dorso que sobe até a ponta e cai de uma vez, com as asas
  const desce = passo(8, -37, y);
  const dorso = (3 + 19 * desce) * passo(-55, -38, y) * passo(20, 4, y);
  z += dorso * Math.exp(-((Math.abs(m) / (5.2 + 3.4 * desce)) ** 2.2));
  z += 5 * g(m, 0, 7) * g(y, -37, 6);
  z += 9 * (g(m, -9.5, 5.5) + g(m, 9.5, 5.5)) * g(y, -41, 6);
  // sobrancelhas e testa
  z += 5.5 * g(y, 19, 7) * (g(m, 27, 22) + g(m, -27, 22)) + 2.5 * g(y, 20, 8) * g(m, 0, 10);
  // órbitas; no outro olho, fechado sob o pano, o globo faz um montinho
  z -= 5.5 * (g(m, 31, 15) + g(m, -31, 15)) * g(y, 2, 11);
  z += 6 * g(x, -62, 8.5) * g(y, 0, 6.5);
  // maçãs do rosto e sulco ao lado do nariz
  z += 7 * (g(m, 42, 15) + g(m, -42, 15)) * g(y, -27, 13);
  const sulco = 13 + (-44 - y) * 0.55;
  z -= 3.6 * (g(m, sulco, 3.6) + g(m, -sulco, 3.6)) * g(y, -54, 12);
  // lábios e queixo
  z += 7.5 * g(m, 0, 19) * (g(y, -63, 4.2) + 0.85 * g(y, -72.5, 4.2)) - 2.6 * g(m, 0, 19) * g(y, -68, 1.8);
  z -= 3 * g(m, 0, 22) * g(y, -82, 6);
  z += 8 * g(m, 0, 17) * g(y, -96, 10);
  return z;
};

/** Abertura oval do campo, em coordenadas da pálpebra (`pele`). */
export const bordaCampo = (t: number) => 0.56 - 0.06 * Math.sin(t) ** 2 + 0.006 * Math.sin(t * 7);
/** Até onde a pele precisa existir por baixo do campo. */
export const peleAte = (t: number) => bordaCampo(t) + 0.006;

const LUZ = new THREE.Vector3(-24, 30, 40).normalize();
/** Sombra que o relevo (nariz, sobrancelha) joga no próprio pano: 1 = iluminado. */
const sombra = (x: number, y: number, z: number) => {
  let tapa = 0;
  for (let d = 2.5; d < 55; d += 2.5) tapa = Math.max(tapa, (rosto(x + LUZ.x * d, y + LUZ.y * d) - (z + LUZ.z * d)) / (0.8 + d * 0.12));
  return 1 - 0.26 * Math.min(1, tapa);
};
/** Vales mais escuros, cristas mais claras. */
const vale = (x: number, y: number) => {
  let media = 0;
  for (let i = 0; i < 8; i++) media += rosto(x + 9 * Math.cos((i * Math.PI) / 4), y + 9 * Math.sin((i * Math.PI) / 4)) / 8;
  return Math.min(1.22, Math.max(0.8, 1 + (rosto(x, y) - media) * 0.07));
};

export const CampoRosto: React.FC = () => {
  const { pano, bainha } = useMemo(() => {
    const NT = 420;
    const NK = 190;
    const ponto = (t: number, k: number) => {
      const e = pele(t, bordaCampo(t), ESCANCARADO);
      const r = Math.hypot(e.x, e.y);
      const d = Math.pow(k, 1.5) * 170;
      const x = e.x + (e.x / r) * d;
      const y = e.y + (e.y / r) * d;
      // pregas finas que saem puxadas da ponta do nariz e do queixo, sem apagar o relevo
      const a = Math.atan2(y + 40, x - MEIO);
      const prega = 0.5 * Math.sin(a * 17 + 2.5 * Math.sin(a * 5)) * g(Math.hypot(x - MEIO, y + 40), 30, 17) + 0.45 * Math.sin(x * 0.21 + y * 0.33 + 2 * Math.sin(y * 0.09)) * passo(6, 30, d);
      const z = THREE.MathUtils.lerp(e.z + 1.1, rosto(x, y) + 1.2 + prega, passo(0, 13, d));
      return new THREE.Vector3(x, y, z);
    };
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    const base = new THREE.Color("#2b767e");
    for (let i = 0; i <= NK; i++)
      for (let j = 0; j <= NT; j++) {
        const k = i / NK;
        const p = ponto((j / NT) * Math.PI * 2, k);
        pos.push(p.x, p.y, p.z);
        const d = Math.pow(k, 1.5) * 170;
        const luz = THREE.MathUtils.lerp(1, sombra(p.x, p.y, rosto(p.x, p.y)) * vale(p.x, p.y), passo(2, 12, d));
        cor.push(base.r * luz, base.g * luz, base.b * luz);
      }
    for (let i = 0; i < NK; i++)
      for (let j = 0; j < NT; j++) {
        const a = i * (NT + 1) + j;
        const b = a + NT + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const pano = new THREE.BufferGeometry();
    pano.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    pano.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
    pano.setIndex(idx);
    pano.computeVertexNormals();
    const bainha = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 140 }, (_, j) => ponto((j / 140) * Math.PI * 2, 0)), true), 280, 0.6, 10, true);
    return { pano, bainha };
  }, []);
  return (
    <>
      <mesh geometry={pano}>
        <meshStandardMaterial vertexColors emissive="#2b767e" emissiveIntensity={0.1} roughness={0.74} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={bainha}>
        <meshStandardMaterial color="#3d949a" roughness={0.9} />
      </mesh>
    </>
  );
};
