// Ep. 06 (Apendicite), BLOCO 2: adesivos 2D no estilo do canal (família `Adesivo` de stent03/PopupsCorte.tsx:
// contorno branco grosso, traço petróleo, surge com "pop" e folga).
//  - <AdesivoApendiceNome>: o apêndice pequeno com olhinhos (piada do Pipo, cena 10), quica 2 vezes ao entrar; no "dar nome"
//    ganha um crachá "MEU NOME É ___" em branco (o nome fica para quem assiste).
//  - <SeloInterrogacao>: selo menta com "?" (cena 9: "sem função essencial conhecida"; "?" e não "inútil").
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";

const CONTORNO = "#0b3a40";
const MENTA = "#5fe3b5";
const ROSA = "#efa08d"; // mesma cor do Apendice do BodyParts3D (orgaos-apendice.glb)

/** Escala de entrada com folga (pop). */
const pop = (t: number, dur = 12, folga = 2.2) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));

/** Dois quiques que vão diminuindo (px, para cima = negativo). */
const quique = (t: number) => {
  if (t < 10 || t > 40) return 0;
  const u = t - 10;
  if (u < 16) return -46 * Math.sin((u / 16) * Math.PI);
  return -20 * Math.sin(((u - 16) / 14) * Math.PI);
};

export const AdesivoApendiceNome: React.FC<{ t: number; tCracha: number; x: number; y: number; w?: number }> = ({ t, tCracha, x, y, w = 320 }) => {
  if (t < 0) return null;
  const s = pop(t);
  const balanco = Math.sin(t / 6) * 4 * Math.min(1, t / 20);
  // achata um pouco quando toca o "chão" entre os quiques
  const dy = quique(t);
  const amassa = t > 10 && t < 42 && Math.abs(dy) < 4 ? 0.06 : 0;
  const c = pop(tCracha, 10, 2.6);
  // corpo: tubinho curvo, base embaixo à esquerda (onde sairia do ceco), ponta arredondada em cima
  const corpo = "M62 168 C58 128 70 98 98 82 C126 66 142 50 136 28";
  const olhar = Math.sin(t / 9) * 2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w, transform: `translateY(${dy}px) scale(${s * (1 + amassa)}, ${s * (1 - amassa)}) rotate(${-8 + balanco}deg)`, transformOrigin: "50% 90%", filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <svg viewBox="0 0 200 200" width={w} height={w}>
        {/* contorno branco do adesivo */}
        <path d={corpo} fill="none" stroke="#fff" strokeWidth={70} strokeLinecap="round" />
        {/* tubinho */}
        <path d={corpo} fill="none" stroke={CONTORNO} strokeWidth={50} strokeLinecap="round" />
        <path d={corpo} fill="none" stroke={ROSA} strokeWidth={39} strokeLinecap="round" />
        <path d="M74 150 C72 124 82 104 104 92" fill="none" stroke="#ffd2c6" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
        {/* olhinhos e sorriso (na parte de cima do tubo) */}
        <g transform={`translate(${olhar} 0)`}>
          <ellipse cx={104} cy={70} rx={10} ry={12} fill="#fff" stroke={CONTORNO} strokeWidth={4} />
          <ellipse cx={128} cy={58} rx={10} ry={12} fill="#fff" stroke={CONTORNO} strokeWidth={4} />
          <circle cx={106} cy={73} r={5} fill={CONTORNO} />
          <circle cx={130} cy={61} r={5} fill={CONTORNO} />
          <circle cx={108} cy={70} r={1.8} fill="#fff" />
          <circle cx={132} cy={58} r={1.8} fill="#fff" />
        </g>
        <path d="M108 90 Q120 96 130 84" fill="none" stroke={CONTORNO} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={98} cy={88} rx={6} ry={4} fill="#ff8f8f" opacity={0.6} />
        <ellipse cx={138} cy={74} rx={6} ry={4} fill="#ff8f8f" opacity={0.6} />
      </svg>
      {/* crachá: pendurado no tubinho, à direita da base */}
      {tCracha >= 0 ? (
        <div style={{ position: "absolute", left: w * 0.02, top: w * 0.8, transform: `scale(${c}) rotate(${-4 + Math.sin(tCracha / 7) * 3}deg)`, transformOrigin: "50% 0%" }}>
          <svg viewBox="0 0 180 120" width={w * 0.9} height={(w * 0.9 * 120) / 180}>

            <rect x={6} y={14} width={168} height={100} rx={16} fill="#fff" />
            <rect x={14} y={22} width={152} height={84} rx={11} fill="#f6fbfa" stroke={CONTORNO} strokeWidth={5} />
            <rect x={14} y={22} width={152} height={30} rx={11} fill={MENTA} stroke={CONTORNO} strokeWidth={5} />
            <rect x={17} y={40} width={146} height={11} fill={MENTA} />
            <text x={90} y={45} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={19} fill={CONTORNO}>MY NAME IS</text>
            <line x1={34} y1={88} x2={146} y2={88} stroke={CONTORNO} strokeWidth={4} strokeDasharray="10 7" strokeLinecap="round" />
            <circle cx={90} cy={8} r={7} fill="#fff" stroke={CONTORNO} strokeWidth={4} />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

/** Selo menta com "?" (sem outro texto). `t` = quadro local desde que apareceu. Centro em (cx, cy). */
export const SeloInterrogacao: React.FC<{ t: number; cx: number; cy: number; d?: number }> = ({ t, cx, cy, d = 190 }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 2.4);
  const r = -6 + Math.sin(t / 8) * 3 * Math.min(1, t / 20);
  // borda "serrilhada" de selo (16 pontas suaves)
  const pts = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const rr = 86 + 6 * Math.cos(a * 16);
    return `${(100 + rr * Math.cos(a)).toFixed(1)},${(100 + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2, width: d, height: d, transform: `scale(${s}) rotate(${r}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <svg viewBox="0 0 200 200" width={d} height={d}>
        <polygon points={pts} fill="#fff" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
        <polygon points={pts} fill={MENTA} stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={100} cy={100} r={62} fill="none" stroke={CONTORNO} strokeWidth={4} strokeDasharray="6 8" opacity={0.6} />
        <text x={100} y={137} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={112} fill={CONTORNO}>?</text>
      </svg>
    </div>
  );
};
