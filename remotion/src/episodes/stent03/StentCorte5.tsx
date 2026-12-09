// Ep. 03 (Stent, v3), CORTE 5 = cenas 15 a 19 (remédio e despedida): Lupa e o remédio, Nena aliviada (bookend da capa), aviso, CTA e cartão final.
//   npx remotion render src/index.ts Stent-Corte5 out/stent03/stent-corte5.mp4 --crf 20 --concurrency=2 --timeout=120000
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import falaRemedio from "../../../public/voice/stent/pt-v4/remedio.words.json";
import falaEntendi from "../../../public/voice/stent/pt-v4/entendi.words.json";
import falaAviso from "../../../public/voice/stent/pt-v4/aviso.words.json";
import falaCta from "../../../public/voice/stent/pt-v4/cta.words.json";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, EXPRESSIONS, visemesFromWords, type Morphs } from "../../brand/expressions";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { Rotulo, Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Consultorio, type CamC } from "./Consultorio";
import { AdesivoComprimidos, AdesivoRelogio, FundoCoracao } from "./PopupsCorte";

const FPS = 30;
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const C5_CENA15 = 185;
export const C5_CENA16 = 125;
export const C5_CENA17 = 135;
export const C5_CENA18 = 125;
export const C5_CENA19 = 100;
export const STENT_CORTE5_FRAMES = C5_CENA15 + C5_CENA16 + C5_CENA17 + C5_CENA18 + C5_CENA19;

/** Lupa de frente (sentada no banco, virada para a câmera), Nena na maca ao lado. */
const LUPA_FRENTE = -1.2;
const CAM15A: CamC = { position: [-2.6, 2.3, 4.7], target: [0.7, 1.75, 1.9], fov: 30 };
const CAM15B: CamC = { position: [-2.2, 2.25, 4.1], target: [0.75, 1.85, 1.9], fov: 30 };

const Cena15: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(falaRemedio.words, FPS);
  const k = suave(f, 100, C5_CENA15);
  const cam: CamC = { ...CAM15A, position: mix(CAM15A.position, CAM15B.position, k), target: mix(CAM15A.target, CAM15B.target, k) };
  const lupa = falando({ ...EXPRESSIONS.happy, smile: 0.35, blink: autoBlink(f, FPS, 31) }, f, BOCA);
  const tCartela = Math.round(falaRemedio.words[4].t * FPS) - 6;
  const tRelogio = Math.round(falaRemedio.words[6].t * FPS) - 4;
  return (
    <AbsoluteFill>
      <Consultorio cam={cam} lupaSolta lupaRotY={LUPA_FRENTE} nenaPos={[0.504, 0.245, 0.62]} lupaPos={[0.55, -0.27, 1.6]} lupa={lupa} nena={{ smile: 0.15, browUp: 0.15, blink: autoBlink(f, FPS, 13) }} />
      <AdesivoComprimidos t={f - tCartela} x={300} y={400} />
      <AdesivoRelogio t={f - tRelogio} x={640} y={330} />
      <Rotulo texto={"REMÉDIO CONTRA\nCOÁGULO"} entra={tCartela + 6} ponto={[420, 560]} topo={160} />
      <Audio src={staticFile("voice/stent/pt-v4/remedio.mp3")} />
      <Legenda texto={falaRemedio.text} palavras={falaRemedio.words} />
      <Sequence from={tCartela} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
      <Sequence from={tRelogio} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};

const CAM16: CamC = { position: [-4.6, 3.1, 1.7], target: [0.8, 1.72, 1.2], fov: 34 };
/** Cena 16: mesmo enquadramento da capa. Nena aliviada, anel calmo no pulso, Nico atrás com a mão aberta. */
const Cena16: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(falaEntendi.words, FPS);
  const nena = falando({ browUp: 0.2, smile: 0.7, squint: 0.3, blink: autoBlink(f, FPS, 17) }, f, BOCA);
  const nico: Morphs = { smile: 0.8, browUp: 0.3, blink: autoBlink(f, FPS, 5) };
  return (
    <AbsoluteFill>
      <Consultorio
        cam={CAM16}
        lupaSolta
        lupaRotY={Math.PI}
        nenaPos={[0.504, 0.245, 0.62]}
        lupaPos={[0.55, -0.27, 1.6]}
        nena={nena}
        extra={
          <>
            <Cast3D id="nico_v4" scale={1} position={[1.15, 0, 0.77]} rotY={-1.4} morphs={nico} pose={{ head: [0, -8, 0] }} />
          </>
        }
      />
      <div style={{ position: "absolute", top: 190, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff", fontSize: 92, lineHeight: 1, textTransform: "uppercase", opacity: suave(f, 50, 64), textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        sem abrir <span style={{ color: "#ffd84a" }}>o peito</span>
      </div>
      <Audio src={staticFile("voice/stent/pt-v4/entendi.mp3")} />
      <Legenda texto={falaEntendi.text} palavras={falaEntendi.words} />
      <Sequence from={50} layout="none"><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.04} /></Sequence>
    </AbsoluteFill>
  );
};

