// Ep. 06 (Apendicite), BLOCO 3: adesivos 2D no estilo do canal (contorno branco grosso, traço petróleo, "pop" com folga),
// mesma família de stent03/PopupsCorte.tsx e AdesivosBloco2.tsx.
//  - <AlertaTriangulo>: triângulo amarelo com "!" (cena 12, "pode estourar"): entra com um quique, sem tremer depois.
//  - <SetaVolta>: seta menta curva que se desenha "voltando" (cena 14, no "Mas"): a inflamação pode voltar.
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";

const CONTORNO = "#0b3a40";
const MENTA = "#5fe3b5";
const AMARELO = "#ffd84a";

const pop = (t: number, dur = 12, folga = 2.2) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));

/** Triângulo de alerta. `t` = quadro local desde que apareceu; (cx, cy) = centro; `w` = largura. */
export const AlertaTriangulo: React.FC<{ t: number; cx: number; cy: number; w?: number }> = ({ t, cx, cy, w = 190 }) => {
  if (t < 0) return null;
  const s = pop(t, 12, 2.6);
  // um quique só na entrada
  const dy = t > 8 && t < 22 ? -18 * Math.sin(((t - 8) / 14) * Math.PI) : 0;
  const tri = "M100 22 L182 166 Q186 176 174 176 L26 176 Q14 176 18 166 Z";
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - w / 2, width: w, height: w, transform: `translateY(${dy}px) scale(${s}) rotate(-6deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,.55))" }}>
      <svg viewBox="0 0 200 200" width={w} height={w}>
        <path d={tri} fill="#fff" stroke="#fff" strokeWidth={26} strokeLinejoin="round" />
        <path d={tri} fill={AMARELO} stroke={CONTORNO} strokeWidth={7} strokeLinejoin="round" />
        <rect x={90} y={66} width={20} height={64} rx={10} fill={CONTORNO} />
        <circle cx={100} cy={150} r={11} fill={CONTORNO} />
        <path d="M58 150 L92 90" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      </svg>
    </div>
  );
};

/**
 * Seta curva que volta (arco de ~250° desenhado do começo para o fim; a ponta aparece no fim).
 * `t` = quadro local desde o "Mas"; (cx, cy) = centro do arco; `r` = raio em px.
 */
export const SetaVolta: React.FC<{ t: number; cx: number; cy: number; r?: number; dur?: number }> = ({ t, cx, cy, r = 120, dur = 16 }) => {
  if (t < 0) return null;
  const k = tween(t, 0, dur, 0, 1, Easing.inOut(Easing.cubic));
  const a0 = -20, a1 = 230; // graus (sentido anti-horário na tela = "voltando")
  const ang = (g: number) => (g * Math.PI) / 180;
  const pt = (g: number): [number, number] => [100 + 70 * Math.cos(ang(-g)), 100 + 70 * Math.sin(ang(-g))];
  const fim = a0 + (a1 - a0) * k;
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(fim);
  const grande = fim - a0 > 180 ? 1 : 0;
  const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} A70 70 0 ${grande} 0 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  // ponta: tangente no fim (anti-horário)
  const tg = ang(-fim);
  const dir: [number, number] = [Math.sin(tg), -Math.cos(tg)]; // derivada de (cos(-g), sin(-g)) em g, sentido de g crescente
  const nrm: [number, number] = [-dir[1], dir[0]];
  const L = 30, H = 22;
  const ponta = `M${(x1 + dir[0] * L * 0.55).toFixed(1)} ${(y1 + dir[1] * L * 0.55).toFixed(1)} L${(x1 - dir[0] * L * 0.45 + nrm[0] * H).toFixed(1)} ${(y1 - dir[1] * L * 0.45 + nrm[1] * H).toFixed(1)} L${(x1 - dir[0] * L * 0.45 - nrm[0] * H).toFixed(1)} ${(y1 - dir[1] * L * 0.45 - nrm[1] * H).toFixed(1)} Z`;
  const w = r * 2 * (200 / 140);
  const pontaO = tween(t, 2, 6, 0, 1);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - w / 2, width: w, height: w, filter: "drop-shadow(0 10px 16px rgba(0,0,0,.5))" }}>
      <svg viewBox="0 0 200 200" width={w} height={w}>
        <path d={d} fill="none" stroke="#fff" strokeWidth={24} strokeLinecap="round" />
        <path d={ponta} fill="#fff" stroke="#fff" strokeWidth={12} strokeLinejoin="round" opacity={pontaO} />
        <path d={d} fill="none" stroke={CONTORNO} strokeWidth={15} strokeLinecap="round" />
        <path d={d} fill="none" stroke={MENTA} strokeWidth={8} strokeLinecap="round" />
        <path d={ponta} fill={MENTA} stroke={CONTORNO} strokeWidth={5} strokeLinejoin="round" opacity={pontaO} />
      </svg>
    </div>
  );
};

/** Etiqueta pequena (pílula menta) — usada no alto da janela da fatia: "EM CORTE". */
export const Etiqueta: React.FC<{ texto: string; cx: number; y: number; o: number; tamanho?: number }> = ({ texto, cx, y, o, tamanho = 30 }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: cx - 200, width: 400, top: y, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: MENTA, color: CONTORNO, fontFamily: FONT, fontWeight: 900, fontSize: tamanho, letterSpacing: 1, padding: "6px 18px 7px", borderRadius: 999, border: `4px solid ${CONTORNO}`, boxShadow: "0 6px 16px rgba(0,0,0,.45)", textTransform: "uppercase" }}>{texto}</div>
    </div>
  );
};
