// Ep. 05, trecho "hidrodissecção": cânula fina entra pela incisão; uma onda clara passa entre a cápsula e o
// cristalino, que se solta um pouco. Olho em corte, câmera fixa.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/hidrodissecao.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Canula, Eixo, Onda, R_JANELA } from "./Instrumentos";
import { Etapa, Legenda } from "./Legendas";
import { Capsula, CRIST, CristalinoNatural, Olho, yCrist } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const HIDRO05_FRAMES = 97; // duração da decupagem
type V = [number, number, number];
const NA_CAPSULA = new THREE.Vector3(2.95, yCrist(2.95, true) - 0.08, 0.35); // pose aprovada
const EIXO = new THREE.Vector3(8.8, 12.4, 0.7).sub(NA_CAPSULA).normalize();
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** Continuação da onda: do fundo do cristalino subindo pelo outro lado. */
const Volta: React.FC<{ p: number }> = ({ p }) => {
  const g = useMemo(() => {
    const k = 0.965;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = ((Math.PI / 2) * i) / 40; // polo de trás → borda
      pts.push(new THREE.Vector3(-CRIST.R * k * Math.sin(a), CRIST.yEq - CRIST.hp * k * Math.cos(a), 0.12));
    }
    for (let i = 1; i <= 30; i++) {
      const a = Math.PI / 2 - ((Math.PI / 2 - 0.62) * i) / 30; // borda → janela
      pts.push(new THREE.Vector3(-CRIST.R * k * Math.sin(a), CRIST.yEq + CRIST.ha * k * Math.cos(a), 0.12));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, Math.max(3, Math.round(pts.length * p)))), 120, 0.17, 12, false);
  }, [p]);
  return (
    <mesh geometry={g} renderOrder={9}>
      <meshBasicMaterial color="#aef4ff" transparent opacity={0.85} depthWrite={false} />
    </mesh>
  );
};

export const Hidro05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const f = useCurrentFrame();
  const recuo = 9 * (1 - suave(f, 0, 15)) + 9 * suave(f, 76, HIDRO05_FRAMES);
  const ponta = NA_CAPSULA.clone().addScaledVector(EIXO, recuo);
  const fora = ponta.clone().addScaledVector(EIXO, 8);
  const onda = tween(f, 16, 42, 0, 1, Easing.in(Easing.sin));
  const volta = tween(f, 42, 66, 0, 1, Easing.out(Easing.sin));
  // solto: o cristalino balança de leve e assenta um pouco mais alto
  const solto = suave(f, 60, 72);
  const balanco = Math.sin(Math.max(0, f - 60) * 0.3) * 0.085 * solto * (1 - suave(f, 80, 96));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho
        vista="cirurgia"
        desenho={
          <Olho pupila={3.4} conteudo="nenhum">
            <group position={[0, CRIST.yEq + 0.2 * solto, 0]} rotation={[0, 0, balanco]} scale={0.92}>
              <group position={[0, -CRIST.yEq, 0]}>
                <CristalinoNatural corte turvo={1} />
              </group>
            </group>
            <Capsula corte janela={R_JANELA} />
            {onda > 0.02 ? <Onda p={onda} /> : null}
            {volta > 0.02 ? <Volta p={volta} /> : null}
            <Eixo ponta={ponta.toArray() as V} fora={fora.toArray() as V}>
              <Canula />
            </Eixo>
          </Olho>
        }
      />
      <Etapa texto={TEXTO[lingua].etapaRetirada} entra={-20} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/hidrodissecao.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Sequence from={15} layout="none">
        <Audio src={staticFile("sfx/gel.wav")} volume={0.25} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Hidro 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
