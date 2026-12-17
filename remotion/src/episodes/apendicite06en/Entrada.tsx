// Ep. 06 (Apendicite), cena 2: corredor e porta do consultório da Lupa, em blocos no estilo do canal.
// Mesma família de cores do `cenario_sala_v1` (parede clara menta, rodapé/porta petróleo, batente branco, cruz menta).
// Medidas em metros, na escala dos GLB do elenco (Zeca ~1,95 a scale 1). Parede do corredor no plano z = 0, virada para +z
// (lado da câmera). Vão da porta de x = PORTA.x0 a PORTA.x1. A folha é presa no batente da ESQUERDA e abre para DENTRO (-z),
// então passa sempre atrás de quem está na soleira.
import React from "react";

type V3 = [number, number, number];

export const ENTRADA = {
  paredeAlta: "#d9ece9", // mesma tinta clara da sala
  paredeBaixa: "#3f9fb0", // barra petróleo (lambri), como o rodapé da sala
  faixa: "#5fe3b5", // corrimão / faixa menta do canal
  piso: "#e6f4f1",
  rejunte: "#b7ccc9",
  batente: "#f4f6f7",
  folha: "#2f8f95",
  macaneta: "#b9c4cc",
  interior: "#f4efe2", // um pouco mais quente que o corredor: a luz do consultório
  pisoInterior: "#dfe6ea",
};

export const PORTA = { x0: 0.18, x1: 1.42, alt: 2.75, esp: 0.2 };
const LARG = PORTA.x1 - PORTA.x0;
const PAREDE = { x0: -6, x1: 6, alt: 4.2 };

const M: React.FC<{ c: string; e?: number; r?: number }> = ({ c, e = 0.2, r = 0.85 }) => (
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={r} />
);

/** Caixa entre dois cantos (mais fácil de medir que centro+tamanho). */
const Caixa: React.FC<{ a: V3; b: V3; c: string; e?: number; r?: number; sombra?: boolean }> = ({ a, b, c, e, r, sombra = true }) => (
  <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} castShadow={sombra} receiveShadow>
    <boxGeometry args={[Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])]} />
    <M c={c} e={e} r={r} />
  </mesh>
);

/** Parede com o vão: três blocos (esquerda, direita, verga) + lambri e faixa menta nos dois lados do vão. */
const Parede: React.FC = () => {
  const z0 = -PORTA.esp;
  const LAMBRI = 1.05;
  // Nenhuma face da parede pode cair no mesmo plano das faces do batente (x = PORTA.x0 / x1, y = PORTA.alt):
  // faces coplanares de cores diferentes brigam na profundidade e cintilam quadro a quadro (o lambri petróleo
  // "furava" o batente branco atrás da perna do Zeca na cena 2). Por isso a parede e o lambri terminam 5 cm DENTRO
  // do batente (escondidos por ele), e a faixa e o rodapé, que ficam na frente da parede, encostam na guarnição.
  const g = 0.11; // largura da guarnição (igual ao Batente)
  const dentro = 0.05;
  const segs: { a: number; b: number; fa: number; fb: number }[] = [
    { a: PAREDE.x0, b: PORTA.x0 - dentro, fa: PAREDE.x0, fb: PORTA.x0 - g + 0.005 },
    { a: PORTA.x1 + dentro, b: PAREDE.x1, fa: PORTA.x1 + g - 0.005, fb: PAREDE.x1 },
  ];
  return (
    <group>
      {segs.map(({ a, b, fa, fb }) => (
        <group key={a}>
          <Caixa a={[a, LAMBRI, z0]} b={[b, PAREDE.alt, 0]} c={ENTRADA.paredeAlta} e={0.22} r={0.95} />
          <Caixa a={[a, 0, z0]} b={[b, LAMBRI, 0.005]} c={ENTRADA.paredeBaixa} e={0.18} />
          {/* faixa menta no topo do lambri (corrimão de corredor de clínica) */}
          <Caixa a={[fa, LAMBRI - 0.01, 0]} b={[fb, LAMBRI + 0.07, 0.06]} c={ENTRADA.faixa} e={0.3} />
          {/* rodapé */}
          <Caixa a={[fa, 0, 0]} b={[fb, 0.1, 0.025]} c="#27666b" e={0.15} />
        </group>
      ))}
      {/* verga acima do vão (começa 5 cm acima da face de baixo do batente, escondida por ele) */}
      <Caixa a={[PORTA.x0 - dentro, PORTA.alt + dentro, z0]} b={[PORTA.x1 + dentro, PAREDE.alt, 0]} c={ENTRADA.paredeAlta} e={0.22} r={0.95} />
    </group>
  );
};

