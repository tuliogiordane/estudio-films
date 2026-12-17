// Ep. 08 (pedra no rim), BLOCO B · cenas 8 e 10 (beats pergunta-nico e piada), CONSULTÓRIO (cenario_sala_v1, o mesmo do Ep. 06/10;
// layout do elenco do Ep. 10 por import: Nico sentado na beirada da maca, pernas para fora, virado para +x).
//   8  pergunta-nico (Nico) "E a minha, vai ter que operar?"
//      MATCH CUT: começa no mesmo quadro em que a cena 7 terminou (tela de exame enchendo a tela, centrada na pedrinha). Em 0,6 s a
//      tela encolhe até virar o popup do exame no canto (o exame do Nico) enquanto a câmera faz um dolly out até o PP do Nico,
//      nível do olhar, ~50 mm. Nico preocupado olha para a Lupa (fora do quadro, à esquerda); Zeca de pé ao lado dele, sorrindo.
//  10  piada (Zeca) "Nico, tá colecionando pedra?"
//      PM do Zeca, nível do olhar, estático (só ele no quadro); ele aponta o popup 2D do pote "COLEÇÃO DO NICO" no canto superior
//      direito e uma pedrinha cai dentro no "pedra". Ninguém responde: fica um respiro. Dolly in de 4% no fim.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import fala8 from "../../../public/voice/rim/pt-v4/pergunta-nico.words.json";
import fala10 from "../../../public/voice/rim/pt-v4/piada.words.json";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { aberturaDaBoca, bocaTriste } from "../apendicite06/rostoZeca";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Sala, type CamC } from "../miopia10/BlocoCSala";
import { PoteColecao } from "./Adesivos08";
import { arco, duracao, lerp, mix3, qw, Sfx, SombraBase, sobe, TelaExame, VOZ } from "./BlocoBComum";
import type { V3 } from "./comum";
import { exameCheio } from "./BlocoBSilencio";

/* ───────────── posições (metros da sala; o Sala aplica CAST_SCALE ao elenco) ───────────── */
/** Zeca de pé ao lado da maca, do lado da cabeceira (−z = direita do quadro), meio virado para o Nico e para a câmera. */
export const ZECA_B: V3 = [1.3, 0, -0.48];
const ZECA_ROT_8 = 0.35;
const ZECA_ROT_10 = 1.5;

/* ───────────── cena 8 ───────────── */
const ATRASO_VOZ = 8; // a voz entra depois do dolly out começar
export const B_PERGUNTA_FRAMES = duracao(fala8, ATRASO_VOZ / 30);
const DOLLY = 18; // 0,6 s
/** PP do Nico (mundo). Começa mais perto (dentro do "exame") e recua. */
// do lado da Lupa (ponto de vista dela, ela fica atrás da câmera): o Zeca aparece logo atrás do ombro do Nico
const CAM8_FIM: CamC = { position: [5.1, 2.62, 2.3], target: [1.58, 2.4, -0.32], fov: 36 };
const CAM8_INI: CamC = { position: mix3(CAM8_FIM.position, CAM8_FIM.target, 0.45), target: CAM8_FIM.target, fov: 30 };
/** Onde o exame fica depois do match cut (popup no canto superior direito). */
const EXAME_8 = { cx: 560, cy: 330, w: 250 };

