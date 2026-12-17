// Lote Eps. 16, 17 e 12 (só PT): linha do tempo presa à voz, legenda, popups, trilha única e efeitos de identidade.
// Mesmo modelo da montagem do Ep. 15 (vesicula15/falas.ts + Video.tsx). Duração da cena = fala + 0,3 s.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cast3D, CAST_SCALE, type CastId } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { falando } from "../catarata05/Mergulho";
import { CamProps } from "../miopia10/comum";
import { clamp01, MENTA, type V3 } from "../rim14/comum";
import { blocos, type Palavra } from "./blocos";

export const FPS = 30;
export const F_CARTAO = 75;
export type Fala = { text: string; duration: number; words: Palavra[] };

const eio = Easing.bezier(0.45, 0, 0.2, 1);
export const anda = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: eio });
export const some = (f: number, a: number, d = 8) => clamp01((f - a) / d);

export const framesDe = (f: Fala) => Math.ceil((f.duration + 0.3) * FPS);
const norm = (s: string) => s.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

export const episodio = <Id extends string>(pasta: string, ordem: readonly Id[], falas: Record<Id, Fala>, marcas?: Record<string, string>) => {
  let t = 0;
  const cenas = ordem.map((id) => {
    const n = framesDe(falas[id]);
    const c = { id, de: t, n };
    t += n;
    return c;
  });
  /** Quadro (local) em que a palavra começa (`vez` = qual ocorrência). */
  const marca = (id: Id, pt: string, n0 = 0) => {
    // em outro idioma, `marcas["cena:palavraPT"]` = "palavra" ou "palavra#ocorrência"
    const [palavra, vez] = marcas ? [marcas[`${id}:${pt}`]?.split("#")[0] ?? pt, Number(marcas[`${id}:${pt}`]?.split("#")[1] ?? 0)] : [pt, n0];
    const w = falas[id].words.filter((x) => norm(x.text) === norm(palavra))[vez];
    if (!w) throw new Error(`marca "${palavra}" não achada em ${id}`);
    return Math.round(w.t * FPS);
  };
  const n = (id: Id) => framesDe(falas[id]);
  /** Rosto falando a fala `id` no quadro local f. */
  const rosto = (id: Id, f: number, base: Morphs = {}) => falando({ smile: 0.5, browUp: 0.2, blink: autoBlink(f, FPS, 19), ...base }, f, visemesFromWords(falas[id].words, FPS));
  return { pasta, falas, cenas, cartao: t, total: t + F_CARTAO, marca, n, rosto };
};

/** Legenda palavra a palavra (y 1240 a 1350). */
export const Legenda: React.FC<{ fala: Fala }> = ({ fala }) => {
  const t = useCurrentFrame() / FPS;
  const l = blocos(fala.text.replace(/\[[^\]]*\]\s*/g, ""), fala.words);
  const i = l.findIndex((b, k) => t >= b.ini - 0.05 && t < (l[k + 1] ? Math.min(l[k + 1].ini - 0.05, b.fim + 0.6) : b.fim + 0.45));
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1240, left: 70, right: 140, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(4,36,40,.78)", borderRadius: 22, padding: "14px 28px 18px", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.14, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,.85)", textWrap: "balance" } as React.CSSProperties}>
        {l[i].itens.map((w, k) => (
          <span key={k} style={{ color: t >= w.t && t < (l[i].itens[k + 1]?.t ?? 1e9) ? MENTA : "#fff" }}>{w.text} </span>
        ))}
      </div>
    </div>
  );
};

/** Popup redondo com a cabeça 3D falando. `alvoY` em unidades CAST_SCALE (1,5 x metros). */
export const Popup: React.FC<{ id: CastId; morphs: Morphs; f: number; entra?: number; alvoY: number; dist?: number; hide?: string[]; esq?: number; topo?: number; D?: number; tint?: Record<string, string>; liso?: string[] }> = ({ id, morphs, f, entra = 0, alvoY, dist = 2.5, hide, esq = 756, topo = 340, D = 280, tint, liso }) => {
  if (f < entra) return null;
  const s = Easing.out(Easing.back(1.5))(clamp01((f - entra) / 9));
  const pos: V3 = [0.25, alvoY + 0.04, dist];
  return (
    <div style={{ position: "absolute", left: esq, top: topo, width: D, height: D, transform: `scale(${s})`, borderRadius: "50%", overflow: "hidden", border: `8px solid ${MENTA}`, boxSizing: "border-box", boxShadow: "0 14px 36px rgba(0,0,0,.6)", background: "#8fc9c2" }}>
      <ThreeCanvas width={D - 16} height={D - 16}>
        <color attach="background" args={["#8fc9c2"]} />
        <CamProps position={pos} target={[0, alvoY, 0]} fov={23} />
        <hemisphereLight args={["#ffffff", "#2d6b6b", 1.0]} />
        <directionalLight position={[1, 4, 3]} intensity={1.3} />
        <group scale={CAST_SCALE}>
          <Cast3D id={id} scale={1} rotY={0.12} hide={hide} morphs={morphs} tint={tint} liso={liso} pose={{ head: [3 + 1.5 * Math.sin(f / 13), 3 * Math.sin(f / 19), 0] }} />
        </group>
      </ThreeCanvas>
    </div>
  );
};

/** [cena | "cartao", quadro local, arquivo em public/sfx, volume, duração?] */
export type Som<Id extends string> = [Id | "cartao", number, string, number, number?];
type Ep<Id extends string> = ReturnType<typeof episodio<Id>>;

export function Montagem<Id extends string>({ ep, Cenas, Cartao, sons }: { ep: Ep<Id>; Cenas: Record<Id, React.FC>; Cartao: React.FC; sons: Som<Id>[] }) {
  const de = (id: Id | "cartao") => (id === "cartao" ? ep.cartao : ep.cenas.find((c) => c.id === id)!.de);
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      {ep.cenas.map(({ id, de: ini, n }) => {
        const Cena = Cenas[id] as React.FC;
        return (
          <Sequence key={id} from={ini} durationInFrames={n} name={id}>
            <Cena />
            <Legenda fala={ep.falas[id]} />
            <Audio src={staticFile(`${ep.pasta}/${id}.mp3`)} />
          </Sequence>
        );
      })}
      <Sequence from={ep.cartao} name="cartao"><Cartao /></Sequence>
      <Audio src={staticFile("sfx/identidade/trilha-a.wav")} loop volume={(f) => 0.13 * Math.min(1, (f + 6) / 20) * Math.min(1, Math.max(0, ep.total - f) / 24)} />
      {sons.map(([id, f, arq, vol, dur], i) => (
        <Sequence key={i} from={Math.max(0, de(id) + f)} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${arq}.wav`)} volume={vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
}
