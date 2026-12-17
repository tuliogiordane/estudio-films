// Ep. 14: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q`.
// Mundo em metros; Nico em pé na origem (de frente para +z); bancada e caixa térmica à esquerda do Nico (direita da tela).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { segurarLupa } from "../catarata05/vidro";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { naTela } from "../miopia10/comum";
import { NicoAnatomia, PONTOS, RimSolto, type EstadoAnatomia } from "./Anatomia";
import { Bancada, CAIXA, CaixaTermica } from "./Caixa";
import { Chao, Palco, type Cam, type V3 } from "./comum";
import { Aviso, CartaoFinal, Chamada, Contador, Etapa, Floco, MarcasLado, MiniSilhueta, Mostrador, PontoEncaixe, Rotulo, Termometro, TituloCapa, TrajetoTracejado } from "./Hud";
import { Luva, Pinca } from "./Instrumentos";
import { T, type Lang } from "./text";

/** Ponto do espaço do Nico → mundo, com o Nico girado `giro` no eixo vertical (three.js: x' = x·cos + z·sin; z' = −x·sin + z·cos). */
export const mundo = (p: V3, giro = 0, pos: V3 = [0, 0, 0]): V3 => [p[0] * Math.cos(giro) + p[2] * Math.sin(giro) + pos[0], p[1] + pos[1], -p[0] * Math.sin(giro) + p[2] * Math.cos(giro) + pos[2]];
/** Perfil: o Nico vira um quarto de volta e olha para a ESQUERDA da tela (frente à esquerda, costas à direita). */
export const PERFIL = -Math.PI / 2;
export const BANCADA: V3 = [0.78, 0, 0.05];
export const CAIXA_POS: V3 = [BANCADA[0], 0.95, BANCADA[2]];
const LUPA_POS: V3 = [1.32, 0, 0.32];

const CAM = {
  capa: { position: [0.36, 1.37, 4.6], target: [0.36, 1.37, 0], fov: 30 } as Cam,
  perfil: { position: [0, 1.3, 2.4], target: [0, 1.27, 0], fov: 30 } as Cam,
  bacia: { position: [0, 0.98, 0.95], target: [-0.02, 0.98, 0], fov: 30 } as Cam,
  frente6A: { position: [0, 1.0, 1.55], target: [0, 0.94, 0], fov: 30 } as Cam,
  frente6B: { position: [-0.03, 0.97, 0.55], target: [-0.045, 0.965, 0.0], fov: 30 } as Cam,
  tres: { position: [0, 1.17, 5.0], target: [0, 1.17, 0], fov: 30 } as Cam,
};

const ANT_BASE: EstadoAnatomia = { tracejadoAntigos: 0, rimNovo: 0 };

/** Capa (quadro 0): só a pergunta, no alto; Nico de vidro com os dois rins antigos apagados e a caixa fechada ao lado. */
const Capa: React.FC<{ lang: Lang; guias?: boolean }> = ({ lang, guias }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.capa}>
        <Chao r={3} />
        <NicoAnatomia morphs={{ browUp: 0.6, lookRight: 0.35, smile: 0.1 }} pose={{ head: [0, -12, 4] }} anatomia={{ ...ANT_BASE, tracejadoAntigos: 1 }} />
        <Bancada position={BANCADA} />
        <CaixaTermica position={CAIXA_POS} rotY={-0.35} tampa={0} />
      </Palco>
      <TituloCapa texto={tx.gancho} />
      {guias && <><div style={{ position: "absolute", left: 0, right: 0, top: 620, height: 2, background: "rgba(255,0,0,.6)" }} /><div style={{ position: "absolute", left: 0, right: 0, top: 1360, height: 2, background: "rgba(255,0,0,.6)" }} /><div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 2, background: "rgba(255,255,0,.6)" }} /></>}
    </AbsoluteFill>
  );
};

