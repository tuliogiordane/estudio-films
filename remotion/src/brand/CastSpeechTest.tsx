// Teste de fala do elenco todo: grade 3×2, cada personagem fala a sua frase (voz neural de TESTE) em sequência,
// com a boca sincronizada pelos tempos de cada palavra. Áudio/tempos: node scripts/voice/speech-test.mjs elenco
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Lights, MINT, TEAL_BG } from "../cataract/BlockKit";
import { CAST_SCALE, Cast3D, type CastId } from "./Cast3D";
import { autoBlink, mouthAt, visemesFromWords, type Morphs, type WordTiming } from "./expressions";
import nico from "../../public/voice/fala-teste/elenco-nico.words.json";
import lupa from "../../public/voice/fala-teste/elenco-lupa.words.json";
import nena from "../../public/voice/fala-teste/elenco-nena.words.json";
import pipo from "../../public/voice/fala-teste/elenco-pipo.words.json";
import zeca from "../../public/voice/fala-teste/elenco-zeca.words.json";
import pixel from "../../public/voice/fala-teste/elenco-pixel.words.json";

type Line = { text: string; duration: number; words: WordTiming[] };
type Who = { key: string; id: CastId; name: string; line: Line; headY: number; headZ?: number; dist: number; base: Morphs };

/** Ordem de fala. `base` = expressão leve que cada um mantém enquanto fala. */
const CAST: Who[] = [
  { key: "nico", id: "nico_v4", name: "NICO", line: nico as Line, headY: 1.62, dist: 1.75, base: { smile: 0.25 } },
  { key: "lupa", id: "lupa_v3", name: "LUPA", line: lupa as Line, headY: 1.6, dist: 1.85, base: { smile: 0.3, browUp: 0.15 } },
  { key: "nena", id: "nena_v4", name: "VÓ NENA", line: nena as Line, headY: 1.22, dist: 1.75, base: { smile: 0.4, cheeks: 0.3, squint: 0.15 } },
  { key: "pipo", id: "pipo_v3", name: "PIPO", line: pipo as Line, headY: 1.02, dist: 1.75, base: { smile: 0.3, browUp: 0.45, wide: 0.2 } },
  { key: "zeca", id: "zeca_v3", name: "ZECA", line: zeca as Line, headY: 1.74, dist: 1.85, base: {} },
  { key: "pixel", id: "pixel_v2", name: "PIXEL", line: pixel as Line, headY: 0.52, headZ: 0.2, dist: 1.7, base: { browUp: 0.3 } },
];
const LEAD = 15;
const GAP = 12;
const starts = (() => {
  let f = LEAD;
  return CAST.map((c) => {
    const s = f;
    f += Math.ceil(c.line.duration * 30) + GAP;
    return s;
  });
})();
export const CAST_SPEECH_FRAMES = starts[starts.length - 1] + Math.ceil(CAST[CAST.length - 1].line.duration * 30) + 30;

const Cell: React.FC<{ c: Who; start: number; w: number; h: number; idx: number }> = ({ c, start, w, h, idx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = useMemo(() => visemesFromWords(c.line.words, fps, start), [c, fps, start]);
  const end = start + c.line.duration * fps;
  const talking = frame >= start && frame < end;
  const mouth = mouthAt(frame, cues);
  const nod = talking ? Math.sin((frame - start) / 6) * 3 : 0;
  const tilt = talking ? Math.sin((frame - start) / 10) * 2.5 : 0;
  const y = c.headY * CAST_SCALE;
  const z = -(c.headZ ?? 0) * CAST_SCALE;
  const tSec = (frame - start) / fps;
  const cur = talking ? c.line.words.find((w) => tSec >= w.t && tSec < w.t + w.d + 0.05) : undefined;
  return (
    <div style={{ position: "absolute", left: (idx % 3) * w, top: Math.floor(idx / 3) * h, width: w, height: h, outline: talking ? `5px solid ${MINT}` : "1px solid rgba(95,227,181,0.25)", outlineOffset: -5 }}>
      <ThreeCanvas width={w} height={h}>
        <color attach="background" args={[TEAL_BG]} />
        <CameraRig position={[0, y + 0.05, z - c.dist]} target={[0, y - 0.08, z]} fov={30} />
        <Lights lamp={[0.4, y + 2.4, z - 3.4]} />
        <Cast3D id={c.id} pose={{ head: [nod, tilt, 0] }} morphs={{ ...c.base, ...mouth, blink: autoBlink(frame, fps, idx * 17) }} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 18, top: 12, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: talking ? MINT : "#fff" }}>{c.name}</div>
      {talking ? (
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, padding: "10px 14px", borderRadius: 14, background: "rgba(6,40,44,0.85)", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#fff", lineHeight: 1.25 }}>
          {c.line.words.map((wd, i) => (
            <span key={i} style={{ color: wd === cur ? MINT : "rgba(255,255,255,0.6)" }}>
              {wd.text}{" "}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const CastSpeechTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  const w = Math.floor(width / 3);
  const h = Math.floor(height / 2);
  return (
    <AbsoluteFill style={{ background: TEAL_BG }}>
      {CAST.map((c, i) => (
        <Sequence key={`a${c.key}`} from={starts[i]} layout="none">
          <Audio src={staticFile(`voice/fala-teste/elenco-${c.key}.mp3`)} />
        </Sequence>
      ))}
      {CAST.map((c, i) => (
        <Cell key={c.key} c={c} start={starts[i]} w={w} h={h} idx={i} />
      ))}
    </AbsoluteFill>
  );
};
