// Ep. 08 (pedra no rim), BLOCO A · cena 2 = "onde" (plano 04c, C1 cena 2). Fala da Lupa: "Pode ser pedra no rim. E o rim fica aqui
// atrás, perto da coluna." Corte seco. ARCO de 180° em volta do Nico (steadicam, ~1,25 s), saindo do holandês de 8° e endireitando,
// até o nível do olhar ATRÁS dele (o lado direito do Nico fica à direita do quadro). A Lupa, atrás do sofá, encosta a lupa no flanco
// direito; a moldura vira a TAMPA (dobradiça no alto) que abre para cima (0,6 s) e mostra costelas, coluna e rim. Dolly in de 10%.
// Movimento só humano: o Nico tira a mão do flanco e apoia na coxa; a Lupa se inclina (coluna) e leva a lupa só com ombro e cotovelo
// (pegada travada, `segurarLupa`); depois recolhe o braço. O resto é câmera.
// A tampa foi medida de novo com o Nico SENTADO e curvado (a medida de pé vale só para o Cast3D de pé): ver `pontoTampa`.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { MiniCostas } from "./Adesivos08";
import { FALAS, FPS, framesDe, lerp, LUPA_ESC, mix3, NICO_ESC, NICO_POS, qPal, SENTADO, SKATE, SombraBase, ZECA_ESC, ZECA_POS2, SalaBlocoA } from "./BlocoAComum";
import { MAO_FLANCO, ZECA_MAOS } from "./BlocoAGancho";
import { CamProps, LuzesCasa, mix, naTela, type Cam, type V3 } from "./comum";
import { TAMPA_PONTOS, TampaCostas } from "./Tampa";

const fala = FALAS.onde;
/** fala + 0,3 s + 0,33 s de imagem (a tampa aberta precisa de um respiro antes do match cut). */
export const ONDE_FRAMES = framesDe(fala, 10); // 156

/** Lado da moldura (= lupa do lupa_v3 na escala do elenco). */
export const LADO = 0.38;
/** Curvatura do Nico nesta cena (graus na coluna). */
const CURVA = 22;

/**
 * Ponto da tampa no flanco direito do Nico SENTADO (mundo). Medida de pé: [0,16; 1,585; 0,2] com o quadril em 1,38 (Cast3D na
 * origem). Sentado, o quadril fica em NICO_POS + 1,38; a coluna gira `CURVA` graus a partir do osso "spine" (0,15 acima do
 * quadril), e a pele nessa altura acompanha ~60% do giro (peso de pele entre quadril e coluna). +0,02 para fora da pele.
 */
export const pontoTampa = (curva = CURVA): { pos: V3; rotX: number } => {
  const quadril: V3 = [NICO_POS[0], NICO_POS[1] + 1.38, NICO_POS[2]];
  const piv = quadril[1] + 0.15;
  const off = { x: 0.16, y: 1.62 - 1.53, z: 0.2 + 0.02 };
  const a = (curva * 0.6 * Math.PI) / 180;
  // giro para a frente (o alto vai para -z): y' = y cos a + z sin a ; z' = -y sin a + z cos a
  const y = off.y * Math.cos(a) + off.z * Math.sin(a);
  const z = -off.y * Math.sin(a) + off.z * Math.cos(a);
  return { pos: [quadril[0] + off.x, piv + y, quadril[2] + z], rotX: -a };
};

export type AjOnde = {
  lupaPos: V3; lupaRot: number; lupaCurva: number;
  polo: V3; torcao: number; rolo: number;
  /** Onde o vidro começa (perto do quadril dela) e o afastamento final (para fora da pele, na normal da tampa). */
  vidro0: V3; fora: number; recolhe: V3;
  camFim: Cam; camPerto: Cam;
};
export const AJ_ONDE: AjOnde = {
  lupaPos: [1.98, 0, 0.12],
  lupaRot: -1.75,
  lupaCurva: 44,
  polo: [-0.7, 1.3, 0.1],
  torcao: 0,
  rolo: -1.3,
  vidro0: [1.8, 1.45, 0.0],
  fora: 0.03,
  recolhe: [0.22, 0.2, 0.05],
  camFim: { position: [-0.35, 3.0, 2.05], target: [0.88, 1.18, -0.3], fov: 38 },
  camPerto: { position: [0.5, 2.35, 1.0], target: [1.13, 0.86, -0.22], fov: 36 },
};

/** Começo da cena 2 (depois do corte seco): o mesmo eixo do gancho, um pouco mais aberto (a Lupa chegou ao lado do sofá). */
const CAM_INICIO: Cam = { position: [0.62, 1.62, -4.55], target: [0.95, 1.35, 0], fov: 46, roll: 8 };

