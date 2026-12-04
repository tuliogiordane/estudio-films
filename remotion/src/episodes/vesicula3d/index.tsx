// Ep. 04 v2 — Vesícula with the 3D cast (Blender GLBs, src/brand/Cast3D.tsx). Same script, timeline, voice,
// SFX and captions as v1 (../vesicula). Re-staged: belly scenes (BellyWorld3D: translucent 3D Nico + organs.glb
// + gas tent), Nico's scenes (NicoWorld3D) and the Lupa (Cast3D "lupa"). The close-up anatomy
// (../vesicula/GallbladderWorld.tsx) is reused unchanged. Notes: episodes/04-vesicula/08-v2-3d.md.
import React from "react";
import { useCurrentFrame } from "remotion";
import roteiro from "../../../episodes/04-vesicula/02-roteiro.json";
import { LensWipe } from "../../brand/LensWipe";
import { Hit, PlaceholderScene, Segment, segmentsOf, type Seg } from "../../reels/reelsKit";
import { buildReelTimeline, W, type Lang, type Narration } from "../../reels/reelsTimeline";
import type { EpisodeDef } from "../types";
import { GallbladderWorld } from "../vesicula/GallbladderWorld";
import { BellyWorld3D as BellyWorld } from "./BellyWorld3D";
import { NicoWorld3D as NicoWorld } from "./NicoWorld3D";
import { BodyMapAbdomen, CartaoBloco, GradeMil, PulseGlow, ReverseSweep, SendIcon, StructureLabels } from "./overlays";
import { makeStory3D } from "./story3d";

export const tl = buildReelTimeline(roteiro as Narration);
const SEGMENTS = segmentsOf(tl);
const story = makeStory3D(tl);

// Callout delays (frames after the beat start), from 04-decupagem.json. The subject band is y 560–1150.
// Callout top per beat (px). Default 400 (2 lines end at ~560, the top of the subject band).
const CALLOUT_TOP: Record<string, number> = { hook: 150, gas: 150, shoulder: 120 };
const CALLOUT_DELAY: Record<string, number> = { stones: 63, treatment: 138, gas: 55, lupa: 50, clip: 14, risk: 50, shoulder: 50, comment: 10 };

/** lupa: the Lupa walks in beside the torso, then her lens wipes into the window of the two structures. */
const LupaWindow: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const [w0, w1] = story.WIPE;
  const g = story.glassOnScreen();
  return (
    <Segment seg={seg}>
      {f < w1 ? <BellyWorld {...story.lupaOuter(f)} /> : null}
      {f >= w0 ? (
        <LensWipe progress={(f - w0) / (w1 - w0)} x={g.x} y={g.y} size={g.size}>
          <GallbladderWorld {...story.tubesLupa(f)} />
        </LensWipe>
      ) : null}
    </Segment>
  );
};

const SceneFor: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  switch (seg.scene) {
    case "belly-holes":
      return (
        <Segment seg={seg}>
          <BellyWorld {...story.hookBelly(f)} />
        </Segment>
      );
    case "pear-stalk-cut":
      return (
        <Segment seg={seg}>
          {f < story.beats.pain.start ? (
            <GallbladderWorld {...story.stonesGB(f)} />
          ) : f < story.PAIN_NICO ? (
            <GallbladderWorld {...story.painGB(f)} />
          ) : (
            <NicoWorld {...story.painNico(f)} />
          )}
        </Segment>
      );
    case "belly-gas-tent":
      return (
        <Segment seg={seg}>
          <BellyWorld {...(f < story.beats.gas.start ? story.treatBelly(f) : story.gasBelly(f))} />
        </Segment>
      );
    case "two-tubes-window":
      return seg.beats.includes("lupa") ? (
        <LupaWindow seg={seg} />
      ) : (
        <Segment seg={seg}>
          <GallbladderWorld {...story.tubesRisk(f)} />
        </Segment>
      );
    case "clip-lift-out":
      return (
        <Segment seg={seg}>
          <GallbladderWorld {...story.tubesClip(f)} />
        </Segment>
      );
    case "gas-shoulder":
      return (
        <Segment seg={seg}>
          <NicoWorld {...story.shoulderNico(f)} />
        </Segment>
      );
    case "consult-note":
      return (
        <Segment seg={seg}>
          <NicoWorld {...story.consultNico(f)} />
        </Segment>
      );
    default:
      return <PlaceholderScene seg={seg} />;
  }
};

const Scenes: React.FC = () => (
  <>
    {SEGMENTS.map((seg) => (
      <SceneFor key={seg.start} seg={seg} />
    ))}
  </>
);

