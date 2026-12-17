// Ep. 13, CORTE 5 "Fases e fecho": 10A Nico acordado + linha do tempo → 10B linha do tempo em tela cheia → 11 CTA (Zeca aponta
// a caixa de comentário) → 12 a Lupa acena, dolly out → 13 cartão final (ACORDADO, @ e aviso de IA, parado).
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, Easing } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { AMARELO, CerebroMapa, MENTA, type V3 } from "./Cerebro";
import { Chamada, FPS, framesDe, K, lerp, mix3, mixOrbita, orbita, PopupLupa, qp, Som, SombraTopo, Trilha, type Fala, type Orbita } from "./Comum";
import { Mesa } from "./Corte1";
import { CaixaComentario, Etapa } from "./Hud";
import { Camera, LuzesMapa, Palco } from "./Palco";
import { CABECA } from "./Sala";
import { FALA, ix, LANG, voz } from "./lang";
import { T } from "./text";

const tx = T(LANG);
const F_F: Fala = FALA.fases, F_C: Fala = FALA.cta, F_E: Fala = FALA.fecho;
export const F_FASES = framesDe(F_F);
export const F_CTA = framesDe(F_C) + 6;
const CARTAO = qp(F_E, ix(6, 8)); // "Sutura em Pixel": entra o cartão final
export const F_FECHO = CARTAO + 108;
export const C5_FRAMES = F_FASES + F_CTA + F_FECHO;
const C = CABECA;

