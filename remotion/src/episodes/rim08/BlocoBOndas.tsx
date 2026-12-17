// Ep. 08 (pedra no rim), BLOCO B · cenas 5 e 6 (beats surpresa1a e surpresa1b), casa da Lupa.
//   5  surpresa1a (Lupa) "Ela chega de repente, forte, e vem em ondas."
//      PD do ureter atrás da pedra travada, ~60 mm, estático; HOLANDÊS de 10° que vai e volta a cada onda.
//      O tubo aperta 3 vezes (a onda desce do rim até a pedra); o HUD no alto desenha 3 picos junto. Chamada A DOR VEM EM ONDAS.
//      A onda é marcada por um anel cor de alerta só no CONTORNO (material normal, nada aditivo: não estoura em branco).
//   6  surpresa1b (Lupa) "Cada onda pode durar de 20 a 60 minutos, e às vezes vem com enjoo e vômito."
//      Continuidade: o HUD cresce para o alto da TELA DIVIDIDA; embaixo, PM do Nico no sofá, nível do olhar, estático.
//      Um cursor corre sobre a linha do HUD e o Nico se curva a cada pico (mão no flanco direito). Pílula "20 a 60 min",
//      adesivo de enjoo e seta fina do flanco até a virilha (a dor que desce, sem dizer a palavra).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala5 from "../../../public/voice/rim/pt-v4/surpresa1a.words.json";
import fala6 from "../../../public/voice/rim/pt-v4/surpresa1b.words.json";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { AdesivoEnjoo, MiniCostas, SetaFina } from "./Adesivos08";
import {
  alturaHud,
  AnelOnda,
  CamDesloc,
  Chamada,
  CursorHud,
  duracao,
  lerp,
  modeloParaMundo,
  naTelaDesloc,
  NICO_SOFA,
  SENTADO_SOFA,
  Sfx,
  SombraBase,
  VOZ,
  qw,
} from "./BlocoBComum";
import { CamProps, clamp01, FundoAtlas, LuzesAtlas, LuzesCasa, MENTA, mix, type Cam, type V3 } from "./comum";
import { HudOndas } from "./HudOndas";
import { Maquete, pontoCaminho, R_PEDRA, U_TRAVA } from "./Maquete";
import { SalaBlocoA } from "./BlocoAComum";

export const B_ONDAS_A_FRAMES = duracao(fala5);
export const B_ONDAS_B_FRAMES = duracao(fala6);

/* ───────────── HUD: posição pequena (cena 5) e grande (cena 6) ───────────── */
const HUD_A = { x: 60, y: 330, w: 620 };
const HUD_B = { x: 90, y: 250, w: 900 };

/* ───────────── cena 5 ───────────── */
/** Fase das ondas: picos nos quadros 22, 62 e 102; volta ao nível no 122. */
const faseA = (f: number) => Math.min(3, Math.max(0, (f - 2) / 40));
export const desenhoA = (f: number) => clamp01((faseA(f) - 0.08) / 2.92) + (f > 120 ? 0.03 * clamp01((f - 120) / 6) : 0);

export const camOndas = (roll: number): Cam => {
  const p = pontoCaminho(U_TRAVA - 0.03);
  const alvo: V3 = [p[0] + 0.02, p[1] + 0.12, p[2]];
  const dist = 10.5;
  return { position: [alvo[0] + dist * 0.38, alvo[1] + 0.2, alvo[2] + dist * 0.92], target: alvo, fov: 30, roll };
};

export const BOndasA: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fase = faseA(f);
  const fr = fase - Math.floor(fase);
  const ondaAtiva = fase < 3 ? Math.sin(Math.PI * fr) : 0;
  // a onda só aparece no trecho visível do ureter (fase da Maquete de 0,3 a 0,95 de cada aperto), com envelope suave
  const faseM = Math.floor(fase) + 0.3 + 0.65 * fr;
  const roll = 10 * ondaAtiva;
  const cam = camOndas(roll);
  const dilata = 0.85 + 0.15 * ondaAtiva;
  return (
    <FundoAtlas cy="60%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...cam} />
        <LuzesAtlas />
        <Maquete pedraNasce={1} pedraU={U_TRAVA} pedraRaio={R_PEDRA} travaEm={0} avanco={4} dilata={dilata} ondas={ondaAtiva} fase={faseM} />
        <AnelOnda fase={faseM} ondas={ondaAtiva} uPedra={U_TRAVA} />
      </ThreeCanvas>
      <SombraBase topo={0.55} />
      <Chamada f={f} entra={15} topo={160} sombra={false} linhas={[{ txt: "A dor vem em *ondas*", tam: 84 }]} />
      <HudOndas t={f - 4} x={HUD_A.x} y={HUD_A.y} w={HUD_A.w} desenho={desenhoA(f)} />
      <MiniCostas o={lerp(f, 0, 8, 0, 1)} top={330} right={34} pulsa={fase} />
      {legenda ? <Legenda texto={fala5.text} palavras={fala5.words} /> : null}
      <Audio src={staticFile(VOZ("surpresa1a"))} />
      <Sfx de={15} som="identidade/rotulo" vol={0.4} />
      {[20, 60, 100].map((q) => (
        <Sfx key={q} de={q} som="whoosh-low" vol={0.2} />
      ))}
    </FundoAtlas>
  );
};

