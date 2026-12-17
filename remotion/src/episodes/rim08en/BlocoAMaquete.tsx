// Ep. 08 (pedra no rim), BLOCO A · cenas 3 e 4 = "formacao" e "trava" (plano 04c, C1 cenas 3-4), na MAQUETE de encanamento.
//   3 formacao (Lupa) "A pedra se forma dentro do rim e pode descer pelo ureter, o tubo da urina."
//     Match cut (dissolve curto) do rim visto pela tampa para o rim da maquete, no mesmo lugar da tela; a câmera assenta no PD da
//     maquete inteira (perfil 3/4, nível do olhar, tele curta) e faz um travelling lateral lento acompanhando a pedra. Bolinhas menta
//     correm sem parar. A pedra nasce no cálice ("forma") e começa a descer ("descer"). Rótulos RIM, URETER, BEXIGA, um por vez;
//     chamada "URETER: O TUBO DA URINA" no "ureter".
//   4 trava (Lupa) "Quando ela trava no caminho, a urina não passa direito, e vem a dor." Continuidade: a pedra chega ao ponto
//     estreito no "trava", o travelling para junto (PD ~60 mm) e a câmera fica parada; as bolinhas param e se EMPILHAM atrás da pedra,
//     o ureter incha acima dela; no "dor", um primeiro aperto (as ondas são da cena 5).
// Uma linha do tempo só para as duas cenas (`g` = quadro desde o começo da formacao): a pedra e a urina não pulam no corte.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Legenda } from "../catarata05/Legendas";
import { MiniCostas } from "./Adesivos08";
import { Chamada, FALAS, framesDe, lerp, mix3, qPal, RotuloFino, SombraBase, SombraTopo } from "./BlocoAComum";
import { CamProps, FundoAtlas, LuzesAtlas, mix, naTela, type Cam, type V3 } from "./comum";
import { ANCORAS, BEXIGA_C, CAM_MAQUETE, Maquete, pontoCaminho, RIM_C, U_TRAVA } from "./Maquete";

const falaF = FALAS.formacao;
const falaT = FALAS.trava;
export const FORMACAO_FRAMES = framesDe(falaF); // 163
/** fala + 0,3 s + 0,2 s de imagem (o acúmulo atrás da pedra precisa ficar bem visível antes do corte). */
export const TRAVA_FRAMES = framesDe(falaT, 6); // 150

/* ───────────── linha do tempo comum (g) ───────────── */
const G_FORMA = qPal(falaF, 2); // "forma"
const G_DESCE = qPal(falaF, 8); // "descer"
/** A pedra trava no "trava" da cena 4. */
export const G_TRAVA = FORMACAO_FRAMES + qPal(falaT, 2) + 4;
const VEL = 0.2 / 30; // urina: 0,2 caminho por segundo

const pedraU = (g: number) => lerp(g, G_DESCE, G_TRAVA, 0.02, U_TRAVA, Easing.bezier(0.45, 0, 0.8, 1));
const avanco = (g: number) => g * VEL;

/* ───────────── câmeras ───────────── */
/** PD da maquete inteira, um pouco mais aberto que CAM_MAQUETE.geral e mais alto na tela (bexiga acima da legenda). */
const CAM_PD: Cam = { ...CAM_MAQUETE.geral, target: [-0.45, -1.55, 0], fov: 44 };
/** Começo do match cut: perto do rim, no lugar da tela onde o rim estava dentro da tampa (~554, 700). */
const CAM_MATCH: Cam = { position: [RIM_C[0] + 5.04, RIM_C[1] + 1.03, RIM_C[2] + 12.07], target: [RIM_C[0], RIM_C[1] - 1.24, 0], fov: 40 };
/** PD do ponto da trava (~60 mm). */
const CAM_TRAVA: Cam = CAM_MAQUETE.segue(U_TRAVA, 7.0, 30);

const camEm = (g: number): Cam => {
  // 1) match cut assenta no PD (0,8 s)
  const a = lerp(g, 0, 24, 0, 1, Easing.inOut(Easing.cubic));
  const base: Cam = { position: mix3(CAM_MATCH.position, CAM_PD.position, a), target: mix3(CAM_MATCH.target, CAM_PD.target, a), fov: mix(CAM_MATCH.fov, CAM_PD.fov, a) };
  // 2) travelling lateral lento acompanhando a pedra (35% do deslocamento dela, só depois que ela sai do rim)
  const p0 = pontoCaminho(0.02);
  const p = pontoCaminho(pedraU(g));
  const k = 0.35 * lerp(g, G_DESCE, G_DESCE + 20, 0, 1);
  const d: V3 = [(p[0] - p0[0]) * k, (p[1] - p0[1]) * k, 0];
  const seg: Cam = { position: [base.position[0] + d[0], base.position[1] + d[1], base.position[2]], target: [base.target[0] + d[0], base.target[1] + d[1], base.target[2]], fov: base.fov };
  // 3) na trava: aproxima até o PD do ponto estreito, chegando junto com a pedra; depois parada
  const t = lerp(g, FORMACAO_FRAMES - 36, G_TRAVA + 4, 0, 1, Easing.inOut(Easing.sin));
  return { position: mix3(seg.position, CAM_TRAVA.position, t), target: mix3(seg.target, CAM_TRAVA.target, t), fov: mix(seg.fov, CAM_TRAVA.fov, t) };
};

