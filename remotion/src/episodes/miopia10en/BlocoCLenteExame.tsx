// Ep. 10 (miopia a laser), BLOCO C · CENA 16 = "lente-exame" (plano 04c, cena 16). Fala da Lupa:
// "Nico, antes do exame, fica um tempo sem a lente de contato. O médico diz quanto."
// Two-shot PM por cima do ombro da Lupa (OTS, 35 mm), nível do olhar, estático: o recado é para o paciente. A Lupa (esquerda,
// de costas 3/4) vira para o Nico no "Nico,"; ele (direita) escuta, levanta as sobrancelhas no "sem a lente" e acena que sim no
// "O médico diz quanto". Adesivos 2D: o estojo abre no "exame", a lente voa para dentro no "sem" e a tampa fecha (tap);
// calendário "? DIAS" no "médico". Chamada: SEM LENTE ANTES DO EXAME.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/lente-exame.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { AdesivoCalendario, AdesivoEstojoLente } from "./Adesivos10";
import { arco, Chamada, duracao, lerp, pop, qw, Sfx, SombraBase, sobe } from "./BlocoCComum";
import { Sala, type CamC } from "./BlocoCSala";

export const C16_FRAMES = duracao(fala);
const T = { nico: qw(fala, 0), exame: qw(fala, 3), sem: qw(fala, 5), lente: qw(fala, 8), contato: qw(fala, 8), medico: qw(fala, 13), quanto: qw(fala, 17) };
const VOO = { de: T.sem, ate: T.sem + 14 };
const FECHA = { de: VOO.ate + 2, ate: VOO.ate + 12 };

const CAM: CamC = { position: [5.3, 3.05, 3.5], target: [1.05, 2.45, -0.3], fov: 32 };
const ESTOJO = { x: 640, y: 380, w: 300 };

/** Lente de contato solta (cúpula fina) — a mesma da ponta do dedo, sem o dedo. */
const Lente: React.FC<{ x: number; y: number; s: number; giro: number }> = ({ x, y, s, giro }) => (
  <svg viewBox="60 30 104 70" width={110 * s} height={74 * s} style={{ position: "absolute", left: x - 55 * s, top: y - 37 * s, transform: `rotate(${giro}deg)`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.45))" }}>
    <path d="M64 78 Q66 40 112 38 Q158 40 160 78 Q112 96 64 78 Z" fill="#fff" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
    <path d="M64 78 Q66 40 112 38 Q158 40 160 78 Q112 96 64 78 Z" fill="#cdeffd" stroke="#0b3a40" strokeWidth={5} strokeLinejoin="round" />
    <path d="M64 78 Q112 96 160 78" fill="none" stroke="#7fd3f2" strokeWidth={5} />
    <path d="M84 62 Q92 48 112 46" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const C16LenteExame: React.FC<{ cam?: CamC }> = ({ cam = CAM }) => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(fala.words, 30);
  const vira = sobe(f, 0, 12);
  const lupa = falando({ smile: 0.45, browUp: 0.25, blink: autoBlink(f, 30, 11) }, f, BOCA);
  const ouve = sobe(f, T.sem - 4, T.sem + 6) * (1 - sobe(f, T.medico - 4, T.medico + 8));
  const sim = arco(f, T.medico + 2, T.medico + 14) + arco(f, T.medico + 14, T.medico + 26);
  const nico: Morphs = { smile: 0.3 + 0.3 * sobe(f, T.medico, T.medico + 10), browUp: 0.2 + 0.5 * ouve, wide: 0.2 * ouve, lookLeft: 0.4, lookUp: 0.12, blink: autoBlink(f, 30, 19) };
  const resp = Math.sin((f / 30) * 0.45 * 2 * Math.PI);
  // estojo: abre no "exame", a lente cai dentro no "sem", a tampa fecha
  const abre = lerp(f, T.exame, T.exame + 10, 0, 1) * (1 - lerp(f, FECHA.de, FECHA.ate, 0, 1, Easing.inOut(Easing.cubic)));
  const u = lerp(f, VOO.de, VOO.ate, 0, 1, Easing.inOut(Easing.quad));
  const potX = ESTOJO.x + 0.26 * ESTOJO.w, potY = ESTOJO.y + 0.54 * ESTOJO.w;
  const lx = potX + (1 - u) * 260, ly = potY - (1 - u) * 40 - Math.sin(Math.PI * u) * 150;
  const ls = pop(f - T.sem + 2, 8, 2) * (1 - 0.45 * u);
  return (
    <AbsoluteFill>
      <Sala
        cam={cam}
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{
          morphs: nico,
          pose: { spine: [2 + 0.6 * resp, 0, 0], head: [-3 - 6 * sim, 14, 0] },
          ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } },
        }}
        lupa={{
          rotY: 3.3 + 0.3 * vira,
          morphs: lupa,
          pose: { spine: [2 + 0.5 * resp, 0, 0], neck: [0, 0, 0], head: [6, 8 * vira, 0] },
          ik: { "hand.L": { target: [0.26, 0.98, 0.22], pole: [0.6, 0.9, -0.3] } },
        }}
      />
      <SombraBase />
      <AdesivoEstojoLente t={f - T.exame} x={ESTOJO.x} y={ESTOJO.y} w={ESTOJO.w} abre={abre} />
      {f >= T.sem - 2 && u < 1 ? <Lente x={lx} y={ly} s={ls} giro={-20 * (1 - u)} /> : null}
      <AdesivoCalendario t={f - T.medico} x={730} y={720} w={230} frente="? DAYS" verso="? DAYS" />
      <Chamada f={f} entra={T.exame} linhas={[{ txt: "no *contacts*", tam: 104 }, { txt: "before the exam", tam: 84 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/lente-exame.mp3")} />
      <Sfx de={T.exame} som="pop" vol={0.3} />
      <Sfx de={T.exame} som="identidade/rotulo" vol={0.2} />
      <Sfx de={T.sem} som="pop" vol={0.3} />
      <Sfx de={FECHA.ate - 1} som="tap" vol={0.32} />
      <Sfx de={T.medico} som="pop" vol={0.26} />
    </AbsoluteFill>
  );
};
