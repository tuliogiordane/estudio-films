// Ep. 08 (pedra no rim), BLOCO B · cena 7 (beat silencio), fim da parte na casa da Lupa.
//   "Já outras são tão pequenas que nem doem, e só aparecem num exame."
//   PD do rim de PERFIL, ~50 mm, ESTÁTICO e reto (contraste com o holandês): a urina corre livre e uma pedrinha fica quieta num
//   cálice. O HUD perde os picos e vira a reta menta calma ("nem doem"). No "aparecem" a tela de exame salta no canto superior
//   direito e acende (círculo na pedrinha). Depois da fala, a tela CRESCE até encher o quadro, centrada na pedrinha: é o match
//   cut para o consultório (a cena 8 começa exatamente nesse quadro).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/rim/en-v4/silencio.words.json";
import { Legenda } from "../catarata05/Legendas";
import { duracao, EXAME_FOCO, lerp, qw, Sfx, SombraBase, TelaExame, VOZ } from "./BlocoBComum";
import { CamProps, FundoAtlas, LuzesAtlas, pop, type Cam, type V3 } from "./comum";
import { HudOndas } from "./HudOndas";
import { Maquete, RIM_C } from "./Maquete";
import { PedraCristal } from "./Pedra";

/** +0,45 s de imagem depois da fala: a tela de exame cresce até encher o quadro (virada casa → consultório). */
export const B_SILENCIO_FRAMES = duracao(fala, 0.45);
export const T_SIL = {
  pequenas: qw(fala, 3),
  nem: qw(fala, 5),
  aparecem: qw(fala, 11),
  cresce: Math.round((fala.duration + 0.05) * 30),
};
/** Tela de exame: popup no canto e, no fim, cheia (centrada na pedrinha). Exportado para a cena 8 começar igual. */
export const EXAME_POPUP = { cx: 880, cy: 470, w: 300 };
export const EXAME_CHEIO = { w: 4300 };
export const exameCheio = () => ({ cx: 540 - EXAME_FOCO.dx * EXAME_CHEIO.w, cy: 960 - EXAME_FOCO.dy * EXAME_CHEIO.w, w: EXAME_CHEIO.w });

/** Pedrinha quieta no cálice de baixo do rim (um pouco maior que as `pedrinhasRim`, para ler no celular). */
export const PEDRINHA_RIM: V3 = [0.44, 2.02, 0.06];

export const camSilencio = (): Cam => {
  const alvo: V3 = [RIM_C[0] + 0.02, RIM_C[1] - 0.05, 0];
  const dist = 10.5;
  return { position: [alvo[0] + dist * 0.36, alvo[1] + 0.15, alvo[2] + dist * 0.93], target: alvo, fov: 30 };
};

export const BSilencio: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camSilencio();
  const reta = lerp(f, T_SIL.pequenas + 4, T_SIL.nem + 18, 0, 1);
  // tela de exame: salta no "aparecem", acende, e no fim cresce (zoom em escala logarítmica, acelerando)
  const tE = f - T_SIL.aparecem;
  const cresce = interpolate(f, [T_SIL.cresce, B_SILENCIO_FRAMES - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const cheio = exameCheio();
  const w = EXAME_POPUP.w * Math.pow(cheio.w / EXAME_POPUP.w, cresce);
  const cx = EXAME_POPUP.cx + (cheio.cx - EXAME_POPUP.cx) * cresce;
  const cy = EXAME_POPUP.cy + (cheio.cy - EXAME_POPUP.cy) * cresce;
  const some = 1 - lerp(f, T_SIL.cresce, T_SIL.cresce + 8, 0, 1);
  return (
    <FundoAtlas cy="50%">
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...cam} />
        <LuzesAtlas />
        <Maquete avanco={0.6 + (0.2 * f) / 30} travaEm={null} pedraNasce={0} />
        <PedraCristal pos={PEDRINHA_RIM} raio={0.105} semente={31} />
      </ThreeCanvas>
      <SombraBase topo={0.4} />
      <div style={{ opacity: some }}>
        <HudOndas t={40} x={60} y={330} w={620} desenho={1} reta={reta} />
      </div>
      {tE >= 0 ? (
        <div style={{ transform: `scale(${cresce > 0 ? 1 : pop(tE, 12, 1.8)})`, transformOrigin: `${EXAME_POPUP.cx}px ${EXAME_POPUP.cy}px`, position: "absolute", inset: 0 }}>
          <TelaExame cx={cx} cy={cy} w={w} acende={lerp(f, T_SIL.aparecem + 6, T_SIL.aparecem + 22, 0, 1)} moldura={1 - lerp(f, T_SIL.cresce, T_SIL.cresce + 6, 0, 1)} giro={2 * (1 - cresce)} />
        </div>
      ) : null}
      {legenda ? <div style={{ opacity: some }}><Legenda texto={fala.text} palavras={fala.words} /></div> : null}
      <Audio src={staticFile(VOZ("silencio"))} />
      <Sfx de={60} som="chime" vol={0.2} />
      <Sfx de={T_SIL.aparecem} som="pop" vol={0.25} />
      <Sfx de={T_SIL.cresce} som="identidade/zoom-entra" vol={0.3} />
    </FundoAtlas>
  );
};
