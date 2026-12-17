// Ep. 06 (Apendicite), cena 6: adesivo 2D de ULTRASSOM (transdutor com o leque de ondas menta), sem texto, sem sangue, sem agulha.
// Mesma família dos adesivos do Ep. 03 (`Adesivo` de stent03/PopupsCorte.tsx): contorno branco grosso, traço petróleo, pop com folga.
import React from "react";
import { Adesivo } from "../stent03/PopupsCorte";

const CONTORNO = "#0b3a40";
const MENTA = "#5fe3b5";

/** Ponto do arco de raio `r` a `graus` da vertical (para baixo), centro no bico do transdutor. */
const C = { x: 100, y: 118 };
const ponto = (r: number, graus: number) => {
  const a = (graus * Math.PI) / 180;
  return [C.x + r * Math.sin(a), C.y + r * Math.cos(a)] as const;
};
const arco = (r: number, abre = 36) => {
  const [x1, y1] = ponto(r, -abre);
  const [x2, y2] = ponto(r, abre);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};

/** `t` = quadro local desde que apareceu. As ondas acendem uma a uma, de dentro para fora, e ficam pulsando de leve. */
export const AdesivoUltrassom: React.FC<{ t: number; x: number; y: number; w?: number }> = ({ t, x, y, w = 250 }) => {
  const [lx1, ly1] = ponto(74, -36);
  const [lx2, ly2] = ponto(74, 36);
  const leque = `M${C.x} ${C.y} L${lx1.toFixed(1)} ${ly1.toFixed(1)} A74 74 0 0 0 ${lx2.toFixed(1)} ${ly2.toFixed(1)} Z`;
  const onda = (i: number) => {
    const t0 = 6 + i * 4;
    const acende = Math.min(1, Math.max(0, (t - t0) / 4));
    const pulso = 0.8 + 0.2 * Math.sin((t - t0) / 4);
    return acende * pulso;
  };
  // transdutor: cabo arredondado, bico mais largo embaixo (onde encosta na pele)
  const cabo = "M80 22 Q80 10 92 10 L108 10 Q120 10 120 22 L120 84 L80 84 Z";
  const bico = "M72 84 L128 84 L134 108 Q100 120 66 108 Z";
  return (
    <Adesivo t={t} x={x} y={y} w={w} giro={-6} balanco={5}>
      <g transform="translate(10 14) scale(0.9)">
      {/* fio */}
      <path d="M100 10 Q104 0 126 6 Q152 14 176 4" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" />
      {/* contorno branco do adesivo */}
      <path d={leque} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={cabo} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      <path d={bico} fill="#fff" stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
      {/* leque do ultrassom */}
      <path d={leque} fill="#0e5c62" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      {[26, 44, 62].map((r, i) => (
        <path key={r} d={arco(r, 30)} fill="none" stroke={MENTA} strokeWidth={9} strokeLinecap="round" opacity={onda(i)} />
      ))}
      {/* fio e transdutor */}
      <path d="M100 10 Q104 0 126 6 Q152 14 176 4" fill="none" stroke={CONTORNO} strokeWidth={8} strokeLinecap="round" />
      <path d={cabo} fill="#e8f1f2" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      <rect x={92} y={34} width={16} height={38} rx={8} fill={MENTA} stroke={CONTORNO} strokeWidth={5} />
      <path d={bico} fill="#c9d8db" stroke={CONTORNO} strokeWidth={6} strokeLinejoin="round" />
      <path d="M88 20 Q90 15 96 15" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      </g>
    </Adesivo>
  );
};
