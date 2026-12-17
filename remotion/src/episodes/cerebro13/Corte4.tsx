// Ep. 13, CORTE 4 "Por que não dói": 8 lupa rasante sobre o cérebro neutro (nenhum sensor de dor; popup mudo do Zeca) →
// 9A couro cabeludo (zenital, antenas "ramo") → 9B maquete em perfil: a tampa sobe, a membrana recebe anestesia e só então sobe.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { CabecaCamadas } from "./Aderecos";
import { CerebroMapa, MENTA, type V3 } from "./Cerebro";
import { Chamada, framesDe, lerp, mix, mix3, PopupLupa, qp, Som, SombraTopo, Trilha, type Fala } from "./Comum";
import { Contador, Etapa, PopupZecaEspanto } from "./Hud";
import { Camera, LuzesMapa, Palco, type Cam } from "./Palco";
import { FALA, ix, LANG, voz } from "./lang";
import { T } from "./text";

const tx = T(LANG);
const F_S: Fala = FALA.semReceptor, F_A: Fala = FALA.anestesia;
export const F_SEM = framesDe(F_S);
export const F_ANE = framesDe(F_A) + 21; // respiro para ver a membrana subir
export const C4_FRAMES = F_SEM + F_ANE;
const FUNDO = "#0b4a50";

