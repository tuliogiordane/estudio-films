// Ep. 08, BLOCO A: adesivos 2D próprios do bloco (adereços só em popup 2D). Estilo de Adesivos08 (contorno branco, traço petróleo).
//  - <AdesivoPipoca>  cena 1: balde de pipoca do Zeca com pipocas paradas no ar (a pipoca "congela" com o susto).
import React from "react";
import { Adesivo } from "./Adesivos08";
import { CONTORNO } from "./comum";

const Pipoca: React.FC<{ x: number; y: number; r?: number; g?: number }> = ({ x, y, r = 11, g = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${g})`}>
    <circle cx={-r * 0.5} cy={0} r={r} fill="#fff6da" stroke={CONTORNO} strokeWidth={3.5} />
    <circle cx={r * 0.55} cy={-r * 0.2} r={r * 0.9} fill="#fff6da" stroke={CONTORNO} strokeWidth={3.5} />
    <circle cx={0} cy={-r * 0.8} r={r * 0.8} fill="#fffbe9" stroke={CONTORNO} strokeWidth={3.5} />
  </g>
);

/** `t` = quadros desde que apareceu; `congela` 0..1 = as pipocas sobem do balde e param no ar. */
export const AdesivoPipoca: React.FC<{ t: number; x: number; y: number; w?: number; congela?: number }> = ({ t, x, y, w = 200, congela = 1 }) => {
  const k = Math.max(0, Math.min(1, congela));
  const voo: [number, number, number, number][] = [
    [70, 44, -40, 9],
    [104, 26, 20, 10],
    [136, 50, 60, 8],
    [88, 6, -10, 7],
  ];
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-4} balanco={1.5}>
      {/* contorno branco do adesivo */}
      <path d="M44 92 L156 92 L142 188 L58 188 Z" fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      {/* pipocas no topo do balde */}
      {[56, 76, 96, 116, 136, 150].map((px, i) => (
        <Pipoca key={i} x={px} y={92 - (i % 2) * 8} r={12} g={i * 40} />
      ))}
      {/* balde listrado */}
      <path d="M44 92 L156 92 L142 188 L58 188 Z" fill="#fff" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${62 + i * 30} 92 L${76 + i * 30} 92 L${74 + i * 26} 188 L${62 + i * 26} 188 Z`} fill="#e0584a" />
      ))}
      <path d="M44 92 L156 92 L142 188 L58 188 Z" fill="none" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {/* pipocas paradas no ar */}
      {voo.map(([px, py, g, r], i) => (
        <Pipoca key={`v${i}`} x={px} y={92 - (92 - py) * k} r={r} g={g * k} />
      ))}
    </Adesivo>
  );
};