/** Batente branco em volta do vão (guarnição saliente na frente da parede). */
const Batente: React.FC = () => {
  const g = 0.11; // largura da guarnição
  const z1 = 0.04;
  return (
    <group>
      <Caixa a={[PORTA.x0 - g, 0, -PORTA.esp - 0.01]} b={[PORTA.x0, PORTA.alt + g, z1]} c={ENTRADA.batente} e={0.25} />
      <Caixa a={[PORTA.x1, 0, -PORTA.esp - 0.01]} b={[PORTA.x1 + g, PORTA.alt + g, z1]} c={ENTRADA.batente} e={0.25} />
      <Caixa a={[PORTA.x0 - g, PORTA.alt, -PORTA.esp - 0.01]} b={[PORTA.x1 + g, PORTA.alt + g, z1]} c={ENTRADA.batente} e={0.25} />
      {/* soleira */}
      <Caixa a={[PORTA.x0, 0, -PORTA.esp]} b={[PORTA.x1, 0.012, 0.02]} c="#c9d6d9" e={0.2} />
    </group>
  );
};

/** Folha da porta: presa no batente esquerdo, `angulo` em graus (0 = fechada, 90 = encostada para dentro). */
const Folha: React.FC<{ angulo: number }> = ({ angulo }) => {
  const w = LARG - 0.02;
  const h = PORTA.alt - 0.02;
  const t = 0.06;
  // A dobradiça fica no CANTO da folha (não no meio da espessura) e 5 mm para dentro do vão: assim, aberta, a folha
  // inteira fica à direita do batente (x > PORTA.x0) e não atravessa a guarnição. Antes a borda da folha entrava 2 cm
  // no batente e a linha de cruzamento cintilava atrás da perna do Zeca (quadros 6 a 20 da cena 2).
  // A base fica 2 cm acima do chão para não encostar na soleira (0,012) enquanto gira.
  return (
    <group position={[PORTA.x0 + 0.005, 0, -PORTA.esp + 0.01]} rotation={[0, (angulo * Math.PI) / 180, 0]}>
      <group position={[w / 2, h / 2 + 0.02, t / 2]}>
        <mesh castShadow receiveShadow><boxGeometry args={[w, h, t]} /><M c={ENTRADA.folha} e={0.2} /></mesh>
        {/* almofadas (frisos) claras nas duas faces */}
        {[1, -1].map((s) => (
          <group key={s} position={[0, 0, (s * t) / 2 + s * 0.004]}>
            <mesh position={[0, 0.55, 0]}><boxGeometry args={[w - 0.32, 0.9, 0.008]} /><M c="#3fa7a8" e={0.22} /></mesh>
            <mesh position={[0, -0.6, 0]}><boxGeometry args={[w - 0.32, 0.9, 0.008]} /><M c="#3fa7a8" e={0.22} /></mesh>
          </group>
        ))}
        {/* maçaneta (alavanca) nas duas faces, no lado livre */}
        {[1, -1].map((s) => (
          <group key={`m${s}`} position={[w / 2 - 0.12, -0.32, (s * t) / 2]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, s * 0.02]}><cylinderGeometry args={[0.035, 0.035, 0.04, 20]} /><meshStandardMaterial color={ENTRADA.macaneta} metalness={0.5} roughness={0.35} /></mesh>
            <mesh position={[-0.07, 0, s * 0.05]}><boxGeometry args={[0.16, 0.03, 0.03]} /><meshStandardMaterial color={ENTRADA.macaneta} metalness={0.5} roughness={0.35} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** Placa pequena ao lado da porta: placa branca com o ícone da lupa em menta (sem texto). */
const Placa: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh castShadow><boxGeometry args={[0.36, 0.36, 0.03]} /><M c="#ffffff" e={0.35} /></mesh>
    <mesh position={[0, 0, 0.016]}><boxGeometry args={[0.32, 0.32, 0.004]} /><M c={ENTRADA.faixa} e={0.35} /></mesh>
    <mesh position={[0, 0, 0.02]}><boxGeometry args={[0.29, 0.29, 0.004]} /><M c="#ffffff" e={0.35} /></mesh>
    {/* ícone: aro + cabo da lupa */}
    <mesh position={[-0.025, 0.03, 0.026]}><torusGeometry args={[0.065, 0.017, 14, 40]} /><M c="#2f8f95" e={0.25} /></mesh>
    <mesh position={[0.058, -0.052, 0.026]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.03, 0.1, 0.012]} /><M c="#2f8f95" e={0.25} /></mesh>
  </group>
);

/** Interior visto pelo vão: parede do fundo clara com a cruz menta (como na sala), armário baixo e piso. */
const Interior: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.001, -2.5]} receiveShadow><planeGeometry args={[6, 5]} /><M c={ENTRADA.pisoInterior} e={0.2} r={1} /></mesh>
    <Caixa a={[-2, 0, -5.05]} b={[4, PAREDE.alt, -5]} c={ENTRADA.interior} e={0.3} r={1} sombra={false} />
    <Caixa a={[-2, 0, -5]} b={[4, 0.1, -4.97]} c="#27666b" e={0.15} sombra={false} />
    {/* cruz menta na parede do fundo */}
    <Caixa a={[1.0, 2.0, -4.98]} b={[1.5, 2.15, -4.95]} c={ENTRADA.faixa} e={0.45} sombra={false} />
    <Caixa a={[1.175, 1.825, -4.98]} b={[1.325, 2.325, -4.95]} c={ENTRADA.faixa} e={0.45} sombra={false} />
    {/* armário baixo */}
    <Caixa a={[0.2, 0, -5]} b={[1.9, 1.0, -4.45]} c="#eef3f4" e={0.25} />
    <Caixa a={[0.2, 1.0, -5]} b={[1.9, 1.05, -4.42]} c="#b9c4cc" e={0.25} />
    {[0.5, 1.05, 1.6].map((x) => <Caixa key={x} a={[x - 0.12, 0.72, -4.44]} b={[x + 0.12, 0.76, -4.41]} c="#b9c4cc" e={0.25} />)}
    {/* parede lateral esquerda do consultório (dá profundidade e recebe a sombra da folha) */}
    <Caixa a={[-0.35, 0, -5]} b={[-0.3, PAREDE.alt, -PORTA.esp]} c={ENTRADA.interior} e={0.25} r={1} sombra={false} />
  </group>
);

/** Piso do corredor: placas grandes com rejunte. */
const Piso: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow><planeGeometry args={[14, 8]} /><M c={ENTRADA.piso} e={0.2} r={1} /></mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <mesh key={`x${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-6 + i * 1.1 + 0.4, 0.002, 4]}><planeGeometry args={[0.018, 8]} /><M c={ENTRADA.rejunte} e={0.15} /></mesh>
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={`z${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.55 + i * 1.1]}><planeGeometry args={[14, 0.018]} /><M c={ENTRADA.rejunte} e={0.15} /></mesh>
    ))}
  </group>
);

/** A entrada do consultório inteira. `angulo` = abertura da folha (graus). */
export const Entrada: React.FC<{ angulo: number }> = ({ angulo }) => (
  <group>
    <Piso />
    <Parede />
    <Batente />
    <Folha angulo={angulo} />
    <Placa p={[PORTA.x0 - 0.5, 2.05, 0.02]} />
    <Interior />
  </group>
);
