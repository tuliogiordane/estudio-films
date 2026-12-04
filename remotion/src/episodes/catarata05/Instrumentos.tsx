// Instrumentos da cirurgia de catarata (ep. 05), modelados do zero em código. Forma geral, sem marca.
// Cada instrumento é construído com a ponta na origem e o cabo saindo para +X.
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CRIST, LenteIntraocular, yCrist } from "./Olho";

type V3 = [number, number, number];
const v = (p: V3) => new THREE.Vector3(...p);

const useReflexo = () => {
  const gl = useThree((s) => s.gl);
  return useMemo(() => new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture, [gl]);
};
const Metal: React.FC<{ cor?: string; aspereza?: number }> = ({ cor = "#d9dfe2", aspereza = 0.28 }) => {
  const env = useReflexo();
  return <meshStandardMaterial color={cor} metalness={0.92} roughness={aspereza} envMap={env} envMapIntensity={1.05} side={THREE.DoubleSide} />;
};

const Fio: React.FC<{ pts: V3[]; raio: number; fechado?: boolean; children?: React.ReactNode }> = ({ pts, raio, fechado = false, children }) => {
  const chave = JSON.stringify(pts);
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v), fechado, "centripetal"), 160, raio, 16, fechado), [chave, raio, fechado]);
  return (
    <group>
      <mesh geometry={g}>{children ?? <Metal />}</mesh>
      {fechado
        ? null
        : [pts[0], pts[pts.length - 1]].map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[raio, 16, 12]} />
              {children ?? <Metal />}
            </mesh>
          ))}
    </group>
  );
};

/** Cilindro/cone deitado no eixo X, de x0 (raio r0) a x1 (raio r1). */
const Cano: React.FC<{ x0: number; x1: number; r0: number; r1: number; y?: number; aberto?: boolean; children?: React.ReactNode }> = ({ x0, x1, r0, r1, y = 0, aberto = false, children }) => (
  <mesh position={[(x0 + x1) / 2, y, 0]} rotation={[0, 0, -Math.PI / 2]}>
    <cylinderGeometry args={[r1, r0, x1 - x0, 40, 1, aberto]} />
    {children ?? <Metal />}
  </mesh>
);
const Aneis: React.FC<{ x0: number; n: number; passo: number; r: number; y?: number }> = ({ x0, n, passo, r, y = 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} position={[x0 + i * passo, y, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[r, 0.09, 10, 48]} />
        <Metal cor="#aeb7bc" aspereza={0.45} />
      </mesh>
    ))}
  </>
);

/** Coloca a ponta em `ponta` e o cabo na direção de `fora`. */
export const Eixo: React.FC<{ ponta: V3; fora: V3; giro?: number; children: React.ReactNode }> = ({ ponta, fora, giro = 0, children }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), v(fora).sub(v(ponta)).normalize()), [ponta.join(), fora.join()]);
  return (
    <group position={ponta} quaternion={q}>
      <group rotation={[giro, 0, 0]}>{children}</group>
    </group>
  );
};

/** Lâmina de incisão: ponta em losango, haste angulada e cabo. */
export const Lamina: React.FC = () => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(1.5, 0.78);
    s.quadraticCurveTo(2.05, 0.86, 2.3, 0.34);
    s.lineTo(2.9, 0.16);
    s.lineTo(2.9, -0.16);
    s.lineTo(2.3, -0.34);
    s.quadraticCurveTo(2.05, -0.86, 1.5, -0.78);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 2 });
  }, []);
  return (
    <group>
      <mesh geometry={g}>
        <meshStandardMaterial color="#7f939d" metalness={0.15} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {[1, -1].map((s) => (
        <Fio key={s} pts={[[0, 0, 0.12], [0.75, s * 0.4, 0.12], [1.5, s * 0.79, 0.12]]} raio={0.045}>
          <meshBasicMaterial color="#f4fbff" />
        </Fio>
      ))}
      <Fio pts={[[2.8, 0, 0], [4.2, 0.05, 0], [5.2, 0.6, 0], [7.2, 0.75, 0]]} raio={0.19} />
      <Cano x0={7} x1={8.6} r0={0.22} r1={0.62} y={0.75} />
      <Cano x0={8.6} x1={22} r0={0.62} r1={0.62} y={0.75}>
        <meshStandardMaterial color="#2c6f78" roughness={0.45} />
      </Cano>
      <Aneis x0={9.4} n={8} passo={0.42} r={0.63} y={0.75} />
    </group>
  );
};

