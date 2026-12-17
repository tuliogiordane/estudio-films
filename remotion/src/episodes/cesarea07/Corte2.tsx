import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { BelReclinada, BelSentada, CAM_RECL, ESC, LencolRecl, MESA_TOPO, Palco, PanoRecl, PipoEmPe } from "./Cenarios07";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import pergunta from "../../../public/voice/cesarea/pt-v4/pergunta-bel.words.json";
import anestesia from "../../../public/voice/cesarea/pt-v4/surpresa2a.words.json";
import puxao from "../../../public/voice/cesarea/pt-v4/surpresa2b.words.json";
import piada from "../../../public/voice/cesarea/pt-v4/piada.words.json";

type Fala = typeof pergunta;
type V3 = [number, number, number];
const FALAS = [pergunta, anestesia, puxao, piada];
const IDS = ["pergunta-bel", "surpresa2a", "surpresa2b", "piada"];
const FRAMES = FALAS.map(fala => Math.ceil((fala.duration + 0.3) * 30));
export const CORTE2_FRAMES = FRAMES.reduce((sum, n) => sum + n, 0);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const Topo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", top: 185, left: 40, right: 40, textAlign: "center" }}><div style={{ display: "inline-block", background: "rgba(4,36,40,.82)", borderRadius: 28, padding: "14px 30px 18px", color: "white",
    fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.05, textShadow: "0 4px 14px #063237" }}>{children}</div></div>
);
/** Selo "como vai ser" (sem moldura cruzando a tela). */
const ComoVaiSer: React.FC = () => (
  <div style={{ position: "absolute", top: 105, right: 48, background: "#e4f4eb", color: "#18515a", padding: "14px 26px", font: `900 40px ${FONT}`, borderRadius: 22, boxShadow: "0 8px 20px rgba(0,0,0,.3)" }}>COMO VAI SER</div>
);
const PerguntaBel: React.FC = () => {
  const f = useCurrentFrame();
  // por cima do ombro do Pipo, nível do olhar da Bel
  return <Palco cen="sala" cam={{ position: [4.0, 2.45, -0.45], target: [1.2, 2.3, -0.05], fov: 36 }}>
    <BelSentada morphs={falando({ browUp: 0.46, blink: autoBlink(f, 30, 6) }, f, visemesFromWords(pergunta.words, 30))}
      pose={{ head: [2, 10, 0] }} />
    <PipoEmPe morphs={{ smile: 0.3, blink: autoBlink(f + 7, 30, 6) }} pose={{ head: [-8, 10, 0] }} />
  </Palco>;
};

/** Bel sentada na beirada da mesa, curvada, de avental e touca (cabelo preso): as costas ficam à vista. */
const BEL_MESA: V3 = [0.35, MESA_TOPO + 0.1 - 0.9 * ESC.bel, 0.36];
const Anestesia: React.FC = () => {
  const f = useCurrentFrame();
  const change = Math.round(anestesia.duration * 0.50 * 30);
  const side = f >= change;
  const blue = clamp((f - change - 7) / Math.max(10, FRAMES[1] - change - 18));
  const pulso = 0.85 + 0.15 * Math.sin(f / 6);
  return <>
    <Palco cen="centro" cam={side ? { position: [2.7, 2.15, 3.8], target: [0.55, 1.7, 0.45], fov: 44 } : { position: [2.3, 2.0, -3.0], target: [0.55, 1.65, 0.5], fov: 40 }}>
      <BelSentada cirurgia pos={BEL_MESA} rotY={0} morphs={{ smile: 0.15, blink: autoBlink(f + 15, 30, 6) }}
        pose={{ spine: [18, 0, 0], neck: [10, 0, 0] }} />
      {!side && <mesh position={[0.35, MESA_TOPO + 0.27, 0.12]} scale={pulso}>
        <sphereGeometry args={[0.03, 20, 12]} /><meshBasicMaterial color="#5fe3b5" />
      </mesh>}
      {side && [0, 1, 2, 3, 4].map(index => <mesh key={index} position={[0.35, 1.15 - index * 0.17, 0.3 + index * 0.06]}
        scale={[0.26, 0.15, 0.24]} visible={blue >= index / 5}>
        <sphereGeometry args={[1, 20, 12]} />
        <meshBasicMaterial color="#91d9ed" transparent opacity={0.28} depthWrite={false} />
      </mesh>)}
    </Palco>
    <Topo>{side ? <>PARTE DE BAIXO<br />ADORMECIDA</> : <>ANESTESIA<br />NAS COSTAS</>}</Topo>
    <ComoVaiSer />
  </>;
};

