// Teste de fala na maca: cada personagem deitado (Pixel fora) fala uma frase com a voz neural e a boca sincronizada pelos tempos de cada palavra.
// Áudio e tempos: node scripts/voice/speech-test.mjs maca → public/voice/fala-teste/maca-<nome>.mp3 + .words.json
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { CameraRig } from "../common/three-helpers";
import { Lights, MINT } from "../cataract/BlockKit";
import type { CastId } from "./Cast3D";
import { camRosto, CenaMaca, encostoPara } from "./CenarioTeste";
import { autoBlink, mouthAt, visemesFromWords, type Morphs, type WordTiming } from "./expressions";
import nico from "../../public/voice/fala-teste/maca-nico.words.json";
import lupa from "../../public/voice/fala-teste/maca-lupa.words.json";
import nena from "../../public/voice/fala-teste/maca-nena.words.json";
import pipo from "../../public/voice/fala-teste/maca-pipo.words.json";
import zeca from "../../public/voice/fala-teste/maca-zeca.words.json";

type Fala = { text: string; duration: number; words: WordTiming[] };
export const FALAS_MACA: { id: CastId; nome: string; dados: Fala; base: Morphs; offsetPiscar: number }[] = [
  { id: "nico_v4", nome: "nico", dados: nico, base: { smile: 0.25 }, offsetPiscar: 7 },
  { id: "lupa_v3", nome: "lupa", dados: lupa, base: { smile: 0.3, browUp: 0.15 }, offsetPiscar: 19 },
  { id: "nena_v4", nome: "nena", dados: nena, base: { smile: 0.3, cheeks: 0.5 }, offsetPiscar: 31 },
  { id: "pipo_v3", nome: "pipo", dados: pipo, base: { smile: 0.2, browUp: 0.3 }, offsetPiscar: 43 },
  { id: "zeca_v3", nome: "zeca", dados: zeca, base: {}, offsetPiscar: 55 }, // o rosto do Zeca já é um sorriso: nada de expressão séria
];
const LEAD = 15;
export const falaMacaFrames = (nome: string, fps = 30) => Math.ceil(((FALAS_MACA.find((f) => f.nome === nome)?.dados.duration ?? 5) + 1) * fps) + LEAD;

export const FalaMaca: React.FC<{ nome?: string }> = ({ nome = "nico" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const f = FALAS_MACA.find((x) => x.nome === nome)!;
  const cues = useMemo(() => visemesFromWords(f.dados.words, fps, LEAD), [f, fps]);
  const morphs: Morphs = { ...f.base };
  for (const [k, v] of Object.entries(mouthAt(frame, cues))) morphs[k] = Math.max(morphs[k] ?? 0, v);
  morphs.blink = autoBlink(frame, fps, f.offsetPiscar);
  const cam = camRosto(f.id, 1.35);
  const t = (frame - LEAD) / fps;
  const cur = f.dados.words.find((w) => t >= w.t && t < w.t + w.d + 0.05);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence from={LEAD}>
        <Audio src={staticFile(`voice/fala-teste/maca-${nome}.mp3`)} />
      </Sequence>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
        <Lights lamp={[2, 5, 2]} />
        <CenaMaca id={f.id} encostoGraus={encostoPara(f.id)} morphs={morphs} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 24, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: "0 2px 8px #0008" }}>
        {nome.toUpperCase()} · fala na maca
      </div>
      <div style={{ position: "absolute", bottom: 20, left: 24, right: 24, padding: "14px 18px", borderRadius: 18, background: "rgba(6,40,44,0.82)", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", lineHeight: 1.25 }}>
        {f.dados.words.map((w, i) => (
          <span key={i} style={{ color: w === cur ? MINT : "rgba(255,255,255,0.55)" }}>
            {w.text}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
