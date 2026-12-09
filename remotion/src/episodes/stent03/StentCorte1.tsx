// Ep. 03 (Stent, v3), CORTE 1 = cenas 1 a 3 do plano 04c: consultório (Nena paciente, Lupa segurando o braço e a lupa), lupa sobre o peito,
// Nena surpresa com o Nico ao fundo. Voz v4 já gerada (hook, lupa, nena-reage), legenda palavra a palavra, trilha A e efeitos de identidade.
//   npx remotion render src/index.ts Stent-Corte1 out/stent03/stent-corte1.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import falaHook from "../../../public/voice/stent/pt-v4/hook.words.json";
import falaLupa from "../../../public/voice/stent/pt-v4/lupa.words.json";
import falaNena from "../../../public/voice/stent/pt-v4/nena-reage.words.json";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Sombra, SOMBRA_CAPA } from "../catarata05/Capa";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Consultorio, MACA_SALA, NENA_MAO_ESTENDIDA, type CamC } from "./Consultorio";

const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const C1_CENA1 = 140;
export const C1_CENA2 = 118;
export const C1_CENA3 = 180;
export const STENT_CORTE1_FRAMES = C1_CENA1 + C1_CENA2 + C1_CENA3;

/** Anel menta no pulso da Nena (marca do "fio do pulso", ponto da pergunta). */
const AnelPulso: React.FC<{ f: number }> = ({ f }) => {
  const k = 1 + 0.06 * Math.sin((f / FPS) * Math.PI * 2 * 1.1);
  return (
    <mesh position={[0.404, 1.245, 0.8]} scale={k}>
      <torusGeometry args={[0.055, 0.0085, 16, 48]} />
      <meshStandardMaterial color="#5fe3b5" emissive="#5fe3b5" emissiveIntensity={0.9} />
    </mesh>
  );
};

const CAM1: CamC = { position: [-4.6, 3.1, 1.7], target: [0.8, 1.72, 1.2], fov: 34 };
const CAM2: CamC = { position: [-5.7, 3.2, 1.8], target: [0.8, 1.72, 1.15], fov: 34 };
const ALVO3: V = [0.83, 2.12, 0.7];
const CAM3: CamC = { position: [ALVO3[0] - 1.96, ALVO3[1] + 0.12, ALVO3[2] + 2.64], target: ALVO3, fov: 34 };

/** Cena 1 (gancho): PM de perfil, nível do olhar, dolly in de 5%; quadro 0 = capa. */
export const Cena1: React.FC = () => {
  const f = useCurrentFrame();
  const p = suave(f, 0, C1_CENA1);
  const cam: CamC = { ...CAM1, position: mix(CAM1.position, CAM1.target, 0.05 * p) };
  const apaga = 1 - tween(f, C1_CENA1 - 14, C1_CENA1 - 2, 0, 1);
  return (
    <AbsoluteFill>
      <Consultorio cam={cam} nena={{ browUp: 0.45, wide: 0.25, smile: 0.15, blink: autoBlink(f, FPS, 17) }} extra={<AnelPulso f={f} />} />
      <Sombra css={SOMBRA_CAPA} />
      <div style={{ position: "absolute", top: 150, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", lineHeight: 0.98, textTransform: "uppercase", opacity: apaga, textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        <div style={{ fontSize: 70 }}>desentupir uma artéria do coração</div>
        <div style={{ fontSize: 150, color: "#ffd84a", letterSpacing: -3 }}>pelo pulso?</div>
      </div>
      <Audio src={staticFile("voice/stent/pt-v4/hook.mp3")} />
      {f > 0 ? <Legenda texto={falaHook.text} palavras={falaHook.words} /> : null}
      <Sequence from={3} layout="none"><Audio src={staticFile("sfx/identidade/zoom-sai.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cena 2: PC (two-shot) estático; a Lupa solta o pulso e leva a lupa ao peito da Nena (onde está o coração). */
export const Cena2: React.FC = () => {
  const f = useCurrentFrame();
  const k = suave(f, 6, 46);
  const solta = suave(f, 0, 18);
  const aj = {
    torcao: -0.8,
    centro: mix([0.62, 1.36, 0.88], [0.5, 1.22, 0.7], k),
    esq: mix([0.146, 1.515, 0.44], [0.1, 0.9, 0.34], solta),
  };
  const mao = mix(NENA_MAO_ESTENDIDA, [-0.1, 0.78, 0.12], solta);
  return (
    <AbsoluteFill>
      <Consultorio cam={CAM2} aj={aj} nenaMao={mao} nena={{ browUp: 0.25, smile: 0.3, blink: autoBlink(f, FPS, 9) }} />
      <Audio src={staticFile("voice/stent/pt-v4/lupa.mp3")} />
      <Legenda texto={falaLupa.text} palavras={falaLupa.words} />
      <Sequence from={4} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.04} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cena 3: PP da Nena (nível do olhar, estático); mão no peito; Nico ao fundo reage com a boca aberta. */
export const Cena3: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(falaNena.words, FPS);
  const susto = 1 - suave(f, 45, 75);
  const base: Morphs = { browUp: 0.4 + 0.6 * susto, wide: 0.7 * susto, smile: 0.5 * (1 - susto), blink: autoBlink(f, FPS, 21) };
  const peito = suave(f, 50, 80);
  const mao = mix(NENA_MAO_ESTENDIDA, [-0.06, 0.9, 0.16], suave(f, 0, 14) * (1 - 0) );
  void peito;
  const nico: Morphs = { open: 0.45 * susto, browUp: 0.8 * susto, wide: 0.6 * susto, smile: 0.7 * (1 - susto), blink: autoBlink(f, FPS, 3) };
  return (
    <AbsoluteFill>
      <Consultorio
        cam={CAM3}
        nenaRotY={-0.5}
        nenaMao={mao}
        aj={{ torcao: -0.8, centro: [0.62, 0.98, 1.0], esq: [0.1, 0.9, 0.34] }}
        nena={falando(base, f, BOCA)}
        extra={<Cast3D id="nico_v4" scale={1} position={[1.02, 0, 0.42]} rotY={-0.93} morphs={nico} pose={{ head: [4, 0, 0] }} />}
      />
      <Audio src={staticFile("voice/stent/pt-v4/nena-reage.mp3")} />
      <Legenda texto={falaNena.text} palavras={falaNena.words} />
    </AbsoluteFill>
  );
};

export const StentCorte1: React.FC = () => {
  const f = useCurrentFrame();
  const vol = 0.12 * Math.min(1, f / 45) * Math.min(1, (STENT_CORTE1_FRAMES - f) / 60);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Series>
        <Series.Sequence durationInFrames={C1_CENA1}><Cena1 /></Series.Sequence>
        <Series.Sequence durationInFrames={C1_CENA2}><Cena2 /></Series.Sequence>
        <Series.Sequence durationInFrames={C1_CENA3}><Cena3 /></Series.Sequence>
      </Series>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} />
    </AbsoluteFill>
  );
};
void MACA_SALA;
