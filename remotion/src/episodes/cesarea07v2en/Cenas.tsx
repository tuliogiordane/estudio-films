// Ep. 07 v2: os 16 planos (19 falas). Cada plano recebe o quadro LOCAL do plano (f) e desenha a cena.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { keyNum, keyV3, tween } from "../../common/anim";
import { Bel, Callout, camLerp, ESC, FPS, Fala, frames, Lupa, MENTA, Palco, Pipo, rostoFala, type Cam, type V3 } from "./Base";
import { Bebe } from "./Bebe";
import { Mao } from "./Maos";
import { Maquete } from "./Maquete";
import { Dia1, Dia2, Dia3, FundoDiagrama } from "./Diagramas";
import { Legenda } from "../catarata05/Legendas";
import gancho from "../../../public/voice/cesarea/en-v4/gancho.words.json";
import belPassa from "../../../public/voice/cesarea/en-v4/bel-passa.words.json";
import definicao from "../../../public/voice/cesarea/en-v4/definicao.words.json";
import s1a from "../../../public/voice/cesarea/en-v4/surpresa1a.words.json";
import s1b from "../../../public/voice/cesarea/en-v4/surpresa1b.words.json";
import perguntaBel from "../../../public/voice/cesarea/en-v4/pergunta-bel.words.json";
import s2a from "../../../public/voice/cesarea/en-v4/surpresa2a.words.json";
import s2b from "../../../public/voice/cesarea/en-v4/surpresa2b.words.json";
import piada from "../../../public/voice/cesarea/en-v4/piada.words.json";
import c1 from "../../../public/voice/cesarea/en-v4/cuidado1.words.json";
import c2 from "../../../public/voice/cesarea/en-v4/cuidado2.words.json";
import c3 from "../../../public/voice/cesarea/en-v4/cuidado3.words.json";
import nasc from "../../../public/voice/cesarea/en-v4/nascimento.words.json";
import duracao from "../../../public/voice/cesarea/en-v4/duracao.words.json";
import s3a from "../../../public/voice/cesarea/en-v4/surpresa3a.words.json";
import s3b from "../../../public/voice/cesarea/en-v4/surpresa3b.words.json";
import decisao from "../../../public/voice/cesarea/en-v4/decisao.words.json";
import cta from "../../../public/voice/cesarea/en-v4/cta.words.json";
import fecho from "../../../public/voice/cesarea/en-v4/fecho.words.json";

const F = (x: unknown) => x as Fala;
export const FALAS = { gancho: F(gancho), "bel-passa": F(belPassa), definicao: F(definicao), surpresa1a: F(s1a), surpresa1b: F(s1b), "pergunta-bel": F(perguntaBel), surpresa2a: F(s2a), surpresa2b: F(s2b), piada: F(piada), cuidado1: F(c1), cuidado2: F(c2), cuidado3: F(c3), nascimento: F(nasc), duracao: F(duracao), surpresa3a: F(s3a), surpresa3b: F(s3b), decisao: F(decisao), cta: F(cta), fecho: F(fecho) };
type Id = keyof typeof FALAS;
const CALL: Partial<Record<Id, string>> = { gancho: "WHERE DOES THE BABY COME OUT?", surpresa1a: "LOW, HORIZONTAL CUT", surpresa1b: "UTERUS OPENED LOW", surpresa2a: "ANESTHESIA IN THE BACK", surpresa2b: "TUGGING, YES. PAIN, NO.", cuidado1: "CARE AND RESPECT", cuidado2: "EXPLAIN, LISTEN, PROTECT", cuidado3: "ASK ABOUT A SUPPORT PERSON", surpresa3b: "ON REQUEST: USUALLY 39 WEEKS", decisao: "TALK TO YOUR OBSTETRICIAN", cta: "COMMENT: BABY" };
const SFX_CALL: Partial<Record<Id, string>> = { surpresa1a: "rotulo", surpresa1b: "rotulo", surpresa2a: "rotulo", surpresa2b: "rotulo", cuidado1: "rotulo", cuidado2: "rotulo", cuidado3: "rotulo", surpresa3b: "rotulo", decisao: "rotulo", cta: "zoom-sai" };

/** Um plano pode ter várias falas em sequência (maquete, centro, calendário). Cada fala: voz + legenda + rótulo. */
export const GAP = 0.3;
export const planoFrames = (ids: Id[], extra = 0) => ids.reduce((a, i) => a + frames(FALAS[i], GAP), 0) + extra;
export const inicios = (ids: Id[]) => { let a = 0; return ids.map((i) => { const x = a; a += frames(FALAS[i], GAP); return x; }); };

const Falas: React.FC<{ ids: Id[]; calloutTop?: number; semVeu?: boolean }> = ({ ids, calloutTop, semVeu }) => {
  const ini = inicios(ids);
  return (
    <>
      {!semVeu && <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(3,32,35,.62),transparent 26%,transparent 72%,rgba(3,32,35,.4))", pointerEvents: "none" }} />}
      {ids.map((id, k) => (
        <Sequence key={id} from={ini[k]} durationInFrames={frames(FALAS[id], GAP)}>
          {CALL[id] && <Callout texto={CALL[id]!} top={calloutTop} entra={id === "gancho" ? -8 : 4} />}
          <Legenda texto={FALAS[id].text} palavras={FALAS[id].words} />
          <Audio src={staticFile(`voice/cesarea/en-v4/${id}.mp3`)} />
          {SFX_CALL[id] && <Audio src={staticFile(`sfx/identidade/${SFX_CALL[id]}.wav`)} volume={0.2} />}
        </Sequence>
      ))}
    </>
  );
};

const sin = (f: number, p: number, a = 1) => Math.sin((f / FPS) * p) * a;

