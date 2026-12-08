// Ep. 05, trecho "lente-entra": o injetor entra pela mesma incisão e a lente enrolada começa a sair dentro da cápsula.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/lente-entra.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Eixo, Injetor, R_JANELA } from "./Instrumentos";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { Capsula, Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const LENTE_ENTRA05_FRAMES = 130; // duração da decupagem
type V = [number, number, number];
const BASE = new THREE.Vector3(1.5, 8.6, 0.55); // pose aprovada
const EIXO = new THREE.Vector3(9, 12.4, 1).sub(BASE).normalize();
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));
/** Chega até a córnea em "entra" (≈ quadro 66) e avança para dentro da cápsula até "incisão". */
const recuo = (f: number) => 7.4 - 3.4 * suave(f, 0, 50) - 4 * suave(f, 58, 100);

export const LenteEntra05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ponta = BASE.clone().addScaledVector(EIXO, recuo(f));
  const fora = ponta.clone().addScaledVector(EIXO, 8);
  const saida = suave(f, 96, LENTE_ENTRA05_FRAMES - 2);
  // ponto do rótulo: o bico do injetor, onde está a lente (mesma câmera da vista "cirurgia")
  const alto = (17 * height) / width;
  const cam = new THREE.PerspectiveCamera(18, width / height, 1, 600);
  const alvo = new THREE.Vector3(1.3, 9.5 - (105 / height) * alto, 0);
  const d = alto / 2 / Math.tan((18 * Math.PI) / 360);
  cam.position.set(alvo.x, alvo.y + Math.sin((15 * Math.PI) / 180) * d, Math.cos((15 * Math.PI) / 180) * d);
  cam.lookAt(alvo);
  cam.updateMatrixWorld();
  const q = ponta.clone().addScaledVector(EIXO, 0.7).project(cam);
  const ponto: [number, number] = [((q.x + 1) / 2) * width, ((1 - q.y) / 2) * height];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho
        vista="cirurgia"
        desenho={
          <Olho pupila={3.4} conteudo="nenhum">
            <Capsula corte janela={R_JANELA} />
            <Eixo ponta={ponta.toArray() as V} fora={fora.toArray() as V}>
              <Injetor saida={saida} />
            </Eixo>
          </Olho>
        }
      />
      <Etapa texto={tx.etapaLente} entra={0} />
      <Rotulo texto={tx.lio} entra={7} ponto={ponto} topo={270} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/lente-entra.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("sfx/whoosh-low.wav")} volume={0.2} />
      <Sequence from={7} layout="none">
        <Audio src={staticFile("sfx/tap.wav")} volume={0.25} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Lente entra 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