export const BPergunta: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const k = lerp(f, 0, DOLLY, 0, 1, Easing.inOut(Easing.cubic));
  const cam: CamC = { position: mix3(CAM8_INI.position, CAM8_FIM.position, k), target: CAM8_FIM.target, fov: 30 + (CAM8_FIM.fov! - 30) * k };
  // exame: de cheio (último quadro da cena 7) até o popup, em escala logarítmica
  const cheio = exameCheio();
  const e = lerp(f, 0, DOLLY, 0, 1, Easing.out(Easing.cubic));
  const w = cheio.w * Math.pow(EXAME_8.w / cheio.w, e);
  const cx = cheio.cx + (EXAME_8.cx - cheio.cx) * e;
  const cy = cheio.cy + (EXAME_8.cy - cheio.cy) * e;
  const BOCA = visemesFromWords(fala8.words, 30, ATRASO_VOZ / 30);
  const T = { minha: qw(fala8, 2, ATRASO_VOZ), operar: qw(fala8, 6, ATRASO_VOZ) };
  const nico: Morphs = falando({ browSad: 0.85, browUp: 0.25 * arco(f, T.operar - 2, T.operar + 20), frown: 0.35, lookLeft: 0.0, lookRight: 0.35, blink: f > 20 ? autoBlink(f, 30, 5) : 0 }, f, BOCA);
  // gesto pequeno: no "minha" a mão direita vai ao flanco (a pedra é dele)
  const mao = sobe(f, T.minha - 8, T.minha + 4);
  const zeca: Morphs = { smile: 0.5, browUp: 0.3, blink: autoBlink(f, 30, 14) };
  return (
    <AbsoluteFill>
      <Sala
        cam={cam}
        teto
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        nico={{
          morphs: nico,
          pose: { head: [-4 + 3 * arco(f, T.operar - 2, T.operar + 16), -22, 0], spine: [6, -6, 0] },
          ik: {
            "hand.R": { target: mix3([-0.19, 0.98, 0.26], [-0.23, 1.08, -0.02], mao), pole: [-0.6, 1.0, -0.3] },
            "hand.L": { target: [0.16, 0.98, 0.26], pole: [0.5, 1.0, -0.2] },
          },
        }}
        zeca={{ pos: ZECA_B, rotY: ZECA_ROT_8, morphs: zeca, onPosed: bocaTriste(0, 0), pose: { head: [4, 18, 0] } }}
      />
      <SombraBase topo={0.2} />
      <TelaExame cx={cx} cy={cy} w={w} acende={1} moldura={lerp(f, DOLLY - 8, DOLLY, 0, 1)} giro={2 * e} />
      {legenda ? (
        <Sequence from={ATRASO_VOZ} layout="none">
          <Legenda texto={fala8.text} palavras={fala8.words} />
        </Sequence>
      ) : null}
      <Sequence from={ATRASO_VOZ} layout="none">
        <Audio src={staticFile(VOZ("pergunta-nico"))} />
      </Sequence>
      <Sfx de={0} som="whoosh" vol={0.3} />
      <Sfx de={22} som="tick" vol={0.25} />
    </AbsoluteFill>
  );
};

/* ───────────── cena 10 ───────────── */
/** +0,4 s de respiro depois da piada (ninguém responde). */
export const B_PIADA_FRAMES = duracao(fala10, 0.4);
const CAM10: CamC = { position: [5.7, 2.3, -1.05], target: [2.0, 2.12, -0.84], fov: 38 };

export const BPiada: React.FC<{ legenda?: boolean }> = ({ legenda = true }) => {
  const f = useCurrentFrame();
  const T = { nico: qw(fala10, 0), colec: qw(fala10, 2), pedra: qw(fala10, 3) };
  const push = lerp(f, B_PIADA_FRAMES - 36, B_PIADA_FRAMES, 0, 0.04, Easing.inOut(Easing.sin));
  const cam: CamC = { position: mix3(CAM10.position, CAM10.target, push), target: CAM10.target, fov: 30 };
  const BOCA = visemesFromWords(fala10.words, 30);
  const zeca: Morphs = falando({ smile: 0.6, browUp: 0.7 + 0.2 * arco(f, T.pedra - 4, T.pedra + 20), squint: 0.2, blink: f > 12 ? autoBlink(f, 30, 9) : 0 }, f, BOCA);
  // aponta o pote (mão esquerda dele = direita do quadro) e balança de leve no riso
  const aponta = sobe(f, 2, 14);
  const ri = arco(f, T.pedra + 6, T.pedra + 30);
  const maoL: V3 = mix3([0.2, 0.92, 0.12], [0.32, 1.74 + 0.03 * ri, 0.55], aponta);
  const cai = lerp(f, T.pedra - 14, T.pedra + 4, 0, 1, Easing.linear);
  return (
    <AbsoluteFill>
      <Sala
        cam={cam}
        teto
        esconde={["RailR", "RailBracketR", "RailKnobR"]}
        zeca={{
          pos: ZECA_B,
          rotY: ZECA_ROT_10,
          morphs: zeca,
          onPosed: bocaTriste(aberturaDaBoca(zeca), 0),
          pose: { spine: [-2 + 3 * ri, -6, 0], head: [-3 - 4 * ri, -8, 5 * ri] },
          ik: { "hand.L": { target: maoL, pole: [0.8, 1.0, -0.1] } },
        }}
      />
      <SombraBase topo={0.25} />
      <PoteColecao t={f - 6} x={690} y={190} w={310} cai={cai} />
      {legenda ? <Legenda texto={fala10.text} palavras={fala10.words} /> : null}
      <Audio src={staticFile(VOZ("piada"))} />
      <Sfx de={6} som="pop" vol={0.35} />
      <Sfx de={T.pedra + 4} som="tick" vol={0.3} />
      <Sfx de={T.pedra + 12} som="chime" vol={0.2} />
    </AbsoluteFill>
  );
};
