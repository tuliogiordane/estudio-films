// Ep. 06: desfoque horizontal do WHIP PAN (saída da cena 1 e chegada da cena 2). `forca` = desvio em px; 0 = nada muda.
import React from "react";
import { AbsoluteFill } from "remotion";

export const Chicote: React.FC<{ forca: number; children: React.ReactNode }> = ({ forca, children }) => (
  <AbsoluteFill style={{ filter: forca > 0.5 ? "url(#chicote)" : undefined }}>
    {forca > 0.5 ? (
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="chicote" x="-10%" y="0%" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${forca} 0`} edgeMode="duplicate" />
        </filter>
      </svg>
    ) : null}
    {children}
  </AbsoluteFill>
);