/** Pinça de capsulorrexe: duas hastes finas com as pontas dobradas para baixo. */
export const Pinca: React.FC = () => (
  <group>
    {[1, -1].map((s) => (
      <group key={s}>
        <Fio pts={[[0, 0, s * 0.05], [0.12, 0.34, s * 0.16], [0.5, 0.68, s * 0.26], [2.4, 1.0, s * 0.36], [6, 1.15, s * 0.46], [8.6, 1.2, s * 0.62]]} raio={0.12}>
          <Metal cor="#b7c4cb" aspereza={0.3} />
        </Fio>
        <Fio pts={[[8.6, 1.2, s * 0.42], [11, 1.25, s * 0.95], [15, 1.3, s * 0.85], [19, 1.3, s * 0.2]]} raio={0.28} />
      </group>
    ))}
    <Cano x0={18.6} x1={22} r0={0.5} r1={0.5} y={1.3} />
  </group>
);

/** Cânula de hidrodissecção: tubo fino, ponta curva, ligado a uma seringa. */
export const Canula: React.FC = () => (
  <group>
    <Fio pts={[[0, 0, 0], [0.32, -0.02, 0], [0.75, 0.42, 0], [1.6, 0.72, 0], [4, 1.05, 0], [7.4, 1.3, 0]]} raio={0.13} />
    <Cano x0={7.3} x1={8.8} r0={0.2} r1={0.55} y={1.3} />
    <Cano x0={8.8} x1={17} r0={0.95} r1={0.95} y={1.3}>
      <meshStandardMaterial color="#dff1f5" roughness={0.15} transparent opacity={0.45} depthWrite={false} />
    </Cano>
    <Cano x0={9} x1={13.5} r0={0.8} r1={0.8} y={1.3}>
      <meshStandardMaterial color="#9fdcea" roughness={0.2} transparent opacity={0.5} depthWrite={false} />
    </Cano>
    <Cano x0={13.5} x1={19} r0={0.32} r1={0.32} y={1.3} />
    <Aneis x0={9} n={8} passo={0.95} r={0.96} y={1.3} />
  </group>
);

/** Ponta de facoemulsificação: agulha oca em bisel, manga flexível com aberturas e peça de mão. */
export const PontaFaco: React.FC = () => {
  const R = 0.34;
  const { fora, dentro, boca } = useMemo(() => {
    const fazer = (r: number) => {
      const g = new THREE.CylinderGeometry(r, r, 3.4, 48, 20, true);
      g.rotateZ(-Math.PI / 2);
      g.translate(1.7, 0, 0);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = Math.max(0, 1 - p.getX(i) / 0.9); // só perto da ponta
        p.setX(i, p.getX(i) + k * (0.5 - p.getY(i) / R / 2) * 0.62);
      }
      g.computeVertexNormals();
      return g;
    };
    const boca = new THREE.TorusGeometry(R * 0.92, 0.045, 10, 48);
    boca.rotateY(Math.PI / 2);
    boca.scale(1, Math.hypot(1, 0.62 / (2 * R)), 1);
    const m = new THREE.Matrix4().makeShear(0, 0, -0.62 / (2 * R) / Math.hypot(1, 0.62 / (2 * R)), 0, 0, 0);
    boca.applyMatrix4(m);
    boca.translate(0.31, 0, 0);
    return { fora: fazer(R), dentro: fazer(R * 0.68), boca };
  }, []);
  const manga = <meshStandardMaterial color="#f08ca4" roughness={0.3} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group>
      <mesh geometry={fora}>
        <Metal />
      </mesh>
      <mesh geometry={dentro}>
        <meshStandardMaterial color="#20282c" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={boca}>
        <Metal cor="#ffffff" aspereza={0.12} />
      </mesh>
      <Cano x0={1.35} x1={4.8} r0={0.5} r1={0.56} aberto>{manga}</Cano>
      <Cano x0={4.8} x1={6.6} r0={0.56} r1={1.15} aberto>{manga}</Cano>
      <mesh position={[1.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.49, 0.06, 10, 48]} />
        <meshStandardMaterial color="#f7a9bc" roughness={0.3} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[2.25, 0, s * 0.53]} scale={[1.9, 1, 0.12]}>
          <sphereGeometry args={[0.24, 24, 16]} />
          <meshStandardMaterial color="#6e2c40" roughness={0.8} />
        </mesh>
      ))}
      <Cano x0={6.6} x1={8} r0={1.15} r1={1.3} />
      <Cano x0={8} x1={22} r0={1.3} r1={1.3}>
        <Metal cor="#b9c2c7" aspereza={0.38} />
      </Cano>
      <Aneis x0={9} n={9} passo={0.55} r={1.31} />
    </group>
  );
};