/** Plano 2: a Lupa bate de leve na tampa com o aro da lupa (contra-plongée 10°). */
const Nome: React.FC = () => {
  const alvo = new THREE.Vector3(CAIXA_POS[0] + 0.12, CAIXA_POS[1] + CAIXA.a + 0.06, CAIXA_POS[2] + 0.04);
  return (
    <Palco cam={{ position: [0.7, 1.02, 3.1], target: [1.0, 1.32, 0.1], fov: 32 }}>
      <Chao r={3} />
      <Bancada position={BANCADA} />
      <CaixaTermica position={CAIXA_POS} rotY={-0.35} tampa={0} />
      <group position={LUPA_POS}>
        <Cast3D id="lupa_v3" scale={1} rotY={-1.2} hide={["mag_shine"]} morphs={{ smile: 0.5, browUp: 0.3 }} pose={{ spine: [8, 0, 0], head: [14, 0, 0] }}
          onPosed={(root) => { segurarLupa(root, alvo, new THREE.Vector3(0, 0, 1), [0.3, 0.4, 0.6], [0, 0, 0], { torcao: 0, rolo: 2.3 }); }} />
      </group>
    </Palco>
  );
};

/** Perfil (planos 3, 4A): o Nico já virado; `arco` desenha o trajeto e põe o rim no meio do caminho. */
const Perfil: React.FC<{ lang: Lang; giro?: number; arco?: number; rotulos?: boolean; anatomia?: EstadoAnatomia; cam?: Cam }> = ({ lang, giro = PERFIL, arco = 0, rotulos = true, anatomia = {}, cam = CAM.perfil }) => {
  const tx = T(lang);
  const rimA = naTela(mundo(PONTOS.rimAntigoD, giro), cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Chao r={3} />
        <NicoAnatomia giro={giro} morphs={{ browUp: 0.3 }} anatomia={{ ...ANT_BASE, costelasBaixas: 0.75, ...anatomia }} />
      </Palco>
      {rotulos && <Rotulo texto={tx.rinsAntigos} x={rimA[0] + 150} y={rimA[1] - 170} ax={rimA[0]} ay={rimA[1]} />}
      {rotulos && <MarcasLado costas={tx.costas} frente={tx.frente} xCostas={800} xFrente={270} y={1150} />}
      {arco > 0 && <TrajetoTracejado pts={Array.from({ length: 24 }, (_, i) => naTela(mundo(mundoInv((i / 23) * arco), giro), cam))} />}
      <Etapa texto={arco > 0 ? tx.etapa2 : tx.etapa1} />
    </AbsoluteFill>
  );
};

/** 4B: PD da bacia de perfil, o lugar vazio tracejado junto ao osso da bacia (antes de o rim chegar). */
const Bacia: React.FC<{ lang: Lang; cheio?: boolean }> = ({ lang, cheio }) => {
  const tx = T(lang);
  const c = mundo(PONTOS.rimNovo, PERFIL);
  const cam: Cam = { position: [c[0] - 0.02, c[1] + 0.02, 0.62], target: [c[0] + 0.03, c[1] + 0.0, 0], fov: 30 };
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <NicoAnatomia giro={PERFIL} anatomia={{ ...ANT_BASE, ossos: 0.7, visceras: 0.12, lugarVazio: cheio ? 0 : 1, rimNovo: cheio ? 1 : 0, rimNovoMenta: 1 }} />
      </Palco>
      <Chamada texto={tx.lugar} />
      <MiniSilhueta />
    </AbsoluteFill>
  );
};

/** 5A: de dentro da caixa (nadir), a tampa aberta e a Lupa olhando por cima. */
const Nadir: React.FC = () => {
  const base: V3 = [CAIXA_POS[0], CAIXA_POS[1] + 0.13, CAIXA_POS[2]];
  return (
    <AbsoluteFill>
      <Palco cam={{ position: base, target: [base[0], base[1] + 2, base[2] + 0.45], fov: 96, up: [0, 0, -1] }} forca={1.1}>
        <CaixaTermica position={CAIXA_POS} rotY={0} tampa={1} semRecipiente semParedeFrente />
        <group position={[CAIXA_POS[0] + 0.05, 0, CAIXA_POS[2] + 0.42]}>
          <Cast3D id="lupa_v3" scale={1} rotY={Math.PI} hide={["mag_shine"]} morphs={{ smile: 0.6, browUp: 0.5 }} pose={{ spine: [26, 0, 0], neck: [12, 0, 0], head: [26, 0, 0] }} />
        </group>
        <pointLight position={[CAIXA_POS[0], 2.6, CAIXA_POS[2]]} intensity={3} distance={4} color="#fffaf0" />
      </Palco>
      <Floco x={300} y={1500} s={1.1} rot={10} />
      <Floco x={820} y={1420} s={0.8} rot={-14} />
    </AbsoluteFill>
  );
};