/** Tempos (quadros da cena). */
export const T2 = {
  arco: [0, 38] as [number, number],
  mao: [4, 30] as [number, number],
  braco: [16, 56] as [number, number],
  troca: 56, // a lupa encosta: vira a moldura da tampa
  recolhe: [64, 92] as [number, number],
  abre: [64, 82] as [number, number],
  dolly: [70, ONDE_FRAMES] as [number, number],
  mini: 34,
};

export const BlocoAOnde: React.FC<{ aj?: Partial<AjOnde>; log?: boolean; cam?: Cam; quadro?: number }> = ({ aj: ajIn, log, cam: camIn }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const aj = { ...AJ_ONDE, ...ajIn };
  const tampa = pontoTampa();

  // --- câmera: arco de 180° pelo lado de dentro do sofá (+x), raio encolhe no meio (a luminária fica atrás da câmera);
  //     o holandês volta a 0; depois dolly in de ~10% até a tampa.
  const s = lerp(f, T2.arco[0], T2.arco[1], 0, 1, Easing.inOut(Easing.cubic));
  const C: V3 = [0.95, 0, -0.35];
  const polar = (c: Cam) => {
    const dx = c.position[0] - C[0], dz = c.position[2] - C[2];
    return { a: Math.atan2(dx, dz), r: Math.hypot(dx, dz), y: c.position[1] };
  };
  const p0 = polar(CAM_INICIO), p1 = polar(aj.camFim);
  const ang = mix(p0.a, p1.a, s);
  const r = mix(p0.r, p1.r, s) - 0.3 * Math.sin(Math.PI * s);
  const arco: Cam = {
    position: [C[0] + r * Math.sin(ang), mix(p0.y, p1.y, s), C[2] + r * Math.cos(ang)],
    target: mix3(CAM_INICIO.target, aj.camFim.target, s),
    fov: mix(CAM_INICIO.fov, aj.camFim.fov, s),
    roll: (CAM_INICIO.roll ?? 0) * (1 - s),
  };
  const d = lerp(f, T2.dolly[0], T2.dolly[1], 0, 1, Easing.inOut(Easing.sin));
  const cam: Cam = camIn ?? (d > 0 ? { position: mix3(aj.camFim.position, aj.camPerto.position, d), target: mix3(aj.camFim.target, aj.camPerto.target, d), fov: mix(aj.camFim.fov, aj.camPerto.fov, d) } : arco);

  // --- Nico: a dor alivia um pouco; tira a mão do flanco e apoia na coxa; olha para baixo, ouvindo
  const resp = Math.sin((f / FPS) * 0.5 * 2 * Math.PI);
  const nicoPose: Pose = { ...SENTADO, spine: [CURVA + 0.6 * resp, 0, -3], neck: [-2, 0, 0], head: [-4, 8, 2] };
  const m = lerp(f, T2.mao[0], T2.mao[1], 0, 1, Easing.inOut(Easing.cubic));
  const naCoxa: V3 = [-0.13, 0.99, 0.3];
  // a mão sai para trás e para fora antes de vir para a frente (não atravessa o quadril)
  const meio: V3 = [-0.29, 1.08, 0.08];
  const alvoMao: V3 = m < 0.5 ? mix3(MAO_FLANCO.target, meio, m * 2) : mix3(meio, naCoxa, (m - 0.5) * 2);
  const nicoMorphs: Morphs = { browSad: 0.6, squint: 0.3, frown: 0.4, small: 0.2, blink: autoBlink(f + 40, FPS, 3) };

  // --- Lupa: inclina sobre o encosto e leva a lupa até o flanco (só ombro e cotovelo), depois recolhe o braço
  const BOCA = visemesFromWords(fala.words, FPS);
  const lupaM = falando({ smile: 0.25, browUp: 0.25, lookDown: 0.5, blink: autoBlink(f, FPS, 21) }, f, BOCA);
  const inclina = lerp(f, 6, T2.braco[1], 0.35, 1, Easing.inOut(Easing.cubic)) * (1 - 0.25 * lerp(f, T2.recolhe[0], T2.recolhe[1], 0, 1));
  const lupaPose: Pose = { spine: [aj.lupaCurva * inclina + 0.6 * resp, 0, 0], neck: [6, 0, 0], head: [10, 0, 0] };
  const nT = new THREE.Vector3(0, -Math.sin(tampa.rotX), Math.cos(tampa.rotX)); // normal da tampa (para fora das costas)
  const vidro1: V3 = [tampa.pos[0] + nT.x * aj.fora, tampa.pos[1] + nT.y * aj.fora, tampa.pos[2] + nT.z * aj.fora];
  const b = lerp(f, T2.braco[0], T2.braco[1], 0, 1, Easing.inOut(Easing.cubic));
  const rc = lerp(f, T2.recolhe[0], T2.recolhe[1], 0, 1, Easing.inOut(Easing.cubic));
  // trajetória em arco (sobe por cima do encosto e desce no flanco)
  const vb = mix3(aj.vidro0, vidro1, b);
  vb[1] += 0.18 * Math.sin(Math.PI * b) * (1 - rc);
  const vidro: V3 = rc > 0 ? [vidro1[0] + aj.recolhe[0] * rc, vidro1[1] + aj.recolhe[1] * rc, vidro1[2] + aj.recolhe[2] * rc] : vb;
  const trocou = f >= T2.troca;
  const posarLupa = (root: THREE.Object3D) => {
    const res = segurarLupa(root, new THREE.Vector3(...vidro), nT, aj.polo, [0, 0, 0], { torcao: aj.torcao, rolo: aj.rolo });
    if (log) console.log(`[lupa] f${f} vidro ${res.c.toArray().map((v) => v.toFixed(3))} normal ${res.n.toArray().map((v) => v.toFixed(2))} alvo ${vidro.map((v) => v.toFixed(3))}`);
  };

  if (log) {
    const rl = new THREE.Vector3(...TAMPA_PONTOS.rim).multiplyScalar(LADO).applyEuler(new THREE.Euler(tampa.rotX, 0, 0)).add(new THREE.Vector3(...tampa.pos));
    const k1 = new THREE.Vector3(0.5, 0, 0).multiplyScalar(LADO * 0.8).applyEuler(new THREE.Euler(tampa.rotX, 0, 0)).add(new THREE.Vector3(...tampa.pos));
    const k0 = new THREE.Vector3(-0.5, 0, 0).multiplyScalar(LADO * 0.8).applyEuler(new THREE.Euler(tampa.rotX, 0, 0)).add(new THREE.Vector3(...tampa.pos));
    console.log(`[lupa] f${f} rim px ${naTela(rl.toArray() as V3, cam, width, height).map((v) => v.toFixed(0))} abertura ${naTela(k0.toArray() as V3, cam, width, height).map((v) => v.toFixed(0))} a ${naTela(k1.toArray() as V3, cam, width, height).map((v) => v.toFixed(0))}`);
  }
  // --- tampa: aparece no lugar da lupa (pop curto) e abre para cima
  const aparece = lerp(f, T2.troca, T2.troca + 5, 0, 1, Easing.out(Easing.back(2)));
  const abre = lerp(f, T2.abre[0], T2.abre[1], 0, 1, Easing.inOut(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: "#3a2a20" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, stencil: true }}>
        <CamProps {...cam} near={0.05} far={60} />
        <LuzesCasa />
        <SalaBlocoA mesa={false} />
        <Cast3D id="nico_v4" scale={NICO_ESC} position={NICO_POS} rotY={Math.PI} morphs={nicoMorphs} pose={nicoPose} ik={{ "hand.R": { target: alvoMao, pole: m < 0.5 ? MAO_FLANCO.pole : [-0.5, 1.3, 0.1] } }} />
        <Cast3D id="lupa_v3" scale={LUPA_ESC} position={aj.lupaPos} rotY={aj.lupaRot} morphs={lupaM} pose={lupaPose} hide={trocou ? ["mag"] : ["mag_shine"]} onPosed={posarLupa} />
        <Cast3D id="zeca_v3" scale={ZECA_ESC} position={ZECA_POS2} rotY={Math.PI - 0.25} morphs={{ browUp: 0.6, wide: 0.3, blink: autoBlink(f + 9, FPS, 5) }} pose={{ head: [8, -10, 0] }} ik={ZECA_MAOS} hide={SKATE} />
        {aparece > 0.001 ? (
          <group position={tampa.pos} rotation={[tampa.rotX, 0, 0]} scale={0.7 + 0.3 * aparece}>
            <TampaCostas lado={LADO} abre={abre} />
          </group>
        ) : null}
      </ThreeCanvas>
      <SombraBase />
      <MiniCostas o={lerp(f, T2.mini, T2.mini + 12, 0, 1)} pulsa={((f - T2.mini) / 30) % 1} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile("voice/rim/pt-v4/onde.mp3")} />
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
      <Sequence from={T2.troca} layout="none"><Audio src={staticFile("sfx/tap.wav")} volume={0.3} /></Sequence>
      <Sequence from={T2.dolly[0]} layout="none"><Audio src={staticFile("sfx/identidade/zoom-entra.wav")} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};

export const qOnde = (i: number) => qPal(fala, i);
