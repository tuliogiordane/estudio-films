// Ep. 16: cenário de blocos (quarto do Zeca, cama, janela, máquina coração-pulmão, tubos, mesa com campo azul e o boné na grade)
// e o Zeca posado (recostado na cama ou deitado na mesa), com o tórax do BodyParts3D dentro.
// Mundo em METROS do zeca_v3 (escala 1). Cama ao longo de z (cabeceira em −z), Zeca de frente para +z; a câmera fica em +z.
// Lado: +x = esquerda do Zeca = DIREITA da tela (máquina); −x = esquerda da tela (Lupa).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";
import type { Morphs } from "../../brand/expressions";
import { cortaPolilinha } from "../miopia10/comum";
import { MENTA, type V3 } from "../rim14/comum";
import { PONTOS, Torax, type EstadoTorax } from "./Torax";

export const MAT = 0.62; // topo do colchão
export const RECLINA = 0.42; // rad (~24°) de encosto
export const QUADRIL_Z = 0.05; // quadril do Zeca no colchão
export const AMARELO_ZECA = "#f3c623";
/** O zeca_v3 segura o skate (adereço-assinatura) na mão direita: fora do hospital, some (o boné fica). */
export const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
export const AVENTAL16 = "#a9cfe3"; // brand/cast.json (avental de paciente)
export const PANO = "#3b9fc8"; // azul do campo (Ep. 07 v2 / Ep. 13)
export const COBERTOR = "#8fd0e8";

const Bloco: React.FC<{ p: V3; s: V3; cor: string; r?: number; m?: number; o?: number; rot?: V3 }> = ({ p, s, cor, r = 0.75, m = 0, o = 1, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={cor} roughness={r} metalness={m} transparent={o < 1} opacity={o} />
  </mesh>
);

/** Cama de hospital de blocos: base, colchão, cabeceira reclinada, grade lateral (lado da Lupa baixada) e pés com rodinhas. */
export const Cama: React.FC<{ cobertor?: boolean }> = ({ cobertor = true }) => (
  <group>
    <Bloco p={[0, 0.36, 0.25]} s={[0.78, 0.16, 2.1]} cor="#dfe8ea" />
    <Bloco p={[0, MAT - 0.06, 0.25]} s={[0.72, 0.12, 2.04]} cor="#f4f8f9" r={0.9} />
    {/* encosto reclinado (atrás das costas) */}
    <group position={[0, MAT - 0.02, QUADRIL_Z - 0.08]} rotation={[-RECLINA, 0, 0]}>
      <Bloco p={[0, 0.42, -0.06]} s={[0.72, 0.86, 0.1]} cor="#f4f8f9" r={0.9} />
    </group>
    {/* cabeceira e peseira */}
    <Bloco p={[0, 0.72, -0.82]} s={[0.86, 0.72, 0.06]} cor="#7fc3cf" r={0.6} />
    <Bloco p={[0, 0.6, 1.32]} s={[0.86, 0.5, 0.06]} cor="#7fc3cf" r={0.6} />
    {/* grade do lado da máquina (+x) */}
    {[0.3, 0.42].map((y) => <Bloco key={y} p={[0.42, MAT + y - 0.18, 0.2]} s={[0.03, 0.03, 1.0]} cor="#cfd8dc" m={0.4} r={0.35} />)}
    {[-0.28, 0.2, 0.68].map((z) => <Bloco key={z} p={[0.42, MAT + 0.06, z]} s={[0.03, 0.26, 0.03]} cor="#cfd8dc" m={0.4} r={0.35} />)}
    {[[-0.34, -0.7], [0.34, -0.7], [-0.34, 1.22], [0.34, 1.22]].map(([x, z]) => (
      <group key={`${x}${z}`}>
        <Bloco p={[x, 0.17, z]} s={[0.05, 0.26, 0.05]} cor="#b8c4c8" m={0.5} r={0.4} />
        <mesh position={[x, 0.04, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.03, 16]} /><meshStandardMaterial color="#455a64" /></mesh>
      </group>
    ))}
    {/* travesseiro */}
    <group position={[0, MAT - 0.02, QUADRIL_Z - 0.08]} rotation={[-RECLINA, 0, 0]}>
      <mesh position={[0, 0.78, 0.04]} scale={[1, 0.45, 0.32]}><sphereGeometry args={[0.24, 24, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
    </group>
    {/* cobertor até a cintura: cobre as pernas inteiras (nada de perna atravessando) */}
    {cobertor && (
      <group>
        <mesh position={[0, MAT + 0.1, 0.66]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.42]} castShadow receiveShadow>
          <capsuleGeometry args={[0.3, 0.9, 10, 24]} />
          <meshStandardMaterial color={COBERTOR} roughness={0.95} />
        </mesh>
        <mesh position={[0, MAT + 0.04, 0.68]} castShadow receiveShadow><boxGeometry args={[0.76, 0.06, 1.3]} /><meshStandardMaterial color={COBERTOR} roughness={0.95} /></mesh>
      </group>
    )}
  </group>
);

/** Quarto: chão, parede do fundo com janela grande (céu de dia → noite por `noite` 0..1), mesa lateral. */
export const Quarto: React.FC<{ noite?: number; janelaX?: number }> = ({ noite = 0, janelaX = -0.9 }) => {
  const ceu = new THREE.Color("#bfe9f2").lerp(new THREE.Color("#173a5c"), noite);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
      <Bloco p={[0, 2.5, -1.2]} s={[8, 5, 0.1]} cor="#11666b" r={0.95} />
      {/* janela */}
      <group position={[janelaX, 1.45, -1.14]}>
        <Bloco p={[0, 0, 0]} s={[0.98, 0.98, 0.04]} cor="#e7f2f3" />
        <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.86, 0.86]} /><meshBasicMaterial color={ceu} toneMapped={false} /></mesh>
        <mesh position={[0.18 - 0.36 * noite, 0.16 + 0.1 * Math.sin(noite * Math.PI), 0.03]}><circleGeometry args={[0.09, 24]} /><meshBasicMaterial color={noite < 0.5 ? "#ffe28a" : "#f4f1e3"} toneMapped={false} /></mesh>
        <Bloco p={[0, 0, 0.04]} s={[0.03, 0.86, 0.02]} cor="#e7f2f3" />
        <Bloco p={[0, 0, 0.04]} s={[0.86, 0.03, 0.02]} cor="#e7f2f3" />
      </group>
      {/* mesa lateral (lado da Lupa) */}
      <Bloco p={[-0.75, 0.38, -0.55]} s={[0.34, 0.76, 0.34]} cor="#d8e6e8" />
      <mesh position={[-0.75, 0.83, -0.55]}><cylinderGeometry args={[0.05, 0.06, 0.14, 16]} /><meshStandardMaterial color="#5fe3b5" roughness={0.4} /></mesh>
    </group>
  );
};

