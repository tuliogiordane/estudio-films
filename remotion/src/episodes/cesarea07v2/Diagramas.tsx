// Ep. 07 v2: explicação 2D (substitui a maquete 3D): "como é a cesárea" em 3 diagramas claros, com cores fixas e rótulos grandes.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { FONT } from "../../common/fonts";
import { FPS, MENTA } from "./Base";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const T = (f: number, a: number, b: number, easing = Easing.out(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...cl, easing });
const sec = (s: number) => Math.round(s * FPS);

const PELE = "#e0a67e";
const GORDURA = "#f6d676";
const MUSCULO = "#e9858b";
const UTERO = "#b79ae0";
const BEBE = "#f0c19a";

const Pill: React.FC<{ x: number; y: number; w: number; t: string; o: number; cor?: string }> = ({ x, y, w, t, o, cor = MENTA }) => (
  <g opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
    <rect x={x} y={y} width={w} height={74} rx={22} fill="#06353a" stroke={cor} strokeWidth={5} />
    <text x={x + w / 2} y={y + 51} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff">{t}</text>
  </g>
);

const BebeDesenho: React.FC<{ cx: number; cy: number; s?: number; rot?: number }> = ({ cx, cy, s = 1, rot = 0 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={-62} rx={46} ry={78} fill="#fff4e2" stroke="#d9c7a8" strokeWidth={4} />
    <circle cx={0} cy={44} r={48} fill={BEBE} stroke="#c9906a" strokeWidth={4} />
    <path d="M-24 40 q10 -9 20 0 M6 40 q10 -9 20 0" stroke="#7a4a35" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-10 62 q10 8 20 0" stroke="#b5654f" strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={-52} cy={-30} rx={16} ry={28} fill={BEBE} stroke="#c9906a" strokeWidth={3} transform="rotate(20 -52 -30)" />
    <ellipse cx={52} cy={-30} rx={16} ry={28} fill={BEBE} stroke="#c9906a" strokeWidth={3} transform="rotate(-20 52 -30)" />
  </g>
);

/* ───── 1 · O que é: visão de lado e lupa mostrando o corte da pele e o do útero ───── */
export const Dia1: React.FC<{ f: number }> = ({ f }) => {
  const entra = T(f, 0, 14);
  const lenteX = interpolate(f, [8, 44], [1060, 650], { ...cl, easing: Easing.out(Easing.cubic) });
  const bob = Math.sin(f * 0.12) * 5;
  const m1 = T(f, sec(2.4), sec(2.4) + 10);
  const m2 = T(f, sec(3.8), sec(3.8) + 10);
  const zoom = 1 + 0.06 * T(f, 0, 146, Easing.linear);
  return (
    <g opacity={entra} transform={`translate(540 700) scale(${zoom}) translate(-540 -700)`}>
      <defs><clipPath id="lente"><circle cx={lenteX} cy={740} r={215} /></clipPath></defs>
      {/* Bel de lado */}
      <circle cx={440} cy={235} r={82} fill="#d39a74" />
      <path d="M350 235 C340 130 470 110 520 170 C470 150 410 160 395 250 C390 300 350 300 350 235Z" fill="#1a1a24" />
      <path d="M330 300 C300 330 290 420 300 520 C310 640 280 760 290 860 C300 960 330 1040 360 1110 L600 1110 C610 1040 590 970 590 930 C720 930 840 860 840 740 C840 620 750 540 620 500 C600 440 590 380 540 330 C500 290 400 270 330 300 Z" fill="#f4efe4" stroke="#b9b09c" strokeWidth={5} />
      <path d="M470 700 C560 650 600 620 640 600" stroke="none" fill="none" />
      {/* dentro da lente */}
      <g clipPath="url(#lente)">
        <rect x={400} y={500} width={700} height={500} fill="#fbf3e8" />
        <ellipse cx={600} cy={740} rx={245} ry={250} fill="none" stroke={PELE} strokeWidth={36} />
        <ellipse cx={600} cy={740} rx={211} ry={216} fill="none" stroke={GORDURA} strokeWidth={30} />
        <ellipse cx={600} cy={740} rx={181} ry={186} fill="none" stroke={MUSCULO} strokeWidth={30} />
        <ellipse cx={600} cy={745} rx={150} ry={165} fill="#efe6fb" stroke={UTERO} strokeWidth={22} />
        <BebeDesenho cx={606} cy={742 + bob} s={0.95} rot={-18} />
      </g>
      <circle cx={lenteX} cy={740} r={215} fill="none" stroke={MENTA} strokeWidth={16} />
      <line x1={lenteX + 152} y1={892} x2={lenteX + 270} y2={1010} stroke={MENTA} strokeWidth={34} strokeLinecap="round" />
      {/* marcadores dos dois cortes */}
      <circle cx={839} cy={790} r={22 * m1} fill={MENTA} stroke="#06353a" strokeWidth={5} />
      <circle cx={740} cy={880} r={22 * m2} fill={MENTA} stroke="#06353a" strokeWidth={5} />
      <line x1={839} y1={790} x2={760} y2={420} stroke={MENTA} strokeWidth={5} opacity={m1} />
      <line x1={740} y1={880} x2={830} y2={500} stroke={MENTA} strokeWidth={5} opacity={m2} />
      <Pill x={560} y={320} w={470} t="1 · CORTE NA PELE" o={m1} />
      <Pill x={560} y={410} w={470} t="2 · CORTE NO ÚTERO" o={m2} />
    </g>
  );
};

/* ───── 2 · Corte da pele: de frente, deitado, perto da linha do biquíni ───── */
export const Dia2: React.FC<{ f: number }> = ({ f }) => {
  const entra = T(f, 0, 12);
  const linha = T(f, sec(1.5), sec(1.5) + 18);
  const baixo = T(f, sec(2.5), sec(2.5) + 12);
  const biq = T(f, sec(3.8), sec(3.8) + 14);
  const z = 1 + 0.08 * T(f, 30, 150, Easing.inOut(Easing.cubic));
  const ty = -60 * T(f, 30, 150, Easing.inOut(Easing.cubic));
  return (
    <g opacity={entra} transform={`translate(540 ${700 + ty}) scale(${z}) translate(-540 -700)`}>
      {/* tronco de frente */}
      <path d="M330 330 C330 560 300 700 340 900 L740 900 C780 700 750 560 750 330 Z" fill="#f4efe4" stroke="#b9b09c" strokeWidth={5} />
      <ellipse cx={540} cy={790} rx={262} ry={290} fill={PELE} stroke="#bd825b" strokeWidth={6} />
      <path d="M520 770 q20 14 40 0" stroke="#a9694a" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M360 1040 Q540 1115 720 1040 L650 1220 Q540 1250 430 1220 Z" fill="#f59cb3" stroke="#d27a93" strokeWidth={5} />
      {/* linha do biquíni */}
      <path d="M360 1040 Q540 1115 720 1040" fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" opacity={biq} />
      {/* corte: horizontal */}
      <path d="M400 1010 Q540 1040 680 1010" fill="none" stroke={MENTA} strokeWidth={16} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - linha)} />
      <g opacity={baixo} transform={`translate(0 ${(1 - baixo) * -18})`}>
        <path d="M250 760 L250 980" stroke={MENTA} strokeWidth={10} strokeLinecap="round" />
        <path d="M222 950 L250 990 L278 950" fill="none" stroke={MENTA} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Pill x={50} y={650} w={330} t="LÁ EMBAIXO" o={baixo} />
      <Pill x={590} y={1150} w={450} t="LINHA DO BIQUÍNI" o={biq} cor="#fff" />
      <Pill x={640} y={930} w={390} t="CORTE DEITADO" o={linha} />
    </g>
  );
};

