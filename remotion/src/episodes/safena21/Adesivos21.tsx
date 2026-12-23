// Ep. 21: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta) e o cartão dividido (vasos 3D dentro).
// `t` = quadros desde que apareceu (negativo = ainda não). Textos SEMPRE vêm de text.ts.
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import * as THREE from "three";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { TuboTecido } from "../rim14/Anatomia";
import { ThreeCanvas } from "@remotion/three";
import { CamProps } from "../miopia10/comum";
import { clamp01, Luzes, MENTA, type V3 } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(2)));

const Caixa: React.FC<{ t: number; x: number; y: number; w: number; rot?: number; children: React.ReactNode }> = ({ t, x, y, w, rot = 0, children }) => {
  if (t < 0) return null;
  const s = pop(t);
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "center", filter: SOMBRA }}>{children}</div>;
};

/** Coraçãozinho 2D (ao lado do peito na capa e no plano 14). */
export const CoracaoMini: React.FC<{ t: number; x: number; y: number; w?: number; brilho?: number }> = ({ t, x, y, w = 110, brilho = 0 }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <svg viewBox="0 0 100 92" width="100%">
      <path d="M50 86 C14 60 4 42 8 26 C12 10 34 4 50 22 C66 4 88 10 92 26 C96 42 86 60 50 86Z" fill="#e8615a" stroke={PET} strokeWidth={7} strokeLinejoin="round" />
      <path d="M26 26 Q30 18 38 18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
      {brilho > 0 && <circle cx={50} cy={46} r={44} fill="none" stroke={MENTA} strokeWidth={5} opacity={brilho} />}
    </svg>
  </Caixa>
);

/** Faixa de obra (listras amarelo/petróleo) com a palavra. */
export const FaixaObra: React.FC<{ t: number; x: number; y: number; w?: number; texto: string; rot?: number }> = ({ t, x, y, w = 420, texto, rot = -6 }) => (
  <Caixa t={t} x={x} y={y} w={w} rot={rot}>
    <svg viewBox="0 0 400 90" width="100%">
      <defs><pattern id="listra21" width="40" height="90" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="20" height="90" fill="#f3c623" /><rect x="20" width="20" height="90" fill={PET} /></pattern></defs>
      <rect x={4} y={4} width={392} height={82} rx={10} fill="url(#listra21)" stroke={PET} strokeWidth={7} />
      <rect x={110} y={20} width={180} height={50} rx={8} fill="#fff" stroke={PET} strokeWidth={5} />
      <text x={200} y={56} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={PET}>{texto}</text>
    </svg>
  </Caixa>
);

/** Tubinho (stent) junto da mão do Pipo no popup: malha 2D. */
export const Tubinho: React.FC<{ t: number; x: number; y: number; w?: number; texto?: string }> = ({ t, x, y, w = 200, texto }) => (
  <Caixa t={t} x={x} y={y} w={w} rot={-12}>
    <svg viewBox="0 0 200 90" width="100%">
      <rect x={8} y={20} width={184} height={50} rx={25} fill="#e3eaec" stroke={PET} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${28 + i * 20} 22 L${38 + i * 20} 68 M${38 + i * 20} 22 L${28 + i * 20} 68`} stroke="#8aa0a6" strokeWidth={4} />)}
      {texto && <text x={100} y={88} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">{texto}</text>}
    </svg>
  </Caixa>
);

/** Marcador redondo menta com rótulo (peito, braço, perna). `aceso` 0..1. */
export const Marcador: React.FC<{ t: number; x: number; y: number; texto: string; aceso?: number; lado?: 1 | -1 }> = ({ t, x, y, texto, aceso = 1, lado = 1 }) => {
  if (t < 0) return null;
  const s = pop(t, 10);
  return (
    <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, transform: `scale(${s})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `7px solid ${MENTA}`, background: `rgba(95,227,181,${0.25 + 0.35 * aceso})`, boxShadow: `0 0 ${24 * aceso}px ${MENTA}` }} />
      <div style={{ position: "absolute", top: 14, [lado > 0 ? "left" : "right"]: 82, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: PET, borderRadius: 12, padding: "2px 14px", whiteSpace: "nowrap", border: `3px solid ${MENTA}` } as React.CSSProperties}>{texto}</div>
    </div>
  );
};