/* ───────────── 1 · gancho: Pipo com a orelha na barriga ───────────── */
export const Cena1: React.FC<{ capa?: boolean }> = ({ capa }) => {
  const f = useCurrentFrame();
  const cam = camLerp(f, 130, { position: [-0.35, 1.1, 5.0], target: [-0.35, 1.2, 0], fov: 34 }, { position: [-0.35, 1.1, 3.8], target: [-0.35, 1.2, 0], fov: 34 });
  const surpresa = f > 70 ? tween(f, 70, 80, 0, 1) : 0;
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={cam}>
        <Bel pos={[0, 0, 0]} rotY={-Math.PI / 2} barriga={1 + 0.015 * (f > 60 ? sin(f, 14) : 0)}
          morphs={{ smile: 0.8, squint: 0.35, blink: autoBlink(f, FPS, 14), openSmall: 0.2 + 0.2 * Math.abs(sin(f, 9)) }}
          pose={{ head: [2 + sin(f, 8, 2), 34, 5], spine: [sin(f, 2.2, 0.6), 0, 0] }}
          ik={{ "hand.L": { target: [0.27, 0.9, 0.27], pole: [0.8, 0.9, -0.4] }, "hand.R": { target: [-0.1, 0.9, 0.33], pole: [-0.8, 0.9, -0.2] } }} />
        <Pipo pos={[-0.55, 0, 0]} rotY={Math.PI / 2}
          morphs={rostoFala({ wide: 0.45 + 0.25 * surpresa, browUp: 0.5 + 0.4 * surpresa, smile: 0.25 }, f - 70, f > 70 ? FALAS.gancho : null, 3)}
          pose={{ spine: [6 * (1 - surpresa), 0, 0], head: [0, -80 * (1 - 0.8 * surpresa), 0] }} />
      </Palco>
      {!capa && <Falas ids={["gancho"]} />}
      {!capa && <Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.15} />}
    </AbsoluteFill>
  );
};

/* ───────────── 2 · bel-passa: Bel aponta a Lupa, que dobra roupinhas ───────────── */
export const Cena2: React.FC = () => {
  const f = useCurrentFrame();
  const cam = keyCam(f, [[0, { position: [-0.2, 1.5, 4.6], target: [-0.7, 1.3, 0], fov: 38 }], [36, { position: [-0.2, 1.5, 4.6], target: [-0.7, 1.3, 0], fov: 38 }], [74, { position: [1.6, 1.4, 3.6], target: [1.75, 1.2, -0.7], fov: 38 }]]);
  const ponta = tween(f, 18, 34, 0, 1);
  const dobra = sin(f, 5, 0.06);
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={cam}>
        <Bel pos={[-0.7, 0, 0]} rotY={0.4}
          morphs={rostoFala({ smile: 0.7, squint: 0.3 }, f, FALAS["bel-passa"], 2)}
          pose={{ head: [0, 30 * ponta, 0] }}
          ik={{ "hand.L": { target: [0.25 + 0.4 * ponta, 0.95 + 0.4 * ponta, 0.2 + 0.1 * ponta], pole: [0.7, 0.9, -0.4] }, "hand.R": { target: [-0.2, 0.9, 0.3], pole: [-0.8, 0.9, -0.3] } }} />
        <Lupa pos={[1.75, 0, -1.0]} rotY={0.2}
          morphs={{ smile: 0.4, blink: autoBlink(f, FPS, 7) }}
          pose={{ head: [10, 0, 0], spine: [6, 0, 0] }}
          ik={{ "hand.L": { target: [0.12, 0.6, 0.45 + dobra], pole: [0.5, 0.8, 0.0] }, "hand.R": { target: [-0.12, 0.6, 0.45 - dobra], pole: [-0.5, 0.8, 0.0] } }} />
      </Palco>
      <Falas ids={["bel-passa"]} />
      <Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.18} />
    </AbsoluteFill>
  );
};
const keyCam = (f: number, ks: [number, Cam][]): Cam => {
  const pos = keyV3(f, ks.map(([t, c]) => [t, c.position] as [number, V3]));
  const tg = keyV3(f, ks.map(([t, c]) => [t, c.target] as [number, V3]));
  const fov = keyNum(f, ks.map(([t, c]) => [t, c.fov] as [number, number]));
  const roll = keyNum(f, ks.map(([t, c]) => [t, c.roll ?? 0] as [number, number]));
  return { position: pos, target: tg, fov, roll };
};

/* ───────────── 3 · explicação 2D (definicao, surpresa1a, surpresa1b) ───────────── */
const IDS_MAQ: Id[] = ["definicao", "surpresa1a", "surpresa1b"];
export const Cena3: React.FC = () => {
  const f = useCurrentFrame();
  const [, i1, i2] = inicios(IDS_MAQ);
  const sub = f < i1 ? 0 : f < i2 ? 1 : 2;
  const ini = [0, i1, i2][sub];
  const fl = f - ini;
  return (
    <AbsoluteFill>
      <FundoDiagrama />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {sub === 0 && <Dia1 f={fl} />}
        {sub === 1 && <Dia2 f={fl} />}
        {sub === 2 && <Dia3 f={fl} />}
      </svg>
      <Falas ids={IDS_MAQ} />
      <Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.2} />
    </AbsoluteFill>
  );
};

/* ───────────── 4 · pergunta-bel: Bel abraça a barriga, apreensiva ───────────── */
export const Cena4: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camLerp(f, 70, { position: [0.2, 1.65, 4.2], target: [0, 1.4, 0], fov: 36 }, { position: [0.1, 1.6, 2.7], target: [0, 1.52, 0], fov: 36 });
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={cam}>
        <Bel pos={[0, 0, 0]} rotY={-0.15}
          morphs={rostoFala({ browUp: 0.7, browSad: 0.5, wide: 0.3, smile: 0.1 }, f, FALAS["pergunta-bel"], 4)}
          pose={{ head: [-4 + sin(f, 3, 2), 8, 3], spine: [sin(f, 2.4, 0.8), 0, 0] }}
          ik={{ "hand.L": { target: [0.22, 0.98, 0.3], pole: [0.9, 0.9, -0.4] }, "hand.R": { target: [-0.22, 0.98, 0.3], pole: [-0.9, 0.9, -0.4] } }} />
        <Pipo pos={[1.6, 0, 0.4]} rotY={-0.6} morphs={{ wide: 0.4, blink: autoBlink(f, FPS, 3) }} pose={{ head: [0, 15, 0] }} />
      </Palco>
      <Falas ids={["pergunta-bel"]} />
    </AbsoluteFill>
  );
};

