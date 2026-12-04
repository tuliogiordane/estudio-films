// Ep. 03 — Stent (YouTube Shorts). Script: episodes/03-stent/02-roteiro.json.
// Artery scenes (artery-plaque, balloon-stent) are modelled in ArteryWorld.tsx, the
// catheter-wrist scene (wrist, travel) in ArmWorld.tsx; both are driven by story.ts.
// The clinic scenes reuse ClinicWorld. Decisions: episodes/03-stent/05-modelos.md.
import React from "react";
import { useCurrentFrame } from "remotion";
import roteiro from "../../../episodes/03-stent/02-roteiro.json";
import { LensWipe } from "../../brand/LensWipe";
import { keyV3, type V3 } from "../../common/anim";
import { ClinicWorld } from "../../cataract/ClinicWorld";
import { TLProvider } from "../../cataract/tl";
import { drift, Hit, PlaceholderScene, Segment, segmentsOf, type Seg } from "../../reels/reelsKit";
import { blankTimeline, buildReelTimeline, W, type Lang, type Narration } from "../../reels/reelsTimeline";
import type { EpisodeDef } from "../types";
import { ArmWorld } from "./ArmWorld";
import { ArteryWorld } from "./ArteryWorld";
import { BodyMap, HealthNotice, MedidorFluxo, StentPill } from "./overlays";
import { makeStory } from "./story";

export const tl = buildReelTimeline(roteiro as Narration);
const beat = tl.beat;
const SEGMENTS = segmentsOf(tl);
const story = makeStory(tl);
// The clinic worlds read the cataract timeline; with every event off they stay still.
const TL_OFF = blankTimeline();

// Callouts in the new scenes sit at fixed px (Direção 2, dúvida 7). The modelling frames
// each object in the band y 650–1150, under the callout and above the captions (1240).
const CALLOUT_TOP: Record<string, number> = {
  wall: 520,
  lupa: 560,
  wrist: 620,
  balloon: 540,
  stent: 540,
};
// COÁGULO appears with the clot (inner shot), not when the Lupa walks in.
const CALLOUT_DELAY: Record<string, number> = { lupa: 68 };

/** wall → narrow → lupa: plaque grows, flow drops; the Lupa's lens wipes into the inner shot. */
const ArteryPlaque: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const [w0, w1] = story.WIPE;
  const glass = story.glassOnScreen(w0);
  return (
    <Segment seg={seg}>
      {f < w1 ? <ArteryWorld {...story.arteryA(f, false)} /> : null}
      {f >= w0 ? (
        <LensWipe progress={(f - w0) / (w1 - w0)} x={glass.x} y={glass.y} size={glass.size}>
          <ArteryWorld {...story.arteryA(f, true)} />
        </LensWipe>
      ) : null}
    </Segment>
  );
};

// meds: medium with Nico on the right (StentPill on the left), then a close-up on his face
// at "Não pare sozinho" (cortesInternos 2.5 s).
const MEDS_CUT = beat("meds").start + 75;
const medsWide = (f: number) => ({ position: keyV3(f, [[beat("meds").start, [0.85, 1.72, -3.75]], [MEDS_CUT, [0.8, 1.72, -3.55]]]), target: [0.24, 1.5, 0] as V3, fov: 40 });
const medsClose = (f: number) => ({ position: keyV3(f, [[MEDS_CUT, [0.3, 1.8, -2.0]], [beat("meds").end, [0.25, 1.8, -1.8]]]), target: [0.04, 1.75, 0] as V3, fov: 36 });

