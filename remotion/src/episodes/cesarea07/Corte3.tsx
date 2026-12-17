import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { BelReclinada, BelSentada, Bebe, CAM_RECL, CAM_RECL3, ESC, LencolRecl, Luva, LupaEmPe, Palco, Pano, PanoRecl, TOUCA } from "./Cenarios07";
type V3 = [number, number, number];
import { Atlas } from "./Corte1";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import cuidado1 from "../../../public/voice/cesarea/pt-v4/cuidado1.words.json";
import cuidado2 from "../../../public/voice/cesarea/pt-v4/cuidado2.words.json";
import cuidado3 from "../../../public/voice/cesarea/pt-v4/cuidado3.words.json";
import nascimento from "../../../public/voice/cesarea/pt-v4/nascimento.words.json";
import duracao from "../../../public/voice/cesarea/pt-v4/duracao.words.json";
import surpresa3a from "../../../public/voice/cesarea/pt-v4/surpresa3a.words.json";
import surpresa3b from "../../../public/voice/cesarea/pt-v4/surpresa3b.words.json";

const FALAS = { cuidado1, cuidado2, cuidado3, nascimento, duracao, surpresa3a, surpresa3b };
type Beat = keyof typeof FALAS;
const IDS = Object.keys(FALAS) as Beat[];
export const CORTE3_CENAS = IDS.map(id => ({ id, frames: Math.ceil((FALAS[id].duration + 0.3) * 30) + (id === "nascimento" ? 33 : 0) }));
export const CORTE3_FRAMES = CORTE3_CENAS.reduce((n, s) => n + s.frames, 0);
const MINT = "#5fe3b5";
const ease = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const wordAt = (id: Beat, term: string) => (FALAS[id].words.find(w => w.text.toLowerCase().includes(term))?.t ?? 0) * 30;
const Header: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", top: 185, left: 40, right: 40, textAlign: "center" }}><div style={{ display: "inline-block", background: "rgba(4,36,40,.82)", borderRadius: 28, padding: "14px 30px 18px", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.05, textShadow: "0 4px 12px #07353a" }}>{children}</div></div>;
/** Selo "como vai ser" (sem moldura cruzando a tela). */
const FlashForward: React.FC = () =>
  <div style={{ position: "absolute", top: 105, right: 48, background: "#e4f4eb", color: "#18515a", padding: "14px 26px", font: `900 40px ${FONT}`, borderRadius: 22, boxShadow: "0 8px 20px rgba(0,0,0,.3)" }}>COMO VAI SER</div>;

/** Lupa de avental e touca no centro cirúrgico (cabelo sob a touca; sem a lupa na mão). */
const LUPA_TOUCA = { hide: ["mag", "hair_bob", "tuft"], tint: { hair_base: TOUCA }, liso: ["hair_base"] };

/** Cuidado: Bel semi-reclinada, rosto em pé acima do pano azul (vista do lado dos pés, por cima do pano).
 * cuidado1: uma mão de luva entra aberta, à vista, e para perto do ombro (cumprimenta). cuidado2: a mão conta/abre; em "privacidade"
 * a segunda mão sobe o lençol. cuidado3: a Lupa, de touca, segura a mão da irmã (aperto leve). */