/* ───────────── cena 6 (tela dividida) ───────────── */
const DIVISA = 650; // linha da divisão (px)
const PAINEL_H = 1920 - DIVISA;
const NICO_ROT = Math.PI;
/** Câmera do sofá: nível do olhar do Nico sentado, lens shift para o PM ficar no alto do painel (acima da legenda). */
const CAM_SOFA = { position: [0.32, 1.41, -5.05] as V3, target: [0.04, 1.41, -0.44] as V3, fov: 37 };
const DESLOC_SOFA = 0.3;

/** Tempo do cursor: corre a linha inteira durante a fala. */
const cursorU = (f: number) => lerp(f, 4, B_ONDAS_B_FRAMES - 6, 0, 1, Easing.linear);

export const BOndasB: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  // HUD cresce da posição da cena 5 para a da cena 6 (continuidade)
  const k = lerp(f, 0, 10, 0, 1);
  const hx = mix(HUD_A.x, HUD_B.x, k), hy = mix(HUD_A.y, HUD_B.y, k), hw = mix(HUD_A.w, HUD_B.w, k);
  const painel = lerp(f, 0, 10, 0, 1, Easing.out(Easing.cubic));
  const u = cursorU(f);
  const dor = clamp01((alturaHud(u) - 0.1) / 0.85); // 0 entre as ondas, 1 no pico
  const T = { vinte: qw(fala6, 5), enjoo: qw(fala6, 14), vezes: qw(fala6, 11) };
  // Nico: curva o tronco no pico (até 20°, só humano), cabeça baixa, mão no flanco direito
  const nico: Morphs = {
    browSad: 0.35 + 0.65 * dor,
    squint: 0.55 * dor,
    frown: 0.4 + 0.4 * dor,
    flat: 0.4 * dor,
    blink: dor > 0.75 ? 0.6 : autoBlink(f, 30, 7),
    lookDown: 0.25 * dor,
  };
  const pose = {
    ...SENTADO_SOFA,
    spine: [18 * dor, 0, -3 * dor] as V3,
    neck: [6 * dor, 0, 0] as V3,
    head: [6 * dor, -4 * dor, -3 * dor] as V3,
  };
  const ik = {
    "hand.R": { target: [-0.215, 1.1 - 0.02 * dor, -0.03] as V3, pole: [-0.62, 1.05, -0.35] as V3 },
    "hand.L": { target: [0.13, 0.98 + 0.04 * dor, 0.3] as V3, pole: [0.5, 1.1, 0.1] as V3 },
  };
  // seta fina: do flanco direito até a virilha
  const flanco = modeloParaMundo([-0.24, 1.08, 0.0], NICO_SOFA, NICO_ROT);
  const virilha = modeloParaMundo([-0.08, 0.9, 0.2], NICO_SOFA, NICO_ROT);
  const pF = naTelaDesloc(flanco, CAM_SOFA, width, PAINEL_H, DESLOC_SOFA);
  const pV = naTelaDesloc(virilha, CAM_SOFA, width, PAINEL_H, DESLOC_SOFA);
  const seta = lerp(f, T.vezes, T.vezes + 20, 0, 1, Easing.inOut(Easing.sin));
  return (
    <FundoAtlas cy="20%">
      {/* painel de baixo: a sala da Lupa */}
      <div style={{ position: "absolute", left: 0, top: DIVISA, width, height: PAINEL_H, overflow: "hidden", opacity: painel, background: "#3a2a20" }}>
        <ThreeCanvas width={width} height={PAINEL_H} gl={{ antialias: true }}>
          <CamDesloc {...CAM_SOFA} desloc={DESLOC_SOFA} />
          <LuzesCasa />
          <SalaBlocoA mesa={false} paredeFrente={false} />
          <Cast3D id="nico_v4" position={NICO_SOFA} rotY={NICO_ROT} morphs={nico} pose={pose} ik={ik} />
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: DIVISA - 4, height: 8, background: MENTA, opacity: painel, boxShadow: "0 0 18px rgba(0,0,0,.6)" }} />
      <SombraBase topo={0} base={0.55} />
      {/* HUD no alto */}
      <HudOndas t={60} x={hx} y={hy} w={hw} desenho={1} rotulo={lerp(f, T.vinte, T.vinte + 10, 0, 1, Easing.out(Easing.back(1.6)))} />
      <CursorHud x={hx} y={hy} w={hw} u={u} o={lerp(f, 4, 10, 0, 1)} />
      <div style={{ position: "absolute", left: 0, top: DIVISA }}>
        <SetaFina de={[pF[0], pF[1]]} ate={[pV[0], pV[1]]} progresso={seta} curva={-0.35} />
      </div>
      <AdesivoEnjoo t={f - T.enjoo} x={810} y={700} w={220} />
      {legenda ? <Legenda texto={fala6.text} palavras={fala6.words} /> : null}
      <Audio src={staticFile(VOZ("surpresa1b"))} />
      <Sfx de={T.vinte} som="pop" vol={0.25} />
      <Sfx de={T.vezes} som="whoosh-low" vol={0.15} />
      <Sfx de={T.enjoo} som="pop" vol={0.25} />
    </FundoAtlas>
  );
};