/** Puxão sem dor: PM ao lado da cabeça, Bel calma de touca; o pano azul ondula de leve; setas 2D sobre o pano. */
const Puxoes: React.FC = () => {
  const f = useCurrentFrame();
  const puxa = 0.5 + 0.5 * Math.sin(f * 0.16);
  return <>
    <Palco cen="centro" cam={CAM_RECL}>
      <BelReclinada morphs={{ smile: 0.3, blink: autoBlink(f + 12, 30, 7) }} />
      <LencolRecl /><PanoRecl puxa={puxa} />
    </Palco>
    <Topo>PUXÃO, SIM.<br /><span style={{ color: "#5fe3b5" }}>DOR, NÃO.</span></Topo>
    <ComoVaiSer />
    <div style={{ position: "absolute", top: 1000, left: 300, fontSize: 150, fontWeight: 900, color: "#ffffff", textShadow: "0 4px 12px #063237",
      transform: `translateX(${Math.sin(f * 0.16) * 14}px)` }}>↔</div>
  </>;
};

const Cobertor: React.FC = () => {
  const f = useCurrentFrame();
  const pull = clamp((f - 35) / 22);
  return <div style={{ position: "absolute", left: 690, top: 330, width: 330, height: 330, border: "8px solid #5fe3b5",
    borderRadius: "50%", background: "#fcf5e5", overflow: "hidden", boxShadow: "0 12px 30px #063237" }}>
    <svg width="330" height="330" viewBox="0 0 330 330">
      <rect x="22" y="170" width="292" height="95" rx="16" fill="#9b7255" />
      <rect x="26" y="154" width="285" height="48" rx="18" fill="#fff7e6" />
      <ellipse cx="88" cy="153" rx="44" ry="39" fill="#c58a5f" />
      <path d="M46 138 Q54 89 88 112 Q122 91 130 139" fill="#3a2a22" />
      <path d="M68 151q9 9 17 0m17 0q9 9 17 0" fill="none" stroke="#4a2f20" strokeWidth="5" strokeLinecap="round" />
      <path d={`M120 ${166 - pull * 25} Q215 ${144 - pull * 30} 308 ${168 - pull * 36} L308 215 L122 215Z`} fill="#70baad" />
      <path d={`M289 ${164 - pull * 36}l35 -34`} stroke="#c68660" strokeWidth="19" strokeLinecap="round" />
      <text x="45" y="85" fontFamily={FONT} fontSize="38" fontWeight="800" fill="#2c5355">Z z z</text>
    </svg>
  </div>;
};
const PiadaPipo: React.FC = () => {
  const f = useCurrentFrame();
  return <>
    <Palco cen="sala" cam={{ position: [5.3, 2.05, 0.72], target: [2.13, 1.72, 0.72], fov: 34 - 1.2 * clamp((f - 65) / 30) }}>
      <BelSentada morphs={{ smile: 0.4, blink: autoBlink(f + 20, 30, 6) }} pose={{ head: [6, 25, 0] }} />
      <PipoEmPe rotY={Math.PI / 2} morphs={falando({ smile: 0.65, browUp: 0.30, blink: autoBlink(f, 30, 7) }, f, visemesFromWords(piada.words, 30))} />
    </Palco>
    <Cobertor />
    <Topo>PUXÃO SEM DOR?</Topo>
  </>;
};

const Cena: React.FC<{ index: number; fala: Fala }> = ({ index, fala }) => (
  <AbsoluteFill>
    {[<PerguntaBel key="p" />, <Anestesia key="a" />, <Puxoes key="s" />, <PiadaPipo key="h" />][index]}
    <Legenda texto={fala.text} palavras={fala.words} />
    <Audio src={staticFile(`voice/cesarea/pt-v4/${IDS[index]}.mp3`)} />
    {index > 0 && <Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.20} />}
  </AbsoluteFill>
);
export const Corte2: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  let from = 0;
  return <AbsoluteFill style={{ background: "#0b4a50" }}>
    {FALAS.map((fala, index) => {
      const start = from;
      from += FRAMES[index];
      return <Sequence key={IDS[index]} from={start} durationInFrames={FRAMES[index]} premountFor={10}>
        <Cena index={index} fala={fala} />
      </Sequence>;
    })}
    {musica && <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.10} loop />}
  </AbsoluteFill>;
};
