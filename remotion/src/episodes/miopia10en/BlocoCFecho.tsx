// Ep. 10 (miopia a laser), BLOCO C · CENA 18 = "fecho" (plano 04c, cena 18) + cartão da marca.
// Fala da Lupa: "Este vídeo não substitui consulta com oftalmologista. Sutura em Pixel."
// De volta ao consultório (corte seco do CTA na rua). PM, nível do olhar, dolly out leve. A Lupa, na frente, acena com a lupa
// (o braço balança do ombro e do cotovelo; a pegada não muda); ao fundo, o Nico na maca sorrindo e o Zeca acenando.
// Aviso escrito no alto, em caixa escura com borda menta, do quadro 8 até o fim. No "Sutura" entra o cartão da marca (padrão
// dos Ep. 05/06: "SUTURA EM PIXEL" letra a letra no ritmo da voz, sublinhado ondulado menta, linha de transparência sobre IA)
// e o fim escurece (~0,8 s). Duração = fala + 1,0 s (como o fecho do Ep. 06: o cartão precisa de ar antes do escuro).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/miopia/en-v4/fecho.words.json";
import { CAST_SCALE } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { bocaTriste } from "../apendicite06/rostoZeca";
import { duracao, lerp, MENTA, mix3, qw, Sfx, type V3 } from "./BlocoCComum";
import { Sala, type CamC } from "./BlocoCSala";

const FPS = 30;
export const C18_FRAMES = duracao(fala, 1.0);
const q = (i: number) => qw(fala, i);
const fimDe = (i: number) => (fala.words[i].t + fala.words[i].d) * FPS;
const T = { aviso: 8, sutura: q(11), pixel: q(13), fimFala: Math.round(fimDe(13)) };

const LUPA_P: V3 = [2.4, 0, 0.72];
const LUPA_R = Math.PI / 2 - 0.2;
/** Lupa erguida ao lado da cabeça (espaço do personagem; mesmos valores do fecho do Ep. 06, que era em metros do mundo
 * para a Lupa a 1,3; aqui o grupo do elenco multiplica por CAST_SCALE). */
const VIDRO: V3 = [-0.26, 1.96, 0.45];
const NORMAL: V3 = [-0.15, 0.1, 1];
const POLO: [number, number, number] = [-0.6, -0.6, -0.6];
const ZECA_P: V3 = [1.45, 0, -0.27];
const CAM0: CamC = { position: [10.2, 2.95, 1.1], target: [3.0, 2.57, 0.65], fov: 39 };
const CAM1: V3 = [10.55, 3.0, 1.15];