/* ───────────── Centro cirúrgico ───────────── */
const AVENTAL = "#a8d5cf";
const TOUCA = "#7cc3d6";
const CIR = { hide: ["Cabelo", "Mechas", "Reflexos", "Brilho", "Brinco", "Corrente", "Pingente", "ear", "shoe", "sole", "Borda"], tint: { Vestido: AVENTAL, Base_do_cabelo: TOUCA }, liso: ["Vestido", "Base_do_cabelo"] };
const PANO = "#3b9fc8";
const PANO_CLARO = "#8fd0e8";
const MESA = 0.97;
const CAB = 1.1;
const BelCir: React.FC<{ morphs?: Record<string, number>; pose?: Record<string, any>; ik?: Record<string, { target: V3; pole?: V3 }>; hide?: string[] }> = ({ morphs, pose, ik, hide }) => (
  <Cast3D id="bel_v14" scale={ESC} rotY={0} lift={0.12} {...CIR} hide={hide ?? CIR.hide} morphs={{ "Gestação avançada": 1, ...morphs }} pose={pose} ik={ik} />
);
const Deitada: React.FC<{ morphs?: Record<string, number>; pose?: Record<string, any> }> = ({ morphs, pose }) => (
  <group position={[CAB - 1.545 * ESC, MESA + 0.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Cast3D id="bel_v14" scale={ESC} rotY={0} lift={0.12} {...CIR} tint={{ ...CIR.tint, Vestido: PANO }} hide={[...CIR.hide, "Perna", "shoe", "sole", "Borda"]} morphs={{ "Gestação avançada": 1, ...morphs }} pose={{ head: [-6, 0, 0], ...pose }} />
    </group>
  </group>
);
/** Campo cirúrgico: pano azul que segue o corpo (pernas e cúpula da barriga com a "janela" da pele pintada) e a tela de pano
 * presa em dois suportes na altura do peito. */
const Pano: React.FC<{ balanco?: number; alto?: number; cupula?: boolean; tela?: boolean }> = ({ balanco = 0, alto = 0.4, cupula = true, tela = true }) => {
  const y0 = MESA + 0.15;
  return (
    <group>
      {cupula && <>
        <mesh position={[0.42, y0 + 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.15, 28]} /><meshStandardMaterial color="#d99a4a" roughness={0.8} /></mesh>
        <mesh position={[0.42, y0 + 0.333, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.15, 0.19, 28]} /><meshStandardMaterial color={PANO_CLARO} roughness={0.9} /></mesh>
      </>}
      {/* tela de pano: dois suportes finos e o pano esticado */}
      {tela && <group position={[0.62, y0, 0]} rotation={[0, 0, balanco]}>
        {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, alto / 2 + 0.05, z]} castShadow><cylinderGeometry args={[0.014, 0.014, alto + 0.1, 8]} /><meshStandardMaterial color="#cfd6d6" metalness={0.5} roughness={0.4} /></mesh>)}
        <mesh position={[0, alto + 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 1.0, 8]} /><meshStandardMaterial color="#cfd6d6" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[0, alto / 2 + 0.02, 0]} castShadow><boxGeometry args={[0.012, alto - 0.04, 0.98]} /><meshStandardMaterial color={PANO_CLARO} roughness={0.9} side={2} /></mesh>
      </group>}
    </group>
  );
};


/** Cartão 2D: ONDE vai a anestesia (parte baixa das costas) e o que adormece (parte de baixo do corpo). */
const CartaoAnestesia: React.FC<{ f: number }> = ({ f }) => {
  const entra = tween(f, sec(2.1), sec(2.1) + 12, 0, 1, Easing.out(Easing.back(1.5)));
  const alvo = tween(f, sec(3.3), sec(3.3) + 10, 0, 1);
  const frio = tween(f, sec(4.2), sec(4.2) + 40, 0, 1, Easing.inOut(Easing.cubic));
  const pulso = 1 + 0.18 * Math.sin(f * 0.35) * alvo;
  return (
    <div style={{ position: "absolute", left: 590, top: 330, width: 450, height: 640, borderRadius: 36, background: "rgba(4,36,40,.82)", border: `5px solid ${MENTA}`, opacity: entra, transform: `scale(${0.7 + 0.3 * entra})`, transformOrigin: "100% 0%" }}>
      <svg viewBox="0 0 450 640" width="100%" height="100%">
        <defs>
          <clipPath id="corpoc"><path d="M205 120 C180 150 170 230 165 330 C160 420 175 470 175 600 L245 600 C250 520 250 470 262 430 C300 400 300 330 285 250 C275 190 255 140 235 120 Z" /></clipPath>
          <linearGradient id="gelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd8f0" /><stop offset="1" stopColor="#3ab0d8" /></linearGradient>
        </defs>
        <circle cx={222} cy={80} r={44} fill="#d39a74" />
        <path d="M205 120 C180 150 170 230 165 330 C160 420 175 470 175 600 L245 600 C250 520 250 470 262 430 C300 400 300 330 285 250 C275 190 255 140 235 120 Z" fill="#f4efe4" stroke="#b9b09c" strokeWidth={4} />
        <g clipPath="url(#corpoc)"><rect x={150} y={330 + (1 - frio) * 280} width={200} height={300} fill="url(#gelo)" opacity={0.85 * (frio > 0 ? 1 : 0)} /></g>
        <path d="M200 140 C185 220 178 300 185 380" stroke="#8a7f66" strokeWidth={5} strokeDasharray="3 12" strokeLinecap="round" fill="none" />
        <g opacity={alvo}>
          <circle cx={183} cy={345} r={26 * pulso} fill="none" stroke={MENTA} strokeWidth={7} />
          <circle cx={183} cy={345} r={9} fill={MENTA} />
          <path d="M120 345 L172 345" stroke={MENTA} strokeWidth={7} strokeLinecap="round" />
        </g>
        <text x={225} y={560} fontFamily={FONT} fontWeight={800} fontSize={0} fill="#fff">.</text>
      </svg>
      <div style={{ position: "absolute", left: 20, top: 440 - 90, width: 140, fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.1, color: MENTA, opacity: alvo }}>LOWER BACK</div>
      <div style={{ position: "absolute", left: 275, top: 470, width: 165, fontFamily: FONT, fontWeight: 800, fontSize: 28, lineHeight: 1.1, color: "#9ee6f7", opacity: frio > 0.2 ? 1 : 0 }}>NUMBS<br />THE LOWER<br />BODY</div>
    </div>
  );
};
const sec = (x: number) => Math.round(x * FPS);