/** Injetor com a lente enrolada saindo da ponta. */
export const Injetor: React.FC<{ saida?: number; vazio?: boolean }> = ({ saida = 1, vazio = false }) => {
  const plastico = (o: number) => <meshStandardMaterial color="#e4f4f8" roughness={0.12} transparent opacity={o} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group>
      <Cano x0={0} x1={3.6} r0={0.48} r1={0.78} aberto>{plastico(0.5)}</Cano>
      <Cano x0={3.6} x1={5} r0={0.78} r1={1.55} aberto>{plastico(0.42)}</Cano>
      <Cano x0={5} x1={15} r0={1.55} r1={1.55} aberto>{plastico(0.34)}</Cano>
      {[0, 3.6, 5, 15].map((x, i) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[[0.48, 0.78, 1.55, 1.55][i], 0.07, 10, 48]} />
          <meshStandardMaterial color="#f4fdff" roughness={0.2} />
        </mesh>
      ))}
      <Cano x0={4.2} x1={19} r0={0.26} r1={0.26} />
      <Cano x0={9} x1={9.7} r0={1.4} r1={1.4}>
        <meshStandardMaterial color="#5fe3b5" roughness={0.45} />
      </Cano>
      <Cano x0={19} x1={19.6} r0={1.2} r1={1.2} />
      <mesh position={[15.2, 0, 0]} scale={[0.35, 1, 1]}>
        <sphereGeometry args={[2.5, 32, 16]} />
        <meshStandardMaterial color="#cfe9ee" roughness={0.3} />
      </mesh>
      {/* lente dobrada: `saida` 0 = ainda dentro do bico; 1 = metade para fora */}
      <group visible={!vazio} position={[(1 - saida) * 2.7, 0, 0]} scale={[1, 0.55 + 0.45 * saida, 0.55 + 0.45 * saida]}>
      <mesh position={[-0.15, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.4, 2.3, 10, 32]} />
        <meshStandardMaterial color="#8fd0f5" emissive="#4f9fce" emissiveIntensity={0.35} roughness={0.1} transparent opacity={0.82} />
      </mesh>
      <Fio pts={[[-1.5, 0.05, 0], [-2.2, -0.15, 0], [-2.45, -0.75, 0.1], [-1.95, -1.05, 0.15], [-1.45, -0.7, 0.08]]} raio={0.12}>
        <meshStandardMaterial color="#8fd0f5" emissive="#4f9fce" emissiveIntensity={0.4} roughness={0.15} />
      </Fio>
      </group>
    </group>
  );
};