/** A maquete no quadro `g` da linha do tempo comum. */
const MaqueteEm: React.FC<{ g: number; cam: Cam; destaque: "rim" | "ureter" | "bexiga" | null }> = ({ g, cam, destaque }) => {
  const { width, height } = useVideoConfig();
  const travou = g >= G_TRAVA;
  const dilata = lerp(g, G_TRAVA + 6, G_TRAVA + 90, 0, 1, Easing.out(Easing.cubic));
  // "e vem a dor": um primeiro aperto, de cima até a pedra
  const gDor = FORMACAO_FRAMES + qPal(falaT, 12) - 4;
  const ondas = lerp(g, gDor, gDor + 8, 0, 0.6);
  const fase = lerp(g, gDor, gDor + 34, 0, 1, Easing.inOut(Easing.sin));
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
      <CamProps {...cam} />
      <LuzesAtlas />
      <Maquete
        avanco={avanco(g)}
        travaEm={travou ? avanco(G_TRAVA) : null}
        pedraNasce={lerp(g, G_FORMA, G_FORMA + 26, 0, 1, Easing.out(Easing.back(1.4)))}
        pedraU={pedraU(g)}
        dilata={dilata}
        ondas={fase >= 1 ? 0 : ondas}
        fase={Math.min(0.999, fase)}
        destaque={destaque}
      />
    </ThreeCanvas>
  );
};

/** Bolinha piscando no ponto do rim da mini-silhueta. */
const pulsa = (f: number) => (f / 30) % 1;

export const BlocoAFormacao: React.FC<{ adianta?: number }> = ({ adianta = 0 }) => {
  const f = useCurrentFrame() - adianta;
  const g = f;
  const cam = camEm(g);
  const { width, height } = useVideoConfig();
  const qRim = qPal(falaF, 5), qUreter = qPal(falaF, 11), qUrina = qPal(falaF, 13);
  const oRim = lerp(f, qRim, qRim + 10, 0, 1) * (1 - lerp(f, qUreter - 6, qUreter, 0, 1));
  const oUreter = lerp(f, qUreter, qUreter + 10, 0, 1) * (1 - lerp(f, qUrina - 4, qUrina + 2, 0, 1));
  const oBexiga = lerp(f, qUrina, qUrina + 10, 0, 1);
  const destaque = oBexiga > 0.5 ? "bexiga" : oUreter > 0.5 ? "ureter" : oRim > 0.5 ? "rim" : null;
  const chamada = lerp(f, qUreter, qUreter + 8, 0, 1);
  const pRim = naTela(ANCORAS.rim, cam, width, height);
  const pUreter = naTela(ANCORAS.ureter(), cam, width, height);
  const pBexiga = naTela([BEXIGA_C[0] + 0.62, BEXIGA_C[1] + 0.25, 0], cam, width, height);
  return (
    <FundoAtlas>
      <MaqueteEm g={g} cam={cam} destaque={destaque} />
      <SombraTopo o={chamada} ate={20} />
      <SombraBase />
      <RotuloFino ponto={pRim} texto="KIDNEY" o={oRim} dx={120} dy={-40} />
      <RotuloFino ponto={pUreter} texto="URETER" o={oUreter} dx={-150} dy={0} />
      <RotuloFino ponto={pBexiga} texto="BLADDER" o={oBexiga} dx={140} dy={-30} />
      <Chamada o={chamada} linhas={[["ureter:", 92, true], ["the urine tube", 80, false]]} topo={130} />
      <MiniCostas o={1} pulsa={pulsa(f)} />
      <Legenda texto={falaF.text} palavras={falaF.words} />
      <Audio src={staticFile("voice/rim/en-v4/formacao.mp3")} />
      <Sequence from={G_FORMA} layout="none"><Audio src={staticFile("sfx/gel.wav")} volume={0.2} /></Sequence>
      <Sequence from={qUreter} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.4} /></Sequence>
    </FundoAtlas>
  );
};

export const BlocoATrava: React.FC = () => {
  const f = useCurrentFrame();
  const g = FORMACAO_FRAMES + f;
  const cam = camEm(g);
  const saiChamada = 1 - lerp(f, 0, 8, 0, 1);
  return (
    <FundoAtlas>
      <MaqueteEm g={g} cam={cam} destaque={null} />
      <SombraTopo o={saiChamada} ate={20} />
      <SombraBase />
      <Chamada o={saiChamada} linhas={[["ureter:", 92, true], ["the urine tube", 80, false]]} topo={130} />
      <MiniCostas o={1} pulsa={pulsa(g)} />
      <Legenda texto={falaT.text} palavras={falaT.words} />
      <Audio src={staticFile("voice/rim/en-v4/trava.mp3")} />
      <Sequence from={G_TRAVA - FORMACAO_FRAMES} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.3} /></Sequence>
      <Sequence from={qPal(falaT, 8)} layout="none"><Audio src={staticFile("sfx/error.wav")} volume={0.12} /></Sequence>
    </FundoAtlas>
  );
};
