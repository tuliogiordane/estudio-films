// Ep. 10 (miopia a laser), BLOCO B: CENA 8 · surpresa2b (Lupa): "Com a curva nova, o foco cai certinho na retina."
// PC lateral do olho-cinema (o mesmo olho comprido do bloco A). No "curva nova" a janela (córnea) fica menos curva, devagar:
// o ponto de foco anda para trás até encostar na tela, e o "filme" (cartão no alto, ligado à tela) vai ficando nítido.
// No "retina": o ÚNICO PULSO DE LUZ do vídeo (na tela) e o título FOCO NA RETINA. Depois, dolly in lento até a tela.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala8 from "../../../public/voice/miopia/en-v4/surpresa2b.words.json";
import { Sombra } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { Titulo } from "../apendicite06/Bloco3Inflama";
import { MiniPerfil } from "./Adesivos10";
import { EtapaB, FPS, lerp, PulsoAnel, q, RotuloB, SOMBRA_BASE, SOMBRA_TOPO } from "./BlocoBComum";
import { CamProps, FundoAtlas, LigaRecorte, LuzesAtlas, MENTA, mix, naTela, type Cam } from "./comum";
import { focoDoOlho, OlhoCinema, OLHO, pontosOlho, PRESETS } from "./OlhoCinema";
import { TelaFilme } from "./VisaoPlaca";

export const B_CENA8_FRAMES = Math.ceil((fala8.duration + 0.8) * FPS); // +0,8 s: ver o filme nítido depois do pulso

export const T8 = {
  curva: q(fala8, 3), // "curva"
  pulso: q(fala8, 9), // "retina"
  dolly: q(fala8, 9) + 6,
};

const L = PRESETS.corrigido.comprimento;
const RC0 = OLHO.raioCorneaNormal; // olho comprido com a córnea de antes: foco antes da tela
const RC1 = PRESETS.corrigido.raioCornea; // centro aplanado: foco na tela

const X0 = focoDoOlho(RC0);
/** Raio da córnea que põe o foco em x (busca binária; o foco anda para trás quando a córnea fica mais plana). */
const raioParaFoco = (x: number) => {
  let a = 6, b = 14;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (focoDoOlho(m) < x) a = m;
    else b = m;
  }
  return (a + b) / 2;
};

const camFoco = (f: number): Cam => {
  const cx = (L + 1.2) / 2 - 1.5;
  const d = 5.2 * (L + 5) * 1.04;
  const k = lerp(f, T8.dolly, B_CENA8_FRAMES + 10, 0, 1, Easing.inOut(Easing.sin));
  const tx = mix(cx, L - 7, k), ty = mix(-3.6, -3.0, k);
  const dd = mix(d, d * 0.76, k);
  return { position: [tx + 0.5, dd * 0.09, dd], target: [tx, ty, 0], fov: 22 };
};

export const BFoco: React.FC<{ legenda?: boolean; etapa?: boolean }> = ({ legenda = true, etapa = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camFoco(f);
  // o FOCO anda em ritmo constante até a tela (o raio da córnea é calculado para cada posição do foco)
  const k = lerp(f, T8.curva, T8.pulso - 1, 0, 1, Easing.inOut(Easing.sin));
  const rc = k >= 1 ? RC1 : raioParaFoco(mix(X0, L, k));
  const pt = pontosOlho({ comprimento: L, raioCornea: rc });
  const distFoco = Math.max(0, L - focoDoOlho(rc));
  const desfoque = 30 * Math.min(1, distFoco / (L - X0)); // o cartão reduz a vista ~0,57x: 30 px ≈ 17 px na tela
  const pulso = lerp(f, T8.pulso, T8.pulso + 20, 0, 1, Easing.linear);
  const tela = naTela(pt.tela, cam, width, height);
  const janela = naTela(pt.janela, cam, width, height);
  const titulo = lerp(f, T8.pulso, T8.pulso + 8, 0, 1, Easing.out(Easing.cubic));
  const rot = lerp(f, T8.curva + 2, T8.curva + 12, 0, 1) * (1 - lerp(f, T8.pulso - 14, T8.pulso - 4, 0, 1));
  const FILME = { x: 610, y: 300, w: 410 };
  const filmeBase: [number, number] = [FILME.x + FILME.w / 2, FILME.y + FILME.w * 0.62];
  return (
    <FundoAtlas cy="52%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, localClippingEnabled: true } as never}>
        <LigaRecorte />
        <CamProps {...cam} />
        <LuzesAtlas />
        <OlhoCinema comprimento={L} raioCornea={rc} feixe={1} pulso={pulso > 0 && pulso < 1 ? pulso : 0} telaAcesa={0.5 + 0.25 * lerp(f, T8.pulso, T8.pulso + 10, 0, 1)} />
      </ThreeCanvas>
      <PulsoAnel t={f - T8.pulso} cx={tela[0]} cy={tela[1]} />
      <AbsoluteFill style={{ opacity: titulo }}><Sombra css={SOMBRA_TOPO} /></AbsoluteFill>
      <Sombra css={SOMBRA_BASE} />
      {/* o "filme": o que chega na tela (a placa), ligado à tela do olho por uma linha fina */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={filmeBase[0]} y1={filmeBase[1]} x2={tela[0]} y2={tela[1]} stroke={MENTA} strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" opacity={0.9} />
        <circle cx={tela[0]} cy={tela[1]} r={9} fill={MENTA} stroke="#0b3a40" strokeWidth={3} />
      </svg>
      <TelaFilme x={FILME.x} y={FILME.y} w={FILME.w} desfoque={desfoque} />
      <RotuloB texto="new curve" x={300} y={600} alvo={janela} o={rot} tam={38} />
      <Titulo o={titulo} topo={150} linhas={[["focus on the retina", 88, true]]} />
      <MiniPerfil o={lerp(f, 0, 8, 0, 1) * (1 - lerp(f, T8.dolly, T8.dolly + 12, 0, 1))} top={300} right={852} pulsa={pulso > 0 && pulso < 1 ? Math.sin(Math.PI * pulso) : 0} />
      {etapa ? <EtapaB texto="2/4 · The laser" /> : null}
      {legenda ? <Legenda texto={fala8.text} palavras={fala8.words} /> : null}
      <Audio src={staticFile("voice/miopia/en-v4/surpresa2b.mp3")} />
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      <Sequence from={T8.curva} layout="none"><Audio src={staticFile("sfx/unfold.wav")} volume={0.22} /></Sequence>
      <Sequence from={T8.pulso} layout="none"><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.5} /></Sequence>
      <Sequence from={T8.pulso + 5} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.22} /></Sequence>
      <Sequence from={T8.pulso + 2} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.3} /></Sequence>
      <Sequence from={T8.dolly} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.2} /></Sequence>
    </FundoAtlas>
  );
};
