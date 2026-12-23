// Ep. 19: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta). `t` = quadros desde que apareceu
// (negativo = ainda não); animações internas por progresso 0..1. Textos SEMPRE vêm de text.ts.
//  - <PaginaCaderno>  a página do caderno vista de cima: título, tracinhos (um por crise) com selos, régua com a marca do 7.
//      `tracinhos` 0..3 (quantos já apareceram), `selos` 0..4, `regua` 0..1 (enche até o 7), `anos` 0..1 (blocos de anos seguidos),
//      `pipo` 0..1 (marcas do Pipo sobem até o 3), `vao` 0..1 (o vão entre 3 e 7 acende: o pulso único do vídeo).
//  - <Selo>           termômetro, pescoço com bolinha, placa branca, exame (tipo = 0..3).
//  - <Trator>, <Motorzinho>, <Sorvete> (piadas e fim).
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12, folga = 2.0) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));

/** Selo redondo (r = raio em px do SVG de 100). */
const SeloSvg: React.FC<{ tipo: number }> = ({ tipo }) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <circle cx={50} cy={50} r={44} fill="#fff" stroke={PET} strokeWidth={7} />
    {tipo === 0 && (<g>{/* termômetro */}
      <rect x={43} y={16} width={14} height={50} rx={7} fill="#fff" stroke={PET} strokeWidth={5} />
      <rect x={47} y={36} width={6} height={30} fill="#ef6f6c" />
      <circle cx={50} cy={72} r={12} fill="#ef6f6c" stroke={PET} strokeWidth={5} /></g>)}
    {tipo === 1 && (<g>{/* pescoço com bolinha (íngua) */}
      <path d="M30 20 Q30 50 22 84 L78 84 Q70 50 70 20" fill="#f1c9a5" stroke={PET} strokeWidth={5} />
      <circle cx={64} cy={56} r={9} fill={MENTA} stroke={PET} strokeWidth={4} /></g>)}
    {tipo === 2 && (<g>{/* garganta com pontinhos brancos (placa), sem vermelhão */}
      <ellipse cx={50} cy={52} rx={30} ry={26} fill="#e9a3a0" stroke={PET} strokeWidth={5} />
      <ellipse cx={36} cy={56} rx={8} ry={12} fill="#e7a09a" stroke={PET} strokeWidth={3} />
      <ellipse cx={64} cy={56} rx={8} ry={12} fill="#e7a09a" stroke={PET} strokeWidth={3} />
      {[[34, 52], [38, 60], [62, 54], [66, 61]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="#fff" />)}</g>)}
    {tipo === 3 && (<g>{/* exame: tirinha com duas linhas (positivo) */}
      <rect x={30} y={18} width={40} height={64} rx={8} fill="#fff" stroke={PET} strokeWidth={5} />
      <rect x={38} y={40} width={24} height={5} rx={2} fill={MENTA} />
      <rect x={38} y={54} width={24} height={5} rx={2} fill={MENTA} /></g>)}
  </svg>
);

export const Selo: React.FC<{ t: number; x: number; y: number; d?: number; tipo: number; rotulo?: string }> = ({ t, x, y, d = 130, tipo, rotulo }) => {
  if (t < 0) return null;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d + (rotulo ? 44 : 0), transform: `scale(${pop(t)})`, filter: SOMBRA }}>
      <div style={{ width: d, height: d }}><SeloSvg tipo={tipo} /></div>
      {rotulo && <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: PET, marginTop: 4 }}>{rotulo}</div>}
    </div>
  );
};

