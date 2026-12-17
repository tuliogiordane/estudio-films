// Ep. 06 (Apendicite), BLOCO 5: modelo novo da ENTRADA DO PRONTO-SOCORRO, em blocos no estilo do canal.
// Mesma família de cores da `Entrada` (cena 2) e da sala: parede clara menta, barra petróleo, batentes brancos, cruz menta.
// Medidas na escala dos GLB do elenco (Zeca ~1,95; Lupa a 1,3 ~2,4). Fachada no plano z = 0, virada para +z (câmera).
// Porta automática de vidro dupla (folhas deslizam para os lados), marquise sobre a porta com 2 pilares, cruz menta grande
// na fachada acima da marquise (brilho FIXO: acende uma vez e fica; o único pulso do vídeo é o do apêndice), janelas,
// floreiras com arbustos redondos, calçada em placas e faixa de embarque.
// Regra de coplanaridade: tudo o que é "colado" na fachada fica >= 1 cm à frente dela, e caixas que se tocam param
// 1 cm antes do vizinho (ou entram nele), nunca face com face.
import React from "react";

type V3 = [number, number, number];

export const PS = {
  ceuTopo: "#4fa8b0",
  ceu: "#8fd0cc",
  parede: "#e3f1ee",
  paredeBaixa: "#3f9fb0",
  faixa: "#5fe3b5",
  branco: "#f4f6f7",
  petroleo: "#2f8f95",
  petroleoEsc: "#27666b",
  vidro: "#bfe7ea",
  interior: "#fff1d6",
  calcada: "#e6f0ee",
  rejunte: "#b7ccc9",
  asfalto: "#6d8c90",
  amarelo: "#ffd84a",
  arbusto: ["#4fbf8f", "#3fae86", "#62cf9a"],
};

/** Vão da porta (x0..x1, altura) e a marquise. */
export const PS_PORTA = { x0: -1.25, x1: 1.25, alt: 3.0 };
export const PS_MARQUISE = { x0: -2.3, x1: 2.3, y: 3.55, prof: 2.1 };
/** Centro da cruz na fachada (para luz e para o dolly). */
export const PS_CRUZ: V3 = [0, 5.05, 0.16];

const M: React.FC<{ c: string; e?: number; r?: number }> = ({ c, e = 0.2, r = 0.85 }) => (
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={r} />
);

/** Caixa entre dois cantos. */
const Caixa: React.FC<{ a: V3; b: V3; c: string; e?: number; r?: number; sombra?: boolean }> = ({ a, b, c, e, r, sombra = true }) => (
  <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} castShadow={sombra} receiveShadow>
    <boxGeometry args={[Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])]} />
    <M c={c} e={e} r={r} />
  </mesh>
);

const FACH = { x0: -7, x1: 7, alt: 7.4, esp: 0.3, lambri: 1.1 };

/** Fachada com o vão da porta: blocos à esquerda, à direita e acima do vão (terminam DENTRO do batente). */
const Fachada: React.FC = () => {
  const z0 = -FACH.esp;
  const d = 0.06; // a parede termina 6 cm DENTRO do batente (escondida por ele)
  const lados = [
    { a: FACH.x0, b: PS_PORTA.x0 - d, fa: FACH.x0, fb: PS_PORTA.x0 - 0.145 },
    { a: PS_PORTA.x1 + d, b: FACH.x1, fa: PS_PORTA.x1 + 0.145, fb: FACH.x1 },
  ];
  return (
    <group>
      {lados.map(({ a, b, fa, fb }) => (
        <group key={a}>
          <Caixa a={[a, FACH.lambri, z0]} b={[b, FACH.alt, 0]} c={PS.parede} e={0.24} r={0.95} />
          <Caixa a={[a, 0, z0]} b={[b, FACH.lambri, 0.012]} c={PS.paredeBaixa} e={0.18} />
          <Caixa a={[fa, FACH.lambri - 0.02, 0]} b={[fb, FACH.lambri + 0.08, 0.07]} c={PS.faixa} e={0.3} />
        </group>
      ))}
      <Caixa a={[PS_PORTA.x0 - d, PS_PORTA.alt + d, z0]} b={[PS_PORTA.x1 + d, FACH.alt, 0]} c={PS.parede} e={0.24} r={0.95} />
      {/* platibanda (topo do prédio) */}
      <Caixa a={[FACH.x0 - 0.1, FACH.alt, z0 - 0.05]} b={[FACH.x1 + 0.1, FACH.alt + 0.35, 0.12]} c={PS.petroleo} e={0.2} />
    </group>
  );
};