/* ───────────── 10A e 10B · as fases ───────────── */
const Sol: React.FC = () => (
  <svg width="120" height="120" viewBox="-40 -40 80 80">
    {[...Array(8)].map((_, i) => <line key={i} x1="0" y1="-25" x2="0" y2="-34" stroke={AMARELO} strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
    <circle r="18" fill={AMARELO} />
  </svg>
);
const Lua: React.FC = () => (
  <svg width="120" height="120" viewBox="-40 -40 80 80"><path d="M6 -28 a28 28 0 1 0 22 40 a22 22 0 0 1 -22 -40z" fill="#dfe8ff" /></svg>
);
/** Um bloco da linha do tempo. `fixo` = o dos testes (sempre acordado); os outros alternam sol/lua. */
const Bloco: React.FC<{ titulo: string; sol: boolean; fixo?: boolean; largo?: boolean }> = ({ titulo, sol, fixo, largo }) => (
  <div style={{ width: largo ? 920 : 306, height: largo ? 196 : 270, boxSizing: "border-box", borderRadius: 30, background: fixo ? AMARELO : "rgba(3,32,35,.9)", border: fixo ? "6px solid #fff" : "6px dashed #bfeee0", display: "flex", flexDirection: largo ? "row" : "column", alignItems: "center", justifyContent: largo ? "flex-start" : "center", gap: largo ? 34 : 4, padding: largo ? "0 34px" : 0, fontFamily: FONT, color: fixo ? "#0b4a50" : "#fff" }}>
    <div style={{ width: 120, height: 120, borderRadius: 60, background: fixo ? "#0b4a50" : "transparent", flex: "none" }}>{sol ? <Sol /> : <Lua />}</div>
    <div style={{ textAlign: largo ? "left" : "center" }}>
      <div style={{ fontWeight: 800, fontSize: largo ? 42 : 40 }}>{titulo}</div>
      <div style={{ fontWeight: 900, fontSize: largo ? 62 : 38 }}>{sol ? tx.acordado : tx.dormindo}</div>
    </div>
  </div>
);

const ROSTO: Orbita = { alvo: [C[0] + 0.02, C[1] + 0.05, 0.1], yaw: 6, pitch: 10, dist: 2.1, fov: 34, roll: 16 };
const Fases: React.FC = () => {
  const f = useCurrentFrame();
  const tela = qp(F_F, ix(6, 8)); // "No começo"
  const varia = Math.floor(Math.max(0, f - tela) / 16) % 2 === 0;
  const cresce = lerp(f, tela, tela + 12, 0, 1);
  const nico: Morphs = { smile: 0.6, browUp: 0.25, blink: autoBlink(f, FPS, 44) };
  return (
    <AbsoluteFill>
      {f < tela ? (
        <>
          <Palco cam={orbita(ROSTO)} luzes="sala" fundo="#0b4a50"><Mesa morphs={nico} janela={0.6} /></Palco>
          <SombraTopo />
          <div style={{ position: "absolute", top: 350, left: 65, display: "flex", gap: 16, opacity: lerp(f, 4, 14, 0, 1) }}>
            <Bloco titulo={tx.comeco} sol={false} />
            <Bloco titulo={tx.testes} sol fixo />
            <Bloco titulo={tx.fim} sol={false} />
          </div>
        </>
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#06343a,#0b4a50)" }}>
          <div style={{ position: "absolute", top: 350, left: 80, display: "flex", flexDirection: "column", gap: 22, transform: `scale(${0.85 + 0.15 * cresce})` }}>
            <Bloco largo titulo={tx.comeco} sol={!varia} />
            <Bloco largo titulo={tx.testes} sol fixo />
            <Bloco largo titulo={tx.fim} sol={varia} />
          </div>
        </AbsoluteFill>
      )}
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.fases} f={f} entra={qp(F_F, ix(3, 4))} />
      <PopupLupa fala={F_F} f={f} D={240} esq={40} topo={995} />
      <Legenda texto={F_F.text} palavras={F_F.words} />
      <Audio src={staticFile(voz("fases"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 11 · CTA ───────────── */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const zeca: Morphs = falando({ smile: 0.8, browUp: 0.4, blink: autoBlink(f, FPS, 12) }, f, visemesFromWords(F_C.words, FPS));
  const aponta = lerp(f, 4, 20, 0, 1);
  const push = lerp(f, 0, F_CTA, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#08303a" }}>
      <ThreeCanvas width={1080} height={1920}>
        <color attach="background" args={["#08303a"]} />
        <Camera position={[0, 2.3, 6.1 - 0.18 * push]} target={[0, 2.16, 0]} fov={30} />
        <LuzesMapa />
        <group position={[0.55, 2.5, -1.6]} rotation={[0, -Math.PI / 2, 0]} scale={1.7}>
          <CerebroMapa modo="mapa" acesas={{ fala: 0.6, mover: 0.6, sentir: 0.6 }} />
        </group>
        <group scale={K}>
          <Cast3D id="zeca_v3" scale={1} rotY={0.1} morphs={zeca} hide={["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"]}
            pose={{ head: [-3, 5 * Math.sin(f / 9), 0] }}
            ik={{ "hand.L": { target: mix3([0.34, 0.95, 0.06], [0.36, 1.76, 0.3], aponta), pole: [0.45, 0.3, 0.1] } }} />
        </group>
      </ThreeCanvas>
      <SombraTopo />
      <Chamada texto={tx.cta} f={f} entra={qp(F_C, 1)} />
      <div style={{ position: "absolute", left: 370, top: 380 }}>
        <CaixaComentario texto={tx.comentario.slice(0, Math.max(0, Math.floor((f - qp(F_C, 1)) / 2)))} t={lerp(f, 6, 16, 0, 1, Easing.linear)} cursor={Math.floor(f / 8) % 2 === 0} />
      </div>
      <Legenda texto={F_C.text} palavras={F_C.words} />
      <Audio src={staticFile(voz("cta"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 12 e 13 · fecho e cartão final ───────────── */
const LUPA_POS: V3 = [-1.2, 0, 0.12];
const PM0: Orbita = { alvo: [C[0] - 0.24, C[1] + 0.19, 0.1], yaw: -6, pitch: 8, dist: 2.8, fov: 34, roll: 0 };
const PM1: Orbita = { alvo: [C[0] - 0.16, C[1] + 0.12, 0.1], yaw: -9, pitch: 9, dist: 3.5, fov: 34, roll: 0 };

const Cartao: React.FC<{ f: number }> = ({ f }) => {
  const letras = Math.max(0, Math.floor((f - CARTAO - 4) / 2.5));
  const onda = lerp(f, CARTAO + 22, CARTAO + 36, 0, 1);
  const linha = lerp(f, CARTAO + 30, CARTAO + 42, 0, 1);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#06343a,#0b4a50 60%,#06343a)", fontFamily: FONT, textAlign: "center", color: "#fff" }}>
      <div style={{ position: "absolute", top: 540, left: 0, right: 0, fontWeight: 900, fontSize: 148 }}>
        {tx.cartaoPalavra.split("").map((c, i) => <span key={i} style={{ opacity: i < letras ? 1 : 0 }}>{c}</span>)}
      </div>
      {LANG === "en" && <div style={{ position: "absolute", top: 430, left: 0, right: 0, fontWeight: 800, fontSize: 64, color: MENTA, opacity: onda }}>Suture in Pixels</div>}
      <svg width="760" height="50" viewBox="0 0 760 50" style={{ position: "absolute", top: 730, left: 160 }}>
        <path d="M10 25 q37 -26 74 0 t74 0 t74 0 t74 0 t74 0 t74 0 t74 0 t74 0 t74 0 t74 0" fill="none" stroke={MENTA} strokeWidth="10" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - onda)} />
      </svg>
      <div style={{ position: "absolute", top: 815, left: 540 - 250 * linha, width: 500 * linha, height: 4, background: "#fff" }} />
    </AbsoluteFill>
  );
};
/** O @ e o aviso ficam numa camada própria, por cima de tudo. */
const Assinatura: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ fontFamily: FONT, textAlign: "center", zIndex: 10, opacity: lerp(f, CARTAO + 30, CARTAO + 40, 0, 1) }}>
    <div style={{ position: "absolute", top: 870, left: 0, right: 0, fontWeight: 900, fontSize: 82, color: MENTA }}>{tx.arroba}</div>
    <div style={{ position: "absolute", top: 1030, left: 100, right: 100, fontWeight: 800, fontSize: 40, lineHeight: 1.25, color: "#fff" }}>{tx.avisoIA}</div>
  </AbsoluteFill>
);

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = orbita(mixOrbita(PM0, PM1, lerp(f, 0, CARTAO + 8, 0, 1)));
  const lupa = falando({ smile: 0.7, browUp: 0.3, blink: autoBlink(f, FPS, 19) }, f, visemesFromWords(F_E.words, FPS));
  const acena = Math.sin(f / 5) * lerp(f, 6, 18, 0, 1);
  const posar = (root: THREE.Object3D) => {
    segurarLupa(root, new THREE.Vector3(-1.04 + 0.07 * acena, 1.34 - 0.015 * Math.abs(acena), 0.58).multiplyScalar(K), new THREE.Vector3(0.2, 0.2, 1), [0.3, 0.6, 0.6], [0, 0, 0], { torcao: 0, rolo: 2.3 });
  };
  const cartao = lerp(f, CARTAO - 3, CARTAO + 6, 0, 1);
  return (
    <AbsoluteFill>
      {cartao < 1 && (
        <>
          <Palco cam={cam} luzes="sala" fundo="#0b4a50">
            <Mesa morphs={{ smile: 0.6, blink: autoBlink(f, FPS, 66), lookLeft: 0.6 }} janela={0.4}>
              <group position={LUPA_POS}>
                <Cast3D id="lupa_v3" scale={1} rotY={0.55} hide={["mag_shine"]} morphs={lupa} pose={{ head: [6, 0, 0], spine: [3, 0, 0] }} onPosed={posar} />
              </group>
            </Mesa>
          </Palco>
          <SombraTopo />
          <div style={{ position: "absolute", top: 176, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, lineHeight: 1.12, color: "#fff", background: "rgba(3,32,35,.8)", border: `4px solid ${MENTA}`, borderRadius: 22, padding: "14px 18px" }}>{tx.aviso}</div>
        </>
      )}
      {cartao > 0 && <AbsoluteFill style={{ opacity: cartao }}><Cartao f={f} /></AbsoluteFill>}
      <Legenda texto={F_E.text} palavras={F_E.words} />
      <Assinatura f={f} />
      <Audio src={staticFile(voz("fecho"))} />
    </AbsoluteFill>
  );
};

export const Corte5: React.FC = () => {
  const i2 = F_FASES, i3 = F_FASES + F_CTA;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Sequence durationInFrames={F_FASES}><Fases /></Sequence>
      <Sequence from={i2} durationInFrames={F_CTA}><Cta /></Sequence>
      <Sequence from={i3} durationInFrames={F_FECHO}><Fecho /></Sequence>
      <Trilha total={C5_FRAMES} />
      <Som de={4} arq="pop" vol={0.22} />
      <Som de={qp(F_F, ix(6, 8))} arq="whoosh" vol={0.16} />
      <Som de={qp(F_F, ix(6, 8)) + 16} arq="tick" vol={0.35} />
      <Som de={qp(F_F, ix(6, 8)) + 32} arq="tick" vol={0.35} />
      <Som de={qp(F_F, ix(6, 8)) + 48} arq="tick" vol={0.35} />
      <Som de={i2 - 5} arq="whoosh" vol={0.18} />
      <Som de={i2 + 8} arq="pop" vol={0.26} />
      <Som de={i2 + qp(F_C, 3)} arq="chime" vol={0.2} />
      {tx.cartaoPalavra.split("").map((_, i) => <Som key={i} de={i3 + CARTAO + 4 + Math.round(i * 2.5)} arq="type" vol={0.22} dur={6} />)}
      <Som de={i3 + CARTAO + 30} arq="identidade/marca" vol={0.3} />
    </AbsoluteFill>
  );
};
