// Ep. 13, CORTE 3 "A conversa que protege": 6 tarefas (cartão do tablet em 2D + rosto, pan curto) → 7A tela dividida (mapa em cima,
// rosto e mão direita embaixo) → 7B área protegida (zenital, dolly in, bandeirinha e o ÚNICO pulso de luz) → as luzes apagam.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { Mao } from "../cesarea07v2/Maos";
import { Estimulador } from "./Aderecos";
import { AMARELO, AnelToque, CerebroMapa, ContornoCabeca, PontoMarcado, PONTOS, usePontoNoGiro, type Regiao, type V3 } from "./Cerebro";
import { Chamada, FPS, framesDe, lerp, mix, mix3, mixOrbita, orbita, PopupLupa, qp, Som, SombraTopo, Trilha, type Fala, type Orbita } from "./Comum";
import { Mesa } from "./Corte1";
import { Balao, Banana, BandeiraEscudo, Etapa, MiniCabeca } from "./Hud";
import { Camera, LuzesMapa, LuzesSala, Palco, type Cam } from "./Palco";
import { CABECA } from "./Sala";
import { FALA, ix, LANG, voz } from "./lang";
import { T } from "./text";

const tx = T(LANG);
const F_T: Fala = FALA.tarefas, F_M: Fala = FALA.marca;
export const F_TAREFAS = framesDe(F_T);
export const F_MARCA = framesDe(F_M);
export const C3_FRAMES = F_TAREFAS + F_MARCA;
const C = CABECA;
const FUNDO_MAPA = "#08303a";