/** Janela: moldura branca saliente + vidro recuado + travessa. */
const Janela: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 1.3, h = 1.1 }) => (
  <group position={[x, y, 0]}>
    <Caixa a={[-w / 2 - 0.09, -h / 2 - 0.09, 0.01]} b={[w / 2 + 0.09, h / 2 + 0.09, 0.07]} c={PS.branco} e={0.28} />
    <Caixa a={[-w / 2, -h / 2, 0.075]} b={[w / 2, h / 2, 0.09]} c="#9fd6dc" e={0.35} r={0.3} sombra={false} />
    <Caixa a={[-0.025, -h / 2, 0.095]} b={[0.025, h / 2, 0.11]} c={PS.branco} e={0.28} sombra={false} />
    {/* peitoril */}
    <Caixa a={[-w / 2 - 0.14, -h / 2 - 0.16, 0.01]} b={[w / 2 + 0.14, -h / 2 - 0.09 - 0.005, 0.16]} c={PS.branco} e={0.28} />
  </group>
);

/** Cruz menta numa placa branca redonda-quadrada. `luz` 0..1 = acesa (brilho fixo depois de acender). */
const Cruz: React.FC<{ luz: number }> = ({ luz }) => {
  const [cx, cy] = PS_CRUZ;
  const L = 0.62; // meio-comprimento do braço
  const E = 0.21; // meia-espessura do braço
  const corCruz = PS.faixa;
  const e = 0.25 + 1.1 * luz;
  return (
    <group position={[cx, cy, 0]}>
      {/* placa */}
      <Caixa a={[-0.95, -0.95, 0.01]} b={[0.95, 0.95, 0.12]} c={PS.branco} e={0.3} />
      <Caixa a={[-0.85, -0.85, 0.125]} b={[0.85, 0.85, 0.14]} c={PS.petroleoEsc} e={0.15} sombra={false} />
      {/* cruz em relevo (um braço mais fundo que o outro: as faces da frente não coincidem) */}
      <mesh position={[0, 0, 0.19]}>
        <boxGeometry args={[2 * L, 2 * E, 0.1]} />
        <meshStandardMaterial color={corCruz} emissive={corCruz} emissiveIntensity={e} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.2]}>
        <boxGeometry args={[2 * E, 2 * L, 0.1]} />
        <meshStandardMaterial color={corCruz} emissive={corCruz} emissiveIntensity={e} roughness={0.5} />
      </mesh>
      <pointLight position={[0, 0, 0.9]} intensity={2.2 * luz} distance={3.2} color={PS.faixa} />
    </group>
  );
};

