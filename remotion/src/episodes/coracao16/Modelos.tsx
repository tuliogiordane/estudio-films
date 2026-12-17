// Ep. 16: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros do zeca_v3; cama ao longo de z, Zeca de frente para +z; máquina à direita da tela (+x), Lupa à esquerda (−x).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { segurarLupa } from "../catarata05/vidro";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { naTela } from "../miopia10/comum";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, Rotulo, TituloCapa } from "../rim14/Hud";
import { Luva } from "../rim14/Instrumentos";
import { AdesivoCaderno, CaixinhaRemedio, MiniPeito, SinalBatida } from "./Adesivos16";
import { CampoAzul, Cama, doZecaNaCama, doZecaNaMesa, Maquina, Quarto, TuboVidro, ZecaNaCama, ZecaNaMesa } from "./Cenario";
import { CoracaoSolto, PONTOS, type EstadoTorax } from "./Torax";
import { T, type Lang } from "./text";

export const MAQ_POS: V3 = [0.92, 0, -0.05];
export const MAQ_ROT = -0.6;
export const LUPA_POS: V3 = [-0.72, 0, 0.32];
/** Ponto local da máquina → mundo. */
const naMaquina = (p: V3): V3 => {
  const v = new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), MAQ_ROT);
  return [v.x + MAQ_POS[0], v.y + MAQ_POS[1], v.z + MAQ_POS[2]];
};
/** Tubos: saída (das veias cavas para a máquina) e volta (da máquina para a aorta). */
export const tuboSaida = (): V3[] => {
  const a = doZecaNaCama(PONTOS.cavaSup);
  return [a, [a[0] + 0.01, a[1] + 0.03, a[2] + 0.16], [a[0] + 0.2, a[1] + 0.04, a[2] + 0.24], [a[0] + 0.42, a[1] - 0.05, a[2] + 0.2], naMaquina([-0.36, 0.95, 0.18]), naMaquina([-0.24, 0.98, 0.23])];
};
export const tuboVolta = (): V3[] => {
  const a = doZecaNaCama(PONTOS.aortaTopo);
  return [naMaquina([0.24, 0.98, 0.23]), naMaquina([0.4, 1.08, 0.2]), [a[0] + 0.42, a[1] + 0.02, a[2] + 0.24], [a[0] + 0.18, a[1] + 0.06, a[2] + 0.24], [a[0] + 0.01, a[1] + 0.04, a[2] + 0.16], a];
};

/** Lupa de jaleco. A lupa vai SEMPRE por `segurarLupa` (só ombro e cotovelo; mão e pegada travadas). `alvo` = centro do vidro no
 * espaço da própria Lupa (x = esquerda dela, y = cima, z = frente); o padrão é a lupa baixada ao lado da coxa direita.
 * Cotovelo: o polo fica ATRÁS e para FORA do corpo (−x, −z), então o cotovelo nunca dobra para dentro. */
export const LUPA_BAIXA: V3 = [-0.3, 0.78, 0.12];
export const Lupa: React.FC<{ rotY?: number; alvo?: V3; morphs?: Record<string, number>; pos?: V3 }> = ({ rotY = 0.55, alvo = LUPA_BAIXA, morphs, pos = LUPA_POS }) => {
  const paraMundo = (p: V3) => new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(new THREE.Vector3(...pos));
  const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  return (
    <group position={pos}>
      <Cast3D id="lupa_v3" scale={1} rotY={rotY} hide={["mag_shine"]} morphs={morphs}
        onPosed={(root) => { segurarLupa(root, paraMundo(alvo), normal, [-0.45, 0.95, -0.35], [0, 0, 0], { torcao: 0, rolo: 1.6 }); }} />
    </group>
  );
};

export const Quarto16: React.FC<{ torax?: EstadoTorax | null; vidro?: number; maquina?: boolean; noite?: number; zecaMorphs?: Record<string, number>; zecaPose?: Record<string, [number, number, number]>; zecaIk?: Record<string, { target: V3; pole?: V3 }>; fase?: number; ligada?: number }> = ({ torax = null, vidro = 1, maquina = false, noite = 0, zecaMorphs, zecaPose, zecaIk, fase = 0.5, ligada = 1 }) => (
  <>
    <Quarto noite={noite} />
    <Cama />
    <ZecaNaCama vidro={vidro} torax={torax} morphs={zecaMorphs} pose={zecaPose} ik={zecaIk} />
    {maquina && <Maquina position={MAQ_POS} rotY={MAQ_ROT} giro={fase * 12} t={fase} ligada={ligada} />}
    {maquina && <TuboVidro pts={tuboSaida()} fase={fase} anel={ligada} />}
    {maquina && <TuboVidro pts={tuboVolta()} fase={(fase + 0.5) % 1} anel={ligada} />}
  </>
);

