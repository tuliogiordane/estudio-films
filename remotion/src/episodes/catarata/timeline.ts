// Ep. 02 (Reels da catarata): slots from src/reels/narration.json + the TR timeline
// that drives the shared cataract 3D worlds.
import narration from "../../reels/narration.json";
import type { Timeline } from "../../cataract/timeline";
import { blankTimeline, buildReelTimeline, type Narration, type R } from "../../reels/reelsTimeline";

export const tl = buildReelTimeline(narration as Narration);
export const beat = tl.beat;

const s = (id: string, off = 0) => beat(id).start + off;
const e = (id: string, off = 0) => beat(id).end + off;

export const TR: Timeline = (() => {
  const t = blankTimeline();
  const unfoldStart = e("iolIn", 12);
  return {
    ...t,
    atlas1: [s("lens"), e("cataract")] as R,
    settle1: [s("lens"), s("lens", 40)] as R,
    raysCloudy: [s("cloudy", 4), s("cloudy", 90)] as R,
    dropperIn: [s("drops", 4), s("drops", 34)] as R,
    drop: [s("drops", 48), s("drops", 74)] as R,
    dropperOut: [e("drops", -40), e("drops", -12)] as R,
    atlas2: [s("cut", -2), e("answer")] as R,
    settle2: [s("cut"), s("cut", 40)] as R,
    keratomeIn: [s("cut", 40), s("cut", 75)] as R,
    keratomeOut: [s("cut", 90), s("cut", 120)] as R,
    sag: [s("sag", 30), s("gel", 50)] as R,
    gelIn: [s("gel", 10), s("gel", 70)] as R,
    capsuleGlow: [
      [s("capsule"), e("capsule")],
      [s("empty"), e("empty")],
    ] as R[],
    cystotomeIn: [s("rhexis", 2), s("rhexis", 24)] as R,
    rhexis: [s("rhexis", 26), e("rhexis", -22)] as R,
    cystotomeOut: [e("rhexis", -22), e("rhexis")] as R,
    frontView: [s("rhexis"), e("rhexis", 6)] as R,
    cannulaIn: [s("fluid", 2), s("fluid", 22)] as R,
    fluid: [s("fluid", 26), s("fluid", 70)] as R,
    cannulaOut: [s("fluid", 74), s("fluid", 94)] as R,
    probeIn: [s("probe", 20), s("probe", 55)] as R,
    emulsify: [s("probe", 60), e("emulsify", -8)] as R,
    probeOut: [e("emulsify", -8), e("emulsify", 22)] as R,
    injectorIn: [s("iolIn"), s("iolIn", 28)] as R,
    iolTravel: [s("iolIn", 36), unfoldStart] as R,
    iolUnfold: [unfoldStart, unfoldStart + 40] as R,
    injectorOut: [unfoldStart + 30, unfoldStart + 65] as R,
    pulse: [unfoldStart + 40, unfoldStart + 82] as R,
    gelOut: [s("seal", 6), s("seal", 60)] as R,
    seal: [s("seal", 50), s("seal", 100)] as R,
    raysClear: [s("clear", 4), s("clear", 80)] as R,
  };
})();
