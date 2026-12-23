// Ep. 18: adesivos 2D (SVG próprio, traço do canal: contorno petróleo grosso, branco, menta). `t` = quadros desde que apareceu
// (negativo = ainda não). Textos SEMPRE vêm de text.ts. Nada que fale de peso, corpo ou comida em excesso.
//  - <Pedido>          folha "pedido de cirurgia" junto da mão do Nico; `vira` 0..1 vira para o verso com a lista de perguntas.
//  - <CartoesTecnica>  cartões MANGA e BYPASS lado a lado (`destaque` = "manga" | "bypass" | nenhum).
//  - <PortaHospedes>   piada: porta aberta com plaquinha "quarto de hóspedes" e cama arrumada, vazia.
import React from "react";
import { Easing } from "remotion";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { clamp01, MENTA } from "../rim14/comum";

const PET = "#0b3a40";
const SOMBRA = "drop-shadow(0 12px 20px rgba(0,0,0,.5))";
const pop = (t: number, dur = 12, folga = 2.0) => tween(t, 0, dur, 0, 1, Easing.out(Easing.back(folga)));

export const Pedido: React.FC<{ t: number; x: number; y: number; w?: number; titulo: string; lista: string; vira?: number; rot?: number }> = ({ t, x, y, w = 300, titulo, lista, vira = 0, rot = -5 }) => {
  if (t < 0) return null;
  const v = clamp01(vira), verso = v > 0.5, sx = Math.abs(Math.cos(v * Math.PI));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.65, width: w, height: w * 1.3, transform: `scale(${pop(t)}) rotate(${rot}deg) scaleX(${Math.max(0.02, sx)})`, filter: SOMBRA }}>
      <div style={{ position: "absolute", inset: 0, background: "#fffdf5", border: `6px solid ${PET}`, borderRadius: 14, padding: w * 0.07, boxSizing: "border-box", fontFamily: FONT }}>
        <div style={{ fontWeight: 900, fontSize: w * 0.085, color: PET, lineHeight: 1.05, borderBottom: `4px solid ${MENTA}`, paddingBottom: w * 0.03 }}>{verso ? lista : titulo}</div>
        {!verso && [0, 1, 2, 3, 4].map((i) => <div key={i} style={{ height: 8, borderRadius: 4, background: "#a9c6c9", marginTop: w * 0.07, width: `${[92, 80, 88, 60, 74][i]}%` }} />)}
        {!verso && <div style={{ position: "absolute", right: w * 0.08, bottom: w * 0.08, width: w * 0.22, height: w * 0.22, borderRadius: "50%", border: `5px solid ${MENTA}`, opacity: 0.9 }} />}
        {verso && [0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: w * 0.04, marginTop: w * 0.07 }}>
            <div style={{ width: w * 0.13, height: w * 0.13, borderRadius: "50%", background: MENTA, color: PET, fontWeight: 900, fontSize: w * 0.1, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01((v - 0.5) * 6 - i) }}>?</div>
            <div style={{ height: 8, flex: 1, borderRadius: 4, background: "#a9c6c9", opacity: clamp01((v - 0.5) * 6 - i) }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const CartoesTecnica: React.FC<{ t: number; y: number; manga: string; bypass: string; destaque?: "manga" | "bypass"; o?: number }> = ({ t, y, manga, bypass, destaque, o = 1 }) => {
  if (t < 0) return null;
  const C: React.FC<{ txt: string; x: number; atraso: number; aceso: boolean }> = ({ txt, x, atraso, aceso }) => (
    <div style={{ position: "absolute", left: x - 190, top: y - 70, width: 380, height: 140, transform: `scale(${pop(t - atraso)})`, filter: SOMBRA, opacity: o }}>
      <div style={{ width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 26, border: `6px solid ${PET}`, background: aceso ? MENTA : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: PET, letterSpacing: 2 }}>{txt}</div>
    </div>
  );
  return (
    <>
      <C txt={manga} x={300} atraso={0} aceso={destaque === "manga"} />
      <C txt={bypass} x={780} atraso={5} aceso={destaque === "bypass"} />
    </>
  );
};

export const PortaHospedes: React.FC<{ t: number; x: number; y: number; w?: number; placa: string }> = ({ t, x, y, w = 360, placa }) => {
  if (t < 0) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.7, width: w, height: w * 1.4, transform: `scale(${pop(t)}) rotate(4deg)`, filter: SOMBRA }}>
      <svg viewBox="0 0 200 280" width={w} height={w * 1.4}>
        {/* batente e quarto visto pela porta aberta */}
        <rect x={20} y={40} width={160} height={230} rx={8} fill="#cfeee6" stroke={PET} strokeWidth={7} />
        {/* cama arrumada, vazia */}
        <rect x={42} y={190} width={116} height={40} rx={8} fill="#fff" stroke={PET} strokeWidth={5} />
        <rect x={42} y={176} width={34} height={22} rx={8} fill="#fff" stroke={PET} strokeWidth={5} />
        <rect x={76} y={186} width={82} height={20} rx={6} fill={MENTA} stroke={PET} strokeWidth={5} />
        <line x1={50} y1={230} x2={50} y2={250} stroke={PET} strokeWidth={6} />
        <line x1={150} y1={230} x2={150} y2={250} stroke={PET} strokeWidth={6} />
        {/* folha da porta aberta (em perspectiva) */}
        <polygon points="180,40 196,58 196,262 180,270" fill="#f3c623" stroke={PET} strokeWidth={6} strokeLinejoin="round" />
        {/* plaquinha pendurada */}
        <line x1={70} y1={8} x2={100} y2={-2} stroke={PET} strokeWidth={4} />
        <line x1={130} y1={8} x2={100} y2={-2} stroke={PET} strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: w * 0.05, height: w * 0.27, background: "#fff", border: `6px solid ${PET}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: w * 0.085, color: PET, lineHeight: 1.0, padding: 6, boxSizing: "border-box" }}>{placa}</div>
    </div>
  );
};