/** 5B: PD zenital do recipiente com a solução e o rim, entre blocos de gelo. */
const Zenital: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  const c: V3 = [CAIXA_POS[0], CAIXA_POS[1] + 0.12, CAIXA_POS[2]];
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [c[0], c[1] + 0.95, c[2] + 0.02], target: c, fov: 34, up: [0, 0, -1] }}>
        <Bancada position={BANCADA} />
        <CaixaTermica position={CAIXA_POS} tampa={1} />
      </Palco>
      <Chamada texto={tx.caixa} />
      <Termometro x={880} y={420} />
      <Floco x={170} y={460} s={0.9} />
    </AbsoluteFill>
  );
};

/** 6A: PM frontal, vasos da bacia descendo até a coxa (o lado do rim novo em destaque). */
const Vasos6A: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.frente6A}>
        <NicoAnatomia anatomia={{ ...ANT_BASE, rimNovo: 0, vasos: 0.3, vasosRim: 1, urinario: 0.35, visceras: 0.08, ossos: 0.55, antigos: 0.5 }} />
      </Palco>
      <Chamada texto={tx.vasos} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** 6B: PD frontal; artéria e veia do rim novo encostadas nos vasos da perna, dois pontos acesos, luvas entrando pelo lado. */
const Encaixe6B: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  const cam = CAM.frente6B;
  const a = naTela(PONTOS.encaixeA, cam);
  const v = naTela(PONTOS.encaixeV, cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <NicoAnatomia vidro={0.1} anatomia={{ ...ANT_BASE, rimNovo: 1, rimNovoMenta: 0.5, vasos: 0.3, vasosRim: 1, urinario: 0.4, visceras: 0.05, ossos: 0.35, ligacoes: { arteria: 1, veia: 1 }, pontos: { arteria: 1, veia: 1 } }} />
        <Luva position={[-0.16, 0.9, 0.16]} rotation={[-0.4, 0.3, -1.0]} open={0.5} />
      </Palco>
      <Rotulo texto={tx.arteria} x={a[0] + 200} y={a[1] - 160} ax={a[0]} ay={a[1]} />
      <Rotulo texto={tx.veia} x={v[0] + 210} y={v[1] + 110} ax={v[0]} ay={v[1]} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** 7: PD 3/4 em plongée 20°, a pinça leva o ureter ao alto da bexiga; o 3º ponto acende. */
const Ureter7: React.FC<{ lang: Lang; p?: number }> = ({ lang, p = 0.85 }) => {
  const tx = T(lang);
  const g = -0.55; // 3/4: o Nico gira ~30° para a esquerda da tela
  const alvo = mundo(PONTOS.encaixeU, g);
  const cam: Cam = { position: [alvo[0] + 0.02, alvo[1] + 0.22, alvo[2] + 0.6], target: [alvo[0] - 0.015, alvo[1] + 0.015, alvo[2]], fov: 30 };
  const b = naTela(mundo(PONTOS.bexiga, g), cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <group rotation={[0, 0, 0]}>
          <NicoAnatomia giro={g} vidro={0.1} anatomia={{ ...ANT_BASE, rimNovo: 1, vasos: 0.25, vasosRim: 0.6, urinario: 1, visceras: 0.04, ossos: 0.35, antigos: 0.4, ligacoes: { arteria: 1, veia: 1, ureter: p }, pontos: { arteria: 0.6, veia: 0.6, ureter: p >= 1 ? 1 : 0 } }} />
        </group>
        <Pinca position={[alvo[0] - 0.004, alvo[1] + 0.004, alvo[2] + 0.004]} rotation={[0.4, 0, -0.9]} abre={0.05} />
      </Palco>
      <Rotulo texto={tx.bexiga} x={b[0] - 120} y={b[1] + 230} ax={b[0]} ay={b[1]} />
      <Chamada texto={tx.ureter} />
    </AbsoluteFill>
  );
};

/** 9: plano inteiro, os três contornos acesos (1, 2, 3) e o único pulso de luz no 3º. */
const Tres: React.FC<{ lang: Lang; n?: number; pulso?: number }> = ({ lang, n = 3, pulso = 0.7 }) => {
  const tx = T(lang);
  const ac = (k: number) => Math.min(1, Math.max(0, n - k));
  return (
    <AbsoluteFill>
      <Palco cam={CAM.tres}>
        <Chao r={3} />
        <NicoAnatomia morphs={{ smile: 0.5, browUp: 0.3 }} anatomia={{ ...ANT_BASE, rimNovo: 1, ligacoes: { arteria: 1, veia: 1, ureter: 1 }, acende: [ac(0), ac(1), ac(2)], pulso, vasos: 0.6 }} />
      </Palco>
      <Contador n={n} top={250} />
      <Chamada texto={tx.tresRins} top={420} />
      <Etapa texto={tx.etapa4} />
    </AbsoluteFill>
  );
};

/** 11: CTA. Zeca aponta para a caixa de comentário; três rins (BodyParts3D) ao fundo. */
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 1.05, 3.2], target: [0, 1.3, 0], fov: 34 }}>
        <Chao r={3} />
        <group position={[-0.32, 0, 0.2]}>
          <Cast3D id="zeca_v3" scale={1} rotY={0.35} morphs={{ smile: 0.6, browUp: 0.5, open: 0.3 }} ik={{ "hand.L": { target: [0.36, 1.02, 0.36], pole: [0.5, 1.3, -0.3] } }} />
        </group>
        {/* três rins empilhados no vazio à direita, longe da cabeça do Zeca */}
        {[1.78, 1.53, 1.28].map((y, i) => <RimSolto key={i} position={[0.3 + 0.04 * (i - 1), y, 0]} rotation={[0.2, 0.35 * (i - 1), 0.15]} scale={1.7} menta={1} />)}
      </Palco>
      <CaixaComentario t={30} x={300} y={1120} w={700} digitado={1} texto={tx.digitado} />
      <Chamada texto={tx.cta} top={150} />
    </AbsoluteFill>
  );
};