/* ───── 3 · Corte do útero: de lado, em camadas; o bebê sai pela abertura de baixo ───── */
const D_SKIN = "M250 360 C520 330 840 460 850 760 C860 1000 700 1160 480 1160 C360 1160 280 1120 250 1100 Z";
const camada = (k: number) => `translate(260 760) scale(${k}) translate(-260 -760)`;
export const Dia3: React.FC<{ f: number }> = ({ f }) => {
  const entra = T(f, 0, 12);
  const utero = T(f, 4, 16);
  const abre = T(f, sec(2.4), sec(2.4) + 16);
  const rota = T(f, sec(3.3), sec(3.3) + 26, Easing.inOut(Easing.cubic));
  const rotulos = T(f, 14, 40);
  const bob = Math.sin(f * 0.1) * 4;
  const z = 1 + 0.05 * T(f, 0, 141, Easing.linear);
  return (
    <g opacity={entra} transform={`translate(380 900) scale(${z}) translate(-480 -900)`}>
      <path d={D_SKIN} fill={PELE} stroke="#b9794f" strokeWidth={5} />
      <g transform={camada(0.93)}><path d={D_SKIN} fill={GORDURA} stroke="#d1b050" strokeWidth={4} /></g>
      <g transform={camada(0.86)}><path d={D_SKIN} fill={MUSCULO} stroke="#c06068" strokeWidth={4} /></g>
      <ellipse cx={540} cy={775} rx={172} ry={252} fill="#efe6fb" stroke={UTERO} strokeWidth={24 + 6 * utero} />
      <BebeDesenho cx={545} cy={780 + bob} s={1.25} rot={0} />
      {/* cortes: pele + camadas, e abertura do útero embaixo */}
      <path d="M798 1098 L690 992" stroke={MENTA} strokeWidth={16} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - abre)} />
      <path d="M598 1010 Q650 1000 692 960" fill="none" stroke={MENTA} strokeWidth={20} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - abre)} />
      {/* caminho do bebê */}
      <path d="M545 930 C610 1000 720 1050 810 1118" fill="none" stroke="#fff" strokeWidth={9} strokeDasharray="22 18" strokeLinecap="round" pathLength={100} strokeDashoffset={0} opacity={rota} />
      <path d="M770 1112 L822 1128 L806 1078" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={rota} />
      {/* rótulos das camadas */}
      <g opacity={rotulos} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" stroke="#06353a" strokeWidth={0.6}>
        <text x={880} y={560}>PELE</text><line x1={868} y1={548} x2={848} y2={620} stroke="#fff" strokeWidth={4} />
        <text x={880} y={640}>GORDURA</text><line x1={868} y1={628} x2={820} y2={690} stroke="#fff" strokeWidth={4} />
        <text x={880} y={720}>MÚSCULO</text><line x1={868} y1={708} x2={790} y2={740} stroke="#fff" strokeWidth={4} />
        <text x={880} y={800}>ÚTERO</text><line x1={868} y1={788} x2={716} y2={790} stroke={UTERO} strokeWidth={4} />
      </g>
    </g>
  );
};

export const FundoDiagrama: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 55%, #052a30 100%)" }} />
);