/** Porta automática de vidro (duas folhas). `abre` 0..1 = quanto cada folha correu para o lado. */
const PortaVidro: React.FC<{ abre: number }> = ({ abre }) => {
  const { x0, x1, alt } = PS_PORTA;
  const g = 0.14; // guarnição
  const meio = (x1 - x0) / 2;
  const desl = 0.85 * meio * abre;
  return (
    <group>
      {/* batente branco saliente */}
      <Caixa a={[x0 - g, 0, -FACH.esp - 0.02]} b={[x0, alt + g, 0.06]} c={PS.branco} e={0.28} />
      <Caixa a={[x1, 0, -FACH.esp - 0.02]} b={[x1 + g, alt + g, 0.06]} c={PS.branco} e={0.28} />
      <Caixa a={[x0 - g, alt, -FACH.esp - 0.02]} b={[x1 + g, alt + g, 0.06]} c={PS.branco} e={0.28} />
      {/* caixa do motor da porta, menta */}
      <Caixa a={[x0 + 0.02, alt - 0.32, -0.2]} b={[x1 - 0.02, alt - 0.02, -0.05]} c={PS.faixa} e={0.3} />
      {/* folhas: correm por trás da parede (z -0.16) */}
      {[-1, 1].map((s) => {
        const cx = s * (meio / 2 + desl) + (x0 + x1) / 2;
        const w = meio - 0.03;
        return (
          <group key={s} position={[cx, (alt - 0.34) / 2 + 0.01, -0.16 + (s > 0 ? 0 : -0.035)]}>
            {/* vidro */}
            <mesh>
              <boxGeometry args={[w - 0.1, alt - 0.44, 0.02]} />
              <meshStandardMaterial color={PS.vidro} emissive={PS.vidro} emissiveIntensity={0.25} roughness={0.15} transparent opacity={0.38} depthWrite={false} />
            </mesh>
            {/* perfil de alumínio (4 barras, sem sobrepor faces) */}
            <Caixa a={[-w / 2, -(alt - 0.34) / 2, -0.018]} b={[-w / 2 + 0.05, (alt - 0.34) / 2, 0.018]} c="#cfd9dc" e={0.25} />
            <Caixa a={[w / 2 - 0.05, -(alt - 0.34) / 2, -0.018]} b={[w / 2, (alt - 0.34) / 2, 0.018]} c="#cfd9dc" e={0.25} />
            <Caixa a={[-w / 2 + 0.05, (alt - 0.34) / 2 - 0.05, -0.018]} b={[w / 2 - 0.05, (alt - 0.34) / 2, 0.018]} c="#cfd9dc" e={0.25} />
            <Caixa a={[-w / 2 + 0.05, -(alt - 0.34) / 2, -0.018]} b={[w / 2 - 0.05, -(alt - 0.34) / 2 + 0.09, 0.018]} c="#cfd9dc" e={0.25} />
            {/* faixa menta de segurança no vidro (na altura dos olhos) */}
            <Caixa a={[-w / 2 + 0.05, 0.1, 0.012]} b={[w / 2 - 0.05, 0.2, 0.02]} c={PS.faixa} e={0.4} sombra={false} />
          </group>
        );
      })}
      {/* soleira */}
      <Caixa a={[x0, 0, -FACH.esp]} b={[x1, 0.015, 0.04]} c="#c9d6d9" e={0.2} />
    </group>
  );
};

/** Interior iluminado visto pela porta: piso, parede do fundo quente, balcão de recepção e cruz pequena. */
const Interior: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, -2.6]} receiveShadow><planeGeometry args={[5, 4.6]} /><M c="#e9eef0" e={0.3} r={1} /></mesh>
    <Caixa a={[-2.6, 0, -4.95]} b={[2.6, 4, -4.9]} c={PS.interior} e={0.45} r={1} sombra={false} />
    <Caixa a={[-2.6, 0, -4.9]} b={[-2.55, 4, -0.32]} c={PS.interior} e={0.35} r={1} sombra={false} />
    <Caixa a={[2.55, 0, -4.9]} b={[2.6, 4, -0.32]} c={PS.interior} e={0.35} r={1} sombra={false} />
    {/* balcão */}
    <Caixa a={[-1.6, 0, -3.9]} b={[0.9, 1.15, -3.3]} c={PS.branco} e={0.3} />
    <Caixa a={[-1.65, 1.15, -3.95]} b={[0.95, 1.22, -3.25]} c={PS.faixa} e={0.35} />
    {/* cruz pequena na parede do fundo */}
    <Caixa a={[0.95, 2.55, -4.89]} b={[1.55, 2.73, -4.86]} c={PS.faixa} e={0.5} sombra={false} />
    <Caixa a={[1.16, 2.34, -4.885]} b={[1.34, 2.94, -4.855]} c={PS.faixa} e={0.5} sombra={false} />
    <pointLight position={[0, 3.2, -2.4]} intensity={3} distance={6} color="#ffe9c4" />
  </group>
);