/** Desenho 2D da antena "ramo" (o sensor de dor da maquete). */
const IconeAntena: React.FC<{ tam?: number; cor?: string }> = ({ tam = 90, cor = "#fff" }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100">
    <path d="M50 92 V52 M50 54 L22 26 M50 54 V18 M50 54 L78 26" stroke={cor} strokeWidth="9" strokeLinecap="round" fill="none" />
    {[[22, 24], [50, 15], [78, 24]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" fill={cor} />)}
  </svg>
);
const Etiqueta: React.FC<{ texto: string; x: number; y: number; t: number; cor?: string; children?: React.ReactNode }> = ({ texto, x, y, t, cor = "#fff", children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * t})`, opacity: t, display: "flex", alignItems: "center", gap: 16, background: "rgba(3,32,35,.86)", border: `4px solid ${cor}`, borderRadius: 20, padding: "10px 24px", fontFamily: FONT, fontWeight: 900, fontSize: 50, color: cor, whiteSpace: "nowrap" }}>
    {children}{texto}
  </div>
);

/* ───────────── 8 · sem sensor de dor ───────────── */
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const DIR: V3 = [0.86, 0.45, 0.24];
const DIST = 2.5;
const em = (a: V3): V3 => [a[0] + DIR[0] * DIST, a[1] + DIR[1] * DIST, a[2] + DIR[2] * DIST];
const trilho = (k: number) => ({ x: mix(350, 720, k), y: 800 + 60 * Math.sin(k * Math.PI * 2) });

const SemReceptor: React.FC = () => {
  const f = useCurrentFrame();
  const d = lerp(f, 0, F_SEM, 0, 1, Easing.inOut(Easing.sin));
  const alvo: V3 = [0.12, 0.08, mix(-0.12, 0.16, d)];
  const cam: Cam = { position: em(alvo), target: alvo, fov: 30, up: [0, 0, 1] };
  // lente: passa sobre o tecido (tela), e dentro dela a mesma superfície ampliada, sem nenhuma antena
  const { x: lx, y: ly } = trilho(d);
  const D = 430;
  const esc = 960 / Math.tan((15 * Math.PI) / 180) / DIST; // pixels por unidade no plano do alvo
  const frente = norm([-DIR[0], -DIR[1], -DIR[2]]);
  const r = norm(cruz(frente, [0, 0, 1])), u = cruz(r, frente);
  const dx = (lx - 540) / esc, dy = (960 - ly) / esc;
  const olho: V3 = [alvo[0] + r[0] * dx + u[0] * dy, alvo[1] + r[1] * dx + u[1] * dy, alvo[2] + r[2] * dx + u[2] * dy];
  const zoom = 1.8;
  const fovLente = (2 * Math.atan(D / 2 / esc / zoom / DIST) * 180) / Math.PI;
  const conta = qp(F_S, 7);
  return (
    <AbsoluteFill>
      <Palco cam={cam} fundo={FUNDO}>
        <CerebroMapa modo="neutro" />
      </Palco>
      {/* rastro menta por onde a lupa passou */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <polyline fill="none" stroke={MENTA} strokeWidth="26" strokeLinecap="round" opacity="0.4"
          points={Array.from({ length: 40 }, (_, i) => { const p = trilho((d * i) / 39); return `${p.x},${p.y}`; }).join(" ")} />
      </svg>
      <div style={{ position: "absolute", left: lx + D * 0.34, top: ly + D * 0.34, width: 230, height: 52, borderRadius: 26, background: "#12262b", transform: "rotate(45deg)", transformOrigin: "0 50%", boxShadow: "0 10px 20px rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", left: lx - D / 2, top: ly - D / 2, width: D, height: D, borderRadius: "50%", overflow: "hidden", boxShadow: "0 18px 44px rgba(0,0,0,.55)" }}>
        <ThreeCanvas width={D} height={D}>
          <color attach="background" args={[FUNDO]} />
          <Camera position={em(olho)} target={olho} fov={fovLente} up={[0, 0, 1]} />
          <LuzesMapa />
          <CerebroMapa modo="neutro" />
        </ThreeCanvas>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `20px solid ${MENTA}`, background: "linear-gradient(135deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 40%)" }} />
      </div>
      <SombraTopo />
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.semReceptor} f={f} entra={qp(F_S, 9)} />
      {f < conta ? (
        <Etiqueta texto={tx.sensorDor} x={540} y={385} t={lerp(f, 8, 18, 0, 1)}><IconeAntena tam={66} /></Etiqueta>
      ) : (
        <Contador texto={tx.contadorZero} top={350} t={lerp(f, conta, conta + 8, 0, 1)} />
      )}
      <PopupLupa fala={F_S} f={f} />
      {f >= qp(F_S, 8) && <PopupZecaEspanto f={f} t={lerp(f, qp(F_S, 8), qp(F_S, 8) + 12, 0, 1, Easing.linear)} esq={740} topo={920} D={270} />}
      <Legenda texto={F_S.text} palavras={F_S.words} />
      <Audio src={staticFile(voz("sem-receptor"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 9A / 9B · as partes que sentem ───────────── */
const BRANCO = "#ffffff";
/** Corte 2D das camadas, com a membrana acesa. */
const Camadas2D: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 540, top: 940, width: 480, opacity: t, transform: `translateX(${60 * (1 - t)}px)`, background: "rgba(3,32,35,.92)", borderRadius: 24, padding: 14, fontFamily: FONT, fontWeight: 900, fontSize: 40, textAlign: "center", boxShadow: "0 12px 30px rgba(0,0,0,.5)" }}>
    <div style={{ background: "#e7b48f", color: "#3a2316", borderRadius: "60px 60px 8px 8px", padding: "6px 0", opacity: 0.55 }}>{tx.pele}</div>
    <div style={{ background: "#c7a6d8", color: "#2c1640", border: `6px solid ${BRANCO}`, borderRadius: 8, padding: "6px 0", margin: "8px 0" }}>{tx.membrana}</div>
    <div style={{ background: "#c9a493", color: "#3a2316", borderRadius: 8, padding: "6px 0", opacity: 0.55 }}>{tx.cerebro}</div>
  </div>
);

const Anestesia: React.FC = () => {
  const f = useCurrentFrame();
  const couro = qp(F_A, ix(2, 2)), memb = qp(F_A, ix(6, 5)), sens = qp(F_A, ix(11, 9)), recebem = qp(F_A, ix(15, 11));
  const corte = qp(F_A, ix(17, 15)) - 4; // "antes"
  const b = f >= corte;
  const anest = lerp(f, recebem + 8, recebem + 28, 0, 1);
  const pulsa = f > sens && f < recebem ? 0.18 * Math.abs(Math.sin((f - sens) / 4)) : 0;
  // 9A: as camadas "descem" sobre o cérebro (rewind). 9B: couro e osso sobem, a membrana é anestesiada e só então sobe.
  const tampa = b ? 1.35 * lerp(f, corte + 2, corte + 18, 0, 1) : 1 - lerp(f, 0, 14, 0, 1);
  const anestM = lerp(f, corte + 14, corte + 26, 0, 1);
  const sobe = lerp(f, corte + 30, corte + 54, 0, 1);
  const ped = lerp(f, corte, F_ANE, 0, 1);
  const cam: Cam = b
    ? { position: mix3([7.3, 2.6, 0.7], [7.3, 3.2, 0.7], ped), target: mix3([0, 0.55, 0], [0, 0.95, 0], ped), fov: 32 }
    : { position: [0, 8.3, 0.45], target: [0, 0.4, -0.02], fov: 30, up: [0, 0, -1] };
  return (
    <AbsoluteFill>
      <Palco cam={cam} fundo={FUNDO}>
        <CabecaCamadas
          tampa={tampa}
          membrana={sobe * 1.1}
          pontosLinha={b ? 1 : lerp(f, recebem, recebem + 22, 0, 1)}
          antenasCouro={{ cor: anest > 0.5 ? MENTA : BRANCO, deitada: b ? 1 : anest, aparece: b ? 1 : lerp(f, couro, couro + 20, 0, 1), n: 20, altura: 0.17 * (1 + pulsa) }}
          antenasMembrana={{ cor: anestM > 0.5 ? MENTA : BRANCO, deitada: anestM, n: 16, altura: 0.15 }}
        />
      </Palco>
      <SombraTopo />
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.anestesia} f={f} entra={recebem} />
      {!b && f >= couro && <Etiqueta texto={tx.couro} x={540} y={400} t={lerp(f, couro, couro + 8, 0, 1)} cor={anest > 0.5 ? MENTA : "#fff"} />}
      {!b && f >= memb && f < recebem && <Camadas2D t={lerp(f, memb, memb + 9, 0, 1) * (1 - lerp(f, recebem - 8, recebem, 0, 1))} />}
      {b && <Etiqueta texto={tx.membrana} x={790} y={400} t={lerp(f, corte + 14, corte + 22, 0, 1)} cor={anestM > 0.5 ? MENTA : "#fff"} />}
      {b && f >= corte + 40 && <Etiqueta texto={tx.cerebro} x={830} y={1140} t={lerp(f, corte + 40, corte + 48, 0, 1)} />}
      <PopupLupa fala={F_A} f={f} D={270} esq={30} topo={945} />
      <Legenda texto={F_A.text} palavras={F_A.words} />
      <Audio src={staticFile(voz("anestesia"))} />
    </AbsoluteFill>
  );
};

export const Corte4: React.FC = () => {
  const i = F_SEM, corte = i + qp(F_A, ix(17, 15)) - 4;
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <Sequence durationInFrames={F_SEM}><SemReceptor /></Sequence>
      <Sequence from={i} durationInFrames={F_ANE}><Anestesia /></Sequence>
      <Trilha total={C4_FRAMES} />
      <Som de={2} arq="shimmer-dull" vol={0.3} />
      <Som de={qp(F_S, 7)} arq="identidade/rotulo" vol={0.35} />
      <Som de={qp(F_S, 8)} arq="pop" vol={0.3} />
      <Som de={i} arq="rewind" vol={0.18} />
      <Som de={i + qp(F_A, 2)} arq="tick" vol={0.35} />
      <Som de={i + qp(F_A, ix(6, 5))} arq="identidade/rotulo" vol={0.3} />
      <Som de={i + qp(F_A, ix(15, 11))} arq="tick" vol={0.35} />
      <Som de={i + qp(F_A, ix(15, 11)) + 10} arq="tick" vol={0.35} />
      <Som de={i + qp(F_A, ix(15, 11)) + 20} arq="identidade/marca" vol={0.28} />
      <Som de={corte + 2} arq="unfold" vol={0.3} />
      <Som de={corte + 30} arq="unfold" vol={0.3} />
    </AbsoluteFill>
  );
};
