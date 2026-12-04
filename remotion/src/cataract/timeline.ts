// Frame timeline for the full cataract episode (30 fps, 4500 frames = 2 min 30 s).
// Every scene, caption, label and sound reads its timing from here.
import type { CaptionId, LabelKey } from "./text";

export const FPS = 30;
export const DURATION = 4500;
export const WIDTH = 1920;
export const HEIGHT = 1080;

type R = readonly [number, number];

export const T = {
  question: [6, 112] as R,

  // Block world 1: the clinic (blurry point of view → patient → push into the eye)
  intro: [0, 680] as R,
  blurEnd: 300,
  pullBack: [270, 330] as R,
  orbit: [330, 420] as R,
  pushIn: [460, 640] as R,
  eyeHighlight: [470, 650] as R,

  // Atlas part 1: anatomy and the problem
  atlas1: [630, 1290] as R,
  settle1: [640, 720] as R,
  raysCloudy: [1080, 1170] as R,

  // Block world 2: operating room, numbing drops
  surgery: [1250, 1700] as R,
  dropperIn: [1400, 1445] as R,
  drop: [1460, 1490] as R,
  dropperOut: [1530, 1570] as R,
  dive2: [1640, 1700] as R,

  // Atlas part 2: the operation
  atlas2: [1680, 3740] as R,
  settle2: [1690, 1750] as R,
  keratomeIn: [1750, 1790] as R,
  keratomeOut: [1805, 1840] as R,
  gelIn: [1930, 2010] as R,
  cystotomeIn: [2190, 2215] as R,
  rhexis: [2215, 2305] as R,
  cystotomeOut: [2305, 2330] as R,
  cannulaIn: [2370, 2392] as R,
  fluid: [2395, 2440] as R,
  cannulaOut: [2440, 2462] as R,
  probeIn: [2470, 2510] as R,
  emulsify: [2510, 2820] as R,
  probeOut: [2820, 2870] as R,
  injectorIn: [2950, 2990] as R,
  iolTravel: [3050, 3110] as R,
  iolUnfold: [3110, 3170] as R,
  injectorOut: [3170, 3220] as R,
  pulse: [3180, 3222] as R,
  gelOut: [3290, 3360] as R,
  seal: [3350, 3420] as R,
  raysClear: [3450, 3540] as R,

  // Block world 3: recovery (same clinic, same eye chart: before / after)
  recovery: [3720, 4150] as R,
  shieldOff: [3990, 4012] as R,
  toPov: [4010, 4060] as R,

  // Title card: final 12 seconds
  title: [4140, 4500] as R,

  stages: {
    problem: [690, 1260] as R,
    prep: [1290, 1660] as R,
    access: [1700, 2465] as R,
    removal: [2465, 2940] as R,
    newLens: [2940, 3440] as R,
  },
  bodyMap: [
    [700, 1255],
    [1720, 3440],
  ] as R[],
  frontView: [2195, 2370] as R,
  capsuleGlow: [
    [2110, 2190],
    [2840, 2945],
  ] as R[],
  sag: [-9999, -9998] as R,
};

export type Timeline = typeof T;

export const CAPTION_TIMES: [CaptionId, number, number][] = [
  ["world", 115, 195],
  ["frosted", 195, 275],
  ["cause", 285, 370],
  ["lensTurned", 370, 460],
  ["milky", 470, 560],
  ["slice", 560, 650],
  ["cornea", 725, 805],
  ["iris", 805, 885],
  ["lens", 885, 990],
  ["retina", 990, 1080],
  ["scatter", 1085, 1170],
  ["blurry", 1170, 1255],
  ["surgeryDay", 1265, 1350],
  ["awake", 1350, 1440],
  ["drops", 1440, 1530],
  ["noPain", 1530, 1610],
  ["inside", 1610, 1690],
  ["tinyCut", 1755, 1840],
  ["edge", 1840, 1925],
  ["gel", 1925, 2010],
  ["gelProtects", 2010, 2100],
  ["capsule", 2100, 2190],
  ["window", 2190, 2280],
  ["windowWhy", 2280, 2370],
  ["fluid", 2370, 2462],
  ["probe", 2470, 2560],
  ["breaks", 2560, 2650],
  ["suction", 2650, 2740],
  ["sameCut", 2740, 2830],
  ["emptyCapsule", 2830, 2940],
  ["madeToMeasure", 2950, 3040],
  ["folded", 3040, 3110],
  ["unfolds", 3110, 3200],
  ["arms", 3200, 3290],
  ["gelOut", 3290, 3380],
  ["noStitches", 3380, 3445],
  ["lightPasses", 3450, 3540],
  ["focus", 3540, 3630],
  ["answer", 3630, 3720],
  ["after", 3725, 3805],
  ["home", 3805, 3890],
  ["dropsShield", 3890, 3980],
  ["days", 3980, 4060],
  ["sharp", 4060, 4138],
];

// One label at a time. Point = position in the eye model.
export const LABEL_TIMES: { id: string; key: LabelKey; from: number; to: number; point: [number, number, number]; dx: number; dy: number }[] = [
  { id: "cornea", key: "cornea", from: 735, to: 802, point: [-1.42, 0.3, 0.02], dx: -170, dy: -190 },
  { id: "iris", key: "iris", from: 815, to: 882, point: [-0.8, 0.55, 0.02], dx: -120, dy: -250 },
  { id: "lens", key: "lens", from: 895, to: 987, point: [-0.47, 0.25, 0.02], dx: 150, dy: -260 },
  { id: "retina", key: "retina", from: 1000, to: 1077, point: [0.84, 0.72, 0.02], dx: 130, dy: -150 },
  { id: "incision", key: "incision", from: 1795, to: 1872, point: [-0.98, 0.64, 0.03], dx: -220, dy: -150 },
  { id: "gel", key: "gel", from: 1945, to: 2007, point: [-1.08, 0.05, 0.03], dx: -260, dy: 190 },
  { id: "capsule1", key: "capsule", from: 2110, to: 2187, point: [-0.47, -0.5, 0.03], dx: 160, dy: 200 },
  { id: "capsule2", key: "capsule", from: 2840, to: 2937, point: [-0.47, -0.5, 0.03], dx: 160, dy: 200 },
  { id: "iol", key: "iol", from: 3210, to: 3287, point: [-0.47, -0.25, 0.03], dx: 200, dy: 240 },
];