const Overlays: React.FC<{ lang: Lang }> = ({ lang }) => (
  <>
    <BodyMapAbdomen tl={tl} story={story} />
    <PulseGlow story={story} />
    <StructureLabels lang={lang} story={story} />
    <ReverseSweep tl={tl} />
    <GradeMil tl={tl} />
    <CartaoBloco lang={lang} tl={tl} story={story} />
    <SendIcon story={story} />
  </>
);

/**
 * Sound hits from the `sfx` field of each beat in 04-decupagem.json (the shell already plays the
 * whoosh of every scene change and the pop of every callout). No cutting sound anywhere; the chime
 * is the single light pulse; 'phaco' and 'drip' are not used. Gas = 'whoosh-low' (no new sound).
 */
const SFX: [beat: string, at: number, name: string, volume: number][] = [
  ["hook", 14, "tick", 0.2], // incision line drawn (a line, not a cut)
  ["hook", 42, "tick", 0.2], // ports light up
  ["hook", 69, "tick", 0.2], // push-in on "furinhos"
  ["stones", 20, "gel", 0.25], // bile rising
  ["stones", 70, "tap", 0.3],
  ["stones", 72, "tick", 0.2], // cut to the inside
  ["stones", 82, "tap", 0.28],
  ["stones", 94, "tap", 0.26],
  ["stones", 108, "tap", 0.24],
  ["stones", 118, "tap", 0.2],
  ["pain", 22, "tap", 0.3], // stone lodges in the neck
  ["pain", 42, "tick", 0.25], // cut to Nico
  ["pain", 44, "shimmer-dull", 0.3],
  ["treatment", 63, "tick", 0.25],
  ["treatment", 138, "tick", 0.25],
  ["gas", 10, "shimmer", 0.3],
  ["gas", 14, "whoosh-low", 0.22], // CO2 (decision: no new 'hiss')
  ["gas", 60, "unfold", 0.35], // the tent rises
  ["gas", 132, "tap", 0.3], // camera enters the port
  ["gas", 148, "tick", 0.2], // lilac points (As Mãos)
  ["lupa", 16, "shimmer", 0.4], // lens wipe
  ["lupa", 30, "whoosh-low", 0.3], // dive in
  ["lupa", 40, "tap", 0.3], // grasper takes the fundus
  ["lupa", 62, "tick", 0.25], // cystic duct
  ["lupa", 76, "tick", 0.25], // cystic artery
  ["lupa", 126, "chime", 0.5], // THE single light pulse
  ["clip", 24, "tick", 0.45], // soft click per clip
  ["clip", 32, "tick", 0.4],
  ["clip", 51, "tick", 0.45],
  ["clip", 59, "tick", 0.4],
  ["clip", 112, "whoosh-low", 0.25], // out through the port
  ["risk", 62, "error", 0.3], // ghost clip stops short of the bile duct
  ["risk", 110, "tick", 0.2], // 3 blocks of 1,000
  ["shoulder", 81, "tick", 0.25],
  ["shoulder", 90, "shimmer-dull", 0.3],
  ["shoulder", 108, "shimmer", 0.25], // nerve line (steady)
  ["comment", 102, "tick", 0.25],
  ["comment", 127, "tick", 0.25],
  ["comment", 207, "ding", 0.3], // BILE
  ["share", 20, "shimmer", 0.3], // send icon
  ["share", 66, "tick", 0.25],
  ["share", 100, "tap", 0.3], // card turns to the notice
];
const Sfx: React.FC = () => (
  <>
    {SFX.map(([id, at, name, volume]) => (
      <Hit key={`${id}-${at}-${name}`} at={tl.beat(id).start + at} name={name} volume={volume} dur={name === "chime" ? 70 : name === "gel" ? 80 : 45} />
    ))}
  </>
);

export const vesicula3d: EpisodeDef = {
  id: "vesicula3d",
  tl,
  voiceDir: "voice/vesicula",
  endCardWord: { pt: "VESÍCULA", en: "GALLBLADDER" },
  Scenes,
  Overlays,
  Sfx,
  // lupa: the belly continues and the Lupa walks in (soft); clip and risk stay on the same pedicle.
  whooshFor: (_scene, beatId) => (beatId === "lupa" || beatId === "clip" || beatId === "risk" ? "whoosh-low" : "whoosh"),
  calloutDelay: (b) => CALLOUT_DELAY[b.id] ?? null,
  // Centred, top 400 for every beat: multi-word callouts wrap to 2 lines in the shell (box limited to
  // the right half of the frame), so they end at ~560, just above the subject band.
  calloutPosition: (b) => ({ left: W / 2, top: CALLOUT_TOP[b.id] ?? 400 }),
};
