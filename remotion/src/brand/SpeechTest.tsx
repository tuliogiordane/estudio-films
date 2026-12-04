// Teste de fala: Nico (nico_v4) fala uma frase da voz neural com a boca sincronizada pelos tempos de cada palavra.
// Áudio e tempos: node scripts/voice/speech-test.mjs → public/voice/fala-teste/<id>.mp3 + .words.json
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { CAST_SCALE, Cast3D, type CastId } from "./Cast3D";
import { autoBlink, mouthAt, visemesFromWords, type WordTiming } from "./expressions";
import ptWords from "../../public/voice/fala-teste/nico-pt.words.json";
import enWords from "../../public/voice/fala-teste/nico-en.words.json";

export const SPEECH_LEAD = 15; // quadros antes de começar a falar
const DATA = { pt: ptWords, en: enWords } as Record<"pt" | "en", { text: string; duration: number; words: WordTiming[] }>;
export const speechFrames = (lang: "pt" | "en", fps = 30) => Math.ceil((DATA[lang].duration + 1) * fps) + SPEECH_LEAD;

export const SpeechTest: React.FC<{ lang: "pt" | "en"; id?: CastId; headY?: number }> = ({ lang, id = "nico_v4", headY = 1.6 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const d = DATA[lang];
  const cues = useMemo(() => visemesFromWords(d.words, fps, SPEECH_LEAD), [d, fps]);
  const mouth = mouthAt(frame, cues);
  const y = headY * CAST_SCALE;
  // leve balanço de cabeça enquanto fala (vida), sem exagero
  const talk = frame > SPEECH_LEAD && frame < SPEECH_LEAD + d.duration * fps ? 1 : 0;
  const nod = Math.sin(frame / 7) * 2.5 * talk;
  const tilt = Math.sin(frame / 11) * 2 * talk;
  const tSec = (frame - SPEECH_LEAD) / fps;
  const cur = d.words.find((w) => tSec >= w.t && tSec < w.t + w.d + 0.05);
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      <Sequence from={SPEECH_LEAD}>
        <Audio src={staticFile(`voice/fala-teste/nico-${lang}.mp3`)} />
      </Sequence>
      <ThreeCanvas width={width} height={height}>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0, y - 0.05, -2.3]} target={[0, y - 0.22, 0]} fov={30} />
        <Lights lamp={[0.4, y + 2.4, -3.4]} />
        <Cast3D id={id} pose={{ head: [nod, tilt, 0], neck: [nod * 0.4, 0, 0] }} morphs={{ ...mouth, smile: 0.25, blink: autoBlink(frame, fps, 7) }} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: "#fff" }}>
        Teste de fala · {lang.toUpperCase()}
      </div>
      <div style={{ position: "absolute", bottom: 90, left: 50, right: 50, padding: "22px 26px", borderRadius: 24, background: "rgba(6,40,44,0.82)", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 50, color: "#fff", lineHeight: 1.25 }}>
        {d.words.map((w, i) => (
          <span key={i} style={{ color: w === cur ? MINT : "rgba(255,255,255,0.55)" }}>
            {w.text}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