/** Pose recostada (eixos dos ossos como no Cast3D). As pernas ficam sob o cobertor; o quadril no colchão. */
export const POSE_RECOSTADO: Pose = {
  "thigh.L": [-(90 - 24), 0, 2], "thigh.R": [-(90 - 24), 0, -2],
  "shin.L": [4, 0, 0], "shin.R": [4, 0, 0],
  "foot.L": [20, 0, 0], "foot.R": [20, 0, 0],
  "upperarm.L": [-8, 0, 10], "forearm.L": [-30, 0, 0],
  "upperarm.R": [-8, 0, -10], "forearm.R": [-30, 0, 0],
  head: [10, 0, 0],
};
export const QUADRIL_Y = 1.06; // altura do osso do quadril no zeca_v3

/** Zeca recostado na cama (avental por cima da camiseta: camisa lisa azul-clara). `vidro` < 1 deixa ver o tórax. */
export const ZecaNaCama: React.FC<{ morphs?: Morphs; pose?: Pose; ik?: Record<string, { target: V3; pole?: V3 }>; vidro?: number; torax?: EstadoTorax | null; reclina?: number }> = ({ morphs, pose, ik, vidro = 1, torax = null, reclina = RECLINA }) => (
  <group position={[0, MAT + 0.075, QUADRIL_Z]} rotation={[-reclina, 0, 0]}>
    <group position={[0, -QUADRIL_Y, 0]}>
      <Cast3D id="zeca_v3" scale={1} rotY={0} bodyOpacity={vidro} hide={SEM_SKATE} morphs={morphs} pose={{ ...POSE_RECOSTADO, ...pose }} ik={ik}
        tint={{ shirt_v2: AVENTAL16, camiseta_barra: AVENTAL16, gola: AVENTAL16, manga_barra: AVENTAL16 }} liso={["shirt_v2"]} />
      {torax && <Torax {...torax} />}
    </group>
  </group>
);
/** Ponto do espaço do Zeca recostado → mundo. */
export const doZecaNaCama = (p: V3, reclina = RECLINA): V3 => {
  const v = new THREE.Vector3(p[0], p[1] - QUADRIL_Y, p[2]).applyAxisAngle(new THREE.Vector3(1, 0, 0), -reclina);
  return [v.x, v.y + MAT + 0.075, v.z + QUADRIL_Z];
};