/* ───────────── 5 · costas: anestesia ───────────── */
export const Cena5: React.FC = () => {
  const f = useCurrentFrame();
  const a = keyNum(f, [[0, 0.0], [50, 0.0], [195, 1.45]]); // atrás → lado
  const cam: Cam = { position: [0.3 + Math.sin(a) * 3.4, 1.7, -0.22 + Math.cos(a) * 3.4], target: [0.7, 1.1, -0.22], fov: 38 };
  const dot = tween(f, 40, 52, 0, 1);
  const POS: V3 = [0.3, MESA + 0.1 - 0.9 * ESC, -0.2];
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={cam}>
        <group position={POS} rotation={[0, Math.PI, 0]} scale={ESC}>
          <group scale={1 / ESC}>
            <BelCir hide={[...CIR.hide.filter((h) => h !== "shoe" && h !== "sole"), "shoeL", "shoeR"]} pose={{ "thigh.L": [-86, 0, 3], "thigh.R": [-86, 0, -3], "shin.L": [82, 0, 0], "shin.R": [84, 0, 0], "foot.L": [-6, 0, 0], "foot.R": [-6, 0, 0], spine: [18 + sin(f, 2, 1), 0, 0], head: [8, 0, 0] }}
              morphs={{ smile: 0.15, blink: autoBlink(f, FPS, 9) }}
              ik={{ "hand.L": { target: [0.2, 0.9, 0.32], pole: [0.8, 0.9, 0] }, "hand.R": { target: [-0.2, 0.9, 0.32], pole: [-0.8, 0.9, 0] } }} />
          </group>
          {/* ponto menta nas costas e cor fria */}
          <mesh position={[0, 0.92, -0.21]} scale={dot}><sphereGeometry args={[0.055, 16, 12]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={1.4} /></mesh>
        </group>
      </Palco>
      <CartaoAnestesia f={f} />
      <Falas ids={["surpresa2a"]} />
      <Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.15} />
    </AbsoluteFill>
  );
};

/* ───────────── 7 · piada: popup 2D (Lupa puxa o cobertor, Pipo gira na cama) ───────────── */
export const Cena7: React.FC = () => {
  const f = useCurrentFrame();
  const puxa = keyNum(f, [[10, 0], [38, 1], [54, 1], [100, 0]]);
  const gira = Math.sin(Math.min(1, Math.max(0, (f - 38) / 24)) * Math.PI) * 0 + tween(f, 38, 66, 0, 1);
  const entra = tween(f, 0, 12, 0.6, 1, Easing.out(Easing.back(1.6)));
  const pop = tween(f, 0, 8, 0, 1);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 55%, #052a30 100%)" }}>
      <div style={{ position: "absolute", left: 90, top: 380, width: 900, height: 680, borderRadius: 56, background: "#fbe9c9", border: `10px solid ${MENTA}`, overflow: "hidden", transform: `scale(${entra})`, opacity: pop, boxShadow: "0 24px 60px rgba(0,0,0,.45)" }}>
        <svg viewBox="0 0 900 680" width="100%" height="100%">
          <rect width="900" height="680" fill="#fbe9c9" />
          <rect x="0" y="470" width="900" height="210" fill="#e6c48f" />
          <rect x="60" y="40" width="260" height="210" rx="14" fill="#cdeefc" stroke="#fff7e8" strokeWidth="14" />
          <circle cx="150" cy="120" r="34" fill="#fff7d0" />
          {/* cama */}
          <rect x="190" y="380" width="560" height="120" rx="18" fill="#bfe6dc" />
          <rect x="170" y="320" width="40" height="200" rx="10" fill="#e9d6b4" />
          {/* Pipo dormindo/gira */}
          <g transform={`translate(${470 - gira * 40} ${355 - Math.sin(gira * Math.PI) * 40}) rotate(${gira * 360})`}>
            <ellipse cx="0" cy="0" rx="120" ry="48" fill="#ffd9b5" />
            <circle cx="-110" cy="-8" r="52" fill="#ffd9b5" />
            <path d="M-150 -38 q40 -40 80 -4 q-20 -4 -40 8 q-20 -6 -40 -4z" fill="#5a3a26" />
            <path d="M-128 -4 q8 -6 16 0 M-100 -4 q8 -6 16 0" stroke="#4a2c1a" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
          {/* cobertor sendo puxado */}
          <path d={`M${230 + puxa * 420} 340 Q${380 + puxa * 300} ${300 - puxa * 30} ${540 + puxa * 200} 350 L${540 + puxa * 200} 470 Q${380 + puxa * 300} 480 ${230 + puxa * 420} 470Z`} fill="#f59cb3" stroke="#e0809a" strokeWidth="6" />
          {/* Lupa */}
          <g transform={`translate(${770 - 0 * puxa} 300)`}>
            <rect x="-40" y="40" width="80" height="170" rx="26" fill="#ffffff" stroke="#cfd8d8" strokeWidth="4" />
            <circle cx="0" cy="0" r="52" fill="#ffd9b5" />
            <path d="M-54 -6 q4 -56 54 -52 q54 -2 54 52 q-18 -26 -54 -24 q-38 -2 -54 24z" fill="#1a2a55" />
            <circle cx="-18" cy="2" r="6" fill="#4a2c1a" /><circle cx="18" cy="2" r="6" fill="#4a2c1a" />
            <path d="M-16 24 q16 14 32 0" stroke="#4a2c1a" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d={`M-30 80 L${-70 - puxa * 120} 110`} stroke="#ffd9b5" strokeWidth="26" strokeLinecap="round" />
          </g>
          {/* sacudidinha de efeito */}
          {puxa > 0.8 && <g stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M330 300 l-30 -20 M360 280 l-10 -34 M400 275 l18 -32" /></g>}
        </svg>
      </div>
      <Falas ids={["piada"]} semVeu />
      <Audio src={staticFile("sfx/pop.wav")} volume={0.35} />
    </AbsoluteFill>
  );
};

