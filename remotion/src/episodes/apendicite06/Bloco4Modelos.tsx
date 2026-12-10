// Ep. 06 (Apendicite), BLOCO 4: modelos novos do esquema da cirurgia (cenas 15 e 16), feitos em código no estilo do canal.
// Tudo no ESPAÇO DO MODELO DO PIPO deitado (filhos de <PipoVidro>): x = esquerda do Pipo (= direita da tela na câmera zenital),
// y = para a cabeça (= alto da tela), z = frente da barriga (= para a câmera). Medidas em metros do GLB do pipo_v3 (1,23 m de altura).
//  - <CampoCirurgico>: campo azul-claro com uma JANELA retangular de cantos redondos sobre a barriga, borda enrolada clara,
//    dobras suaves; sobe como uma tenda na altura da cabeça (o rosto fica fora do quadro e coberto). Sem faces coplanares:
//    o campo fica ACIMA da pele (z 0,105) e a borda é um tubo por cima dele.
//  - <Furo>: o "corte pequeno" esquemático: anel menta + miolo petróleo translúcido + halo, sem sangue. Entra com "pop".
//  - <Laparoscopio>: a câmera fina (haste de aço fina, ponta preta com anel de luz, cabeça escura, cabo). Ponta na origem, haste
//    para +y local.
//  - <MaoSegurando>: a luva lilás do `maos.glb` (Cast3D "maos", só a mão esquerda do GLB, que é a anatomicamente DIREITA:
//    polegar do lado +x com a palma em +z) fechada em volta da cabeça da câmera, pegada firme (dedos dobrados por igual, sem
//    girar o punho). Posta por uma base ortonormal: eixo x da mão = eixo da câmera (para dentro), y = dedos, costas para cima.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Cast3D, type Pose } from "../../brand/Cast3D";

type V3 = [number, number, number];
const MENTA = "#5fe3b5";
const PETROLEO = "#0b3a40";

/* ───────────────────────── Campo cirúrgico ───────────────────────── */
/** Janela do campo (modelo do Pipo): centro, meias-medidas e raio dos cantos. */
export const JANELA = { cx: 0, cy: 0.54, hx: 0.082, hy: 0.108, r: 0.03, z: 0.105 };

/** Distância com sinal até o retângulo de cantos redondos (negativo = dentro). */
const sdJanela = (x: number, y: number) => {
  const qx = Math.abs(x - JANELA.cx) - (JANELA.hx - JANELA.r);
  const qy = Math.abs(y - JANELA.cy) - (JANELA.hy - JANELA.r);
  const fora = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  return fora + Math.min(Math.max(qx, qy), 0) - JANELA.r;
};

const suaveDegrau = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Altura do campo (z do modelo) em (x, y): plano acima da barriga, dobras que crescem longe da janela, tenda sobre a cabeça. */
const alturaCampo = (x: number, y: number) => {
  const d = Math.max(0, sdJanela(x, y));
  const dobra = suaveDegrau(0.0, 0.08, d) * (0.009 * Math.sin(x * 30 + y * 7) + 0.006 * Math.sin(y * 38 - x * 10 + 1.3) + 0.004 * Math.sin((x + y) * 61));
  // borda da janela levemente levantada (pano dobrado por baixo do rolinho)
  const labio = 0.004 * (1 - suaveDegrau(0, 0.03, d));
  const tenda = 0.3 * suaveDegrau(0.76, 0.9, y); // cabeça (fora do quadro)
  const lados = 0.03 * suaveDegrau(0.25, 0.5, Math.abs(x)); // cai um pouco para os lados da mesa
  return JANELA.z + dobra + labio + tenda - lados;
};

