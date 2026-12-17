// Ep. 15: o mapa de metrô 2D (planos 6A a 7B, CTA e fecho). Só linhas e estações: nenhuma área acende.
// As estações ficam nos MESMOS pontos de tela em que a prancha 3D encolheu cada órgão (ESTACOES de Biliar.tsx, projetados com naTela),
// para o match cut "prancha → mapa" não saltar. Linha tronco: FÍGADO → INTESTINO; ramal ao lado: VESÍCULA.
import React from "react";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
type P = [number, number];

export type PontosMapa = { figado: P; juncao: P; vesicula: P; intestino: P };

/** Ponto ao longo de uma polilinha (t 0..1 do comprimento). */
const ao = (pts: P[], t: number): P => {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let r = clamp01(t) * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) {
    if (r <= L[i]) { const k = L[i] ? r / L[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
    r -= L[i];
  }
  return pts[pts.length - 1];
};

/** Linha em "metrô": trechos retos e diagonais a 45°. */
const metro = (a: P, b: P): P[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.abs(dx), Math.abs(dy));
  const m: P = [a[0] + Math.sign(dx) * d, a[1] + Math.sign(dy) * d];
  return [a, m, b];
};

export const MapaMetro: React.FC<{
  p: PontosMapa; nomes: { figado: string; vesicula: string; intestino: string };
  /** 0..1 aparece; `ramal` some com 0; `portao` fecha a saída da vesícula (0..1); `pedras` blocos cinza (0..1) */
  o?: number; ramal?: number; portao?: number; pedras?: number;
  /** desliza o ramal (e a estação VESÍCULA) para o lado ao sair */
  ramalDx?: number;
  /** linha toda em menta (resposta) */
  menta?: number;
  /** bolinha: no tronco (fígado→intestino) ou no ramal; t 0..1 */
  bola?: { onde: "tronco" | "ramal" | "paraVesicula"; t: number } | null;
  pulso?: number;
}> = ({ p, nomes, o = 1, ramal = 1, portao = 0, pedras = 0, menta = 0, bola = null, pulso = 0, ramalDx = 0 }) => {
  const tronco: P[] = [p.figado, p.juncao, p.intestino];
  const ram = metro(p.juncao, p.vesicula);
  const corTronco = menta > 0.5 ? MENTA : "#e9f3f1";
  const linha = (pts: P[], cor: string, op = 1) => (
    <g opacity={op}>
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={PET} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={cor} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const estacao = (q: P, nome: string, lado: "esq" | "dir", op = 1) => (
    <g opacity={op}>
      <circle cx={q[0]} cy={q[1]} r={34} fill="#fff" stroke={PET} strokeWidth={10} />
      <text x={q[0] + (lado === "dir" ? 56 : -56)} y={q[1] + 16} textAnchor={lado === "dir" ? "start" : "end"} fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff" stroke={PET} strokeWidth={10} paintOrder="stroke">{nome}</text>
    </g>
  );
  // portão: na saída da vesícula (logo depois da junção, no ramal)
  const g = ao(ram, 0.35);
  let bp: P | null = null;
  if (bola) bp = bola.onde === "tronco" ? ao(tronco, bola.t) : bola.onde === "ramal" ? ao([...ram].reverse(), bola.t) : ao([p.figado, p.juncao, ...ram.slice(1)], bola.t);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={1080} height={1920}>
      {ramal > 0.01 && <g transform={`translate(${ramalDx},0)`}>{linha(ram, "#e9f3f1", ramal)}</g>}
      {linha(tronco, corTronco)}
      {portao > 0.01 && ramal > 0.01 && (
        <g transform={`translate(${g[0]},${g[1]})`} opacity={ramal}>
          <rect x={-46} y={-46 * portao} width={92} height={92 * portao} rx={10} fill="#5f6f70" stroke={PET} strokeWidth={6} />
          {[-24, 0, 24].map((x) => <line key={x} x1={x} y1={-40 * portao} x2={x} y2={40 * portao} stroke="#cfd8d8" strokeWidth={6} />)}
        </g>
      )}
      {pedras > 0.01 && ramal > 0.01 && [[-30, -70], [10, -96], [40, -64], [-6, -130]].map(([x, y], i) => (
        <rect key={i} x={g[0] + x - 18} y={g[1] + y * clamp01(pedras * 1.3 - i * 0.1)} width={36} height={32} rx={6} fill="#8a9696" stroke={PET} strokeWidth={5} opacity={clamp01(pedras * 2 - i * 0.3) * ramal} />
      ))}
      {estacao(p.figado, nomes.figado, "dir")}
      {estacao(p.intestino, nomes.intestino, "dir")}
      {ramal > 0.01 && <g transform={`translate(${ramalDx},0)`}>{estacao(p.vesicula, nomes.vesicula, "esq", ramal)}</g>}
      <circle cx={p.juncao[0]} cy={p.juncao[1]} r={14} fill="#fff" stroke={PET} strokeWidth={6} />
      {bp && <circle cx={bp[0]} cy={bp[1]} r={22} fill="#9fcf6a" stroke={PET} strokeWidth={6} />}
      {pulso > 0.01 && <circle cx={p.intestino[0]} cy={p.intestino[1]} r={34 + 120 * pulso} fill="none" stroke={MENTA} strokeWidth={14 * (1 - pulso)} opacity={1 - pulso} />}
    </svg>
  );
};