/** Janela redonda sendo aberta na frente da cápsula. `p` = quanto do círculo já rasgou (0–1). */
export const R_JANELA = 2.6;
const INICIO = -2.4;
export const pontoRexe = (p: number) => {
  const a = INICIO + p * Math.PI * 2;
  const T = new THREE.Vector3(R_JANELA * Math.cos(a), yCrist(R_JANELA, true) + 0.1, R_JANELA * Math.sin(a));
  const F = new THREE.Vector3(R_JANELA * 0.36 * Math.cos(a - 0.35), yCrist(1, true) + 0.55, R_JANELA * 0.36 * Math.sin(a - 0.35));
  return { a, T, F, pegar: T.clone().lerp(F, 0.55) };
};
export const Capsulorrexe: React.FC<{ p: number }> = ({ p }) => {
  const { borda, guia, aba, abaBorda } = useMemo(() => {
    const em = (a: number, r = R_JANELA, dy = 0.09) => new THREE.Vector3(r * Math.cos(a), yCrist(r, true) + dy, r * Math.sin(a));
    const { a, F } = pontoRexe(p);
    const curva = (de: number, ate: number) => new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => em(de + ((ate - de) * i) / 79)));
    const borda = new THREE.TubeGeometry(curva(INICIO, a), 240, 0.065, 8, false);
    const guia = Array.from({ length: 22 }, (_, i) => {
      const de = a + ((INICIO + Math.PI * 2 - a) * i) / 22;
      return new THREE.TubeGeometry(curva(de, de + ((INICIO + Math.PI * 2 - a) / 22) * 0.45), 12, 0.032, 6, false);
    });
    const arcoAba = Array.from({ length: 24 }, (_, i) => em(a - 1.5 + (1.5 * i) / 23, R_JANELA * (0.55 + 0.45 * (i / 23)), 0.14));
    const pos: number[] = [];
    for (let i = 0; i < arcoAba.length - 1; i++) pos.push(...F.toArray(), ...arcoAba[i].toArray(), ...arcoAba[i + 1].toArray());
    const aba = new THREE.BufferGeometry();
    aba.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    aba.computeVertexNormals();
    const abaBorda = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([arcoAba[0], F, arcoAba[arcoAba.length - 1]]), 60, 0.04, 6, false);
    return { borda, guia, aba, abaBorda };
  }, [p]);
  return (
    <group>
      <mesh geometry={borda}>
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {guia.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color="#5fe3b5" />
        </mesh>
      ))}
      <mesh geometry={aba} renderOrder={8}>
        <meshBasicMaterial color="#eefcff" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={abaBorda}>
        <meshBasicMaterial color="#f4feff" />
      </mesh>
    </group>
  );
};