const PatientScene: React.FC<{ id: Beat }> = ({ id }) => {
  const f = useCurrentFrame();
  const arrival = ease(f / 30);
  const c3 = id === "cuidado3";
  const explanation = id === "cuidado2" && f < wordAt(id, "ouvir");
  const tPriv = wordAt(id, "privacidade");
  const privacidade = id === "cuidado2" && f > tPriv - 6 ? ease((f - tPriv + 6) / 24) : 0;
  const push = c3 ? 1 - 0.04 * ease(f / 120) : 1;
  const cam = c3 ? CAM_RECL3 : CAM_RECL;
  const C = cam.position, T = cam.target;
  // a Lupa pousa a mão no ombro direito da irmã (sala, m) e faz um carinho leve
  const mao: V3 = [0.68, 1.52, -0.3];
  const aperto = 0.015 * Math.sin(f / 10) * ease((f - 20) / 20);
  const LUPA_P: V3 = [0.78, 0, -0.85]; // de frente para a câmera, do outro lado da mesa
  return <Palco cen="centro" cam={{ position: [T[0] + (C[0] - T[0]) * push, T[1] + (C[1] - T[1]) * push, T[2] + (C[2] - T[2]) * push], target: T, fov: cam.fov }}>
    <BelReclinada morphs={{ smile: c3 ? 0.5 : 0.25, blink: autoBlink(f + 14, 30, 6) }}
      pose={{ head: [12, c3 ? -14 : 0, 0] }} />
    <LencolRecl /><PanoRecl />
    {c3 && <Cast3D id="lupa_v3" scale={ESC.lupa} position={LUPA_P} rotY={0} {...LUPA_TOUCA}
      pose={{ spine: [8, 0, 0], head: [10, -18, 0] }}
      ik={{ "hand.R": { target: [(mao[0] - LUPA_P[0]) / ESC.lupa, (mao[1] - 0.03 + aperto) / ESC.lupa, (mao[2] - LUPA_P[2]) / ESC.lupa], pole: [-0.7, 0.9, -0.3] } }}
      morphs={falando({ smile: 0.35, blink: autoBlink(f + 36, 30, 5) }, f, visemesFromWords(FALAS[id].words, 30))} />}
    {!c3 && <Luva position={[0.72 + 0.03 * Math.sin(f / 14) * (explanation ? 1 : 0), 1.52 + 0.16 * arrival, 0.75 - 0.45 * arrival]} rotation={[0.2, -0.9, 0.25]} aberta={explanation || id === "cuidado1"} />}
    {privacidade > 0 && <Luva position={[0.05 + 0.25 * privacidade, 1.2 + 0.12 * privacidade, 0.48]} rotation={[0.1, -0.9, -1.0]} aberta={false} />}
  </Palco>;
};

/** Nascimento: ponto de vista da mãe. Pano azul embaixo, mãos de luva lilás levantam o bebê limpinho. Um único pulso de luz. */
const BirthScene: React.FC = () => {
  const f = useCurrentFrame();
  const start = wordAt("nascimento", "levantam");
  const rise = ease((f - start) / 39);
  const tilt = 0.12 * ease((f - start - 5) / 40);
  return <>
    <Palco cen="centro" teto esconde={["Lamp"]} cam={{ position: [1.72, 2.1, 0], target: [0.3, 2.6 + tilt, 0], fov: 48 }}>
      <Pano />
      <group position={[0.3, 1.52 + 0.34 * rise, 0]} rotation={[0, -Math.PI / 2, 0.05 * Math.sin(f / 20) * rise]} scale={1.25}>
        <Bebe choro={0.3 + 0.4 * Math.abs(Math.sin(f / 9))} />
        <Luva position={[-0.15, -0.1, 0.03]} rotation={[0, 0, 0.35]} />
        <Luva position={[0.15, -0.1, 0.03]} rotation={[0, 0, -0.35]} />
      </group>
    </Palco>
    <AbsoluteFill style={{ background: "#fff4ce", opacity: Math.max(0, 1 - Math.abs(f - (start + 27)) / 7) * 0.36 }} />
    <Sequence from={Math.max(0, Math.round(start + 25))}><Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.24} /></Sequence>
  </>;
};

const DurationScene: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, opacity: 1 - ease((f - 45) / 35) * 0.25 }}><Atlas etapa={f < 48 ? 3 : 0} frame={f} /></div>
    <svg width={270} height={270} viewBox="0 0 680 680" style={{ position: "absolute", top: 410, right: 60 }}>
      <circle cx={340} cy={340} r={275} fill="#e6f3e9" stroke={MINT} strokeWidth={22} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={340} y1={94} x2={340} y2={121} stroke="#15525b" strokeWidth={10} transform={`rotate(${i * 30} 340 340)`} />)}
      <line x1={340} y1={340} x2={340} y2={156} stroke="#15525b" strokeWidth={15} strokeLinecap="round" transform={`rotate(${Math.min(360, f * 4)} 340 340)`} />
      <line x1={340} y1={340} x2={435} y2={305} stroke="#15525b" strokeWidth={18} strokeLinecap="round" />
      <circle cx={340} cy={340} r={18} fill="#15525b" />
    </svg>
    <div style={{ position: "absolute", top: 165, width: "100%", textAlign: "center", font: `900 84px ${FONT}`, color: "#fff" }}>CERCA DE 1 HORA</div>
  </AbsoluteFill>;
};