export const CampoCirurgico: React.FC<{ cor?: string }> = ({ cor = "#8cc6e6" }) => {
  const { geo, borda } = useMemo(() => {
    // grade fina; os triângulos dentro da janela saem (o serrilhado da borda fica embaixo do rolinho)
    const X0 = -0.5, X1 = 0.5, Y0 = 0.02, Y1 = 1.05, N = 0.004;
    const nx = Math.round((X1 - X0) / N), ny = Math.round((Y1 - Y0) / N);
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const x = X0 + i * N, y = Y0 + j * N;
        pos.push(x, y, alturaCampo(x, y));
      }
    }
    const id = (i: number, j: number) => j * (nx + 1) + i;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const xc = X0 + (i + 0.5) * N, yc = Y0 + (j + 0.5) * N;
        if (sdJanela(xc, yc) < 0.001) continue;
        idx.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // rolinho da borda: tubo seguindo o contorno da janela, por cima do pano
    const pts: THREE.Vector3[] = [];
    const { cx, cy, hx, hy, r } = JANELA;
    const cantos: [number, number, number][] = [
      [cx + hx - r, cy + hy - r, 0],
      [cx - hx + r, cy + hy - r, Math.PI / 2],
      [cx - hx + r, cy - hy + r, Math.PI],
      [cx + hx - r, cy - hy + r, (3 * Math.PI) / 2],
    ];
    for (const [ccx, ccy, a0] of cantos) {
      for (let k = 0; k <= 10; k++) {
        const a = a0 + (k / 10) * (Math.PI / 2);
        const x = ccx + Math.cos(a) * (r + 0.002), y = ccy + Math.sin(a) * (r + 0.002);
        pts.push(new THREE.Vector3(x, y, alturaCampo(x, y) + 0.004));
      }
    }
    const b = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "centripetal"), 160, 0.0055, 10, true);
    return { geo: g, borda: b };
  }, []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow castShadow>
        <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.22} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={borda} receiveShadow castShadow>
        <meshStandardMaterial color="#e4f4fa" emissive="#e4f4fa" emissiveIntensity={0.28} roughness={0.85} />
      </mesh>
    </group>
  );
};

/* ───────────────────────── Furo (corte pequeno) ───────────────────────── */
/** `s` = escala do pop (0 = não aparece). Fica deitado sobre a pele (normal +z do modelo). */
export const Furo: React.FC<{ pos: V3; s: number; raio?: number }> = ({ pos, s, raio = 0.0075 }) => {
  if (s <= 0.001) return null;
  return (
    <group position={pos} scale={s}>
      <mesh renderOrder={2} position={[0, 0, -0.0006]}>
        <circleGeometry args={[raio * 2.1, 40]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.22} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={3}>
        <circleGeometry args={[raio * 0.78, 32]} />
        <meshBasicMaterial color={PETROLEO} transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.0012]}>
        <torusGeometry args={[raio, raio * 0.26, 12, 40]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.55} roughness={0.4} />
      </mesh>
    </group>
  );
};

/* ───────────────────────── Laparoscópio (câmera fina) ───────────────────────── */
export const LAPARO = { haste: 0.2, raio: 0.0034, cabeca: 0.055, raioCabeca: 0.0135 };
const ACO = "#c3c9cf";

