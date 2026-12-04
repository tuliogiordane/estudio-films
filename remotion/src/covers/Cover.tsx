import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import "../common/fonts";
import { FONT } from "../common/fonts";
import { ClinicWorld, type Cam } from "../cataract/ClinicWorld";
import { MINT } from "../cataract/BlockKit";

export type CoverProps = {
  line1: string;
  line2: string;
  mouth: "smile" | "open";
  /** cloudy eye (cataract episode only). Default: clear eyes. */
  cloudy?: boolean;
};

const YELLOW = "#ffd23f";
const outline = ["-4px -4px", "4px -4px", "-4px 4px", "4px 4px", "0 -5px", "0 5px", "-5px 0", "5px 0"]
  .map((o) => `${o} 0 #0a2326`)
  .join(", ")
  .concat(", 0 10px 24px rgba(0,0,0,0.45)");

// Close-up, front view of the patient (Bloco) so the reaction reads on a phone screen.
// Vertical: head + shoulders in the lower 60%, text in the top third.
const camVertical = (): Cam => ({ position: [0.04, 2.0, -2.4], target: [0.04, 2.0, 0], fov: 34 });
// Wide: head pushed to the right half, text on the left.
const camWide = (): Cam => ({ position: [0.42, 1.82, -2.35], target: [0.42, 1.74, 0], fov: 32 });

/**
 * Standard channel cover: same background, two lines of text, Bloco in shock.
 * Vertical 1080x1920 (Shorts / Reels / TikTok) and wide 1280x720 (YouTube long).
 * Text stays in the middle band so the profile-grid crop never cuts it.
 */
export const Cover: React.FC<CoverProps> = ({ line1, line2, mouth, cloudy = false }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  // Fit the text to the free width: Inter Black is ~0.68 em per capital letter; line 2 is 12% larger.
  const avail = vertical ? width - 120 : width * 0.5 - 40;
  const longest = Math.max(line1.length, line2.length * 1.12);
  const size = Math.min(vertical ? 150 : 120, avail / (longest * 0.7));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ClinicWorld part={cloudy ? "intro" : "recovery"} shield={0} mouth={mouth} highlight={0} cam={vertical ? camVertical : camWide} />
      {/* soft burst behind the text keeps it readable on any scene */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 22%, rgba(11,74,80,0.0) 0%, rgba(6,38,41,0.55) 85%)" }} />
      <div
        style={{
          position: "absolute",
          left: vertical ? 0 : 50,
          right: vertical ? 0 : undefined,
          width: vertical ? undefined : width * 0.5,
          top: vertical ? 200 : 150,
          textAlign: vertical ? "center" : "left",
          fontFamily: FONT,
          fontWeight: 900,
          lineHeight: 1.0,
          rotate: "-3deg",
        }}
      >
        <div style={{ fontSize: size, color: "#ffffff", textShadow: outline }}>{line1}</div>
        <div style={{ fontSize: size * 1.12, color: YELLOW, textShadow: outline, marginTop: 8 }}>{line2}</div>
        <div style={{ width: vertical ? 260 : 200, height: 10, borderRadius: 5, background: MINT, margin: vertical ? "26px auto 0" : "22px 0 0" }} />
      </div>
    </AbsoluteFill>
  );
};