/** Máquina coração-pulmão de blocos: console sobre rodas, 2 bombas de roletes (giram com `giro`), oxigenador transparente com
 * bolhas menta (sobem com `t`), reservatório, telinha. `ligada` 0..1 (apaga no fim). Frente da máquina = +z local. */
export const Maquina: React.FC<{ position?: V3; rotY?: number; giro?: number; t?: number; ligada?: number; iconeCoracao?: number; iconePulmao?: number }> = ({ position = [0, 0, 0], rotY = 0, giro = 0, t = 0, ligada = 1, iconeCoracao = 0, iconePulmao = 0 }) => {
  const luz = 0.2 + 0.8 * ligada;
  const bolhas = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: ((i * 37) % 11) / 11 - 0.5, z: ((i * 53) % 7) / 7 - 0.5, f: (i * 0.173) % 1, r: 0.006 + ((i * 7) % 5) * 0.0015 })), []);
  const Bomba: React.FC<{ x: number }> = ({ x }) => (
    <group position={[x, 0.98, 0.21]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.04, 32]} /><meshStandardMaterial color="#e9eef0" roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.021]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.004, 32]} /><meshStandardMaterial color="#cfe9f0" transparent opacity={0.55} roughness={0.1} /></mesh>
      <group position={[0, 0, 0.025]} rotation={[0, 0, giro]}>
        <mesh><boxGeometry args={[0.12, 0.016, 0.01]} /><meshStandardMaterial color="#90a4ae" metalness={0.5} roughness={0.35} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.055, 0, 0.004]}><cylinderGeometry args={[0.012, 0.012, 0.02, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
      </group>
      {/* tubo de silicone em U dentro da bomba (luz menta = o "trabalho" passando) */}
      <mesh position={[0, 0, 0.012]}><torusGeometry args={[0.06, 0.007, 10, 32, Math.PI * 1.3]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.6 * luz} transparent opacity={0.85} /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Bloco p={[0, 0.5, 0]} s={[0.62, 0.72, 0.4]} cor="#e3ecee" r={0.5} />
      <Bloco p={[0, 0.88, 0.02]} s={[0.66, 0.06, 0.44]} cor="#7fc3cf" r={0.5} />
      <Bloco p={[0, 0.1, 0]} s={[0.66, 0.06, 0.44]} cor="#90a4ae" m={0.3} />
      {[[-0.27, -0.16], [0.27, -0.16], [-0.27, 0.16], [0.27, 0.16]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.045, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.03, 16]} /><meshStandardMaterial color="#455a64" /></mesh>)}
      <Bomba x={-0.16} />
      <Bomba x={0.16} />
      {/* ícones 2D-de-luz sobre as peças (acendem nas palavras) */}
      {iconeCoracao > 0.01 && <IconeLuz pos={[-0.16, 1.14, 0.22]} tipo="coracao" o={iconeCoracao} />}
      {iconePulmao > 0.01 && <IconeLuz pos={[0.12, 1.58, 0.14]} tipo="pulmao" o={iconePulmao} />}
      {/* mastro com braços: segura o oxigenador e o reservatório (nada flutua) */}
      <Bloco p={[0, 1.25, -0.12]} s={[0.035, 0.7, 0.035]} cor="#b0bec5" m={0.5} r={0.35} />
      <Bloco p={[0.06, 1.4, -0.03]} s={[0.12, 0.025, 0.2]} cor="#b0bec5" m={0.5} r={0.35} rot={[0, -0.6, 0]} />
      <Bloco p={[-0.1, 1.3, -0.05]} s={[0.2, 0.025, 0.025]} cor="#b0bec5" m={0.5} r={0.35} />
      <group position={[0.12, 1.4, 0.06]}>
        <mesh><cylinderGeometry args={[0.06, 0.06, 0.24, 28, 1, true]} /><meshStandardMaterial color="#d7f3f7" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh position={[0, 0.125, 0]}><cylinderGeometry args={[0.064, 0.064, 0.02, 28]} /><meshStandardMaterial color="#90a4ae" /></mesh>
        <mesh position={[0, -0.125, 0]}><cylinderGeometry args={[0.064, 0.064, 0.02, 28]} /><meshStandardMaterial color="#90a4ae" /></mesh>
        {bolhas.map((b, i) => {
          const f = (b.f + t * 0.45) % 1;
          return <mesh key={i} position={[b.x * 0.07, -0.11 + f * 0.22, b.z * 0.07]}><sphereGeometry args={[b.r, 10, 8]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.7 * luz} transparent opacity={0.85 * (1 - f * 0.4) * ligada} /></mesh>;
        })}
      </group>
      <group position={[-0.2, 1.3, -0.05]}>
        <mesh position={[0, 0.095, 0]}><cylinderGeometry args={[0.052, 0.052, 0.012, 24]} /><meshStandardMaterial color="#90a4ae" /></mesh>
        <mesh><cylinderGeometry args={[0.05, 0.04, 0.18, 24, 1, true]} /><meshStandardMaterial color="#d7f3f7" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.044, 0.039, 0.1, 24]} /><meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.35 * luz} transparent opacity={0.45 * luz} /></mesh>
      </group>
      {/* telinha */}
      <group position={[0, 0.62, 0.205]}>
        <Bloco p={[0, 0, 0]} s={[0.3, 0.14, 0.01]} cor="#123b40" />
        <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.26, 0.1]} /><meshBasicMaterial color={MENTA} transparent opacity={0.25 * luz} toneMapped={false} /></mesh>
      </group>
    </group>
  );
};