/* ───────────── 6 · puxão, sem dor: rosto tranquilo (câmera do lado dos pés, por cima do pano baixo) ───────────── */
const CAM_PES = (f: number, dur: number, _z0 = 0, _z1 = 0): Cam => camLerp(f, dur, { position: [-1.1, 2.4, 2.9], target: [0.5, 1.2, 0], fov: 40 }, { position: [-0.5, 2.2, 2.6], target: [0.6, 1.2, 0], fov: 40 });
export const Cena6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={CAM_PES(f, 100)}>
        <Deitada morphs={{ smile: 0.25, blink: autoBlink(f, FPS, 8) }} />
        <Pano balanco={sin(f, 6, 0.04) + (Math.sin(f * 0.9) * 0.03) * (f > 40 && f < 75 ? 1 : 0)} />
      </Palco>
      <Falas ids={["surpresa2b"]} />
    </AbsoluteFill>
  );
};

/* ───────────── Centro: 8 e 9 (Lupa ao lado da mesa explicando com a prancheta) ───────────── */
const LUPA_C: V3 = [1.55, 0, -0.95];
const LUPA_R = 0.15;
const mundoDe = (pos: V3, r: number, t: V3): V3 => [pos[0] + (t[0] * Math.cos(r) + t[2] * Math.sin(r)) * ESC, pos[1] + t[1] * ESC, pos[2] + (-t[0] * Math.sin(r) + t[2] * Math.cos(r)) * ESC];
const Prancheta: React.FC<{ marca: number }> = ({ marca }) => (
  <group>
    <mesh castShadow><boxGeometry args={[0.36, 0.48, 0.02]} /><meshStandardMaterial color="#8a5a34" roughness={0.7} /></mesh>
    <mesh position={[0, 0, 0.013]}><boxGeometry args={[0.31, 0.42, 0.006]} /><meshStandardMaterial color="#ffffff" roughness={0.6} /></mesh>
    <mesh position={[0, 0.235, 0.02]}><boxGeometry args={[0.12, 0.04, 0.02]} /><meshStandardMaterial color="#cfd6d6" metalness={0.6} roughness={0.4} /></mesh>
    {[0.12, 0, -0.12].map((y, i) => (
      <group key={i} position={[0, y, 0.02]}>
        <mesh position={[-0.1, 0, 0]}><circleGeometry args={[0.025, 14]} /><meshBasicMaterial color={marca > i ? MENTA : "#d7dede"} /></mesh>
        <mesh position={[0.04, 0, 0]}><planeGeometry args={[0.15, 0.024]} /><meshBasicMaterial color="#6f9a9a" /></mesh>
      </group>
    ))}
  </group>
);
const LupaPrancheta: React.FC<{ f: number; fala: Fala; gesto?: number; marca?: number }> = ({ f, fala, gesto = 0, marca = 3 }) => {
  const mao = (t: V3) => t;
  const alvoE: V3 = mao([0.2, 1.02, 0.3]);
  const alvoD: V3 = mao([-0.12 - 0.1 * gesto, 1.0 + 0.1 * gesto, 0.34]);
  const centro = mundoDe(LUPA_C, LUPA_R, [0.04, 1.02, 0.36]);
  return (
    <>
      <Lupa pos={LUPA_C} rotY={LUPA_R}
        morphs={rostoFala({ smile: 0.35, browUp: 0.15 }, f, fala, 7)}
        pose={{ head: [4, -6 + sin(f, 1.4, 4), 0], spine: [sin(f, 2, 0.6), 0, 0] }}
        ik={{ "hand.L": { target: alvoE, pole: [0.7, 0.9, 0.0] }, "hand.R": { target: alvoD, pole: [-0.7, 0.9, 0.1] } }} />
      <group position={centro} rotation={[-0.25, LUPA_R, 0]}><Prancheta marca={marca} /></group>
    </>
  );
};
const CAM_LUPA = (f: number, dur: number): Cam => camLerp(f, dur, { position: [1.3, 1.8, 5.2], target: [1.2, 1.4, -0.4], fov: 42 }, { position: [1.3, 1.7, 4.4], target: [1.2, 1.4, -0.4], fov: 42 });

export const Cena8: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.cuidado1, GAP);
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={CAM_LUPA(f, dur)}>
        <Deitada morphs={{ smile: 0.35 + 0.2 * Math.sin(f / 15), blink: autoBlink(f, FPS, 8) }} />
        <Pano balanco={sin(f, 4, 0.02)} />
        <LupaPrancheta f={f} fala={FALAS.cuidado1} gesto={Math.max(0, sin(f, 3.2, 1))} marca={0} />
      </Palco>
      <Falas ids={["cuidado1"]} />
    </AbsoluteFill>
  );
};