/** Página do caderno, vista de cima. Ocupa (x, y, w) em px; altura = w·1,25. */
export const PaginaCaderno: React.FC<{
  x?: number; y?: number; w?: number; titulo: string; marca7: string; anosSeguidos: string; tres: string; selos?: number; rotulos?: string[];
  tracinhos?: number; regua?: number; anos?: number; pipo?: number; vao?: number;
}> = ({ x = 90, y = 330, w = 900, titulo, marca7, anosSeguidos, tres, selos = 0, rotulos = [], tracinhos = 3, regua = 0, anos = 0, pipo = 0, vao = 0 }) => {
  const h = w * 1.25, R0 = 90, R1 = w - 70, passo = (R1 - R0) / 8, ry = h * 0.62;
  const nP = Math.min(3, pipo * 3);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: SOMBRA }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        <rect x={6} y={6} width={w - 12} height={h - 12} rx={26} fill="#fffdf5" stroke={PET} strokeWidth={8} />
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={60} x2={w - 40} y1={170 + i * 60} y2={170 + i * 60} stroke="#cfe3e4" strokeWidth={3} />)}
        <line x1={70} x2={70} y1={20} y2={h - 20} stroke="#f4a7a5" strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={26} cy={80 + i * ((h - 160) / 8)} r={9} fill={PET} />)}
        {/* tracinhos das crises (um por crise), com espaço para o selo embaixo */}
        {[0, 1, 2].map((i) => (tracinhos > i ? <line key={i} x1={150 + i * 200} x2={150 + i * 200} y1={190} y2={300} stroke={PET} strokeWidth={12} strokeLinecap="round" opacity={clamp01(tracinhos - i)} /> : null))}
        {/* régua 0..8 com a marca do 7 */}
        <rect x={R0 - 20} y={ry - 40} width={R1 - R0 + 40} height={80} rx={14} fill="#fff" stroke={PET} strokeWidth={6} />
        <rect x={R0} y={ry - 18} width={(R1 - R0) * (7 / 8) * clamp01(regua)} height={36} rx={10} fill="#bfeee0" />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={R0 + i * passo} x2={R0 + i * passo} y1={ry - 36} y2={ry - (i % 7 === 0 ? 6 : 20)} stroke={PET} strokeWidth={4} />)}
        {/* marcas do Pipo (até o 3) e o vão até o 7 (pulso) */}
        {Array.from({ length: Math.ceil(nP) }, (_, i) => <rect key={i} x={R0 + i * passo + 6} y={ry - 14} width={passo - 12} height={28} rx={8} fill={MENTA} stroke={PET} strokeWidth={4} opacity={clamp01(nP - i)} />)}
        {vao > 0 && <rect x={R0 + 3 * passo} y={ry - 22} width={4 * passo} height={44} rx={12} fill={MENTA} opacity={0.35 * vao} />}
        <circle cx={R0 + 7 * passo} cy={ry} r={30} fill={regua >= 0.99 ? MENTA : "#fff"} stroke={PET} strokeWidth={6} />
        <text x={R0 + 7 * passo} y={ry + 13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={PET}>7</text>
        {/* anos seguidos: 3 blocos com várias marcas menores, sem algarismo */}
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={clamp01(anos * 3 - k)}>
            <rect x={110 + k * 240} y={h * 0.8} width={200} height={70} rx={14} fill="#fff" stroke={PET} strokeWidth={5} />
            {Array.from({ length: 5 }, (_, i) => <line key={i} x1={135 + k * 240 + i * 34} x2={135 + k * 240 + i * 34} y1={h * 0.8 + 16} y2={h * 0.8 + 54} stroke={PET} strokeWidth={8} strokeLinecap="round" />)}
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 100, right: 40, top: 40, fontFamily: FONT, fontWeight: 900, fontSize: w * 0.06, color: PET }}>{titulo}</div>
      {[0, 1, 2, 3].map((i) => (selos > i ? <Selo key={i} t={30 * clamp01(selos - i)} x={150 + i * 200} y={400} d={110} tipo={i} rotulo={rotulos[i]} /> : null))}
      <div style={{ position: "absolute", left: R0 + 7 * passo - 120, width: 240, top: ry + 46, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 34, color: PET, opacity: clamp01(regua * 2 - 1) }}>{marca7}</div>
      {pipo > 0 && <div style={{ position: "absolute", left: R0 - 10, top: ry - 100, fontFamily: FONT, fontWeight: 900, fontSize: 34, color: PET, opacity: clamp01(pipo * 2) }}>{tres}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.8 + 84, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 32, color: PET, opacity: clamp01(anos * 2) }}>{anosSeguidos}</div>
    </div>
  );
};

export const Trator: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 280 }) => (t < 0 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.4, width: w, height: w * 0.8, transform: `scale(${pop(t)}) rotate(-4deg)`, filter: SOMBRA }}>
    <svg viewBox="0 0 200 160" width={w} height={w * 0.8}>
      <rect x={30} y={60} width={110} height={50} rx={10} fill="#f3c623" stroke={PET} strokeWidth={7} />
      <rect x={90} y={22} width={60} height={48} rx={8} fill="#f3c623" stroke={PET} strokeWidth={7} />
      <rect x={100} y={32} width={40} height={26} rx={4} fill="#bfe9f2" stroke={PET} strokeWidth={4} />
      <rect x={48} y={30} width={12} height={32} fill={PET} />
      {[0, 1, 2].map((i) => <circle key={i} cx={46 + i * 10} cy={20 - i * 8} r={6 + i * 2} fill="#e6eef0" stroke={PET} strokeWidth={3} />)}
      <circle cx={140} cy={118} r={34} fill="#3b4a4d" stroke={PET} strokeWidth={7} /><circle cx={140} cy={118} r={12} fill="#f3c623" />
      <circle cx={52} cy={126} r={22} fill="#3b4a4d" stroke={PET} strokeWidth={6} /><circle cx={52} cy={126} r={8} fill="#f3c623" />
    </svg>
  </div>
));

export const Motorzinho: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 240 }) => (t < 0 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.35, width: w, height: w * 0.7, transform: `scale(${pop(t)}) rotate(5deg)`, filter: SOMBRA }}>
    <svg viewBox="0 0 200 140" width={w} height={w * 0.7}>
      <path d="M20 90 L40 60 L120 56 L150 80 L182 86 L182 104 L20 104 Z" fill={MENTA} stroke={PET} strokeWidth={7} strokeLinejoin="round" />
      <path d="M58 62 L72 40 L112 40 L124 58" fill="#bfe9f2" stroke={PET} strokeWidth={6} />
      <circle cx={56} cy={108} r={20} fill="#3b4a4d" stroke={PET} strokeWidth={6} />
      <circle cx={150} cy={108} r={20} fill="#3b4a4d" stroke={PET} strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${6 - i * 4} ${70 + i * 12} l-14 0`} stroke={PET} strokeWidth={5} strokeLinecap="round" />)}
    </svg>
  </div>
));

export const Sorvete: React.FC<{ t: number; x: number; y: number; w?: number; rot?: number }> = ({ t, x, y, w = 170, rot = 8 }) => (t < 0 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.8, width: w, height: w * 1.6, transform: `scale(${pop(t)}) rotate(${rot}deg)`, filter: SOMBRA }}>
    <svg viewBox="0 0 100 160" width={w} height={w * 1.6}>
      <path d="M22 70 L50 152 L78 70 Z" fill="#e8b46a" stroke={PET} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={50} cy={52} r={30} fill="#f7c6d0" stroke={PET} strokeWidth={6} />
      <circle cx={38} cy={30} r={20} fill="#fffdf5" stroke={PET} strokeWidth={6} />
      <circle cx={64} cy={34} r={18} fill={MENTA} stroke={PET} strokeWidth={6} />
    </svg>
  </div>
));
