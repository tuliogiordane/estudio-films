// Ep. 05, trecho "incisão": o mesmo olho em corte; a lâmina chega pelo próprio eixo (movimento reto de mão),
// abre a pequena passagem na borda da córnea e sai. Sem sangue. Termina aproximando no cristalino.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/incisao.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho, type Enquadre } from "./Estudo";
import { Eixo, Lamina } from "./Instrumentos";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const INCISAO05_FRAMES = 138; // duração da decupagem
const TOCA = 35; // a ponta encosta na córnea ("incisão")

type V = [number, number, number];
const DENTRO: V = [4.15, 10.2, 0.5]; // pose aprovada no quadro parado
const FORA: V = [9.6, 12.3, 0.9];
export const EIXO = new THREE.Vector3(...FORA).sub(new THREE.Vector3(...DENTRO)).normalize();
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** Quanto a ponta está recuada ao longo do eixo (0 = dentro). */
const recuo = (f: number) => 9 - 7.2 * suave(f, 4, TOCA) - 1.8 * suave(f, TOCA + 3, 58) + 1.8 * suave(f, 74, 88) + 9 * suave(f, 88, 116);

/** Perto do fim, a câmera chega no cristalino para o próximo trecho. */
const enquadre = (f: number): Enquadre => {
  const k = suave(f, 114, INCISAO05_FRAMES);
  return { largura: 17 - 5 * k, centro: [1.3 * (1 - k), 9.5 - 0.9 * k, 0], elev: 15 };
};

/** Posição na tela de um ponto do olho, com a mesma câmera do EstudoOlho. */
export const naTela = (p: V, e: Enquadre, width: number, height: number): [number, number] => {
  const alto = (e.largura * height) / width;
  const d = alto / 2 / Math.tan((18 * Math.PI) / 360);
  const a = (e.elev * Math.PI) / 180;
  const alvo = new THREE.Vector3(...e.centro);
  alvo.y -= (105 / height) * alto;
  const c = new THREE.PerspectiveCamera(18, width / height, 1, 600);
  c.position.set(alvo.x, alvo.y + Math.sin(a) * d, alvo.z + Math.cos(a) * d);
  c.lookAt(alvo);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
};

/** Onde a lâmina atravessa a borda da córnea (medido sobre o eixo). */
export const ENTRADA = new THREE.Vector3(...DENTRO).addScaledVector(EIXO, 1.25).toArray() as V;

export const Incisao05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const r = recuo(f);
  const ponta = new THREE.Vector3(...DENTRO).addScaledVector(EIXO, r);
  const cabo = new THREE.Vector3(...FORA).addScaledVector(EIXO, r);
  const e = enquadre(f);
  const entrada = naTela(ENTRADA, e, width, height);
  const abre = suave(f, TOCA + 8, 56);
  // direção da parede da córnea na tela (perpendicular ao corte)
  const a = naTela([ENTRADA[0] - EIXO.y * 0.42, ENTRADA[1] + EIXO.x * 0.42, ENTRADA[2]], e, width, height);
  const dir = [a[0] - entrada[0], a[1] - entrada[1]];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho
        vista="cirurgia"
        enquadre={e}
        desenho={
          <>
            <Olho turvo={1} pupila={3.4} />
            <Eixo ponta={ponta.toArray() as V} fora={cabo.toArray() as V} giro={-0.55}>
              <Lamina />
            </Eixo>
          </>
        }
      />
      {/* a passagem aberta na borda da córnea fica visível depois que a lâmina sai */}
      {abre > 0 ? (
        <svg width={width} height={height} style={{ position: "absolute", opacity: abre * suave(f, 74, 90) }}>
          <line x1={entrada[0] - dir[0]} y1={entrada[1] - dir[1]} x2={entrada[0] + dir[0]} y2={entrada[1] + dir[1]} stroke="#f4fdff" strokeWidth={17} strokeLinecap="round" />
          <line x1={entrada[0] - dir[0]} y1={entrada[1] - dir[1]} x2={entrada[0] + dir[0]} y2={entrada[1] + dir[1]} stroke="#12555c" strokeWidth={8} strokeLinecap="round" />
        </svg>
      ) : null}
      <Etapa texto={tx.etapaAcesso} entra={0} />
      <AbsoluteFill style={{ opacity: 1 - suave(f, 108, 118) }}>
        <Rotulo texto={tx.incisao} entra={TOCA} ponto={entrada} topo={250} />
      </AbsoluteFill>
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/incisao.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Sequence from={TOCA} layout="none">
        <Audio src={staticFile("sfx/tap.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={116} layout="none">
        <Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.25} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Incisão 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