/** Onda de líquido entre a cápsula e o cristalino. `p` = avanço (0–1). */
export const Onda: React.FC<{ p: number }> = ({ p }) => {
  const { linha, manto } = useMemo(() => {
    const k = 0.965;
    const todos: [number, number][] = [];
    for (let i = 0; i <= 30; i++) {
      const a = 0.62 + ((Math.PI / 2 - 0.62) * i) / 30;
      todos.push([CRIST.R * k * Math.sin(a), CRIST.yEq + CRIST.ha * k * Math.cos(a)]);
    }
    for (let i = 1; i <= 40; i++) {
      const a = Math.PI / 2 - ((Math.PI / 2) * i) / 40;
      todos.push([CRIST.R * k * Math.sin(a), CRIST.yEq - CRIST.hp * k * Math.cos(a)]);
    }
    const parte = todos.slice(0, Math.max(3, Math.round(todos.length * p)));
    const linha = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(parte.map(([r, y]) => new THREE.Vector3(r, y, 0.12))), 120, 0.17, 12, false);
    const manto = new THREE.LatheGeometry(parte.map(([r, y]) => new THREE.Vector2(r, y)), 60, Math.PI / 2, Math.PI * 0.55);
    return { linha, manto };
  }, [p]);
  return (
    <group>
      <mesh geometry={manto} renderOrder={8}>
        <meshBasicMaterial color="#7fe9ff" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={linha} renderOrder={9}>
        <meshBasicMaterial color="#aef4ff" transparent opacity={0.85} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Pedaços do cristalino turvo; os mais próximos de `boca` são puxados para a ponta. */
export const Fragmentos: React.FC<{ boca: V3 }> = ({ boca }) => {
  const pecas = useMemo(() => {
    const lugares: [number, number, number, number][] = [
      [-3.1, 7.5, -0.4, 1.05], [-1.6, 6.5, 0.3, 1.15], [0.2, 6.2, -0.8, 1.0], [2.0, 6.6, 0.1, 0.95], [3.3, 7.5, -0.7, 0.75],
      [-1.5, 7.9, -1.9, 0.9], [0.9, 7.3, -2.2, 0.8], [-2.7, 6.9, -1.8, 0.65], [-0.6, 8.0, 0.4, 0.62],
    ];
    return lugares.map(([x, y, z, r], n) => {
      const solta = new THREE.IcosahedronGeometry(r, 4);
      solta.deleteAttribute("uv");
      solta.deleteAttribute("normal");
      const g = mergeVertices(solta); // vértices unidos = superfície lisa, sem cara de pedra
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const q = new THREE.Vector3().fromBufferAttribute(p, i);
        const chave = q.toArray().map((c) => c.toFixed(2)).join(",");
        const u = q.clone().normalize();
        const onda = Math.sin(u.x * 3.1 + n) * Math.sin(u.y * 4.3 + n * 2) + 0.6 * Math.sin(u.z * 5.2 + n * 3);
        q.multiplyScalar(0.95 + 0.17 * onda + (random(`fg-${n}-${chave}`) - 0.5) * 0.04);
        p.setXYZ(i, q.x, q.y * 0.68, q.z);
      }
      g.computeVertexNormals();
      return { g, pos: [x, y, z] as V3, giro: [random(`a${n}`) * 3, random(`b${n}`) * 3, random(`c${n}`) * 3] as V3 };
    });
  }, []);
  const cor = ["#a9772a", "#8f5f1e", "#b78c3a", "#9a6c24"];
  return (
    <group>
      {pecas.map((f, i) => (
        <mesh key={i} geometry={f.g} position={f.pos} rotation={f.giro}>
          <meshStandardMaterial color={cor[i % 4]} emissive={cor[i % 4]} emissiveIntensity={0.2} roughness={0.38} transparent opacity={0.93} />
        </mesh>
      ))}
      {Array.from({ length: 34 }, (_, i) => {
        const t = i / 34;
        const de = new THREE.Vector3(-1.2 + random(`mx${i}`) * 1.6, 7.0 + random(`my${i}`) * 1.2, 0.2);
        const q = de.lerp(v(boca), t);
        q.y += (random(`mj${i}`) - 0.5) * (1 - t) * 0.9;
        return (
          <mesh key={i} position={q}>
            <icosahedronGeometry args={[0.07 + (1 - t) * 0.13 * random(`mr${i}`), 0]} />
            <meshStandardMaterial color="#d8b565" emissive="#d8b565" emissiveIntensity={0.3} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

/** Abridor de pálpebra (blefarostato) de arame, visto de frente. */
export const Blefarostato: React.FC = () => (
  <group>
    {[1, -1].map((s) => (
      <group key={s}>
        <Fio pts={[[6.2, s * 0.35, 0], [4.4, s * 1.5, 0], [2.6, s * 2.6, 0], [2.0, s * 2.75, 0.25], [1.4, s * 2.3, 0.35], [0, s * 2.12, 0.35], [-1.6, s * 2.3, 0.35], [-2.2, s * 2.75, 0.25], [-1.6, s * 3.05, 0], [0, s * 3.0, 0], [1.2, s * 3.05, 0]]} raio={0.15} />
      </group>
    ))}
    <Fio pts={[[6.2, 0.35, 0], [6.9, 0.3, 0], [7.35, 0, 0], [6.9, -0.3, 0], [6.2, -0.35, 0]]} raio={0.17} />
  </group>
);

/** Frasco de colírio, de bico para baixo, com a gota. */
export const Colirio: React.FC<{ semGota?: boolean }> = ({ semGota = false }) => {
  const { frasco, gota } = useMemo(() => {
    const l = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 64);
    const frasco = l([[0.001, 7.4], [1.5, 7.35], [1.85, 7], [1.9, 3.4], [1.75, 2.9], [0.85, 2.1], [0.7, 1.5], [0.42, 1.35], [0.2, 0.15], [0.14, 0]]);
    const gota = l([[0.001, 0.95], [0.1, 0.62], [0.27, 0.28], [0.34, -0.02], [0.28, -0.24], [0.14, -0.36], [0.001, -0.4]]);
    return { frasco, gota };
  }, []);
  return (
    <group>
      <mesh geometry={frasco}>
        <meshStandardMaterial color="#eef4f2" roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.15, 0]}>
        <cylinderGeometry args={[1.93, 1.93, 2.5, 64, 1, true]} />
        <meshStandardMaterial color="#5fe3b5" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.75, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.5, 48]} />
        <meshStandardMaterial color="#cfdcd9" roughness={0.4} />
      </mesh>
      <group position={[0, -1.5, 0]} visible={!semGota}>
        <mesh geometry={gota}>
          <meshStandardMaterial color="#bdeeff" emissive="#5fb8d6" emissiveIntensity={0.45} roughness={0.05} transparent opacity={0.85} />
        </mesh>
        <mesh position={[-0.1, 0.05, 0.31]}>
          <sphereGeometry args={[0.07, 12, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

export { LenteIntraocular };
