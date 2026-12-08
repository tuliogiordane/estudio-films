// Ep. 05, trecho "capsulorrexe": olho de frente; a pinça entra pela incisão e abre a janela redonda na cápsula.
// A haste gira sempre em torno do mesmo ponto (a incisão), como na mão; o círculo se fecha junto com a fala.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/capsulorrexe.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Capsulorrexe, Eixo, Pinca, pontoRexe, R_JANELA } from "./Instrumentos";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { Olho, yCrist } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const REXE05_FRAMES = 127; // duração da decupagem
const COMECA = 19;
const FECHA = 106;
type V = [number, number, number];
const INCISAO = new THREE.Vector3(5.9, 10.9, 0.9);
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

const volta = (f: number) => tween(f, COMECA, FECHA, 0, 1, Easing.inOut(Easing.quad));

export const Rexe05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const tx = TEXTO[lingua];
  const f = useCurrentFrame();
  const p = volta(f);
  const pronto = f >= FECHA;
  // ponta: chega até o começo do rasgo, acompanha o círculo e sai levando o disco solto
  const noRasgo = pontoRexe(Math.min(p, 0.999)).pegar;
  const ida = 1 - suave(f, 0, COMECA - 2);
  const saida = suave(f, FECHA + 3, REXE05_FRAMES);
  const rumo = INCISAO.clone().sub(noRasgo).normalize();
  const ponta = noRasgo.clone();
  if (ida > 0) ponta.addScaledVector(rumo, 9 * ida);
  if (saida > 0) ponta.lerp(INCISAO, Math.min(1, saida * 1.25)).addScaledVector(rumo, 6 * Math.max(0, saida - 0.6));
  const eixo = saida > 0.5 ? rumo : INCISAO.clone().sub(ponta).normalize();
  const fora = ponta.clone().addScaledVector(ida > 0.3 ? rumo : eixo, 10);
  const some = 1 - suave(f, FECHA + 6, REXE05_FRAMES - 3);
  const disco = pontoRexe(0).pegar.clone().set(0, 0, 0).lerp(ponta, suave(f, FECHA + 2, REXE05_FRAMES - 4));
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho
        vista="rexe"
        desenho={
          <>
            <Olho corte={false} turvo={1} pupila={3.4} />
            {!pronto && p > 0.015 ? <Capsulorrexe p={p} /> : null}
            {pronto ? (
              <>
                <mesh position={[0, yCrist(R_JANELA, true) + 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[R_JANELA, 0.065, 8, 180]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* o disco de cápsula, já solto, sai com a pinça */}
                <group position={[disco.x, yCrist(0, true) + 0.35 + 0.9 * suave(f, FECHA, FECHA + 12), disco.z]} scale={1 - 0.72 * suave(f, FECHA + 2, REXE05_FRAMES - 4)}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}>
                    <circleGeometry args={[R_JANELA * 0.9, 64]} />
                    <meshBasicMaterial color="#eefcff" transparent opacity={0.34 * some} depthWrite={false} side={THREE.DoubleSide} />
                  </mesh>
                </group>
              </>
            ) : null}
            <Eixo ponta={ponta.toArray() as V} fora={fora.toArray() as V} giro={0.15}>
              <Pinca />
            </Eixo>
          </>
        }
      />
      {/* escurece o alto para o texto ler sobre o branco do olho */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,28,32,.88) 0%, rgba(3,28,32,.66) 22%, rgba(3,28,32,0) 31%)" }} />
      <Etapa texto={tx.etapaRetirada} entra={0} />
      <Rotulo texto={tx.rexe} entra={17} ponto={[471, 634]} topo={270} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/capsulorrexe.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Sequence from={17} layout="none">
        <Audio src={staticFile("sfx/tick.wav")} volume={0.3} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Capsulorrexe 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
