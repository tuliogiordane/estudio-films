import { ThreeCanvas } from "@remotion/three";
import { useLoader } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { CameraRig } from "../common/three-helpers";
import { FONT } from "../common/fonts";
import { Lights } from "../cataract/BlockKit";
import { CAST_SCALE, Cast3D, type CastId, type Pose } from "./Cast3D";
import { autoBlink, EXPRESSIONS, mouthAt, visemesFromText, type ExpressionName, type Morphs } from "./expressions";

/* ───────────────────────── Maca (kit_sala) ─────────────────────────
 * Medidas em metros, no eixo da maca: x = comprimento (cabeceira em +x), y = altura. MacaRoot fica em (0,5; 0,2) e gira 90° em Z no Blender.
 * Colchão plano até x = junta (topo 0,805); dali sobe o encosto (BackFrame, Mattress_Back, Pillow), que o código gira em torno da junta.
 * O travesseiro está a 0,555 m da junta, ao longo do encosto. */
const MACA = { junta: 0.242, topo: 0.805, encosto: 31.6, travesseiro: 0.555 };
const BACK_PARTS = ["BackFrame", "Mattress_Back", "Pillow"];
/** Ponto onde o balão é amarrado: barra de cima da grade do lado da câmera (RailR), perto da cabeceira. */
const AMARRA: [number, number, number] = [0.2, 1.13, 0.41];
/** Maca → sala: (x, y, z) da maca vira (z, y, -x) + (0,5; 0; -0,2). */
const macaParaSala = (x: number, y: number, z = 0): [number, number, number] => [z + 0.5, y, -x - 0.2];

/** Medidas de cada personagem (m, Blender, em pé), tiradas dos ossos e da malha:
 * `pivo` = altura do início do osso `spine` (onde o tronco dobra); `cabeca` = distância dali ao centro da cabeça;
 * `perna` = espessura média da perna (de costas até o eixo do corpo), `tronco` = espessura do tronco. */
type Medidas = { pivo: number; cabeca: number; perna: number; tronco: number; esconde?: string[] };
const SKATE = ["Skate", "Base_do_truck", "Eixo", "Roda", "Rolamento"]; // nomes como o GLTFLoader os devolve (espaço vira _)
const OSSOS: Partial<Record<CastId, Medidas>> = {
  bel_v11: { pivo: 0.98, cabeca: 0.565, perna: 0.065, tronco: 0.105 },
  nico_v4: { pivo: 1.02, cabeca: 0.6, perna: 0.08, tronco: 0.1 },
  lupa_v3: { pivo: 0.98, cabeca: 0.565, perna: 0.108, tronco: 0.127 },
  nena_v4: { pivo: 0.76, cabeca: 0.435, perna: 0.09, tronco: 0.12 }, // o poncho mede 0,19 atrás, mas é macio: conta 0,12
  pipo_v3: { pivo: 0.6, cabeca: 0.395, perna: 0.054, tronco: 0.078, esconde: ["balloon"] }, // o balão vira o BalaoHelio, amarrado na grade
  zeca_v3: { pivo: 1.16, cabeca: 0.6, perna: 0.074, tronco: 0.087, esconde: SKATE }, // o skate (preso à mão) fica encostado na parede: SkateEncostado
};

/** Posição do corpo na maca para um ângulo de encosto `a` (rad): o pivô fica onde a cabeça cai no centro do travesseiro e as pernas
 * apoiam no colchão plano. Devolve também quanto o tronco fica longe (+) ou afundado (−) do encosto. */
const posicao = (m: Medidas, a: number) => {
  const k = MACA.travesseiro - m.cabeca;
  const xp = MACA.junta + (k - m.perna * Math.sin(a)) / Math.cos(a);
  const folga = -(xp - MACA.junta) * Math.sin(a) + m.perna * Math.cos(a) - m.tronco;
  return { xp, yp: MACA.topo + m.perna, folga };
};

/** Ângulo do encosto (graus) em que as costas encostam no encosto, com a cabeça no travesseiro e as pernas no colchão. */
export const encostoPara = (id: CastId): number => {
  const m = OSSOS[id];
  if (!m) return MACA.encosto;
  let melhor = 0;
  let menor = 1e9;
  for (let g = 0; g <= MACA.encosto + 0.001; g += 0.1) {
    const f = Math.abs(posicao(m, (g * Math.PI) / 180).folga);
    if (f < menor - 1e-9) {
      menor = f;
      melhor = g;
    }
  }
  return Math.round(melhor * 10) / 10;
};

/** Cenário do kit do Blender (public/cast3d/cenario_*.glb). Mesma escala do elenco (CAST_SCALE).
 * `encosto` (graus) regula o encosto da maca (31,6 = como foi modelado). */
