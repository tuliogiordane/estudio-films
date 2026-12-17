// Ep. 17: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros do nico_v4: Nico de pé na origem, de frente para +z (para o espelho = câmera). Lupa atrás, à direita da tela (+x).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { segurarLupa } from "../catarata05/vidro";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Brilho } from "../miopia10/comum";
import { MENTA, Palco, type Cam, type V3 } from "../rim14/comum";
import { ArcoTracejado, Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { Luva, Pinca } from "../rim14/Instrumentos";
import { CartinhaTchau, FolhasCaindo, MiniCabeca, VasinhosFundo } from "./Adesivos17";
import { CABECA, NicoCabelo, type EstadoCabelo } from "./Cabeca";
import { Banheiro, MolduraEspelho, Pia, VasoDeBlocos } from "./Cenario17";
import { CouroCabeludo, NevoaDHT, type Foliculo } from "./Couro";
import { T, type Lang } from "./text";

/** Lupa de jaleco. A lupa vai SEMPRE por `segurarLupa` (só ombro e cotovelo); polo atrás e para fora: o cotovelo nunca dobra para dentro. */
export const LUPA_BAIXA: V3 = [-0.3, 0.78, 0.12];
export const Lupa: React.FC<{ rotY?: number; alvo?: V3; morphs?: Record<string, number>; pos: V3 }> = ({ rotY = 0, alvo = LUPA_BAIXA, morphs, pos }) => {
  const paraMundo = (p: V3) => new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(new THREE.Vector3(...pos));
  const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  return (
    <group position={pos}>
      <Cast3D id="lupa_v3" scale={1} rotY={rotY} hide={["mag_shine"]} morphs={morphs}
        onPosed={(root) => { segurarLupa(root, paraMundo(alvo), normal, [-0.45, 0.95, -0.35], [0, 0, 0], { torcao: 0, rolo: 1.6 }); }} />
    </group>
  );
};

/** Estados do cabelo ao longo da história. */
export const ENTRADAS: EstadoCabelo = { entradas: 1 };
export const PLANTADO: EstadoCabelo = { entradas: 1, plantados: 1, escudo: 1 };
export const CHEIO: EstadoCabelo = { entradas: 0.55, plantados: 0.85, escudo: 0 };

/** Palma na testa empurrando a franja (capa): IK da mão direita, cotovelo para fora e para baixo. */
const MAO_NA_TESTA = { "hand.R": { target: [-0.1, 1.71, 0.21] as V3, pole: [-0.55, 1.3, 0.1] as V3 } };
export const MAOS_NA_PIA = { "hand.R": { target: [-0.24, 0.9, 0.3] as V3, pole: [-0.6, 1.1, -0.2] as V3 }, "hand.L": { target: [0.24, 0.9, 0.3] as V3, pole: [0.6, 1.1, -0.2] as V3 } };

export const ESPELHO: Cam = { position: [0.05, 1.6, 2.0], target: [0.05, 1.6, 0], fov: 38 };

const Espelho: React.FC<{ estado: EstadoCabelo; ik?: Record<string, { target: V3; pole?: V3 }>; morphs?: Record<string, number>; lupa?: boolean; estacao?: number; cam?: Cam }> = ({ estado, ik, morphs, lupa, estacao = 0.5, cam = ESPELHO }) => (
  <>
    <Palco cam={cam}>
      <Banheiro estacao={estacao} />
      <Pia />
      <NicoCabelo estado={estado} ik={ik} morphs={morphs} />
      {lupa && <Lupa pos={[0.36, 0, -0.38]} rotY={-0.2} morphs={{ smile: 0.3 }} />}
    </Palco>
    <MolduraEspelho />
  </>
);

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Espelho estado={ENTRADAS} ik={MAO_NA_TESTA} morphs={{ browSad: 0.9 }} lupa />
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

/** Plano 2: a câmera deu a volta (trás); canteiro aceso, occipital em véu, a Lupa aponta com a lupa parada na altura da faixa. */
const Nome: React.FC<{ lang: Lang; virada?: number }> = ({ lang, virada = 0 }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.45, 1.6, -1.6], target: [0.15, 1.5, 0], fov: 38 }}>
        <group rotation={[0, Math.PI, 0]}><Banheiro /></group>
        <NicoCabelo estado={{ ...ENTRADAS, canteiro: 1, cranio: 1 }} vidro={0.55} pose={{ head: [0, virada, 0], neck: [0, virada * 0.25, 0] }} />
        <Lupa pos={[0.55, 0, -0.35]} rotY={-1.9} alvo={[-0.28, 1.2, 0.4]} morphs={{ smile: 0.4 }} />
      </Palco>
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.nome} />
      <MiniCabeca lado="tras" right={870} />
    </AbsoluteFill>
  );
};