/** Ícone de luz (plano com desenho simples) sobre a máquina: coração ou pulmão. */
const IconeLuz: React.FC<{ pos: V3; tipo: "coracao" | "pulmao"; o: number }> = ({ pos, tipo, o }) => {
  const forma = useMemo(() => {
    const s = new THREE.Shape();
    if (tipo === "coracao") {
      s.moveTo(0, -0.05); s.bezierCurveTo(-0.09, 0.0, -0.05, 0.07, 0, 0.03); s.bezierCurveTo(0.05, 0.07, 0.09, 0.0, 0, -0.05);
      return new THREE.ShapeGeometry(s, 16);
    }
    // pulmão: dois lobos e a traqueia
    const e = new THREE.Shape(); e.moveTo(-0.012, 0.04); e.bezierCurveTo(-0.08, 0.04, -0.08, -0.06, -0.015, -0.05); e.lineTo(-0.012, 0.04);
    const d = new THREE.Shape(); d.moveTo(0.012, 0.04); d.bezierCurveTo(0.08, 0.04, 0.08, -0.06, 0.015, -0.05); d.lineTo(0.012, 0.04);
    const t = new THREE.Shape(); t.moveTo(-0.005, 0.075); t.lineTo(0.005, 0.075); t.lineTo(0.005, 0.03); t.lineTo(-0.005, 0.03); t.lineTo(-0.005, 0.075);
    return new THREE.ShapeGeometry([e, d, t], 16);
  }, [tipo]);
  return (
    <mesh position={pos} geometry={forma} scale={1 + 0.15 * (1 - o)} renderOrder={70}>
      <meshBasicMaterial color={MENTA} transparent opacity={o} depthTest={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Tubo de vidro com o anel de luz menta correndo (de `pts[0]` ao fim, fase 0..1; `anel` = opacidade). */
export const TuboVidro: React.FC<{ pts: V3[]; r?: number; fase?: number; anel?: number; luz?: number }> = ({ pts, r = 0.009, fase = 0, anel = 1, luz = 0.4 }) => {
  const curva = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [pts]);
  const geo = useMemo(() => new THREE.TubeGeometry(curva, 80, r, 12, false), [curva, r]);
  const lisos = useMemo(() => curva.getSpacedPoints(120).map((v) => [v.x, v.y, v.z] as V3), [curva]);
  const a = Math.max(0, fase - 0.12);
  const trecho = fase > 0.001 && anel > 0.003 ? cortaPolilinha(lisos, Math.min(1, fase)).slice(Math.floor(a * 120)) : [];
  const geoA = useMemo(() => (trecho.length > 2 ? new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trecho.map((p) => new THREE.Vector3(...p))), 24, r * 1.25, 10, false) : null), [trecho]);
  return (
    <group>
      <mesh geometry={geo} renderOrder={40}>
        <meshStandardMaterial color="#e6f7f8" emissive={MENTA} emissiveIntensity={luz * 0.25} transparent opacity={0.42} roughness={0.05} depthWrite={false} />
      </mesh>
      {geoA && <mesh geometry={geoA} renderOrder={41}><meshBasicMaterial color={MENTA} transparent opacity={anel} toneMapped={false} /></mesh>}
    </group>
  );
};

/** Mesa cirúrgica com o Zeca DEITADO de barriga para cima (cabeça em −x), campo azul cobrindo tudo menos a janela do tórax, e o
 * boné amarelo pendurado na grade da mesa (o Zeca está ali, sem mostrar o rosto). */