export const Cenario3D: React.FC<{ id: "cenario_sala_v1" | "cenario_centro_v1"; hide?: string[]; lift?: number; encosto?: number }> = ({ id, hide = [], lift = 0.3, encosto = MACA.encosto }) => {
  const gltf = useLoader(GLTFLoader, staticFile(`cast3d/${id}.glb`));
  const root = useMemo(() => {
    const r = clone(gltf.scene);
    const seen = new Map<string, THREE.Material>();
    const partes: THREE.Mesh[] = [];
    r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (hide.some((p) => m.name.startsWith(p))) m.visible = false;
      if (BACK_PARTS.includes(m.name)) partes.push(m);
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (!seen.has(mat.uuid)) {
        const c = mat.clone();
        if (c.color && c.emissive && !c.emissiveMap) {
          c.emissive.copy(c.color);
          c.emissiveIntensity = lift;
        }
        seen.set(mat.uuid, c);
      }
      m.material = seen.get(mat.uuid)!;
    });
    if (id === "cenario_sala_v1" && Math.abs(encosto - MACA.encosto) > 0.01 && partes.length) {
      // gira o encosto em torno da junta (eixo = x da sala): positivo aumenta o ângulo
      r.updateMatrixWorld(true);
      const [hx, hy, hz] = macaParaSala(MACA.junta, MACA.topo);
      const rot = new THREE.Matrix4()
        .makeTranslation(hx, hy, hz)
        .multiply(new THREE.Matrix4().makeRotationX(((encosto - MACA.encosto) * Math.PI) / 180))
        .multiply(new THREE.Matrix4().makeTranslation(-hx, -hy, -hz));
      for (const p of partes) {
        const novo = rot.clone().multiply(p.matrixWorld);
        const local = p.parent!.matrixWorld.clone().invert().multiply(novo);
        local.decompose(p.position, p.quaternion, p.scale);
      }
    }
    return r;
  }, [gltf, hide, lift, encosto, id]);
  return <primitive object={root} scale={CAST_SCALE} />;
};

/** Skate do Zeca encostado na frente do armário branco, na ponta mais longe da maca (fora do caminho de quem examina o paciente).
 * Ele é verde-petróleo: sobre os azulejos da mesma cor sumia, por isso fica contra o branco do armário. Metros da sala; o pai aplica CAST_SCALE. */
export const SkateEncostado: React.FC<{ position?: [number, number, number] }> = ({ position = [-1.95, 0, -1.4] }) => (
  <group position={position} rotation={[-0.16, 0, 0]}>
    <Cast3D id="zeca_v3" scale={1} rotY={0} position={[0.26, 0, 0.025]} only={SKATE} />
  </group>
);

/** Personagem deitado de costas na maca (rosto para cima, cabeça no travesseiro). Fica dentro de um grupo em metros: o pai aplica CAST_SCALE. */
export const NaMaca: React.FC<{
  id: CastId;
  encostoGraus?: number;
  expression?: ExpressionName;
  morphs?: Morphs;
  pose?: Pose;
  /** Opcionais (mergulho da lupa): corpo translúcido, mais peças ocultas e filhos no espaço do modelo (ex.: órgãos). */
  bodyOpacity?: number;
  hideExtra?: string[];
  children?: React.ReactNode;
  /** Opcionais (Ep. 06): IK de mãos (alvos no espaço do modelo) e ajuste depois de posar. */
  ik?: Record<string, { target: [number, number, number]; pole?: [number, number, number] }>;
  onPosed?: (root: THREE.Object3D) => void;
  /** Opcional (Ep. 06, barriga de vidro): prefixos que ficam opacos com `bodyOpacity` (ex.: mãos). */
  opaque?: string[];
}> = ({ id, encostoGraus, expression, morphs, pose, bodyOpacity, hideExtra, children, ik, onPosed, opaque }) => {
  const m = OSSOS[id] ?? { pivo: 1.0, cabeca: 0.55, perna: 0.08, tronco: 0.1 };
  const g = encostoGraus ?? encostoPara(id);
  const { xp, yp } = posicao(m, (g * Math.PI) / 180);
  // 1º gira -90° em X (rosto para cima, cabeça para -z), depois -90° em Y (cabeça para +x); a origem do modelo são os pés
  return (
    <group position={[0.5, 0, -0.2]} rotation={[0, Math.PI / 2, 0]}>
      <group position={[xp - m.pivo, yp, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <Cast3D id={id} scale={1} rotY={0} expression={expression} morphs={morphs} hide={hideExtra ? [...(m.esconde ?? []), ...hideExtra] : m.esconde} bodyOpacity={bodyOpacity} opaque={opaque} pose={{ spine: [g, 0, 0], head: [-g * 0.5, 0, 0], ...pose }} ik={ik} onPosed={onPosed} />
          {children}
        </group>
      </group>
    </group>
  );
};

/** Ponto do espaço do modelo (em pé; x = esquerda, y = cima, z = frente) de quem está `NaMaca`, levado ao MUNDO (já com CAST_SCALE).
 * Vale para pontos abaixo do osso `spine` (quadril e barriga baixa): não segue a inclinação do encosto. */
export const naMacaMundo = (id: CastId, p: [number, number, number], encostoGraus?: number): [number, number, number] => {
  const m = OSSOS[id] ?? { pivo: 1.0, cabeca: 0.55, perna: 0.08, tronco: 0.1 };
  const g = encostoGraus ?? encostoPara(id);
  const { xp, yp } = posicao(m, (g * Math.PI) / 180);
  const M = new THREE.Matrix4()
    .makeScale(CAST_SCALE, CAST_SCALE, CAST_SCALE)
    .multiply(new THREE.Matrix4().makeTranslation(0.5, 0, -0.2))
    .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
    .multiply(new THREE.Matrix4().makeTranslation(xp - m.pivo, yp, 0))
    .multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2))
    .multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  return new THREE.Vector3(...p).applyMatrix4(M).toArray() as [number, number, number];
};