export const CAM = {
  capa: { position: [-0.2, 1.55, 3.4], target: [-0.18, 1.47, 0], fov: 40 } as Cam,
  nome: { position: [-0.7, 1.75, 2.05], target: [0.22, 1.2, -0.1], fov: 52 } as Cam,
  maquina: { position: [0.3, 1.3, 1.75], target: [0.9, 1.2, -0.05], fov: 40 } as Cam,
  geral: { position: [0.2, 1.35, 3.4], target: [-0.25, 1.05, 0], fov: 40 } as Cam,
};

/** Capa (quadro 0): Zeca recostado, sorrindo, dedo perto do peito; coração aceso com o anel; Lupa ao lado. */
const Capa: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.capa}>
        <Quarto16 vidro={0.3} torax={{ pulmoes: 0.12, costelas: 0.12, ossos: 0.1, outros: 0, vasos: 0.9, anel: 1, anelFase: 0.15 }}
          zecaMorphs={{ smile: 0.7, browUp: 0.3 }} zecaPose={{ "upperarm.R": [-30, -45, 0], "forearm.R": [-80, 0, 0] }} />
        <Lupa pos={[-0.62, 0, 0.42]} rotY={0.45} morphs={{ smile: 0.5 }} />
      </Palco>
      <TituloCapa texto={tx.gancho} />
    </AbsoluteFill>
  );
};

/** Plano 2: profundidade peito × máquina; a Lupa vira a lupa para a máquina; o anel corre pelo tubo. */
const Nome: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.nome}>
        <Quarto16 vidro={0.3} maquina fase={0.55} torax={{ pulmoes: 0.12, costelas: 0.12, ossos: 0.1, outros: 0, vasos: 0.9 }} zecaMorphs={{ browUp: 0.6, lookRight: 0.4 }} />
        <Lupa pos={[-0.5, 0, -0.5]} rotY={1.15} alvo={[-0.28, 1.15, 0.34]} morphs={{ smile: 0.4 }} />
      </Palco>
      <Chamada texto={tx.nome} />
      <Etapa texto={tx.etapa1} />
    </AbsoluteFill>
  );
};

/** Plano 3: PD da máquina com os ícones de coração e pulmão acesos. */
const Maq: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM.maquina}>
        <Quarto />
        <Maquina position={MAQ_POS} rotY={MAQ_ROT} giro={2.2} t={0.4} iconeCoracao={1} iconePulmao={1} />
        <TuboVidro pts={tuboSaida()} fase={0.85} />
        <TuboVidro pts={tuboVolta()} fase={0.3} />
      </Palco>
      <Chamada texto={tx.maquina} />
    </AbsoluteFill>
  );
};

/** Plano 4: piada (Zeca de contra-plongée com a máquina atrás) + adesivo do caderno. */
const Piada: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.15, 1.12, 1.75], target: [0.25, 1.38, -0.1], fov: 46 }}>
      <Quarto16 maquina fase={0.3} zecaMorphs={{ smile: 0.8, browUp: 0.7, lookRight: 0.3 }} zecaPose={{ spine: [-6, 8, 0] }} />
    </Palco>
    <AdesivoCaderno t={30} x={800} y={560} escreve={0.7} />
  </AbsoluteFill>
);

/** Plano 5: PP da Lupa, caderno fechando na borda. */
const Resposta: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.45, 1.5, 1.75], target: [-0.68, 1.42, 0.32], fov: 30 }}>
      <Quarto />
      <Lupa rotY={0.2} morphs={{ smile: 0.55, browUp: 0.2 }} />
    </Palco>
    <AdesivoCaderno t={30} x={200} y={1180} w={260} fecha={0.8} />
  </AbsoluteFill>
);