/* ───────────── 6 · as tarefas ───────────── */
/** Cartão do tablet em 2D (grande, para ler no celular). */
const Tela: React.FC<{ fase: 0 | 1 | 2; f: number; t: number[] }> = ({ fase, f, t }) => {
  const de = [0, t[1], t[2]][fase];
  const entra = lerp(f, de, de + 7, 0, 1, Easing.out(Easing.back(1.6)));
  return (
    <div style={{ position: "absolute", left: 230, top: 340, width: 620, height: 330, borderRadius: 34, background: "#26343a", boxShadow: "0 18px 44px rgba(0,0,0,.55)", padding: 18, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 20, background: "#f7fbfb", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 900, color: "#0b4a50" }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * entra})`, fontSize: 160, display: "flex", gap: 50 }}>
          {fase === 0 && [1, 2, 3].map((n) => <span key={n} style={{ opacity: f >= t[0] + (n - 1) * 7 ? 1 : 0.18 }}>{n}</span>)}
          {fase === 1 && <span>{tx.balaoLe}</span>}
          {fase === 2 && <Banana tam={400} />}
        </div>
      </div>
    </div>
  );
};

const FACE0: Orbita = { alvo: [C[0] + 0.14, C[1] + 0.11, 0.15], yaw: 12, pitch: 11, dist: 2.4, fov: 34, roll: 14 };
const FACE1: Orbita = { alvo: [C[0] - 0.02, C[1] + 0.05, 0.1], yaw: 3, pitch: 10, dist: 2.1, fov: 34, roll: 16 };

const Tarefas: React.FC = () => {
  const f = useCurrentFrame();
  const t = [qp(F_T, ix(4, 3)), qp(F_T, ix(5, 4)), qp(F_T, ix(7, 6))];
  const fase = f >= t[2] ? 2 : f >= t[1] ? 1 : 0;
  const cam = orbita(mixOrbita(FACE0, FACE1, lerp(f, 8, 50, 0, 1)));
  const falaNico = f > t[0] ? Math.max(0, Math.sin(f * 0.8)) : 0;
  const nico: Morphs = { smile: fase === 2 ? 0.65 : 0.3, browUp: fase === 2 ? 0.55 : 0.2, open: 0.1 + 0.4 * falaNico, blink: autoBlink(f, FPS, 61) };
  const balao = [tx.balaoNumeros, tx.balaoLe, tx.balaoNomeia][fase];
  return (
    <AbsoluteFill>
      <Palco cam={cam} luzes="sala" fundo="#0b4a50">
        <Mesa morphs={nico} janela={0.6} />
      </Palco>
      <SombraTopo />
      <Etapa texto={tx.etapa2} />
      <MiniCabeca />
      <Chamada texto={tx.tarefas} f={f} entra={t[0]} />
      <Tela fase={fase} f={f} t={t} />
      {f >= t[0] && <Balao texto={balao} x={720} y={770} t={lerp(f, t[fase], t[fase] + 8, 0, 1, Easing.linear)} />}
      <PopupLupa fala={F_T} f={f} D={270} esq={30} topo={945} />
      <Legenda texto={F_T.text} palavras={F_T.words} />
      <Audio src={staticFile(voz("tarefas"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 7A · tela dividida ───────────── */
const inclina = (n: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] * 0.35 + 0.25, n[1] * 0.2 + 0.45, -0.75).normalize());
const DIV = 760; // altura da metade de cima

/** Estimulador indo do ponto da fala (toque em t1) ao ponto da mão (toque em t2). */
const Toques: React.FC<{ f: number; t1: number; t2: number }> = ({ f, t1, t2 }) => {
  const a = usePontoNoGiro(PONTOS.fala.giro, PONTOS.fala.u, PONTOS.fala.v);
  const b = usePontoNoGiro(PONTOS.mao.giro, PONTOS.mao.u, PONTOS.mao.v);
  const vai = lerp(f, t2 - 16, t2 - 3, 0, 1);
  const base = mix3(a.p, b.p, vai), n = mix3(a.n, b.n, vai);
  const perto = f < t1 + 16 ? lerp(f, t1 - 9, t1, 0, 1) * (1 - lerp(f, t1 + 12, t1 + 20, 0, 1)) : lerp(f, t2 - 8, t2, 0, 1);
  const alt = 0.14 * (1 - perto);
  const pos: V3 = [base[0] + n[0] * alt, base[1] + n[1] * alt, base[2] + n[2] * alt];
  return (
    <>
      <AnelToque position={a.p} normal={a.n} t={(f - t1) / 16} raio={0.09} />
      <AnelToque position={b.p} normal={b.n} t={(f - t2) / 16} raio={0.09} />
      {f >= t1 + 2 && <PontoMarcado position={a.p} normal={a.n} raio={0.028} brilho={0.7} />}
      {f >= t2 + 2 && <PontoMarcado position={b.p} normal={b.n} raio={0.028} brilho={0.7} />}
      <group position={pos} quaternion={inclina(n)} scale={4.2}>
        <Estimulador ponta={(f >= t1 && f < t1 + 8) || (f >= t2 && f < t2 + 8) ? 1 : 0} />
        <Mao position={[0.0, 0.3, 0.035]} rotation={[Math.PI, 0, 0]} open={0.2} scale={0.8} cor="#8fd3e8" manga="#a8d5cf" sleeve={0.25} />
      </group>
    </>
  );
};

const Dividida: React.FC<{ f: number }> = ({ f }) => {
  const trava = qp(F_M, ix(3, 4)), mao = qp(F_M, ix(6, 7));
  const t1 = qp(F_M, ix(2, 2)), t2 = mao + 6;
  // movimento pequeno de punho (só humano: até 15°), ida e uma volta parcial
  const punho = 15 * lerp(f, t2 + 2, t2 + 12, 0, 1) - 12 * lerp(f, t2 + 17, t2 + 26, 0, 1) + 12 * lerp(f, t2 + 28, t2 + 36, 0, 1);
  const travado = f >= trava;
  const nico: Morphs = travado ? { browUp: 0.7, open: 0.3, smile: 0.05, blink: autoBlink(f, FPS, 33) } : { smile: 0.35, open: 0.15 + 0.35 * Math.max(0, Math.sin(f * 0.8)), blink: 0 };
  const acesas: Partial<Record<Regiao, number>> = { fala: 0.85 * lerp(f, t1, t1 + 8, 0, 1) * (1 - 0.5 * lerp(f, t2, t2 + 8, 0, 1)), mover: 0.85 * lerp(f, t2, t2 + 8, 0, 1) };
  const cam = orbita({ alvo: [C[0] + 0.14, C[1] - 0.37, 0.24], yaw: 6, pitch: 16, dist: 1.7, fov: 36, roll: 8 });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: DIV, width: 1080, height: 1920 - DIV }}>
        <ThreeCanvas width={1080} height={1920 - DIV} shadows>
          <color attach="background" args={["#0b4a50"]} />
          <Camera {...cam} />
          <LuzesSala />
          <Mesa morphs={nico} janela={0.4} pose={{ "hand.R": [0, 0, -punho], "forearm.R": [-42 - 1.2 * punho, 0, 0] }} />
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: DIV, overflow: "hidden", background: FUNDO_MAPA }}>
        <ThreeCanvas width={1080} height={DIV}>
          <color attach="background" args={[FUNDO_MAPA]} />
          <Camera position={[2.5, 0.75, 0.45]} target={[0.1, 0.09, 0.1]} fov={28} up={[0, 0, 1]} />
          <LuzesMapa />
          <CerebroMapa modo="mapa" acesas={acesas} />
          <Toques f={f} t1={t1} t2={t2} />
        </ThreeCanvas>
      </div>
      {/* o pano divide os dois mundos */}
      <div style={{ position: "absolute", left: 0, right: 0, top: DIV - 18, height: 36, background: "linear-gradient(180deg,#5ab8d6,#2a7fa6)", boxShadow: "0 10px 24px rgba(0,0,0,.5)" }} />
      <Etapa texto={tx.etapa2} />
      {f >= t2 + 2 && f < t2 + 42 && (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.55 + 0.45 * Math.abs(Math.sin(f / 3)) }}>
          <path d="M700 1030 q40 35 30 90 M745 1005 q62 55 45 140" fill="none" stroke={AMARELO} strokeWidth="12" strokeLinecap="round" />
        </svg>
      )}
      {travado && <Balao texto={tx.balaoTrava} x={830} y={905} travado rabo="dir" t={lerp(f, trava, trava + 8, 0, 1, Easing.linear)} />}
    </AbsoluteFill>
  );
};

/* ───────────── 7B · a área protegida ───────────── */
const Marcado: React.FC<{ f: number; acende: number }> = ({ f, acende }) => {
  const a = usePontoNoGiro(PONTOS.fala.giro, PONTOS.fala.u, PONTOS.fala.v);
  const b = usePontoNoGiro(PONTOS.mao.giro, PONTOS.mao.u, PONTOS.mao.v);
  const brilho = 0.6 + 1.4 * lerp(f, acende, acende + 5, 0, 1) * (1 - 0.6 * lerp(f, acende + 8, acende + 22, 0, 1));
  useMemo(() => console.log("PONTO-FALA", JSON.stringify(a.p)), [a]);
  return (
    <>
      <PontoMarcado position={a.p} normal={a.n} raio={0.032} brilho={brilho} />
      <PontoMarcado position={b.p} normal={b.n} raio={0.022} brilho={0.3} />
    </>
  );
};

/** Ponto da fala (unidades do cérebro, medido no quadro de teste) para colocar a bandeira e o pulso na tela. */
const PFALA: V3 = [0.2, 0.05, 0.25];
const Protegida: React.FC<{ f: number; de: number }> = ({ f, de }) => {
  const bandeira = qp(F_M, ix(11, 13)), acende = qp(F_M, ix(12, 14));
  const d = lerp(f, de, F_MARCA, 0, 1, Easing.inOut(Easing.sin));
  const dist = mix(4.5, 4.15, d);
  const alvo: V3 = [0, -0.06, 0.05];
  const cam: Cam = { position: [dist, alvo[1], alvo[2]], target: alvo, fov: 30, up: [0, 0, 1] };
  const esc = 960 / Math.tan((15 * Math.PI) / 180) / (dist - PFALA[0]);
  const x = 540 + (PFALA[1] - alvo[1]) * esc, y = 960 - (PFALA[2] - alvo[2]) * esc;
  const apaga = lerp(f, F_MARCA - 14, F_MARCA - 1, 0, 1);
  const pulso = lerp(f, acende, acende + 20, 0, 1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Palco cam={cam} fundo={FUNDO_MAPA}>
        <CerebroMapa modo="mapa" acesas={{ fala: 0.85 * (1 - apaga), mover: 0.45 * (1 - lerp(apaga, 0, 0.5, 0, 1)) }} />
        <ContornoCabeca x={0.3} opacidade={0.9} espessura={0.006} />
        {apaga < 0.6 && <Marcado f={f} acende={acende} />}
      </Palco>
      {f >= acende && pulso < 1 && (
        <>
          <div style={{ position: "absolute", left: x - 70 - 330 * pulso, top: y - 70 - 330 * pulso, width: 140 + 660 * pulso, height: 140 + 660 * pulso, borderRadius: "50%", border: `${14 * (1 - pulso) + 2}px solid ${AMARELO}`, boxSizing: "border-box", opacity: 1 - pulso }} />
          <div style={{ position: "absolute", left: x - 260, top: y - 260, width: 520, height: 520, background: "radial-gradient(circle, rgba(255,240,170,.85) 0%, rgba(255,216,74,.35) 35%, rgba(255,216,74,0) 68%)", opacity: Math.sin(Math.PI * Math.min(1, pulso * 1.4)) }} />
        </>
      )}
      {f >= bandeira && apaga < 1 && (
        <div style={{ position: "absolute", left: x - 16, top: y - 200, opacity: 1 - apaga }}>
          <BandeiraEscudo tam={155} t={lerp(f, bandeira, bandeira + 10, 0, 1, Easing.linear)} />
        </div>
      )}
      <SombraTopo />
      <Etapa texto={tx.etapa2} />
      <MiniCabeca />
      <Chamada texto={tx.marca} f={f} entra={bandeira} />
      <PopupLupa fala={F_M} f={f} entra={de + 3} />
    </AbsoluteFill>
  );
};

const Marca: React.FC = () => {
  const f = useCurrentFrame();
  const corte = qp(F_M, ix(10, 12)); // "aquele ponto"
  return (
    <AbsoluteFill style={{ background: FUNDO_MAPA }}>
      {f < corte ? <Dividida f={f} /> : <Protegida f={f} de={corte} />}
      <Legenda texto={F_M.text} palavras={F_M.words} />
      <Audio src={staticFile(voz("marca"))} />
    </AbsoluteFill>
  );
};

export const Corte3: React.FC = () => {
  const i = F_TAREFAS;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence durationInFrames={F_TAREFAS}><Tarefas /></Sequence>
      <Sequence from={i} durationInFrames={F_MARCA}><Marca /></Sequence>
      <Trilha total={C3_FRAMES} />
      <Som de={qp(F_T, ix(4, 3))} arq="pop" vol={0.22} />
      <Som de={qp(F_T, ix(5, 4))} arq="pop" vol={0.22} />
      <Som de={qp(F_T, ix(7, 6))} arq="pop" vol={0.24} />
      <Som de={i + qp(F_M, ix(2, 2))} arq="tap" vol={0.45} />
      <Som de={i + qp(F_M, ix(3, 4))} arq="tick" vol={0.4} />
      <Som de={i + qp(F_M, ix(6, 7)) + 6} arq="tap" vol={0.45} />
      <Som de={i + qp(F_M, ix(10, 12)) - 4} arq="whoosh" vol={0.16} />
      <Som de={i + qp(F_M, ix(11, 13))} arq="identidade/marca" vol={0.3} />
      <Som de={i + qp(F_M, ix(12, 14))} arq="identidade/pulso" vol={0.45} />
      <Som de={i + qp(F_M, ix(12, 14)) + 6} arq="ding" vol={0.2} />
    </AbsoluteFill>
  );
};