/** Marquise sobre a porta: laje branca com faixa menta na frente, apoiada em 2 pilares petróleo. */
const Marquise: React.FC = () => {
  const { x0, x1, y, prof } = PS_MARQUISE;
  return (
    <group>
      <Caixa a={[x0, y, 0.01]} b={[x1, y + 0.3, prof]} c={PS.branco} e={0.3} />
      <Caixa a={[x0 - 0.02, y + 0.04, prof + 0.005]} b={[x1 + 0.02, y + 0.24, prof + 0.06]} c={PS.faixa} e={0.4} />
      {[x0 + 0.3, x1 - 0.3].map((x) => (
        <mesh key={x} position={[x, y / 2, prof - 0.3]} castShadow receiveShadow>
          <cylinderGeometry args={[0.12, 0.12, y - 0.004, 24]} />
          <M c={PS.petroleo} e={0.2} />
        </mesh>
      ))}
      {/* luminárias embaixo da laje */}
      {[-1, 0, 1].map((k) => (
        <mesh key={k} position={[k * 1.3, y - 0.012, prof / 2]}>
          <boxGeometry args={[0.5, 0.02, 0.18]} />
          <meshStandardMaterial color="#fffaf0" emissive="#fffaf0" emissiveIntensity={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Floreira de bloco com arbustos redondos. */
const Floreira: React.FC<{ x: number; z: number; w?: number }> = ({ x, z, w = 1.6 }) => (
  <group position={[x, 0, z]}>
    <Caixa a={[-w / 2, 0, -0.35]} b={[w / 2, 0.55, 0.35]} c={PS.petroleo} e={0.2} />
    <Caixa a={[-w / 2 + 0.06, 0.55, -0.29]} b={[w / 2 - 0.06, 0.58, 0.29]} c="#7a5a40" e={0.15} />
    {[-0.45, 0.05, 0.5].map((dx, i) => (
      <mesh key={dx} position={[dx * (w / 1.6), 0.82 + 0.06 * (i % 2), 0]} castShadow receiveShadow scale={[1, 0.85, 1]}>
        <sphereGeometry args={[0.36 + 0.05 * (i % 2), 26, 18]} />
        <M c={PS.arbusto[i % 3]} e={0.2} />
      </mesh>
    ))}
  </group>
);

/** Calçada em placas + rampa/faixa de embarque com listras amarelas (área de ambulância, sem ambulância). */
const Chao: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow><planeGeometry args={[20, 8]} /><M c={PS.calcada} e={0.22} r={1} /></mesh>
    {Array.from({ length: 19 }, (_, i) => (
      <mesh key={`x${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-9 + i * 1.0, 0.002, 4]}><planeGeometry args={[0.02, 8]} /><M c={PS.rejunte} e={0.15} /></mesh>
    ))}
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={`z${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.6 + i * 1.0]}><planeGeometry args={[20, 0.02]} /><M c={PS.rejunte} e={0.15} /></mesh>
    ))}
    {/* tapete de entrada sob a marquise */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1.0]} receiveShadow><planeGeometry args={[2.6, 1.6]} /><M c={PS.petroleoEsc} e={0.15} r={1} /></mesh>
    {/* meio-fio e rua */}
    <Caixa a={[-10, 0, 7.2]} b={[10, 0.12, 7.45]} c="#cfdad8" e={0.2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 11]} receiveShadow><planeGeometry args={[20, 7.2]} /><M c={PS.asfalto} e={0.15} r={1} /></mesh>
  </group>
);

/** A entrada do pronto-socorro inteira. `luz` = cruz acesa (0..1), `abre` = porta automática (0..1). */
export const ProntoSocorro: React.FC<{ luz: number; abre: number }> = ({ luz, abre }) => (
  <group>
    <Chao />
    <Fachada />
    <PortaVidro abre={abre} />
    <Interior />
    <Marquise />
    <Cruz luz={luz} />
    {[-4.6, -2.95, 2.95, 4.6].map((x) => <Janela key={x} x={x} y={5.05} />)}
    {[-4.6, 4.6].map((x) => <Janela key={`b${x}`} x={x} y={2.3} />)}
    <Floreira x={-3.35} z={0.6} />
    <Floreira x={3.35} z={0.6} />
  </group>
);
