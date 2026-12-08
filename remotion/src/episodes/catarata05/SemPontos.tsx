// Ep. 05, trecho "sem-pontos": instrumentos já fora; a câmera chega à pequena passagem na borda da córnea,
// que encosta e fecha sozinha. A anotação some antes do fim.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/catarata-guia/pt-eleven/sem-pontos.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho, type Enquadre } from "./Estudo";
import { EIXO, ENTRADA, naTela } from "./Incisao";
import { Etapa, Legenda } from "./Legendas";
import { Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const SEM_PONTOS05_FRAMES = 138; // duração da decupagem
type V = [number, number, number];
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

const enquadre = (f: number): Enquadre => {
  const k = suave(f, 4, 74);
  return { largura: 17 - 9 * k, centro: [1.3 + 2.6 * k, 9.5 + 0.35 * k, 0], elev: 15 };
};

export const SemPontos05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const e = enquadre(f);
  const em = (k: number): [number, number] => naTela(ENTRADA.map((c, i) => c + EIXO.getComponent(i) * k) as V, e, width, height);
  const dentro = em(-0.55);
  const fora = em(0.42);
  const dx = fora[0] - dentro[0];
  const dy = fora[1] - dentro[1];
  const n = Math.hypot(dx, dy);
  const aberta = 1 - suave(f, 92, 116); // "se fecha"
  const g = (0.17 * aberta * width) / e.largura; // meia abertura em pixels
  const meio = [(dentro[0] + fora[0]) / 2, (dentro[1] + fora[1]) / 2];
  const labio = (s: number) => `M${dentro.join(" ")} Q${meio[0] - (dy / n) * 2 * g * s} ${meio[1] + (dx / n) * 2 * g * s} ${fora.join(" ")}`;
  const esp = (0.075 * width) / e.largura;
  const some = 1 - suave(f, 118, 132);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho vista="cirurgia" enquadre={e} desenho={<Olho pupila={3.4} conteudo="lente" />} />
      <svg width={width} height={height} style={{ position: "absolute", opacity: some }}>
        <path d={`${labio(1)} Q${meio[0] + (dy / n) * 2 * g} ${meio[1] - (dx / n) * 2 * g} ${dentro.join(" ")} Z`} fill="#0d454c" />
        {[1, -1].map((s) => (
          <path key={s} d={labio(s)} fill="none" stroke="#f4fdff" strokeWidth={esp} strokeLinecap="round" />
        ))}
      </svg>
      <AbsoluteFill style={{ opacity: some }}>
        <Etapa texto={TEXTO[lingua].etapaLente} entra={-20} />
      </AbsoluteFill>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/sem-pontos.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Sem pontos 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