/** Planos 6 a 9B: mesa com o campo azul; câmera em plongée sobre a janela do tórax. */
export const camMesa = (pitch = 68, dist = 0.62, alvo = doZecaNaMesa(PONTOS.coracao)): Cam => {
  const p = (pitch * Math.PI) / 180;
  return { position: [alvo[0] + 0.02, alvo[1] + Math.sin(p) * dist, alvo[2] + Math.cos(p) * dist], target: alvo, fov: 32 };
};
const Mesa16: React.FC<{ torax: EstadoTorax; cam: Cam; luvas?: "sai" | "doador" | "costura" | null }> = ({ torax, cam, luvas = null }) => {
  const sai = torax.sai ?? 0;
  const c = doZecaNaMesa(PONTOS.coracao);
  return (
    <Palco cam={cam}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#0e5a5f" roughness={0.95} /></mesh>
      <ZecaNaMesa torax={torax} vidro={0.06} />
      <CampoAzul janela={[c[0], c[1], c[2]]} jl={0.26} jp={0.22} y={c[1] + 0.058} />
      {/* luvas: dedos (+y da Mao) apontam para o coração, vindas dos lados (cabeça e pés), palmas para cima por baixo do coração */}
      {luvas === "sai" && <><Luva position={[c[0] - 0.1, c[1] + 0.2 * sai, c[2] - 0.01]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} open={0.75} escala={0.55} /><Luva position={[c[0] + 0.1, c[1] + 0.2 * sai, c[2] - 0.01]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} open={0.75} escala={0.55} esq /></>}
      {luvas === "costura" && <Luva position={[c[0] + 0.15, c[1] + 0.1, c[2] - 0.02]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} open={0.35} escala={0.55} esq />}
    </Palco>
  );
};

const Sai: React.FC<{ lang: Lang; p?: number }> = ({ lang, p = 0.55 }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Mesa16 cam={camMesa()} luvas="sai" torax={{ pulmoes: 0.45, costelas: 0.08, ossos: 0.05, outros: 0.1, vasos: 1, sai: p, apaga: 1, vazio: p > 0.15 ? 1 : 0 }} />
      <Chamada texto={tx.sai} />
      <Etapa texto={tx.etapa2} />
      <MiniPeito />
    </AbsoluteFill>
  );
};

/** Plano 7: o coração do doador de lado (só ele no quadro), contorno menta pela metade (a carga se esvaziando). */
const Pressa: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 0.03, 0.5], target: [0, -0.01, 0], fov: 30 }}>
        <CoracaoSolto carga={0.5} rotation={[0.1, -0.3, 0]} />
        <Luva position={[-0.035, -0.07, 0.005]} rotation={[-1.4, 0, -0.35]} open={0.85} escala={0.32} />
        <Luva position={[0.045, -0.07, 0.0]} rotation={[-1.4, 0, 0.35]} open={0.85} escala={0.32} esq />
      </Palco>
      <Chamada texto={tx.pressa} />
    </AbsoluteFill>
  );
};

/** Plano 8: o doador no lugar, pontos acendendo um a um (2,5 de 4), rótulos curtos. */
const Entra: React.FC<{ lang: Lang; n?: number }> = ({ lang, n = 4 }) => {
  const tx = T(lang);
  const cam = camMesa();
  const P = (k: keyof typeof PONTOS) => naTela(doZecaNaMesa(PONTOS[k]), cam);
  const at = P("atrio"), cv = P("cavaSup"), pu = P("pulmonar"), ao = P("aortaTopo");
  return (
    <AbsoluteFill>
      <Mesa16 cam={cam} luvas="costura" torax={{ coracao: 0, pulmoes: 0.45, costelas: 0.08, ossos: 0.05, outros: 0.1, vasos: 1, doador: 1, carga: 0.15, pontos: n }} />
      <Rotulo texto={tx.rotAtrio} x={Math.min(at[0], 520) - 80} y={1120} ax={at[0]} ay={at[1]} />
      <Rotulo texto={tx.rotCavas} x={Math.min(cv[0], 520) - 60} y={500} ax={cv[0]} ay={cv[1]} />
      <Rotulo texto={tx.rotPulmonar} x={Math.max(pu[0], 560) + 40} y={1040} ax={pu[0]} ay={pu[1]} />
      <Rotulo texto={tx.rotAorta} x={Math.max(ao[0], 560) + 60} y={420} ax={ao[0]} ay={ao[1]} />
      <Chamada texto={tx.entra} />
      <Etapa texto={tx.etapa3} />
    </AbsoluteFill>
  );
};

/** Plano 9B: PD do coração novo batendo com o único pulso de luz e o anel de volta. */
const Devolve: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Mesa16 cam={camMesa(56, 0.5)} torax={{ coracao: 0, pulmoes: 0.45, costelas: 0.08, ossos: 0.05, outros: 0.1, vasos: 1, doador: 1, batida: 0.25, pulso: 0.35, anel: 1, anelFase: 0.6, pontos: 0 }} />
      <Chamada texto={tx.devolve} />
      <Etapa texto={tx.etapa4} />
    </AbsoluteFill>
  );
};