const ITENS = [
  { w: 2, a: "EXPLAIN", b: "each step" },
  { w: 6, a: "LISTEN", b: "to the mother" },
  { w: 11, a: "PROTECT", b: "her privacy" },
];
export const Cena9: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.cuidado2, GAP);
  const tempos = ITENS.map((it) => Math.round(FALAS.cuidado2.words[it.w].t * FPS));
  const marca = tempos.filter((t) => f >= t + 4).length;
  const nod = f > 60 && f < 100 ? sin(f, 8, 5) : 0;
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={CAM_LUPA(f, dur)}>
        <Deitada morphs={{ smile: 0.3, blink: autoBlink(f, FPS, 8) }} pose={{ head: [-6 + nod, 0, 0] }} />
        <Pano />
        <LupaPrancheta f={f} fala={FALAS.cuidado2} gesto={tempos.some((t) => f > t && f < t + 30) ? 1 : 0} marca={marca} />
      </Palco>
      <div style={{ position: "absolute", left: 50, top: 330, width: 560, padding: "22px 28px", borderRadius: 32, background: "rgba(4,36,40,.84)", border: `5px solid ${MENTA}` }}>
        {ITENS.map((it, i) => {
          const o = tween(f, tempos[i] - 6, tempos[i] + 6, 0.35, 1);
          const ok = f >= tempos[i] + 4;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "10px 0", opacity: o, fontFamily: FONT }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, border: `5px solid ${MENTA}`, background: ok ? MENTA : "transparent", color: "#06353a", fontWeight: 900, fontSize: 40, lineHeight: "46px", textAlign: "center" }}>{ok ? "✓" : ""}</div>
              <div><div style={{ color: "#fff", fontWeight: 900, fontSize: 44, lineHeight: 1 }}>{it.a}</div><div style={{ color: "#cfeee6", fontWeight: 600, fontSize: 32 }}>{it.b}</div></div>
            </div>
          );
        })}
      </div>
      <Falas ids={["cuidado2"]} />
    </AbsoluteFill>
  );
};

export const Cena10: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.cuidado3, GAP);
  const cam = camLerp(f, dur, { position: [2.1, 2.1, 1.7], target: [0.55, 1.2, 0.4], fov: 32 }, { position: [1.55, 1.75, 1.35], target: [0.55, 1.2, 0.4], fov: 32 });
  const vem = tween(f, 4, 34, 0, 1, Easing.out(Easing.cubic));
  const aperta = tween(f, 56, 76, 0, 1);
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={cam}>
        <Deitada morphs={{ smile: 0.35, blink: autoBlink(f, FPS, 8) }} />
        <Pano tela={false} />
        {/* mão da Bel (palma para cima, no colchão); a da Lupa (jaleco) chega por cima e segura */}
        <group position={[0.55, MESA + 0.2, 0.5]} rotation={[0, Math.PI / 2, 0]}><Mao cor="#c98f6a" manga={AVENTAL} rotation={[-Math.PI / 2, 0, 0]} sleeve={0.6} open={0.85} /></group>
        <group position={[0.55 + 0.35 * (1 - vem), MESA + 0.27 + 0.18 * (1 - vem) - 0.03 * aperta, 0.52 + 0.55 * (1 - vem)]} rotation={[0, -Math.PI / 2 + 0.25 * (1 - aperta), 0]}><Mao cor="#e7b896" manga="#ffffff" rotation={[Math.PI / 2, 0, 0]} sleeve={0.7} open={1 - 0.45 * aperta} /></group>
      </Palco>
      <Falas ids={["cuidado3"]} />
    </AbsoluteFill>
  );
};

/* ───────────── 11 · nascimento: do ponto de vista da Bel ───────────── */
export const Cena11: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.nascimento, GAP);
  const sobe = tween(f, 24, 66, 0, 1, Easing.out(Easing.cubic));
  const desce = tween(f, dur - 52, dur - 10, 0, 1);
  const choro = tween(f, 58, 74, 0, 1) * (1 - 0.8 * desce);
  const x = 0.15 + 0.22 * desce;
  const y = 1.05 + 0.72 * sobe - 0.45 * desce;
  const z = 0.0;
  const cam: Cam = { position: [CAB + 0.05, 1.45, 0], target: [0.1, 1.52 - 0.12 * desce, 0], fov: 56, roll: sin(f, 1.2, 0.8) };
  const brilho = interpolate(f, [34, 42, 56], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Palco cen="centro" cam={cam}>
        <Pano alto={0.1} cupula={false} />
        <group position={[x, y, z]} rotation={[0.0, Math.PI / 2, 0.25 * desce]}>
          <Bebe scale={1.5} choro={choro} bracos={0.4 + 0.5 * choro} agita={choro} olhos={choro > 0.3 ? "fechados" : "abertos"} position={[0, -0.2, 0]} />
        </group>
        {desce < 0.2 && <>
          <Mao position={[x, y - 0.22, 0.17]} rotation={[0, -1.35, 0]} sleeve={0.9} open={0.6} />
          <Mao position={[x, y - 0.22, -0.17]} rotation={[0, -1.8, 0]} sleeve={0.9} open={0.6} />
        </>}
      </Palco>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,247,214,.95), rgba(255,247,214,0) 65%)", opacity: brilho, pointerEvents: "none" }} />
      <Falas ids={["nascimento"]} />
      <Audio src={staticFile("sfx/identidade/pulso.wav")} volume={0.25} />
    </AbsoluteFill>
  );
};

/* ───────────── 12 · duração: cortes se fecham; relógio dá uma volta ───────────── */
export const Cena12: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.duracao, GAP);
  const fecha = tween(f, 8, 40, 0, 1);
  const volta = tween(f, 22, dur - 6, 0, 1, Easing.inOut(Easing.cubic));
  const a = tween(f, 0, dur, 0.55, 0.15);
  const r = tween(f, 0, dur, 4.8, 6.6);
  const cam: Cam = { position: [0.35 + Math.sin(a) * r, 1.0, Math.cos(a) * r], target: [0.5, 0.75, 0], fov: 36 };
  return (
    <AbsoluteFill>
      <Palco cen="neutro" cam={cam}>
        <Maquete sep={1 - fecha} corte={1} corteU={1} fechado={fecha} f={f + 200} relogio={Math.max(0.001, volta)} />
      </Palco>
      <Falas ids={["duracao"]} />
      <Audio src={staticFile("sfx/tick.wav")} volume={0.12} />
    </AbsoluteFill>
  );
};