/** Ponta na origem, haste para +y. `luz` 0..1 acende o brilho branco da ponta (quando já está lá dentro). */
export const Laparoscopio: React.FC<{ luz?: number }> = ({ luz = 0 }) => {
  const { haste, raio, cabeca, raioCabeca } = LAPARO;
  const cabo = useMemo(() => {
    const y0 = haste + cabeca;
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, y0 - 0.004, 0),
      new THREE.Vector3(0, y0 + 0.03, 0.004),
      new THREE.Vector3(0.012, y0 + 0.08, 0.03),
      new THREE.Vector3(0.03, y0 + 0.16, 0.07),
      new THREE.Vector3(0.05, y0 + 0.32, 0.12),
    ]);
    return new THREE.TubeGeometry(c, 60, 0.0042, 10, false);
  }, [haste, cabeca]);
  return (
    <group>
      {/* haste fina */}
      <mesh position={[0, haste / 2 + 0.004, 0]} castShadow>
        <cylinderGeometry args={[raio, raio, haste - 0.008, 18]} />
        <meshStandardMaterial color={ACO} metalness={0.6} roughness={0.3} emissive={ACO} emissiveIntensity={0.12} />
      </mesh>
      {/* ponta: lente escura com anel de luz */}
      <mesh position={[0, 0.002, 0]}>
        <cylinderGeometry args={[raio * 1.02, raio * 1.02, 0.004, 18]} />
        <meshStandardMaterial color="#1a2a30" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.0002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[raio * 0.75, raio * 0.22, 8, 24]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4 + 1.2 * luz} toneMapped={false} />
      </mesh>
      {/* colar de transição haste → cabeça */}
      <mesh position={[0, haste + 0.004, 0]} castShadow>
        <cylinderGeometry args={[raioCabeca * 0.6, raio * 1.6, 0.012, 20]} />
        <meshStandardMaterial color="#8b939b" metalness={0.6} roughness={0.35} emissive="#8b939b" emissiveIntensity={0.1} />
      </mesh>
      {/* cabeça da câmera (onde a mão segura) */}
      <mesh position={[0, haste + 0.01 + cabeca / 2, 0]} castShadow>
        <cylinderGeometry args={[raioCabeca, raioCabeca, cabeca, 24]} />
        <meshStandardMaterial color="#5a636c" metalness={0.5} roughness={0.38} emissive="#5a636c" emissiveIntensity={0.18} />
      </mesh>
      {/* faixa menta na cabeça (cor do canal) */}
      <mesh position={[0, haste + 0.016, 0]}>
        <cylinderGeometry args={[raioCabeca * 1.04, raioCabeca * 1.04, 0.006, 24]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.4} />
      </mesh>
      {/* cabo */}
      <mesh geometry={cabo} castShadow>
        <meshStandardMaterial color="#2b3238" roughness={0.6} emissive="#2b3238" emissiveIntensity={0.15} />
      </mesh>
      {/* brilho da ponta (lá dentro) */}
      {luz > 0.01 ? (
        <mesh position={[0, -0.006, 0]} renderOrder={40}>
          <sphereGeometry args={[0.012, 16, 12]} />
          <meshBasicMaterial color="#fffbe8" transparent opacity={0.35 * luz} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ───────────────────────── Mão de luva segurando a câmera ───────────────────────── */
/** Peças da mão esquerda do maos.glb (GLTFLoader tira o ponto dos nomes). É a mão anatomicamente direita (ver cabeçalho). */
const MAO = ["palmL", "forearmL", "cuffL", "wristL", "f0aL", "f0bL", "f1aL", "f1bL", "f2aL", "f2bL", "f3aL", "f3bL", "k0L", "k1L", "k2L", "k3L", "thumb_aL", "thumb_bL"];
/** Pegada firme em volta de um cilindro de ~2,7 cm atravessado na palma. */
export const POSE_PEGADA: Pose = {
  "f0a.L": [78, 0, 0], "f1a.L": [80, 0, 0], "f2a.L": [82, 0, 0], "f3a.L": [84, 0, 0],
  "f0b.L": [82, 0, 0], "f1b.L": [82, 0, 0], "f2b.L": [82, 0, 0], "f3b.L": [80, 0, 0],
  "thumb_a.L": [40, 0, 25], "thumb_b.L": [35, 0, 0],
};
/** Ponto da pegada no espaço do maos.glb (centro do cilindro, na frente da palma esquerda). */
export const PEGADA_LOCAL = new THREE.Vector3(-0.16, 0.318, 0.036);

/** Matriz que leva o espaço do maos.glb ao espaço do modelo do Pipo.
 * Pegada OBLÍQUA (como numa pegada de força de verdade): o objeto atravessa a palma inclinado `obliquo` graus, saindo entre o
 * polegar e o indicador (lado +x e para os dedos). Assim o antebraço fica a ~90° + obliquo do eixo da câmera e pode ficar
 * deitado, para fora do quadro, sem descer para o campo.
 * `eixo` = eixo da câmera para dentro (sai pelo lado do polegar); `cotovelo` = direção aproximada do cotovelo (a partir da mão);
 * `pegada` = centro da pegada (ponto do eixo da câmera); `escala` = tamanho da mão. */
export const matrizMao = (eixo: THREE.Vector3, cotovelo: THREE.Vector3, pegada: THREE.Vector3, escala = 1, obliquo = 38) => {
  const t = (obliquo * Math.PI) / 180;
  const d = eixo.clone().normalize();
  // b = direção do mundo que corresponde a (−sen t, cos t, 0) da mão; o cotovelo (−y da mão) = −(sen t·d + cos t·b)
  const b = cotovelo.clone().normalize().add(d.clone().multiplyScalar(Math.sin(t))).multiplyScalar(-1 / Math.cos(t));
  b.sub(d.clone().multiplyScalar(b.dot(d))).normalize();
  const z = new THREE.Vector3().crossVectors(d, b);
  const W = new THREE.Matrix4().makeBasis(d, b, z);
  const L = new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(t), Math.sin(t), 0), new THREE.Vector3(-Math.sin(t), Math.cos(t), 0), new THREE.Vector3(0, 0, 1));
  const m = W.multiply(L.transpose()).multiply(new THREE.Matrix4().makeScale(escala, escala, escala));
  const off = PEGADA_LOCAL.clone().applyMatrix4(m);
  m.setPosition(pegada.clone().sub(off));
  return m;
};

export const MaoSegurando: React.FC<{ matriz: THREE.Matrix4; pose?: Pose }> = ({ matriz, pose = POSE_PEGADA }) => (
  <group matrixAutoUpdate={false} matrix={matriz}>
    <Cast3D id="maos" rotY={0} scale={1} only={MAO} pose={pose} lift={0.5} />
  </group>
);