/** Plano 9A: mesma câmera do 2, o anel de volta ao peito; máquina apagando. */
const Devolve9A: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.nome}>
      <Quarto16 vidro={0.3} maquina fase={0.2} ligada={0.25} torax={{ coracao: 0, doador: 1, pulmoes: 0.12, costelas: 0.12, ossos: 0.1, outros: 0, vasos: 0.9, anel: 1, anelFase: 0.3, pulso: 0.25 }} zecaMorphs={{ smile: 0.3 }} />
    </Palco>
    <Etapa texto={T(lang).etapa4} />
  </AbsoluteFill>
);

/** Plano 10: PG do quarto, de noite pela janela; Zeca rindo para o tablet. */
const Internacao: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.geral}>
      <Quarto16 noite={0.7} zecaMorphs={{ smile: 0.9, lookDown: 0.4 }} zecaPose={{ "upperarm.L": [-30, 0, 8], "forearm.L": [-40, 0, 0], "upperarm.R": [-30, 0, -8], "forearm.R": [-40, 0, 0], head: [22, 0, 0] }} />
      {/* tablet apoiado no cobertor, virado para ele */}
      <mesh position={[0, 0.885, 0.42]} rotation={[-1.05, 0, 0]} castShadow><boxGeometry args={[0.26, 0.18, 0.012]} /><meshStandardMaterial color="#263238" emissive="#5fe3b5" emissiveIntensity={0.25} /></mesh>
    </Palco>
    <Chamada texto={T(lang).internacao} />
  </AbsoluteFill>
);

/** Planos 11 e 12: caixinha de 7 dias com a cama desfocada atrás; sábado e domingo piscando. */
const Remedio: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, filter: "blur(10px)" }}>
        <Palco cam={CAM.capa}><Quarto16 zecaMorphs={{ browUp: 0.8 }} /></Palco>
      </div>
      <CaixinhaRemedio t={30} x={540} y={640} dias={tx.dias} acesos={5} pisca={1} />
      <Chamada texto={tx.remedio} />
    </AbsoluteFill>
  );
};

/** Plano 14B: CTA, Zeca aponta para a caixa; sinal de batida no peito. */
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  const cam: Cam = { position: [0.0, 1.3, 1.5], target: [0.0, 1.22, 0], fov: 36 };
  const peito = naTela(doZecaNaCama([0.02, 1.38, 0.08]), cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Quarto16 zecaMorphs={{ smile: 0.9, wink: 0.0 }} zecaPose={{ "upperarm.L": [-75, 0, 25], "forearm.L": [-20, 0, 0] }} />
      </Palco>
      <SinalBatida x={peito[0]} y={peito[1]} w={170} p={1} />
      <CaixaComentario t={30} x={160} y={300} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

/** Plano 15: fecho (Lupa na frente, Zeca ao fundo) com o aviso. */
const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.45, 1.45, 2.3], target: [-0.3, 1.25, 0], fov: 38 }}>
      <Quarto16 zecaMorphs={{ smile: 0.8 }} zecaPose={{ "upperarm.L": [-20, 0, 70], "forearm.L": [-60, 0, 0] }} />
      <Lupa pos={[-0.55, 0, 0.75]} rotY={0.15} morphs={{ smile: 0.7 }} />
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

const Cartao: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return <CartaoFinal palavra={tx.cartaoPalavra} arroba={tx.arroba} avisoIA={tx.avisoIA} />;
};


const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "nome-2": () => <Nome lang="pt" />,
  "maquina-3": () => <Maq lang="pt" />,
  "piada-4": () => <Piada />,
  "resposta-5": () => <Resposta />,
  "sai-6": () => <Sai lang="pt" />,
  "pressa-7": () => <Pressa lang="pt" />,
  "entra-8": () => <Entra lang="pt" n={2.5} />,
  "entra-8-en": () => <Entra lang="en" n={4} />,
  "devolve-9a": () => <Devolve9A lang="pt" />,
  "devolve-9b": () => <Devolve lang="pt" />,
  "internacao-10": () => <Internacao lang="pt" />,
  "remedio-11": () => <Remedio lang="pt" />,
  "cta-14": () => <Cta lang="pt" />,
  "fecho-15": () => <Fecho lang="pt" />,
  "cartao-pt": () => <Cartao lang="pt" />,
  "cartao-en": () => <Cartao lang="en" />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