/* ───────────── 13 · calendário até 39 semanas ───────────── */
const CELULA = (k: number): V3 => [((k % 6) - 2.5) * 0.19, 1.77 - Math.floor(k / 6) * 0.145, -2.12];
const Calendario: React.FC<{ n: number; f: number }> = ({ n, f }) => (
  <group>
    <mesh position={[0, 1.33, -2.15]}><boxGeometry args={[1.3, 1.2, 0.03]} /><meshStandardMaterial color="#fffaf0" roughness={0.8} /></mesh>
    <mesh position={[0, 1.93, -2.13]}><boxGeometry args={[1.3, 0.14, 0.04]} /><meshStandardMaterial color="#0f7a7a" /></mesh>
    {Array.from({ length: 39 }, (_, k) => {
      const [cx, cy, cz] = CELULA(k);
      const cheio = k < n;
      const ultimo = k === 38;
      const pop = cheio ? 1 + 0.25 * Math.max(0, 1 - (f - 0) * 0 - Math.abs(n - 1 - k) * 0.9) : 1;
      return (
        <mesh key={k} position={[cx, cy, cz + 0.02]} scale={[pop, pop, 1]}>
          <boxGeometry args={[0.165, 0.12, 0.02]} />
          <meshStandardMaterial color={cheio ? (ultimo ? MENTA : "#ffd84a") : "#e6dcc8"} emissive={cheio && ultimo ? MENTA : "#000000"} emissiveIntensity={0.7} roughness={0.7} />
        </mesh>
      );
    })}
  </group>
);

export const Cena13: React.FC = () => {
  const f = useCurrentFrame();
  const ids: Id[] = ["surpresa3a", "surpresa3b"];
  const dur = planoFrames(ids);
  const n = Math.round(tween(f, 20, dur - 38, 0, 39, Easing.inOut(Easing.cubic)));
  const k = Math.max(0, n - 1);
  const [cx, cy] = CELULA(k);
  const px = cx + 0.4;
  const bate = Math.abs(sin(f, 7, 1)) * 0.05;
  const cam = camLerp(f, dur, { position: [0.3, 1.45, 5.2], target: [0.2, 1.3, -1.0], fov: 36 }, { position: [0.2, 1.1, 2.0], target: [-0.1, 1.05, -2.1], fov: 34 });
  const camFim = { position: cam.position, target: cam.target, fov: cam.fov };
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={camFim}>
        <Calendario n={n} f={f} />
        <Pipo pos={[px, 0, -1.75]} rotY={-Math.PI / 2}
          morphs={{ smile: 0.4, browUp: 0.3, blink: autoBlink(f, FPS, 3) }}
          pose={{ head: [4, 25, 0] }}
          ik={{ "hand.R": { target: [-0.27 + bate * 0, Math.min(1.1, cy / ESC), (px - cx) / ESC - 0.1 + bate], pole: [-0.5, 0.9, 0.1] } }} />
      </Palco>
      <Falas ids={ids} />
      {f > dur - 60 && (
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 230, color: "#ffd84a", textShadow: "0 8px 30px rgba(0,0,0,.6)", opacity: tween(f, dur - 60, dur - 46, 0, 1), transform: `scale(${tween(f, dur - 60, dur - 46, 0.5, 1, Easing.out(Easing.back(2)))})` }}>39</div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── 14 e 15 · conversa e CTA: os três juntos ───────────── */
const Trio: React.FC<{ f: number; fala: Fala; quem: "lupa" | "pipo"; cta?: boolean }> = ({ f, fala, quem, cta }) => {
  const arm = cta ? tween(f, 18, 40, 0, 1) : 0;
  return (
    <>
      <Bel pos={[-0.75, 0, 0]} rotY={0.5}
        morphs={{ smile: 0.55, blink: autoBlink(f, FPS, 11) }}
        pose={{ head: [2, 18 + sin(f, 1.5, 3), 0] }}
        ik={{ "hand.L": { target: [0.22, 0.96, 0.3], pole: [0.8, 0.9, -0.4] }, "hand.R": { target: [-0.22, 0.96, 0.3], pole: [-0.8, 0.9, -0.4] } }} />
      <Lupa pos={[0.8, 0, 0]} rotY={-0.5}
        morphs={rostoFala({ smile: 0.3 }, f, quem === "lupa" ? fala : null, 7)}
        pose={{ head: [2, -12 + sin(f, 1.3, 4), 0] }}
        ik={quem === "lupa" ? { "hand.R": { target: [-0.3, 1.05 + sin(f, 3, 0.05), 0.35], pole: [-0.7, 1.0, 0.2] } } : undefined} />
      <Pipo pos={[-0.15, 0, 0.55]} rotY={0.1}
        morphs={rostoFala({ smile: 0.5, browUp: 0.3 }, f, quem === "pipo" ? fala : null, 3)}
        pose={{ head: [-4, -10 * arm, 0], spine: [0, 0, 0] }}
        ik={cta ? { "hand.R": { target: [-0.3, 0.72, 0.3], pole: [-0.5, 0.7, -0.2] }, "hand.L": { target: [0.3 + 0.05 * arm, 0.9 + 0.55 * arm, 0.25], pole: [0.6, 0.8, -0.2] } } : undefined} />
    </>
  );
};

export const Cena14: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.decisao, GAP);
  const cam = camLerp(f, dur, { position: [0.1, 1.5, 5.2], target: [0.05, 1.3, 0], fov: 40 }, { position: [0.1, 1.6, 6.4], target: [0.05, 1.3, 0], fov: 40 });
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={cam}><Trio f={f} fala={FALAS.decisao} quem="lupa" /></Palco>
      <Falas ids={["decisao"]} />
    </AbsoluteFill>
  );
};

export const Cena15: React.FC = () => {
  const f = useCurrentFrame();
  const dur = frames(FALAS.cta, GAP);
  const cam = camLerp(f, dur, { position: [0.1, 1.6, 6.4], target: [0.05, 1.3, 0], fov: 40 }, { position: [0.1, 1.65, 7.0], target: [0.05, 1.35, 0], fov: 40 });
  const caixa = tween(f, 14, 30, 0, 1, Easing.out(Easing.back(1.8)));
  const digita = Math.max(0, Math.min(4, Math.floor((f - 36) / 4)));
  return (
    <AbsoluteFill>
      <Palco cen="quarto" cam={cam}><Trio f={f} fala={FALAS.cta} quem="pipo" cta /></Palco>
      <div style={{ position: "absolute", top: 330, left: 200, right: 160, padding: "22px 26px", borderRadius: 35, border: `4px solid ${MENTA}`, background: "#f7fbf4", fontFamily: FONT, fontSize: 56, fontWeight: 800, color: "#174a4b", textAlign: "center", opacity: caixa, transform: `scale(${0.6 + 0.4 * caixa})`, boxShadow: "0 10px 30px rgba(0,0,0,.3)" }}>
        {"BABY".slice(0, digita) || "Your comment…"} 💬
      </div>
      <Falas ids={["cta"]} />
    </AbsoluteFill>
  );
};

