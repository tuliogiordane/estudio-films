// Ep. 05, trecho "lente-abre": a lente desdobra devagar dentro da cápsula e as duas hastes se apoiam.
// Corte em tela cheia e um quadro redondo mostrando o mesmo momento de frente. Único pulso de luz do vídeo.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import fala from "../../../public/voice/catarata-guia/pt-eleven/lente-abre.words.json";
import { tween } from "../../common/anim";
import { FONT } from "../../common/fonts";
import { EstudoOlho } from "./Estudo";
import { Eixo, Injetor, R_JANELA } from "./Instrumentos";
import { naTela } from "./Incisao";
import { Etapa, Legenda, Rotulo } from "./Legendas";
import { Capsula, CRIST, LenteIntraocular, Olho } from "./Olho";
import { TEXTO, type Lingua } from "./text";

export const LENTE_ABRE05_FRAMES = 134; // duração da decupagem
const ASSENTA = 110;
type V = [number, number, number];
const BASE = new THREE.Vector3(1.5, 8.6, 0.55); // onde o injetor parou no trecho anterior
const EIXO = new THREE.Vector3(9, 12.4, 1).sub(BASE).normalize();
const suave = (f: number, a: number, b: number) => tween(f, a, b, 0, 1, Easing.inOut(Easing.sin));

/** A lente: sai enrolada do bico, vai para o centro da cápsula, desenrola e abre as hastes. */
const Lente: React.FC<{ f: number }> = ({ f }) => {
  const vai = suave(f, 4, 40);
  const abre = suave(f, 28, 86);
  const hastes = suave(f, 56, 100);
  const assenta = suave(f, 96, ASSENTA);
  const de = BASE.clone().addScaledVector(EIXO, -1.0);
  const ate = new THREE.Vector3(0, CRIST.yEq - 0.1, 0);
  const pos = de.lerp(ate, vai);
  pos.y += 0.22 * (1 - assenta) * vai;
  const inclina = Math.atan2(EIXO.y, EIXO.x) * (1 - vai);
  return (
    <group position={pos} rotation={[(1 - abre) * 0.5, 0, inclina]} scale={[0.6 + 0.4 * abre, 2.1 - 1.1 * abre, 0.22 + 0.78 * abre]}>
      <LenteIntraocular hastes={hastes} />
    </group>
  );
};

const Conteudo: React.FC<{ f: number; corte: boolean }> = ({ f, corte }) => {
  const recuo = 10 * suave(f, 12, 50);
  const ponta = BASE.clone().addScaledVector(EIXO, recuo);
  return (
    <Olho corte={corte} pupila={3.4} conteudo="nenhum">
      <Capsula corte={corte} janela={R_JANELA} />
      <Lente f={f} />
      {corte ? null : (
        // de frente, o fundo do olho fecha a pupila: sem isso o fundo da tela aparece no meio
        <mesh position={[0, 3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[6.5, 64]} />
          <meshBasicMaterial color="#7a3325" />
        </mesh>
      )}
      {corte ? (
        <Eixo ponta={ponta.toArray() as V} fora={ponta.clone().addScaledVector(EIXO, 8).toArray() as V}>
          <Injetor vazio />
        </Eixo>
      ) : null}
    </Olho>
  );
};

/** Último estado do trecho anterior (injetor com a lente enrolada): some em fusão, sem salto na emenda. */
const Antes: React.FC = () => (
  <Olho pupila={3.4} conteudo="nenhum">
    <Capsula corte janela={R_JANELA} />
    <Eixo ponta={BASE.toArray() as V} fora={BASE.clone().addScaledVector(EIXO, 8).toArray() as V}>
      <Injetor />
    </Eixo>
  </Olho>
);

const D = 430;
const ESC = 0.5;

export const LenteAbre05: React.FC<{ rotulo?: boolean; lingua?: Lingua }> = ({ rotulo = false, lingua = "pt" }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const surge = suave(f, 14, 28);
  const entra = surge * (1 - suave(f, 124, 133));
  const antes = 1 - suave(f, 2, 16);
  const ponto = naTela(BASE.clone().addScaledVector(EIXO, 0.7).toArray() as V, { largura: 17, centro: [1.3, 9.5, 0], elev: 15 }, width, height);
  const pulso = tween(f, ASSENTA, ASSENTA + 22, 0, 1, Easing.out(Easing.cubic));
  const luz = f < ASSENTA ? 0 : Math.sin(Math.PI * Math.min(1, (f - ASSENTA) / 22));
  const brilho = (x: number, y: number, r: number) => `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(255,255,255,${0.8 * luz}) 0%, rgba(150,255,214,${0.45 * luz}) 38%, rgba(95,227,181,0) 100%)`;
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <EstudoOlho vista="cirurgia" desenho={<Conteudo f={f} corte />} />
      {antes > 0 ? (
        <AbsoluteFill style={{ opacity: antes }}>
          <EstudoOlho vista="cirurgia" desenho={<Antes />} />
          <Rotulo texto={TEXTO[lingua].lio} entra={-20} ponto={ponto} topo={270} />
        </AbsoluteFill>
      ) : null}
      {luz > 0 ? <AbsoluteFill style={{ background: brilho(457, 972, 140 + 520 * pulso), mixBlendMode: "screen" }} /> : null}
      <div style={{ position: "absolute", left: 540 - D / 2, top: 236, width: D, height: D, borderRadius: "50%", overflow: "hidden", border: "7px solid #5fe3b5", boxShadow: "0 16px 40px rgba(0,0,0,.55)", opacity: entra, transform: `scale(${0.85 + 0.15 * surge})` }}>
        <div style={{ position: "absolute", left: D / 2 - 7 - (width / 2) * ESC, top: D / 2 - 7 - 855 * ESC, width, height, transform: `scale(${ESC})`, transformOrigin: "0 0" }}>
          <EstudoOlho vista="frente" desenho={<Conteudo f={f} corte={false} />} />
        </div>
        {luz > 0 ? <AbsoluteFill style={{ background: brilho(D / 2 - 7, D / 2 - 7, 90 + 220 * pulso), mixBlendMode: "screen" }} /> : null}
      </div>
      <Etapa texto={TEXTO[lingua].etapaLente} entra={-20} />
      <Audio src={staticFile("sfx/room.wav")} loop volume={0.22} />
      <Audio src={staticFile("voice/catarata-guia/pt-eleven/lente-abre.mp3")} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Sequence from={6} layout="none">
        <Audio src={staticFile("sfx/unfold.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={ASSENTA} layout="none">
        <Audio src={staticFile("sfx/chime.wav")} volume={(q) => 0.35 * Math.min(1, Math.max(0, (LENTE_ABRE05_FRAMES - ASSENTA - q) / 8))} />
      </Sequence>
      {rotulo ? <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 2px 8px #0008" }}>Lente abre 05 · quadro {f}</div> : null}
    </AbsoluteFill>
  );
};