/** Balão do Pipo amarrado na grade da maca, flutuando como se fosse de gás hélio: o fio fica esticado para cima e o balão balança de leve. */
export const BalaoHelio: React.FC<{ amarra?: [number, number, number]; fio?: number }> = ({ amarra = AMARRA, fio = 0.62 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sx = 0.035 * Math.sin(t * 1.3) + 0.02 * Math.sin(t * 2.9 + 1);
  const sz = 0.03 * Math.sin(t * 1.7 + 2);
  const topo: [number, number, number] = [amarra[0] + 0.05 + sx, amarra[1] + fio, amarra[2] + 0.03 + sz];
  const tubo = useMemo(() => {
    const meio = new THREE.Vector3((amarra[0] + topo[0]) / 2 + 0.012 * Math.sin(t * 2.2), (amarra[1] + topo[1]) / 2, (amarra[2] + topo[2]) / 2);
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(...amarra), meio, new THREE.Vector3(...topo)]);
    return new THREE.TubeGeometry(curva, 16, 0.004, 5, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame]);
  const cor = new THREE.Color("#5fe3b5");
  return (
    <group>
      <mesh geometry={tubo} castShadow>
        <meshStandardMaterial color="#d8fff0" emissive="#d8fff0" emissiveIntensity={0.3} />
      </mesh>
      <group position={[topo[0], topo[1] + 0.145, topo[2]]} rotation={[0.1 * Math.sin(t * 1.5), 0, 0.12 * Math.sin(t * 1.3)]}>
        <mesh scale={[0.12, 0.148, 0.12]} castShadow>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.152, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.022, 0.035, 12]} />
          <meshStandardMaterial color="#47c79b" emissive="#47c79b" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
};

type Cam = { position: [number, number, number]; target: [number, number, number]; fov: number };

/** Tudo o que depende do personagem na cena da maca: cenário com o encosto regulado, corpo, balão (Pipo) e skate (Zeca). */
export const CenaMaca: React.FC<{ id: CastId; encostoGraus?: number; expression?: ExpressionName; morphs?: Morphs; pose?: Pose }> = ({ id, encostoGraus, expression, morphs, pose }) => {
  const g = encostoGraus ?? encostoPara(id);
  return (
    <>
      <Cenario3D id="cenario_sala_v1" hide={["Ceiling", "CeilPanel"]} encosto={g} />
      <group scale={CAST_SCALE}>
        <NaMaca id={id} encostoGraus={g} expression={expression} morphs={morphs} pose={pose} />
        {id === "pipo_v3" && (
          <group position={[0.5, 0, -0.2]} rotation={[0, Math.PI / 2, 0]}>
            <BalaoHelio />
          </group>
        )}
        {id === "zeca_v3" && <SkateEncostado />}
      </group>
    </>
  );
};

