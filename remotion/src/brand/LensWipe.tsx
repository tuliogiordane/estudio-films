// Brand transition "lente-lupa" (brand/identidade.md): the Lupa's square glass grows from
// where it is on screen until it covers the whole frame; inside it, the next shot is
// already playing. Reusable in every episode: pass the inner shot as children.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";

const MINT = "#5fe3b5";

export const LensWipe: React.FC<{
  /** 0 = glass at its size on screen, 1 = glass bigger than the frame (wipe done). */
  progress: number;
  /** Glass centre (px) at progress 0. */
  x: number;
  y: number;
  /** Glass side (px) at progress 0. */
  size: number;
  children: React.ReactNode;
}> = ({ progress, x, y, size, children }) => {
  const { width, height } = useVideoConfig();
  if (progress <= 0) return null;
  if (progress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const e = progress * progress * (3 - 2 * progress);
  // grow until the square (with its rim) clears every corner
  const full = Math.hypot(width, height) * 1.15;
  const side = size + (full - size) * e;
  const cx = x + (width / 2 - x) * e;
  const cy = y + (height / 2 - y) * e;
  const half = side / 2;
  const rim = Math.max(10, side * 0.045);
  const r = side * 0.06;
  const clip = `inset(${cy - half}px ${width - (cx + half)}px ${height - (cy + half)}px ${cx - half}px round ${r}px)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      {/* glass sheen + glint streaks */}
      <div
        style={{
          position: "absolute",
          left: cx - half,
          top: cy - half,
          width: side,
          height: side,
          borderRadius: r,
          border: `${rim}px solid ${MINT}`,
          boxSizing: "border-box",
          boxShadow: "0 0 0 6px rgba(4,30,33,0.55), 0 18px 60px rgba(0,0,0,0.45)",
          background: "linear-gradient(135deg, rgba(216,255,240,0.22) 0%, rgba(216,255,240,0.04) 45%, rgba(216,255,240,0) 60%)",
          overflow: "hidden",
        }}
      >
        {/* glints fade as the glass grows, so they never cover the inner shot */}
        <div style={{ opacity: Math.max(0, 1 - e * 2.2) }}>
          <div style={{ position: "absolute", left: "12%", top: "20%", width: "38%", height: Math.min(26, side * 0.035), background: "rgba(255,255,255,0.85)", borderRadius: 99, rotate: "-40deg" }} />
          <div style={{ position: "absolute", left: "30%", top: "34%", width: "16%", height: Math.min(20, side * 0.028), background: "rgba(255,255,255,0.75)", borderRadius: 99, rotate: "-40deg" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