const Calendar: React.FC = () => {
  const f = useCurrentFrame();
  const count = Math.min(39, Math.floor(ease(f / Math.max(1, wordAt("surpresa3b", "completas"))) * 39));
  return <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
    <div style={{ width: 800, background: "#e8f0e6", borderRadius: 30, padding: "32px 40px", boxShadow: "0 20px 50px #05292c" }}>
      <div style={{ font: `900 54px ${FONT}`, color: "#15525b", marginBottom: 22, textAlign: "center" }}>SEMANAS COMPLETAS</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 10 }}>
        {Array.from({ length: 42 }, (_, i) => <div key={i} style={{ height: 66, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", font: `800 42px ${FONT}`, background: i >= 39 ? "transparent" : i < count ? (i === 38 ? "#ffd84a" : "#65c6ad") : "#cbdad3", color: "#16444a" }}>{i < 39 ? i + 1 : ""}</div>)}
      </div>
    </div>
    <div style={{ font: `900 116px ${FONT}`, color: "#ffd84a", marginTop: 26, lineHeight: 1 }}>39 SEMANAS</div>
    <div style={{ font: `700 40px ${FONT}`, color: "#fff", marginTop: 12 }}>CFM · CESÁREA A PEDIDO</div>
  </AbsoluteFill>;
};

/** Conversa no consultório (presente): por cima do ombro da Lupa, foco no rosto da Bel. */
const Conversation: React.FC = () => {
  const f = useCurrentFrame();
  return <Palco cen="sala" cam={{ position: [4.1, 2.5, -0.15], target: [1.3, 2.2, -0.35], fov: 38 }}>
    <BelSentada morphs={{ smile: 0.2, blink: autoBlink(f + 11, 30, 6) }} pose={{ head: [3, -14, 0] }} />
    <LupaEmPe morphs={falando({ blink: autoBlink(f, 30, 5) }, f, visemesFromWords(surpresa3a.words, 30))} pose={{ head: [4, -12, 0] }} />
  </Palco>;
};

export const Corte3Scene: React.FC<{ id: Beat }> = ({ id }) => {
  const planned = id === "cuidado1" || id === "cuidado2" || id === "cuidado3" || id === "nascimento";
  const headers: Partial<Record<Beat, string>> = { cuidado1: "CUIDADO E RESPEITO", cuidado2: "EXPLICAR · OUVIR · PRESERVAR", cuidado3: "ACOMPANHANTE É DIREITO", duracao: "", surpresa3a: "UMA ESCOLHA BEM INFORMADA", surpresa3b: "A PEDIDO" };
  return <AbsoluteFill style={{ background: "#0b4a50" }}>
    {id.startsWith("cuidado") ? <PatientScene id={id} /> : id === "nascimento" ? <BirthScene /> : id === "duracao" ? <DurationScene /> : id === "surpresa3b" ? <Calendar /> : <Conversation />}
    {planned && <FlashForward />}
    {headers[id] && <Header>{headers[id]}</Header>}
    <Legenda texto={FALAS[id].text} palavras={FALAS[id].words} />
    <Audio src={staticFile(`voice/cesarea/pt-v4/${id}.mp3`)} />
    {id !== "nascimento" && <Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.13} />}
  </AbsoluteFill>;
};

export const Corte3: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  let offset = 0;
  return <AbsoluteFill>
    {CORTE3_CENAS.map(scene => {
      const from = offset;
      offset += scene.frames;
      return <Sequence key={scene.id} from={from} durationInFrames={scene.frames}><Corte3Scene id={scene.id} /></Sequence>;
    })}
    {musica && <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.09} loop />}
  </AbsoluteFill>;
};
