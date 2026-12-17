// Ep. 10 (miopia a laser), BLOCO C · CENA 17 = "cta" (plano 04c, cena 17). Fala do Nico:
// "Comente FOCO e mande pra quem vive apertando os olhos!"
// Rima com a capa: o POV do começo volta NÍTIDO (a placa PONTO DE ÔNIBUS 107 CENTRO se lê) por ~0,75 s; aí a câmera SAI DO OLHO:
// a vista dele encolhe num círculo que entra no olho direito do Nico enquanto a câmera recua (dolly out) até o PM. Ele está
// na mesma rua, de frente para nós, com a placa (agora legível) por cima do ombro; olhos abertos e relaxados, sem óculos.
// Aponta a caixa de comentário 2D (FOCO digitado no "FOCO"/"mande"). No "apertando os olhos" ele imita, de brincadeira, o
// apertar de olhos de antes e ri. Chamada: COMENTE / FOCO. Som: pop, type, ding.
import React from "react";
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import fala from "../../../public/voice/miopia/en-v4/cta.words.json";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { CaixaComentario } from "./Adesivos10";
import { AMARELO, arco, duracao, lerp, mix3, pop, qw, Sfx, sobe, type V3 } from "./BlocoCComum";
import { RuaC } from "./BlocoCRua";
import { naTela, type Cam } from "./comum";
import { CAM_POV, VisaoPlaca } from "./VisaoPlaca";

export const C17_FRAMES = duracao(fala);
const T = { comente: qw(fala, 0), foco: qw(fala, 1), mande: qw(fala, 3), quem: qw(fala, 6), apertando: qw(fala, 8), olhos: qw(fala, 9) };
const SAI = { de: 20, ate: 44 };

const S = 0.92; // escala do Nico na rua (olho na altura da câmera do POV)
const NICO: V3 = [3.62, 0.16, -3.6];
const OLHO_R: V3 = [NICO[0] - 0.06 * S, NICO[1] + 1.626 * S, NICO[2] + 0.127 * S];
const OLHO_C: V3 = [NICO[0], NICO[1] + 1.626 * S, NICO[2] + 0.127 * S];

export const C17Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // câmera: começa colada no olho direito e recua até o PM (a placa fica por cima do ombro esquerdo dele, na tela à direita)
  const k = lerp(f, SAI.de, SAI.ate + 10, 0, 1, Easing.inOut(Easing.cubic));
  const dist = 0.32 + 2.5 * k;
  const alvo = mix3(OLHO_R, [NICO[0] - 0.1, NICO[1] + 1.36, NICO[2]], k);
  const cam: Cam = { position: [alvo[0] - 0.25 * k, OLHO_C[1] - 0.12 * k, OLHO_C[2] + dist], target: alvo, fov: 38 };
  const [ex, ey] = naTela(OLHO_R, cam, width, height);
  // máscara da vista dele: círculo que encolhe para dentro do olho
  const m = lerp(f, SAI.de, SAI.ate, 0, 1, Easing.inOut(Easing.quad));
  const raio = Math.max(6, 1150 * Math.pow(1 - m, 1.6));
  const cx = 540 + (ex - 540) * Math.min(1, m * 1.6), cy = 960 + (ey - 960) * Math.min(1, m * 1.6);
  const povFov = 42 - 4 * lerp(f, 0, SAI.de, 0, 1);

  const BOCA = visemesFromWords(fala.words, 30);
  const aperta = arco(f, T.apertando - 2, T.olhos + 8);
  const ri = sobe(f, T.olhos, T.olhos + 8);
  const nico: Morphs = falando({ smile: 0.55 + 0.2 * ri, browUp: 0.35 * (1 - aperta), browDown: 0.5 * aperta, squint: 0.95 * aperta, cheeks: 0.3 + 0.2 * ri, blink: f > 50 && aperta < 0.05 ? autoBlink(f, 30, 15) : 0 }, f, BOCA);
  const aponta = sobe(f, SAI.ate - 4, SAI.ate + 12) * (1 - 0.35 * sobe(f, T.apertando - 6, T.apertando + 4));
  const maoL: V3 = mix3([0.23, 0.82, 0.05], [0.2, 1.76, 0.42], aponta);
  const box = { x: 190, y: 385, w: 700 };

  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <RuaC cam={cam}>
        <hemisphereLight args={["#fff4e6", "#7d8f8a", 0.35]} />
        <group position={NICO}>
          <Cast3D
            id="nico_v4"
            scale={S}
            rotY={0}
            morphs={nico}
            pose={{ spine: [0, 0, 2 * aponta], head: [-2 + 5 * aperta, -4 * aponta, -3 * aponta + 4 * arco(f, T.olhos, T.olhos + 20)] }}
            ik={{ "hand.L": { target: maoL, pole: [0.7, 1.15, 0.0] } }}
          />
        </group>
      </RuaC>
      {m < 0.999 ? (
        <AbsoluteFill style={{ clipPath: `circle(${raio}px at ${cx}px ${cy}px)` }}>
          <VisaoPlaca desfoque={0} cam={{ ...CAM_POV, fov: povFov }} />
        </AbsoluteFill>
      ) : null}
      {m > 0.02 && m < 0.999 ? (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
          <circle cx={cx} cy={cy} r={raio} fill="none" stroke="#5fe3b5" strokeWidth={6} opacity={0.8} />
        </svg>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,40,44,.55) 0%, rgba(3,40,44,.2) 16%, rgba(3,40,44,0) 26%, rgba(3,40,44,0) 74%, rgba(3,40,44,.45) 100%)" }} />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", textShadow: "0 6px 22px rgba(0,0,0,.85), 0 2px 4px rgba(0,0,0,.9)" }}>
        <div style={{ fontSize: 64, color: "#fff", opacity: lerp(f, T.comente, T.comente + 6, 0, 1), transform: `scale(${0.85 + 0.15 * lerp(f, T.comente, T.comente + 8, 0, 1)})` }}>comment</div>
        <div style={{ fontSize: 138, lineHeight: 1, color: AMARELO, letterSpacing: -3, opacity: Math.min(1, pop(f - T.foco, 10, 2)), transform: `scale(${0.6 + 0.4 * pop(f - T.foco, 10, 2)})` }}>focus</div>
      </div>
      <CaixaComentario t={f - (SAI.ate - 6)} x={box.x} y={box.y} w={box.w} digitado={lerp(f, SAI.ate, SAI.ate + 12, 0, 1, Easing.linear)} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/miopia/en-v4/cta.mp3")} />
      <Sfx de={T.foco} som="pop" vol={0.3} />
      <Sfx de={SAI.de} som="identidade/zoom-sai" vol={0.3} />
      <Sfx de={SAI.ate - 6} som="pop" vol={0.28} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} de={SAI.ate + i * 3} som="type" vol={0.18} />)}
      <Sfx de={SAI.ate + 13} som="ding" vol={0.2} />
    </AbsoluteFill>
  );
};