/* ───────────── 16 · foto final e cartão do canal ───────────── */
export const FECHO_FRAMES = frames(FALAS.fecho, GAP) + 42;
const CartaoFecho: React.FC<{ f: number }> = ({ f }) => {
  const w = FALAS.fecho.words;
  const q = (i: number) => Math.round(w[i].t * FPS);
  const lerp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const cartao = lerp(f, q(7) - 3, q(7) + 4);
  if (cartao <= 0) return null;
  const palavras = [{ txt: "SUTURE", i: 7 }, { txt: "IN", i: 8 }, { txt: "PIXELS", i: 9 }];
  const letra = (p: { txt: string; i: number }, k: number) => w[p.i].t * FPS + (Math.max(4, w[p.i].d * FPS - 2) * k) / p.txt.length;
  const Palavra: React.FC<{ p: { txt: string; i: number } }> = ({ p }) => (
    <span>{p.txt.split("").map((c, k) => { const t = f - letra(p, k); const o = t < 0 ? 0 : Math.min(1, t / 2); const s = t < 0 ? 0.6 : interpolate(t, [0, 5], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) }); return <span key={k} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - s) * 26}px) scale(${s})` }}>{c}</span>; })}</span>
  );
  const onda = Easing.inOut(Easing.sin)(lerp(f, q(9) - 2, q(9) + 12));
  const ia = lerp(f, q(9) + 4, q(9) + 14);
  const arroba = lerp(f, q(9) + 10, q(9) + 22);
  const caminho = `M0 20 ${Array.from({ length: 6 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 40 : 0} ${i * 100 + 100} 20`).join(" ")}`;
  return (
    <AbsoluteFill style={{ opacity: cartao, background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1.06, color: "#fff", letterSpacing: -2, textShadow: "0 8px 26px rgba(0,0,0,.6)" }}>
        <div><Palavra p={palavras[0]} /></div>
        <div><Palavra p={palavras[1]} /> <span style={{ color: MENTA }}><Palavra p={palavras[2]} /></span></div>
      </div>
      <svg width={600} height={44} style={{ position: "absolute", left: 240, top: 918 }}>
        <path d={caminho} fill="none" stroke={MENTA} strokeWidth={11} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - onda)} opacity={onda > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", opacity: arroba, fontFamily: FONT, fontWeight: 800, fontSize: 56, color: "#fff" }}>@sutureinpixels</div>
      <div style={{ position: "absolute", top: 1120, left: 70, right: 70, textAlign: "center", opacity: ia, fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6" }}>
        Video made with AI tools,<br />with human writing, direction and review.
      </div>
    </AbsoluteFill>
  );
};

export const Cena16: React.FC = () => {
  const f = useCurrentFrame();
  const clique = 26;
  const flash = interpolate(f, [clique, clique + 2, clique + 10], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = tween(f, clique + 4, clique + 34, 1, 0.7036, Easing.out(Easing.cubic));
  const inclina = tween(f, clique + 4, clique + 34, 0, -3);
  const borda = tween(f, clique + 4, clique + 24, 0, 1);
  const fundo = tween(f, clique + 4, clique + 24, 0, 1);
  const cam: Cam = { position: [0.1, 1.45, 6.2], target: [0.05, 1.25, 0], fov: 40 };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0b4a50, #052a30)` }}>
      <AbsoluteFill style={{ opacity: fundo, background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 55%, #052a30 100%)" }} />
      {/* a "foto": o plano 3D dentro de uma moldura de papel */}
      <div style={{ position: "absolute", left: 540 - 540 * s - 28 * borda * 0, top: 960 - 960 * s - 120 * borda, width: 1080, height: 1920, transform: `scale(${s}) rotate(${inclina}deg)`, transformOrigin: "50% 50%", boxShadow: borda > 0 ? "0 30px 80px rgba(0,0,0,.55)" : "none", outline: `${40 * borda}px solid #fffdf6`, borderBottom: "none" }}>
        <Palco cen="quarto" cam={cam}>
          <Bel pos={[-0.75, 0, 0]} rotY={0.4} morphs={{ smile: 0.85, squint: 0.3, blink: 0 }} pose={{ head: [0, 12, 0] }} ik={{ "hand.L": { target: [0.22, 0.96, 0.3], pole: [0.8, 0.9, -0.4] }, "hand.R": { target: [-0.22, 0.96, 0.3], pole: [-0.8, 0.9, -0.4] } }} />
          <Lupa pos={[0.8, 0, 0]} rotY={-0.4} morphs={{ smile: 0.8, blink: 0 }} pose={{ head: [0, -8, 0] }} ik={{ "hand.R": { target: [-0.28, 1.3, 0.2], pole: [-0.6, 1.1, 0.1] } }} />
          <Pipo pos={[-0.1, 0, 0.6]} rotY={0} morphs={{ smile: 0.9, browUp: 0.4, blink: 0 }} />
        </Palco>
        {borda > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: -100 * borda, height: 100 * borda, background: "#fffdf6" }} />}
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <Legenda texto={FALAS.fecho.text} palavras={FALAS.fecho.words} />
      <CartaoFecho f={f} />
      <AbsoluteFill style={{ background: "#0b4a50", opacity: interpolate(f, [FECHO_FRAMES - 12, FECHO_FRAMES - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), pointerEvents: "none" }} />
      <Audio src={staticFile("voice/cesarea/en-v4/fecho.mp3")} />
      <Sequence from={clique}><Audio src={staticFile("sfx/identidade/camera.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round(FALAS.fecho.words[7].t * FPS) - 3}><Audio src={staticFile("sfx/identidade/marca.wav")} volume={0.22} /></Sequence>
    </AbsoluteFill>
  );
};