const Cena17: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(falaAviso.words, FPS);
  const k = suave(f, 0, C5_CENA17);
  const cam: CamC = { ...CAM15B, position: mix(CAM15B.position, [-2.05, 2.25, 3.85], k) };
  const lupa = falando({ ...EXPRESSIONS.happy, smile: 0.2, blink: autoBlink(f, FPS, 31) }, f, BOCA);
  return (
    <AbsoluteFill>
      <Consultorio cam={cam} lupaSolta lupaRotY={LUPA_FRENTE} nenaPos={[0.504, 0.245, 0.62]} lupaPos={[0.55, -0.27, 1.6]} lupa={lupa} nena={{ smile: 0.3, blink: autoBlink(f, FPS, 13) }} />
      <div style={{ position: "absolute", top: 250, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "#e8f4f2", textShadow: "0 3px 10px rgba(0,0,0,.8)", opacity: suave(f, 6, 20) }}>
        Informativo. Não substitui consulta médica.
      </div>
      <Audio src={staticFile("voice/stent/pt-v4/aviso.mp3")} />
      <Legenda texto={falaAviso.text} palavras={falaAviso.words} />
    </AbsoluteFill>
  );
};

const Cena18: React.FC = () => {
  const f = useCurrentFrame();
  const tCor = Math.round(falaCta.words[falaCta.words.length - 1].t * FPS) - 2;
  const pop = tween(f - tCor, 0, 10, 0, 1, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill>
      <FundoCoracao f={f * 1.6} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop, textShadow: "0 6px 22px rgba(0,0,0,.85)" }}>
        <div style={{ fontSize: 56, color: "#fff" }}>comente</div>
        <div style={{ fontSize: 130, color: "#ffd84a", letterSpacing: -2 }}>coração</div>
      </div>
      <Audio src={staticFile("voice/stent/pt-v4/cta.mp3")} />
      <Legenda texto={falaCta.text} palavras={falaCta.words} />
      <Sequence from={tCor} layout="none"><Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.04} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cena 19: cartão final: STENT digitado, sublinhado ondulado menta, linha branca e linha de marca; fade para o escuro. */
const Cena19: React.FC = () => {
  const f = useCurrentFrame();
  const palavra = "STENT";
  const n = Math.min(palavra.length, Math.max(0, Math.floor((f - 6) / 5) + 1));
  const sub = tween(f, 6 + palavra.length * 5, 6 + palavra.length * 5 + 12, 0, 1);
  const fade = tween(f, C5_CENA19 - 18, C5_CENA19 - 2, 1, 0);
  const onda = "M0 12 Q25 0 50 12 T100 12 T150 12 T200 12 T250 12 T300 12 T350 12 T400 12 T450 12 T500 12";
  return (
    <AbsoluteFill style={{ background: "#0b4a50", alignItems: "center", justifyContent: "center", opacity: fade }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 210, color: "#fff", letterSpacing: 6 }}>{palavra.slice(0, n)}</div>
      <svg width={520} height={30} viewBox="0 0 500 24" style={{ marginTop: -6 }}>
        <path d={onda} fill="none" stroke="#5fe3b5" strokeWidth={9} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - sub)} />
      </svg>
      <div style={{ marginTop: 50, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: "#5fe3b5", opacity: tween(f, 40, 54, 0, 1) }}>Sutura em Pixel</div>
      <Sequence from={6} layout="none"><Audio src={staticFile("voice/stent/pt-v4/marca.mp3")} /></Sequence>
      {[0, 1, 2, 3, 4].map((i) => <Sequence key={i} from={6 + i * 5} layout="none"><Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.02} /></Sequence>)}
      <Sequence from={40} layout="none"><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.05} /></Sequence>
    </AbsoluteFill>
  );
};

export const StentCorte5: React.FC = () => {
  const f = useCurrentFrame();
  const vol = 0.12 * Math.min(1, f / 30) * Math.min(1, (STENT_CORTE5_FRAMES - f) / 60);
  void interpolate;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Series>
        <Series.Sequence durationInFrames={C5_CENA15}><Cena15 /></Series.Sequence>
        <Series.Sequence durationInFrames={C5_CENA16}><Cena16 /></Series.Sequence>
        <Series.Sequence durationInFrames={C5_CENA17}><Cena17 /></Series.Sequence>
        <Series.Sequence durationInFrames={C5_CENA18}><Cena18 /></Series.Sequence>
        <Series.Sequence durationInFrames={C5_CENA19}><Cena19 /></Series.Sequence>
      </Series>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={vol} />
    </AbsoluteFill>
  );
};