/** Plano 3: de costas, vira a cabeça (máx. 60°) tentando ver a faixa. */
const Piada: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0, 1.55, -1.5], target: [0, 1.5, 0], fov: 36 }}>
      <group rotation={[0, Math.PI, 0]}><Banheiro /></group>
      <NicoCabelo estado={{ ...ENTRADAS, canteiro: 1 }} pose={{ head: [0, 50, 0], neck: [0, 10, 0], spine: [0, 12, 0] }} />
    </Palco>
  </AbsoluteFill>
);

/** Plano 4A / 8: close da entrada (plongée 30°). */
export const CAM_ENTRADA: Cam = (() => {
  const alvo = new THREE.Vector3(0.05, 1.74, 0.07);
  return { position: [alvo.x + 0.12, alvo.y + 0.42, alvo.z + 0.36], target: alvo.toArray() as V3, fov: 36 };
})();
const Entrada: React.FC<{ lang: Lang; estado: EstadoCabelo; chave: "dht" | "queda"; nevoa?: number }> = ({ lang, estado, chave, nevoa = 0 }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={CAM_ENTRADA}>
        <Banheiro />
        <NicoCabelo estado={estado} />
        {nevoa > 0 && <group position={[0.07, 1.74, 0.09]} scale={0.05}><NevoaDHT desce={nevoa} /></group>}
      </Palco>
      <Etapa texto={chave === "dht" ? tx.etapa2 : tx.etapa4} />
      <Chamada texto={tx[chave]} />
      {chave === "queda" && <FolhasCaindo p={0.4} o={0.9} />}
    </AbsoluteFill>
  );
};

/** Planos 4B, 5, 7, 10: o bloco em corte. */
export const CAM_CORTE: Cam = { position: [0, 0.2, 7.0], target: [0, -0.2, 0], fov: 40 };
const Corte: React.FC<{ texto: string; etapa: string; fol: Foliculo[]; nevoa?: number; desvia?: number[]; lado?: "frente" | "tras"; pulso?: boolean; cam?: Cam }> = ({ texto, etapa, fol, nevoa = 0, desvia, lado = "frente", pulso, cam = CAM_CORTE }) => (
  <AbsoluteFill>
    <Palco cam={cam}>
      <CouroCabeludo foliculos={fol} position={[0, 0, 0]}>
        {nevoa > 0 && <NevoaDHT desce={nevoa} desvia={desvia} />}
        {pulso && <Brilho pos={[0.8, -0.9, 0.3]} tam={1.6} cor={MENTA} opacidade={0.8} />}
      </CouroCabeludo>
    </Palco>
    <Etapa texto={etapa} />
    <Chamada texto={texto} />
    <MiniCabeca lado={lado} />
  </AbsoluteFill>
);

/** Plano 6: de cima e de trás. A pinça leva poucas unidades do canteiro para o vaso; o vaso cruza num arco tracejado. */
const Planta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  const nuca = new THREE.Vector3(0.02, 1.6, -0.16);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.3, 2.3, -0.95], target: [0, 1.6, 0.02], fov: 40 }}>
        <group rotation={[0, Math.PI, 0]}><Banheiro /></group>
        <NicoCabelo estado={{ entradas: 1, plantados: 1, escudo: 1, quantos: 0.45, canteiro: 0.7 }} />
        <Pinca position={[nuca.x + 0.01, nuca.y + 0.005, nuca.z - 0.035]} rotation={[-1.1, 0, 0.15]} abre={0.1} comp={0.09} />
        <Luva position={[nuca.x + 0.02, nuca.y + 0.085, nuca.z - 0.11]} rotation={[-2.2, 0, 0.2]} open={0.3} escala={0.3} />
        <VasoDeBlocos position={[0.16, 1.84, -0.05]} rotation={[0, 0.4, 0]} scale={1.1} unidades={4} />
      </Palco>
      <ArcoTracejado x0={600} y0={1150} cx={820} cy={600} x1={560} y1={700} p={0.75} />
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.planta} />
    </AbsoluteFill>
  );
};

/** Plano 9: volta à capa, boca aberta, mãos na pia, cartinha "tchau". */
const Piada2: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Espelho estado={{ entradas: 1, plantados: 0, escudo: 1, quantos: 1 }} ik={MAOS_NA_PIA} morphs={{ browUp: 1, oh: 1 }} />
    <CartinhaTchau t={20} x={300} y={620} texto={T(lang).cartinha} anda={0.2} />
  </AbsoluteFill>
);