const HudTeste: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill style={{ background: "#0b4a50" }}>
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.lugar} top={210} />
      <Mostrador cy={720} r={250} p={1} h2={tx.horas2} h4={tx.horas4} />
      <Chamada texto={tx.tempo} top={1050} />
      <Contador n={2.5} top={1180} />
      <PontoEncaixe x={140} y={1400} a={1} /><PontoEncaixe x={220} y={1400} a={0.6} />
      <Floco x={400} y={1420} /><Termometro x={520} y={1340} />
      <MiniSilhueta top={1330} right={60} />
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" guias />,
  "capa-en": () => <Capa lang="en" />,
  nome: () => <Nome />,
  "giro-meio": () => <Perfil lang="pt" giro={PERFIL / 2} rotulos={false} />,
  "perfil-pt": () => <Perfil lang="pt" anatomia={{ tracejadoAntigos: 0.8 }} />,
  "perfil-en": () => <Perfil lang="en" anatomia={{ tracejadoAntigos: 0.8 }} />,
  "arco-4a": () => <Perfil lang="pt" arco={0.7} rotulos={false} anatomia={{ rimNovo: 1, rimNovoMenta: 1, rimNovoPos: mundoInv(0.7) }} />,
  "bacia-4b": () => <Bacia lang="pt" />,
  "bacia-cheia": () => <Bacia lang="en" cheio />,
  "caixa-nadir-5a": () => <Nadir />,
  "caixa-zenital-5b": () => <Zenital lang="pt" />,
  "vasos-6a": () => <Vasos6A lang="pt" />,
  "encaixe-6b-pt": () => <Encaixe6B lang="pt" />,
  "encaixe-6b-en": () => <Encaixe6B lang="en" />,
  "ureter-7": () => <Ureter7 lang="pt" p={1} />,
  "tres-rins-9": () => <Tres lang="pt" />,
  "tres-rins-9-en": () => <Tres lang="en" n={2.4} pulso={0} />,
  "cta-pt": () => <Cta lang="pt" />,
  "hud-pt": () => <HudTeste lang="pt" />,
  "hud-en": () => <HudTeste lang="en" />,
  "cartao-pt": () => { const tx = T("pt"); return <CartaoFinal palavra={tx.cartaoPalavra} arroba={tx.arroba} avisoIA={tx.avisoIA} />; },
  "cartao-en": () => { const tx = T("en"); return <CartaoFinal palavra={tx.cartaoPalavra} arroba={tx.arroba} avisoIA={tx.avisoIA} />; },
};

/** Posição do rim no meio do arco (espaço do Nico): sai de fora, pela lateral/frente, e desce até o lugar. */
function mundoInv(t: number): V3 {
  const a: V3 = [-0.12, 1.42, 0.5];
  const b = PONTOS.rimNovo;
  const c: V3 = [-0.1, 1.05, 0.42];
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]];
}

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <AbsoluteFill><Q /></AbsoluteFill>;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
