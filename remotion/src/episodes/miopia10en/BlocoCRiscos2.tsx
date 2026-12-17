// Ep. 10 (miopia a laser), BLOCO C · CENA 13 = "riscos2" (plano 04c, cena 13). Fala da Lupa (fora de quadro):
// "E, se o grau não sair no ponto, pode ser preciso outra cirurgia."
// De volta ao OLHO-CINEMA (OlhoCinema.tsx, sem mudanças), PC lateral (28 mm), estático. O olho já foi corrigido, mas o foco ficou
// um pouco ANTES da tela (preset `quaseLa`). No "ponto" duas marquinhas mostram a folga entre o foco e a tela; no "outra" uma seta
// menta curta empurra o foco até a tela (o retoque). Sem pulso de luz (o único é a cena 8): só um tick quando chega.
// Mini-perfil do Nico no canto (onde estamos). Chamada: ÀS VEZES PRECISA RETOCAR. Som: rewind curtíssimo na entrada, tick.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/riscos2.words.json";
import { Legenda } from "../catarata05/Legendas";
import { MiniPerfil } from "./Adesivos10";
import { Chamada, duracao, lerp, pop, qw, Sfx } from "./BlocoCComum";
import { CamProps, FundoAtlas, LigaRecorte, LuzesAtlas, MENTA, naTela, type Cam } from "./comum";
import { OlhoCinema, pontosOlho, PRESETS } from "./OlhoCinema";

export const C13_FRAMES = duracao(fala);
const T = { grau: qw(fala, 3), ponto: qw(fala, 7), pode: qw(fala, 8), outra: qw(fala, 9), cirurgia: qw(fala, 10) };
const EMPURRA = { de: T.outra + 2, ate: T.outra + 22 };

const L = PRESETS.quaseLa.comprimento;
const RC = PRESETS.quaseLa.raioCornea;
/** Folga do foco antes da tela (mm). O preset tem −1,5; aqui −2,4 para ler no celular com a câmera mais perto (esquema). */
const FOLGA = -2.4;

export const C13Riscos2: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ajuste = lerp(f, EMPURRA.de, EMPURRA.ate, FOLGA, 0, Easing.inOut(Easing.cubic));
  const feixe = lerp(f, 0, 20, 0.55, 1, Easing.out(Easing.cubic));
  const props = { comprimento: L, raioCornea: RC, ajusteFoco: ajuste, feixe, telaAcesa: 0.5 };
  const pt = pontosOlho(props);
  // PC: a metade de trás do olho (cristalino → tela) enche o quadro; o olho fica acima da legenda
  const cx = L - 9.5;
  const d = 118;
  const cam: Cam = { position: [cx + 0.4, d * 0.06, d], target: [cx, -3.6, 0], fov: 22 };
  const [fx, fy] = naTela(pt.foco, cam, width, height);
  const [tx] = naTela(pt.tela, cam, width, height);
  // marcas da folga (no "ponto") e seta do retoque (no "outra"), um pouco abaixo do feixe
  const yM = fy + 120;
  const marcas = pop(f - T.ponto, 10, 2) * (1 - lerp(f, EMPURRA.ate, EMPURRA.ate + 8, 0, 1));
  const seta = pop(f - T.outra, 10, 2) * (1 - lerp(f, EMPURRA.ate + 14, EMPURRA.ate + 24, 0, 1));
  const xSeta = fx - 96; // a PONTA da seta encosta no foco e o empurra
  return (
    <AbsoluteFill>
      <FundoAtlas>
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, localClippingEnabled: true } as never}>
          <LigaRecorte />
          <CamProps {...cam} />
          <LuzesAtlas />
          <OlhoCinema {...props} />
        </ThreeCanvas>
      </FundoAtlas>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        {marcas > 0.01 ? (
          <g opacity={Math.min(1, marcas)}>
            <line x1={fx} y1={yM - 34 * marcas} x2={fx} y2={yM + 34 * marcas} stroke="#0b3a40" strokeWidth={9} strokeLinecap="round" />
            <line x1={tx} y1={yM - 34 * marcas} x2={tx} y2={yM + 34 * marcas} stroke="#0b3a40" strokeWidth={9} strokeLinecap="round" />
            <line x1={fx + 14} y1={yM} x2={tx - 14} y2={yM} stroke="#0b3a40" strokeWidth={5} strokeDasharray="8 8" strokeLinecap="round" />
          </g>
        ) : null}
        {seta > 0.01 ? (
          <g opacity={Math.min(1, seta)} transform={`translate(${xSeta} ${yM}) scale(${seta})`} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,.5))" }}>
            <path d="M-10 -16 L46 -16 L46 -34 L92 0 L46 34 L46 16 L-10 16 Z" fill="#fff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
            <path d="M-10 -16 L46 -16 L46 -34 L92 0 L46 34 L46 16 L-10 16 Z" fill={MENTA} stroke="#0b3a40" strokeWidth={5} strokeLinejoin="round" />
          </g>
        ) : null}
      </svg>
      <MiniPerfil o={lerp(f, 0, 8, 0, 1)} top={360} right={34} />
      <Chamada f={f} entra={T.pode} linhas={[{ txt: "sometimes it", tam: 80 }, { txt: "needs a *touch-up*", tam: 96 }]} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/riscos2.mp3")} />
      <Sfx de={0} som="rewind" vol={0.18} />
      <Sfx de={T.ponto} som="tick" vol={0.3} />
      <Sfx de={T.pode} som="identidade/rotulo" vol={0.22} />
      <Sfx de={T.outra} som="whoosh-low" vol={0.22} />
      <Sfx de={EMPURRA.ate - 2} som="tick" vol={0.35} />
    </AbsoluteFill>
  );
};
