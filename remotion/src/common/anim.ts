import { Easing, interpolate } from "remotion";

export type V3 = [number, number, number];

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const smooth = Easing.bezier(0.45, 0, 0.2, 1);

/** Number tween between two frames, clamped and eased. */
export const tween = (
  frame: number,
  f0: number,
  f1: number,
  a: number,
  b: number,
  easing: (t: number) => number = smooth,
) => interpolate(frame, [f0, f1], [a, b], { ...clamp, easing });

/** Keyframed number: [[frame, value], ...] */
export const keyNum = (frame: number, keys: [number, number][]): number => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i];
    const [f1, b] = keys[i + 1];
    if (frame <= f1) return tween(frame, f0, f1, a, b);
  }
  return keys[keys.length - 1][1];
};

/** Keyframed vector: [[frame, [x,y,z]], ...] */
export const keyV3 = (frame: number, keys: [number, V3][]): V3 => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i];
    const [f1, b] = keys[i + 1];
    if (frame <= f1) {
      const t = tween(frame, f0, f1, 0, 1);
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
      ];
    }
  }
  return keys[keys.length - 1][1];
};

/** 0 → 1 → 0 visibility window with soft fades. */
export const window01 = (
  frame: number,
  start: number,
  end: number,
  fade = 8,
) =>
  interpolate(frame, [start, start + fade, end - fade, end], [0, 1, 1, 0], {
    ...clamp,
  });
