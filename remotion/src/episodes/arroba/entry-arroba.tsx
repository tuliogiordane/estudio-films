// Camadas transparentes do cartão final (revisão do Tulio, 2026-12-14): o "@suturaempixel" e, no stent, a linha sobre IA.
// Não mexe no Root.tsx. Gera PNG com fundo transparente, que o ffmpeg coloca por cima do vídeo já pronto (sem refazer a animação).
//   npx remotion still src/episodes/arroba/entry-arroba.tsx Arroba out/arroba/arroba.png --props='{"top":1170}'
//   npx remotion still src/episodes/arroba/entry-arroba.tsx AvisoIA out/arroba/aviso-ia.png
import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { FONT } from "../../common/fonts";

const MENTA = "#5fe3b5";

/** "@suturaempixel" centralizado, na posição vertical `top` (px de 1920). */
export const Arroba: React.FC<{ top?: number; tamanho?: number; texto?: string }> = ({ top = 1170, tamanho = 54, texto = "@suturaempixel" }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: tamanho, letterSpacing: 0.5, color: MENTA, textShadow: "0 4px 14px rgba(0,0,0,.55)" }}>
      {texto}
    </div>
  </AbsoluteFill>
);

/** Mesma linha sobre IA dos outros episódios (mesmo texto, fonte, tamanho e cor do cartão do Ep. 05 em diante). */
export const AvisoIA: React.FC<{ top?: number; linha1?: string; linha2?: string }> = ({ top = 1060, linha1 = "Vídeo produzido com ferramentas de IA,", linha2 = "com roteiro, direção e revisão humanos." }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6" }}>
      {linha1}<br />{linha2}
    </div>
  </AbsoluteFill>
);

const RootArroba: React.FC = () => (
  <>
    <Composition id="Arroba" component={Arroba} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="AvisoIA" component={AvisoIA} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{}} />
  </>
);

registerRoot(RootArroba);