const gira = (p: V3, rotY: number): V3 => {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

/** Cartão da marca (cópia do fecho do Ep. 06, com os índices das palavras desta fala). */
const CartaoMarca: React.FC<{ f: number }> = ({ f }) => {
  const palavras = [{ txt: "SUTURE", i: 11 }, { txt: "IN", i: 12 }, { txt: "PIXELS", i: 13 }];
  const letra = (w: { txt: string; i: number }, k: number) => {
    const t0 = fala.words[w.i].t * FPS;
    const d = Math.max(4, fala.words[w.i].d * FPS - 2);
    return t0 + (d * k) / w.txt.length;
  };
  const Palavra: React.FC<{ w: { txt: string; i: number } }> = ({ w }) => (
    <span>
      {w.txt.split("").map((c, k) => {
        const t = f - letra(w, k);
        const o = t < 0 ? 0 : Math.min(1, t / 2);
        const s = t < 0 ? 0.6 : interpolate(t, [0, 5], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
        return <span key={k} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - s) * 26}px) scale(${s})` }}>{c}</span>;
      })}
    </span>
  );
  const onda = lerp(f, q(13) - 2, q(13) + 12, 0, 1, Easing.inOut(Easing.sin));
  const ia = lerp(f, q(13) + 4, q(13) + 14, 0, 1);
  const caminho = `M0 20 ${Array.from({ length: 6 }, (_, i) => `Q${i * 100 + 50} ${i % 2 ? 40 : 0} ${i * 100 + 100} 20`).join(" ")}`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, #17686d 0%, #0b4a50 45%, #052a30 100%)" }}>
      <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1.06, color: "#fff", letterSpacing: -2, textShadow: "0 8px 26px rgba(0,0,0,.6)" }}>
        <div><Palavra w={palavras[0]} /></div>
        <div><Palavra w={palavras[1]} /> <span style={{ color: MENTA }}><Palavra w={palavras[2]} /></span></div>
      </div>
      <svg width={600} height={44} style={{ position: "absolute", left: 240, top: 958 }}>
        <path d={caminho} fill="none" stroke={MENTA} strokeWidth={11} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 * (1 - onda)} opacity={onda > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 1060, left: 70, right: 70, textAlign: "center", opacity: ia, fontFamily: FONT, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: "#cfeee6" }}>
        Video made with AI tools,<br />with human writing, direction and review.
      </div>
    </AbsoluteFill>
  );
};

export const C18Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const BOCA = visemesFromWords(fala.words, FPS);
  const lupa = falando({ smile: 0.6, browUp: 0.25, squint: 0.1, blink: autoBlink(f, FPS, 23) }, f, BOCA);
  const ergue = lerp(f, 0, 14, 0.55, 1, Easing.out(Easing.cubic));
  const balanco = Math.sin((f / FPS) * 1.6 * 2 * Math.PI) * 0.1 * lerp(f, 6, 16, 0, 1);
  const vLocal: V3 = [VIDRO[0] + balanco, VIDRO[1] - 0.45 * (1 - ergue), VIDRO[2]];
  const vg = gira(vLocal, LUPA_R);
  const vidroMundo = new THREE.Vector3(LUPA_P[0] * CAST_SCALE + vg[0] * CAST_SCALE, vg[1] * CAST_SCALE, LUPA_P[2] * CAST_SCALE + vg[2] * CAST_SCALE);
  const nMundo = new THREE.Vector3(...gira(NORMAL, LUPA_R));
  const resp = Math.sin((f / FPS) * 0.45 * 2 * Math.PI);
  const posar = (root: THREE.Object3D) => {
    segurarLupa(root, vidroMundo, nMundo, POLO, [0, 0, 0], { torcao: 0, rolo: 1.2 });
  };
  // Zeca acena com a mão esquerda (o lado de fora do quadro, para não tapar o Nico) (do ombro e do cotovelo)
  const acZ = Math.sin((f / FPS) * 2.0 * 2 * Math.PI) * 0.07 * lerp(f, 4, 14, 0, 1);
  const maoZ: V3 = [0.31 - acZ, 1.62, 0.24];
  const zeca: Morphs = { browUp: 0.45, squint: 0.15, blink: autoBlink(f, FPS, 40) };
  const k = lerp(f, 0, T.sutura, 0, 1, Easing.inOut(Easing.sin));
  const cartao = lerp(f, T.sutura - 3, T.sutura + 4, 0, 1);
  const escuro = lerp(f, T.fimFala + 6, C18_FRAMES - 1, 0, 1, Easing.inOut(Easing.sin));
  const aviso = lerp(f, T.aviso, T.aviso + 10, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      {cartao < 1 ? (
        <AbsoluteFill>
          <Sala
            cam={{ ...CAM0, position: mix3(CAM0.position, CAM1, k) }}
            esconde={["RailR", "RailBracketR", "RailKnobR"]}
            nico={{ morphs: { smile: 0.7, cheeks: 0.3, browUp: 0.2, blink: autoBlink(f, FPS, 9) }, pose: { head: [0, 6, 3] }, ik: { "hand.L": { target: [0.15, 0.98, 0.24], pole: [0.5, 1.0, -0.2] }, "hand.R": { target: [-0.15, 0.98, 0.24], pole: [-0.5, 1.0, -0.2] } } }}
            lupa={{ pos: LUPA_P, rotY: LUPA_R, hide: [], morphs: lupa, pose: { spine: [0.6 * resp, -3, 0], neck: [0, 0, 0], head: [-2, -4, 4 + 2 * Math.sin((f / FPS) * 0.8 * 2 * Math.PI)] }, onPosed: posar }}
            zeca={{ pos: ZECA_P, rotY: Math.PI / 2 - 0.25, morphs: zeca, onPosed: bocaTriste(0, 0), pose: { head: [2, 4, 0] }, ik: { "hand.L": { target: maoZ, pole: [0.5, 0.7, 0.0] } } }}
          />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 70% at 50% 45%, rgba(3,40,44,0) 55%, rgba(3,30,34,.55) 100%)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,.55) 0%, rgba(3,40,44,.2) 20%, rgba(3,40,44,0) 32%, rgba(3,40,44,0) 76%, rgba(3,40,44,.45) 100%)" }} />
        </AbsoluteFill>
      ) : null}
      {cartao > 0 ? <AbsoluteFill style={{ opacity: cartao }}><CartaoMarca f={f} /></AbsoluteFill> : null}
      <div style={{ position: "absolute", left: 50, right: 50, top: 170, textAlign: "center", opacity: aviso, transform: `translateY(${(1 - aviso) * -16}px)` }}>
        <div style={{ display: "inline-block", background: "rgba(4,36,40,.9)", border: `4px solid ${MENTA}`, borderRadius: 30, padding: "20px 36px 24px", fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.22, color: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,.35)" }}>
          This video <span style={{ color: MENTA }}>does not replace</span><br />a visit to an eye doctor.
        </div>
      </div>
      <Legenda texto={fala.text} palavras={fala.words} />
      <AbsoluteFill style={{ background: "#021417", opacity: escuro }} />
      <Audio src={staticFile("voice/miopia/en-v4/fecho.mp3")} />
      <Sfx de={T.aviso} som="identidade/rotulo" vol={0.25} />
      <Sfx de={T.sutura - 3} som="whoosh-low" vol={0.15} />
      <Sfx de={T.pixel - 2} som="identidade/marca" vol={0.3} />
    </AbsoluteFill>
  );
};