export const MESA = 0.92;
export const ZecaNaMesa: React.FC<{ torax: EstadoTorax; vidro?: number }> = ({ torax, vidro = 0.14 }) => (
  // o Zeca de pé tem o peito em z+; deitado de costas (gira −90° em x), a frente vira +y; cabeça para −x (gira o conjunto em y)
  <group position={[0, MESA + 0.075, 0]} rotation={[0, Math.PI / 2, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <group position={[0, -QUADRIL_Y - 0.25, 0]}>
        <Cast3D id="zeca_v3" scale={1} rotY={0} bodyOpacity={vidro} hide={["cap_", "shirt_v2", "gola", "manga_barra", "camiseta_barra", ...SEM_SKATE]} pose={{ "upperarm.L": [0, 0, 6], "upperarm.R": [0, 0, -6] }} />
        <Torax {...torax} />
      </group>
    </group>
  </group>
);
/** Ponto do espaço do Zeca deitado na mesa → mundo. */
export const doZecaNaMesa = (p: V3): V3 => {
  const v = new THREE.Vector3(p[0], p[1] - QUADRIL_Y - 0.25, p[2]);
  v.applyAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  return [v.x, v.y + MESA + 0.075, v.z];
};
export const CORACAO_MESA = (): V3 => doZecaNaMesa(PONTOS.coracao);

/** Campo azul (pano com espessura) com janela retangular sobre o tórax; centro da janela em `janela` (mundo), tamanho `jl` × `jp`. */
export const CampoAzul: React.FC<{ janela: V3; jl?: number; jp?: number; y?: number }> = ({ janela, jl = 0.2, jp = 0.18, y }) => {
  const altura = y ?? janela[1] + 0.012;
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.05, -0.45); s.lineTo(1.05, -0.45); s.lineTo(1.05, 0.45); s.lineTo(-1.05, 0.45); s.lineTo(-1.05, -0.45);
    const h = new THREE.Path();
    const x0 = janela[0] - jl / 2, x1 = janela[0] + jl / 2, z0 = -janela[2] - jp / 2, z1 = -janela[2] + jp / 2;
    h.moveTo(x0, z0); h.lineTo(x0, z1); h.lineTo(x1, z1); h.lineTo(x1, z0); h.lineTo(x0, z0);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 2 });
  }, [janela, jl, jp]);
  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, altura, 0]} castShadow receiveShadow renderOrder={45}>
        <meshStandardMaterial color={PANO} roughness={0.9} />
      </mesh>
      {/* abas caindo pelos lados da mesa */}
      {[-1, 1].map((s) => <mesh key={s} position={[0, altura - 0.2, s * 0.452]} castShadow><boxGeometry args={[2.1, 0.4, 0.012]} /><meshStandardMaterial color={PANO} roughness={0.9} /></mesh>)}
      {/* mesa embaixo */}
      <Bloco p={[0, MESA - 0.05, 0]} s={[1.9, 0.1, 0.56]} cor="#cfd8dc" m={0.3} r={0.5} />
      <Bloco p={[0, 0.45, 0]} s={[0.3, 0.8, 0.3]} cor="#90a4ae" m={0.4} r={0.45} />
      {/* grade lateral (lado da câmera, +z) com o boné pendurado */}
      <Bloco p={[0.1, altura - 0.08, 0.5]} s={[1.1, 0.025, 0.025]} cor="#cfd8dc" m={0.5} r={0.3} />
      {[-0.4, 0.6].map((x) => <Bloco key={x} p={[x, altura - 0.14, 0.5]} s={[0.025, 0.14, 0.025]} cor="#cfd8dc" m={0.5} r={0.3} />)}
      <BonePendurado position={[0.42, altura - 0.08, 0.5]} />
    </group>
  );
};

/** Boné amarelo do Zeca pendurado pela aba na grade (formato do cap_crown do zeca_v3, simplificado). */
export const BonePendurado: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position} rotation={[0.15, 0.3, 0]}>
    <group position={[0, -0.07, 0.03]} rotation={[-1.25, 0, 0]}>
      <mesh scale={[1, 0.72, 1]}><sphereGeometry args={[0.075, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={AMARELO_ZECA} roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.002, 0.075]} scale={[1, 0.12, 1]}><cylinderGeometry args={[0.06, 0.06, 0.02, 24, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#d9a812" roughness={0.7} /></mesh>
      <mesh position={[0, 0.054, 0]}><sphereGeometry args={[0.008, 10, 8]} /><meshStandardMaterial color="#d9a812" /></mesh>
    </group>
  </group>
);