/** Cartão 2D com caixa de remédio e tênis de caminhada (plano 17). */
export const RemedioTenis: React.FC<{ t: number; x?: number; y?: number; w?: number; remedio: string; caminhada: string }> = ({ t, x = 140, y = 640, w = 800, remedio, caminhada }) => (
  <Caixa t={t} x={x} y={y} w={w}>
    <svg viewBox="0 0 800 380" width="100%">
      <rect x={6} y={6} width={788} height={368} rx={34} fill="#fff" stroke={PET} strokeWidth={10} />
      <g transform="translate(90 60)">
        <rect x={0} y={30} width={200} height={170} rx={16} fill="#e9f7f2" stroke={PET} strokeWidth={8} />
        <rect x={0} y={30} width={200} height={50} rx={14} fill={MENTA} stroke={PET} strokeWidth={8} />
        <rect x={80} y={110} width={40} height={70} rx={6} fill="#e8615a" /><rect x={65} y={125} width={70} height={40} rx={6} fill="#e8615a" />
      </g>
      <g transform="translate(470 90)">
        <path d="M10 150 L10 70 Q10 40 50 40 L110 40 Q150 80 210 110 Q250 125 250 150 Z" fill="#5fb7d4" stroke={PET} strokeWidth={8} strokeLinejoin="round" />
        <rect x={6} y={146} width={250} height={28} rx={12} fill="#fff" stroke={PET} strokeWidth={8} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${70 + i * 28} 60 L${92 + i * 28} 78`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />)}
      </g>
      <text x={190} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={PET}>{remedio}</text>
      <text x={595} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={PET}>{caminhada}</text>
    </svg>
  </Caixa>
);

/** Vaso em corte (3D) para o cartão dividido: tubo com trecho estreito no meio; `stent` = malha por dentro abrindo o trecho;
 * `desvio` = arco por fora ligando antes e depois do trecho. */
const VasoCartao: React.FC<{ stent?: number; desvio?: number }> = ({ stent = 0, desvio = 0 }) => {
  const abre = clamp01(stent);
  const pts: V3[] = [[-0.9, 0, 0], [-0.3, 0, 0], [0, 0, 0], [0.3, 0, 0], [0.9, 0, 0]];
  const arco: V3[] = [[-0.45, 0.02, 0], [-0.32, 0.38, 0], [0, 0.52, 0], [0.32, 0.38, 0], [0.45, 0.02, 0]];
  return (
    <group>
      {/* parede do vaso: dois tubos, o do meio estreita (placa amarela por dentro) */}
      <TuboTecido pts={pts.slice(0, 2)} r={0.16} cor="#d0574f" />
      <TuboTecido pts={pts.slice(3)} r={0.16} cor="#d0574f" />
      {/* com o stent, o trecho do meio fica translúcido para a malha aparecer por dentro */}
      <mesh rotation={[0, 0, Math.PI / 2]} renderOrder={5}><cylinderGeometry args={[0.16 - 0.08 * (1 - abre), 0.16 - 0.08 * (1 - abre), 0.62, 32, 1, true]} /><meshStandardMaterial color="#d0574f" side={THREE.DoubleSide} roughness={0.5} transparent opacity={stent > 0 ? 0.35 : 1} depthWrite={stent <= 0} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.14 - 0.08 * (1 - abre), 0.14 - 0.08 * (1 - abre), 0.5, 32, 1, true]} /><meshStandardMaterial color="#f1d27a" side={THREE.DoubleSide} roughness={0.5} transparent opacity={stent > 0 ? 0.5 : 1} /></mesh>
      {stent > 0 && (
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1 + 0.05 * abre, 0.1 + 0.05 * abre, 0.5, 12, 6, true]} /><meshBasicMaterial color="#ffffff" wireframe toneMapped={false} /></mesh>
      )}
      {desvio > 0 && <TuboTecido pts={arco} r={0.075} cor="#7f8fc4" progresso={clamp01(desvio)} />}
    </group>
  );
};

/** Cartão dividido: POR DENTRO (stent) à esquerda, POR FORA (desvio) à direita. `foco` 0 = esquerda, 1 = direita (pan curto). */
export const CartaoDividido: React.FC<{ rotDentro: string; rotFora: string; stent?: number; desvio?: number; foco?: number }> = ({ rotDentro, rotFora, stent = 1, desvio = 1, foco = 0 }) => {
  const meia = (lado: 0 | 1) => (
    <div style={{ position: "absolute", left: 60 + lado * 500, top: 520, width: 460, height: 640, borderRadius: 36, overflow: "hidden", border: `8px solid ${lado === Math.round(foco) ? MENTA : "#fff"}`, background: "#073a41", transform: `scale(${lado === Math.round(foco) ? 1.03 : 0.97})` }}>
      <ThreeCanvas width={444} height={624} gl={{ alpha: true }}>
        <CamProps position={[0, 0.2, 2.6]} target={[0, 0.12, 0]} fov={40} near={0.01} far={30} />
        <Luzes />
        {lado === 0 ? <VasoCartao stent={stent} /> : <VasoCartao desvio={desvio} />}
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff" }}>{lado === 0 ? rotDentro : rotFora}</div>
    </div>
  );
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1a6f73, #062d33)" }}>{meia(0)}{meia(1)}</AbsoluteFill>;
};