const SceneFor: React.FC<{ seg: Seg }> = ({ seg }) => {
  const frame = useCurrentFrame();
  switch (seg.scene) {
    // Nico in shock, clear eyes (part="recovery" without the shield = no cataract haze).
    case "react":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={0} mouth="open" highlight={0} cam={drift(seg, [0.3, 1.82, -2.3], [0.2, 1.82, -1.8], [0.04, 1.74, 0], 38, 36)} />
        </Segment>
      );
    case "artery-plaque":
      // two runs: wall/narrow/lupa, and the restenosis beat (but) with the stent in place
      return seg.beats.includes("wall") ? (
        <ArteryPlaque seg={seg} />
      ) : (
        <Segment seg={seg}>
          <ArteryWorld {...story.arteryC(frame)} />
        </Segment>
      );
    case "balloon-stent":
      return (
        <Segment seg={seg}>
          <ArteryWorld {...story.arteryB(frame)} />
        </Segment>
      );
    case "catheter-wrist":
      return (
        <Segment seg={seg}>
          <ArmWorld {...story.arm(frame)} />
        </Segment>
      );
    case "clinic-meds":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={0} highlight={0} cam={frame < MEDS_CUT ? medsWide : medsClose} />
        </Segment>
      );
    case "clinic-cta":
      return (
        <Segment seg={seg}>
          <ClinicWorld part="recovery" shield={0} mouth={frame < beat("share").start ? "open" : "smile"} cam={drift(seg, [0.5, 1.8, -3.0], [0.32, 1.8, -2.3], [0.04, 1.66, 0], 40, 38)} />
        </Segment>
      );
    default:
      return <PlaceholderScene seg={seg} />;
  }
};

const Scenes: React.FC = () => (
  <TLProvider value={TL_OFF}>
    {SEGMENTS.map((seg) => (
      <SceneFor key={seg.start} seg={seg} />
    ))}
  </TLProvider>
);

const Overlays: React.FC<{ lang: Lang }> = ({ lang }) => (
  <>
    <MedidorFluxo lang={lang} tl={tl} level={story.level} />
    <BodyMap tl={tl} route={story.route} />
    <StentPill tl={tl} beatId="meds" at={30} />
    <HealthNotice lang={lang} tl={tl} beatId="share" />
  </>
);

/**
 * Sound hits from the `sfx` field of each beat in 04-decupagem.json. The shell already
 * plays the whoosh of every scene change and the pop of every callout.
 */
const SFX: [beat: string, at: number, name: string, volume: number][] = [
  ["hook", 20, "beep", 0.25],
  ["wall", 40, "gel", 0.3],
  ["wall", 78, "tick", 0.3], // punch-in cut
  ["narrow", 20, "shimmer-dull", 0.4],
  ["lupa", 40, "shimmer", 0.4],
  ["lupa", 50, "whoosh-low", 0.4],
  ["lupa", 95, "error", 0.4],
  ["wrist", 80, "tap", 0.4],
  ["travel", 10, "whoosh-low", 0.3],
  ["travel", 50, "tick", 0.25],
  ["travel", 140, "ding", 0.45],
  ["balloon", 40, "unfold", 0.5],
  ["balloon", 90, "chime", 0.5],
  ["stent", 50, "shimmer", 0.45],
  ["but", 60, "shimmer-dull", 0.35],
  ["but", 72, "tick", 0.3], // cut into the mesh
  ["meds", 30, "tap", 0.35],
  ["comment", 60, "ding", 0.35],
  ["share", 10, "shimmer", 0.35],
];
const Sfx: React.FC = () => (
  <>
    {SFX.map(([id, at, name, volume]) => (
      <Hit key={`${id}-${at}-${name}`} at={beat(id).start + at} name={name} volume={volume} dur={name === "chime" ? 70 : name === "gel" ? 80 : 45} />
    ))}
  </>
);

export const stent: EpisodeDef = {
  id: "stent",
  tl,
  voiceDir: "voice/stent",
  endCardWord: { pt: "STENT", en: "STENT" },
  Scenes,
  Overlays,
  Sfx,
  whooshFor: (_scene, beatId) => (beatId === "but" ? "whoosh-low" : "whoosh"),
  calloutDelay: (b) => CALLOUT_DELAY[b.id] ?? null,
  calloutPosition: (b) => (CALLOUT_TOP[b.id] !== undefined ? { left: W / 2, top: CALLOUT_TOP[b.id] } : null),
};