/** Teste: um personagem deitado na maca, visto de lado (pelo lado aberto da sala). */
export const MacaTeste: React.FC<{ id?: CastId; encostoGraus?: number; cam?: Cam; pose?: Pose }> = ({
  id = "nico_v4",
  encostoGraus,
  pose,
  cam = { position: [6.2, 2.4, -0.2], target: [0.8, 1.0, -0.5], fov: 34 },
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
        <Lights lamp={[2, 5, 2]} />
        <CenaMaca id={id} encostoGraus={encostoGraus} pose={pose} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Teste de expressões (vídeo) ───────────────────────── */
const SEQ: ExpressionName[] = ["neutral", "happy", "laugh", "surprised", "worried", "discomfort", "scared", "angry", "sad", "thinking", "wink", "proud"];
const POR_EXPR = 27; // quadros por expressão (0,9 s)
const FALA = "Agora eu vou explicar cada etapa com muito cuidado.";
export const EXPRESSOES_FRAMES = SEQ.length * POR_EXPR + 100; // ≈ 14,1 s a 30 fps

const mistura = (a: Morphs, b: Morphs, t: number): Morphs => {
  const out: Morphs = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = (a[k] ?? 0) * (1 - t) + (b[k] ?? 0) * t;
  return out;
};

/** Câmera em close do rosto do personagem deitado na maca (vista do pé da maca, de cima). `dist` aumenta o afastamento. */
export const camRosto = (id: CastId, dist = 1): Cam => {
  const g = encostoPara(id);
  const m = OSSOS[id]!;
  const { xp, yp } = posicao(m, (g * Math.PI) / 180);
  // centro da cabeça (maca → sala → mundo)
  const a = (g * Math.PI) / 180;
  const [sx, sy, sz] = macaParaSala(xp + m.cabeca * Math.cos(a), yp + m.cabeca * Math.sin(a));
  const cabeca: [number, number, number] = [sx * CAST_SCALE, sy * CAST_SCALE + 0.05, sz * CAST_SCALE];
  return { position: [cabeca[0] + 0.35 * dist, cabeca[1] + 1.15 * dist, cabeca[2] + 1.15 * dist], target: cabeca, fov: 24 };
};

/** Expressões de cada personagem deitado na maca, em close do rosto: 12 expressões com transição suave e uma fala no fim. */
export const ExpressoesMaca: React.FC<{ id?: CastId }> = ({ id = "nico_v4" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = encostoPara(id);
  const cam = camRosto(id);

  const falaIni = SEQ.length * POR_EXPR;
  const i = Math.min(SEQ.length - 1, Math.floor(frame / POR_EXPR));
  const dentro = frame - i * POR_EXPR;
  const prox = Math.min(SEQ.length - 1, i + 1);
  const t = Math.min(1, Math.max(0, (dentro - (POR_EXPR - 7)) / 7));
  const falando = frame >= falaIni;
  const base = falando ? mistura(EXPRESSIONS.neutral, EXPRESSIONS.happy, 0.45) : mistura(EXPRESSIONS[SEQ[i]], EXPRESSIONS[SEQ[prox]], t);
  const cues = useMemo(() => visemesFromText(FALA, falaIni + 6, 90), [falaIni]);
  const morphs: Morphs = { ...base };
  if (falando) for (const [k, v] of Object.entries(mouthAt(frame, cues))) morphs[k] = Math.max(morphs[k] ?? 0, v);
  morphs.blink = Math.max(morphs.blink ?? 0, autoBlink(frame));
  const nome = falando ? "fala" : SEQ[i];
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
        <Lights lamp={[2, 5, 2]} />
        <CenaMaca id={id} encostoGraus={g} morphs={morphs} />
      </ThreeCanvas>
      <div style={{ position: "absolute", bottom: 28, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", textShadow: "0 2px 8px #0008" }}>
        {id.split("_")[0].toUpperCase()} · {nome}
      </div>
    </AbsoluteFill>
  );
};

/** Cena de teste: cenário + elenco novo, para conferir escala, luz, peso e render. `cenario` escolhe o kit. */
export const CenarioTeste: React.FC<{
  cenario?: "cenario_sala_v1" | "cenario_centro_v1";
  cam?: Cam;
  cast?: { id: CastId; position: [number, number, number]; rotY?: number; only?: string[] }[];
  hide?: string[];
}> = ({
  cenario = "cenario_sala_v1",
  cam = { position: [0, 2.4, 7.5], target: [0, 1.3, 0], fov: 40 },
  cast = [{ id: "nico_v4", position: [-1.9, 0, 1.2], rotY: 0.5 }],
  hide = ["Ceiling", "CeilPanel"],
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={["#0b4a50"]} />
        <CameraRig position={cam.position} target={cam.target} fov={cam.fov} />
        <Lights lamp={[0.4, 5, 3]} />
        <Cenario3D id={cenario} hide={hide} />
        {cast.map((c) => (
          <Cast3D key={c.id} id={c.id} position={c.position} rotY={c.rotY ?? 0} only={c.only} />
        ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