/** Plano 11: inverno → verão; frente enche até densidade moderada; meio sorriso. */
const Final: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Espelho estado={CHEIO} estacao={1} morphs={{ smile: 0.5 }} />
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.final} />
    </AbsoluteFill>
  );
};

const Caso12A: React.FC = () => (
  <AbsoluteFill>
    <VasinhosFundo />
    <Palco cam={{ position: [0.02, 1.32, 1.6], target: [0, 1.28, 0], fov: 34 }}>
      <Lupa pos={[0, 0, 0]} rotY={0} alvo={[-0.2, 1.24, 0.32]} morphs={{ smile: 0.35 }} />
    </Palco>
    
  </AbsoluteFill>
);

const Caso12B: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.55, 1.6, -1.9], target: [0.3, 1.4, 0], fov: 40 }}>
      <group rotation={[0, Math.PI, 0]}><Banheiro /></group>
      <NicoCabelo estado={{ ...PLANTADO, plantados: 0.3, canteiro: 1 }} rotY={0} />
      <Lupa pos={[0.62, 0, 0.12]} rotY={-1.75} morphs={{ smile: 0.3 }} />
    </Palco>
  </AbsoluteFill>
);

const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [-0.25, 1.5, 1.6], target: [0.05, 1.42, 0], fov: 40 }}>
        <Banheiro estacao={1} />
        <NicoCabelo estado={CHEIO} morphs={{ smile: 0.8 }} ik={{ "hand.L": { target: [0.38, 1.35, 0.32], pole: [0.6, 1.0, -0.1] } }} />
      </Palco>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={30} x={160} y={1180} w={760} digitado={1} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.15, 1.4, 2.6], target: [0.1, 1.25, 0], fov: 40 }}>
      <Banheiro estacao={1} />
      <NicoCabelo estado={CHEIO} position={[-0.2, 0, -0.45]} morphs={{ smile: 0.8 }} ik={{ "hand.L": { target: [0.42, 1.52, 0.12], pole: [0.75, 1.0, -0.2] } }} />
      <Lupa pos={[0.3, 0, 0.25]} rotY={-0.15} alvo={[-0.28, 1.1, 0.3]} morphs={{ smile: 0.6 }} />
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

export const fol = (tam: number[], extra: Partial<Foliculo> = {}): Foliculo[] => tam.map((t, i) => ({ x: (i - 1) * 0.8, tam: t, fio: 1, ...extra }));

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "nome-2": () => <Nome lang="pt" />,
  "piada-3": () => <Piada />,
  "dht-4a": () => <Entrada lang="pt" estado={ENTRADAS} chave="dht" nevoa={0.5} />,
  "dht-4b": () => <Corte texto={T("pt").dht} etapa={T("pt").etapa2} fol={fol([0.5, 0.35, 0.45])} nevoa={0.75} />,
  "resiste-5": () => <Corte texto={T("pt").resiste} etapa={T("pt").etapa2} fol={fol([1, 1, 1], { escudo: 1 })} nevoa={0.8} desvia={[-0.8, 0, 0.8]} lado="tras" />,
  "planta-6": () => <Planta lang="pt" />,
  "leva-7": () => <Corte texto={T("pt").leva} etapa={T("pt").etapa3} fol={[{ x: -0.8, tam: 0.38 }, { x: 0, tam: 1, escudo: 1 }, { x: 0.8, tam: 1, escudo: 1 }]} nevoa={0.8} desvia={[0, 0.8]} pulso />,
  "queda-8": () => <Entrada lang="pt" estado={{ entradas: 1, plantados: 1, escudo: 1, queda: 0.55 }} chave="queda" />,
  "piada2-9": () => <Piada2 lang="pt" />,
  "volta-10": () => <Corte texto={T("pt").volta} etapa={T("pt").etapa4} fol={[{ x: -0.8, tam: 1, fio: 0.12, raizMenta: 1 }, { x: 0, tam: 1, fio: 0.3, raizMenta: 1 }, { x: 0.8, tam: 1, fio: 0.05, raizMenta: 1 }]} />,
  "final-11": () => <Final lang="pt" />,
  "caso-12a": () => <Caso12A />,
  "caso-12b": () => <Caso12B />,
  "cta-13": () => <Cta lang="pt" />,
  "fecho-14": () => <Fecho lang="pt" />,
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};
void CABECA;

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
