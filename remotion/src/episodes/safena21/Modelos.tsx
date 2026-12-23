// Ep. 21: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros: Nena sentada na poltrona (olha para +z), Pipo à esquerda dela (+x), mesinha com a maquete do coração em +x.
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { AroJanela } from "../hernia12/Adesivos12";
import { LupaDePe } from "../joelho11/Cenas11";
import { Popup } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { CartaoDividido, CoracaoMini, FaixaObra, Marcador, RemedioTenis, Tubinho } from "./Adesivos21";
import { Cancela, Carrinho, BRACOS_ABERTOS, daNena, MAO_NO_PEITO, MAOS_NAS_COXAS, MESINHA, NenaPoltrona, PipoSala, Sala21, TAPINHA } from "./Cenas21";
import { C21, CoracaoMaquete, pontoDA, U_ESTREITO, U_PONTE, type EstadoCoracao } from "./Coracao21";
import { usePernaNaNena, type EstadoPerna } from "./Perna21";
import { T, type Lang } from "./text";

type Ik = Record<string, { target: V3; pole?: V3 }>;
/** Alvo de IK no espaço do modelo a partir de um ponto do mundo (personagem em `pos` com giro `rotY`). */
const local = (w: V3, pos: V3, rotY: number): V3 => {
  const v = new THREE.Vector3(w[0] - pos[0], w[1] - pos[1], w[2] - pos[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -rotY);
  return [v.x, v.y, v.z];
};

const OLHO_NENA = daNena([0, 1.2, 0])[1];
const PIPO_POS: V3 = [0.62, 0, 0.0];
const PIPO_ROT = -1.05;
/** Pipo aponta para o joelho direito da Nena (braço direito estendido, sem tocar). */
const joelhoD = daNena([-0.108, 0.68, 0.3]);
const ombroPipo = (() => { const v = new THREE.Vector3(-0.12, 0.77, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), PIPO_ROT); return [v.x + PIPO_POS[0], v.y, v.z + PIPO_POS[2]] as V3; })();
const dirJ = new THREE.Vector3(joelhoD[0] - ombroPipo[0], joelhoD[1] - ombroPipo[1], joelhoD[2] - ombroPipo[2]).normalize();
const maoPipo: V3 = [ombroPipo[0] + dirJ.x * 0.28, ombroPipo[1] + dirJ.y * 0.28, ombroPipo[2] + dirJ.z * 0.28];
// braço direito estendido para a frente e para baixo (no espaço do modelo), na direção dos joelhos dela, sem tocar
const APONTA: Ik = { "hand.R": { target: [0.0, 0.6, 0.22], pole: [-0.45, 0.5, 0.05] } };
void maoPipo; void local;

const CAM = {
  capa: { position: [0.42, 0.75, 3.1], target: [0.3, 0.62, 0.0], fov: 36 } as Cam,
  ppNena: { position: [0.05, OLHO_NENA, 0.85], target: [0.0, OLHO_NENA - 0.05, 0.0], fov: 34 } as Cam,
  inteira: { position: [0.0, 0.62, 2.0], target: [0.0, 0.5, 0.0], fov: 40 } as Cam,
  sala: { position: [0.1, 0.95, 2.6], target: [0.0, 0.65, 0.0], fov: 44 } as Cam,
};

/** Maquete do coração sobre a mesinha (base redonda + o coração ~0,2 m acima do tampo). */
const MAQ: V3 = [MESINHA.x, MESINHA.topo + 0.135, MESINHA.z];
const Maquete: React.FC<EstadoCoracao & { pos?: V3; rotY?: number }> = ({ pos = MAQ, rotY = -0.5, ...e }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, -0.12, 0]} castShadow><cylinderGeometry args={[0.1, 0.11, 0.03, 32]} /><meshStandardMaterial color="#e7f2f3" /></mesh>
    <mesh position={[0, -0.075, 0]}><cylinderGeometry args={[0.012, 0.012, 0.07, 12]} /><meshStandardMaterial color="#cfd9e0" /></mesh>
    <CoracaoMaquete {...e} />
  </group>
);

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={CAM.capa}>
      <Sala21 mesinha={false} />
      <NenaPoltrona ik={MAO_NO_PEITO} morphs={{ smile: 0.5, browUp: 0.3 }} />
      <PipoSala pos={PIPO_POS} rotY={PIPO_ROT} ik={APONTA} morphs={{ wide: 1, oh: 0.5, browUp: 0.7 }} />
    </Palco>
    <CoracaoMini t={30} x={170} y={1010} w={100} />
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

/** Maquete sozinha (fundo de atlas): `cam` em volta do centro do coração. */
const SoMaquete: React.FC<{ e: EstadoCoracao; cam: Cam; children?: React.ReactNode }> = ({ e, cam, children }) => (
  <AbsoluteFill>
    <Palco cam={cam} forca={1.1}><CoracaoMaquete {...e} /></Palco>
    {children}
  </AbsoluteFill>
);
const orbita = (ang: number, elev = 0.25, d = 0.62, alvo: V3 = [0, 0.01, 0], fov = 40): Cam => ({
  position: [alvo[0] + d * Math.sin(ang) * Math.cos(elev), alvo[1] + d * Math.sin(elev), alvo[2] + d * Math.cos(ang) * Math.cos(elev)], target: alvo, fov,
});
/** Close do aperto: câmera de frente ao vaso (normal da superfície ≈ do centro para o ponto). */
const pE = pontoDA(U_ESTREITO);
const nE = new THREE.Vector3(...pE).normalize();
const camAperto = (d = 0.11, fov = 34, dir: V3 = [0.35, 0.25, 1]): Cam => {
  const v = new THREE.Vector3(...dir).normalize().multiplyScalar(d);
  return { position: [pE[0] + v.x, pE[1] + v.y, pE[2] + v.z], target: pE, fov };
};
void nE;
const pP = pontoDA(U_PONTE);
const camPonte: Cam = (() => {
  const m = new THREE.Vector3(...C21.aortaPonte).add(new THREE.Vector3(...pP)).multiplyScalar(0.5);
  const n = m.clone().normalize();
  return { position: [m.x + n.x * 0.3 + 0.05, m.y + n.y * 0.3 + 0.08, m.z + n.z * 0.3], target: [m.x, m.y, m.z], fov: 38 };
})();

/** Perna direita da Nena dentro da lente (pele translúcida só ali). */
const LentePerna: React.FC<{ cam: Cam; e: EstadoPerna; r?: number; cy?: number; children?: React.ReactNode; ik?: Ik }> = ({ cam, e, r = 380, cy = 900, children, ik = MAOS_NAS_COXAS }) => {
  const { prende, Pecas } = usePernaNaNena();
  return (
    <AbsoluteFill>
      <Palco cam={cam}><Sala21 mesinha={false} /><NenaPoltrona ik={ik} morphs={{ smile: 0.4 }} /></Palco>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at 540px ${cy}px)` }}>
        <Palco cam={cam} forca={1.1}>
          <Sala21 mesinha={false} />
          <NenaPoltrona ik={ik} bodyOpacity={0.12} onPosed={prende} />
          <Pecas {...e} />
        </Palco>
      </AbsoluteFill>
      <AroJanela cx={540} cy={cy} r={r} />
      {children}
    </AbsoluteFill>
  );
};
const PERNA = daNena([-0.108, 0.5, 0.25]);
const CAM_PERNA: Cam = { position: [0.32, 0.5, 1.0], target: [PERNA[0], 0.27, 0.22], fov: 40 };
const CAM_PERNA_DENTRO: Cam = { position: [0.55, 0.42, 0.55], target: [-0.1, 0.3, 0.15], fov: 40 };

const Sala: React.FC<{ cam?: Cam; children?: React.ReactNode; mesinha?: boolean }> = ({ cam = CAM.sala, children, mesinha }) => (
  <Palco cam={cam}><Sala21 mesinha={mesinha} />{children}</Palco>
);

/** Abraço: Pipo encostado na frente-esquerda dela (na frente do braço da poltrona); a mão esquerda dela nas costas dele. */
const PIPO_ABRACO: V3 = [0.4, 0, 0.36];
const ABRACO: Ik = { "hand.L": { target: [0.3, 0.97, 0.42], pole: [0.6, 0.7, -0.1] }, "hand.R": MAOS_NAS_COXAS["hand.R"] };

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "nena-2": () => <AbsoluteFill><Sala cam={CAM.ppNena}><NenaPoltrona ik={{ "hand.R": { target: [-0.12, 1.16, 0.1], pole: [-0.5, 0.8, 0.0] }, "hand.L": MAOS_NAS_COXAS["hand.L"] }} morphs={{ smile: 1, squint: 0.5, cheeks: 0.6 }} /></Sala></AbsoluteFill>,
  "coracao-3": () => <SoMaquete e={{ fluxo: 1, fase: 0.2 }} cam={orbita(-0.55, 0.42)} />,
  "aperto-4": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.3, destaque: 0.6 }} cam={camAperto(0.12, 34, [0.8, 0.2, 1])}><FaixaObra t={30} x={110} y={420} texto={T("pt").obra} /><Chamada texto={T("pt").problema} /><Etapa texto={T("pt").etapa1} /></SoMaquete>,
  "aperto-a": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.3 }} cam={camAperto(0.12, 34, [0.8, 0.2, 1])} />,
  "aperto-b": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.3 }} cam={camAperto(0.12, 34, [0.2, -0.3, 1])} />,
  "aperto-c": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.3 }} cam={camAperto(0.12, 34, [1, 0.6, 0.4])} />,
  "aperto-4-longe": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.3 }} cam={camAperto(0.26, 38)} />,
  "pipo-5": () => <SoMaquete e={{ estreito: 1, fluxo: 1, fase: 0.5 }} cam={camAperto(0.16)}><Popup id="pipo_v3" morphs={{ smile: 1, browUp: 0.5 }} f={30} alvoY={1.47} hide={["balloon", "ov_", "bib"]} /><Tubinho t={30} x={640} y={640} /></SoMaquete>,
  "cartao-6": () => <CartaoDividido rotDentro={T("pt").rotDentro} rotFora={T("pt").rotFora} foco={0} />,
  "cartao-7-en": () => <AbsoluteFill><CartaoDividido rotDentro={T("en").rotDentro} rotFora={T("en").rotFora} foco={1} /><Chamada texto={T("en").diferenca} /></AbsoluteFill>,
  "ponte-8": () => <SoMaquete e={{ estreito: 1, ponte: 0.55 }} cam={camPonte} />,
  "ponte-9": () => <SoMaquete e={{ estreito: 1, ponte: 1, fluxo: 1, fase: 0.35, pulso: 0.5 }} cam={camPonte}><Chamada texto={T("pt").ponte} /></SoMaquete>,
  "ponte-giro-frente": () => <SoMaquete e={{ estreito: 1, ponte: 1 }} cam={orbita(0, 0.1, 0.6)} />,
  "ponte-giro-esq": () => <SoMaquete e={{ estreito: 1, ponte: 1 }} cam={orbita(1.2, 0.15, 0.6)} />,
  "ponte-giro-dir": () => <SoMaquete e={{ estreito: 1, ponte: 1 }} cam={orbita(-1.1, 0.15, 0.6)} />,
  "ponte-giro-cima": () => <SoMaquete e={{ estreito: 1, ponte: 1 }} cam={orbita(0.2, 1.1, 0.6)} />,
  "ponte-junta": () => <SoMaquete e={{ estreito: 1, ponte: 1 }} cam={{ position: [pP[0] + 0.09, pP[1] + 0.04, pP[2] + 0.09], target: pP, fov: 34 }} />,
  "origem-10": () => (
    <AbsoluteFill>
      <Sala cam={CAM.inteira}><NenaPoltrona morphs={{ smile: 0.6 }} /></Sala>
      <Marcador t={30} x={540} y={700} texto={T("pt").rotPeito} />
      <Marcador t={30} x={760} y={830} texto={T("pt").rotBraco} />
      <Marcador t={30} x={430} y={1130} texto={T("pt").rotPerna} lado={-1} />
    </AbsoluteFill>
  ),
  "safena-11": () => <LentePerna cam={CAM_PERNA} e={{ safena: 1, ossos: 0.55 }}><Chamada texto={T("pt")["de-onde"]} /><Etapa texto={T("pt").etapa3} /></LentePerna>,
  "safena-11-dentro": () => <LentePerna cam={CAM_PERNA_DENTRO} e={{ safena: 1, ossos: 0.55 }} />,
  "safena-11-joelho": () => <LentePerna cam={{ position: [0.35, 0.3, 0.55], target: [-0.06, 0.33, 0.22], fov: 30 }} e={{ safena: 1, ossos: 0.5, profundas: 0.6 }} />,
  "reserva-13": () => <LentePerna cam={CAM_PERNA} e={{ safena: 1, ossos: 0.5, apaga: 1, sai: 0.6, profundas: 1 }}><Chamada texto={T("pt").reserva} /></LentePerna>,
  "vizinho-15": () => <AbsoluteFill><Sala cam={{ position: [0.15, 0.75, 1.35], target: [0.0, 0.62, 0.0], fov: 40 }}><NenaPoltrona ik={TAPINHA} morphs={{ smile: 1, squint: 0.6, open: 0.4, cheeks: 0.8 }} /></Sala></AbsoluteFill>,
  "mas-16": () => <AbsoluteFill><Sala cam={{ position: [-0.3, 0.95, 2.7], target: [-0.3, 0.75, 0.0], fov: 44 }}><NenaPoltrona morphs={{ smile: 0.4 }} /><LupaDePe pos={[-0.66, 0, 0.32]} rotY={0.35} morphs={{ smile: 0.3, browUp: 0.2 }} ik={{ "hand.L": { target: [0.25, 1.05, 0.3], pole: [0.5, 0.9, -0.2] } }} /></Sala></AbsoluteFill>,
  "remedio-17": () => <AbsoluteFill><AbsoluteFill style={{ filter: "blur(10px) brightness(.7)" }}><Sala><NenaPoltrona /></Sala></AbsoluteFill><RemedioTenis t={30} remedio={T("pt").remedio} caminhada={T("pt").caminhada} /><Etapa texto={T("pt").etapa4} /></AbsoluteFill>,
  "carrinho-18": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [MAQ[0] - 0.1, 0.9, MAQ[2] + 1.25], target: [MAQ[0], 0.68, MAQ[2] - 0.25], fov: 40 }} mesinha>
        <Maquete estreito={1} ponte={1} />
        <PipoSala pos={[MAQ[0] + 0.05, 0, MAQ[2] - 0.42]} rotY={0} morphs={{ smile: 1, wide: 0.6, browUp: 0.6 }}
          ik={{ "hand.R": { target: [-0.09, 0.5, 0.28], pole: [-0.4, 0.6, -0.2] }, "hand.L": { target: [0.12, 0.47, 0.3], pole: [0.4, 0.6, -0.2] } }} />
        <Carrinho position={[MAQ[0] - 0.17, MESINHA.topo, MAQ[2] - 0.12]} rotation={[0, 0.4, 0]} escala={0.6} />
      </Sala>
    </AbsoluteFill>
  ),
  "carrinho-19": () => {
    const cP = new THREE.CatmullRomCurve3(C21.ponte.map((p) => new THREE.Vector3(...p)));
    const u = 0.45, p = cP.getPointAt(u), tg = cP.getTangentAt(u);
    const n = p.clone().normalize();
    const pos: V3 = [p.x + n.x * 0.006, p.y + n.y * 0.006, p.z + n.z * 0.006];
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg);
    const e = new THREE.Euler().setFromQuaternion(q);
    return (
      <AbsoluteFill>
        <Palco cam={{ position: [pos[0] + 0.13, pos[1] + 0.06, pos[2] + 0.13], target: pos, fov: 36 }} forca={1.1}>
          <CoracaoMaquete estreito={1} ponte={1} />
          <Carrinho position={pos} rotation={[e.x, e.y, e.z]} escala={0.18} />
          <Cancela position={[C21.ponte[20][0] + n.x * 0.006, C21.ponte[20][1] + n.y * 0.006, C21.ponte[20][2] + n.z * 0.006]} rotY={0.6} texto={T("pt").placaPedagio} escala={0.2} />
        </Palco>
      </AbsoluteFill>
    );
  },
  "pedagio-20": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [0.3, 0.85, 2.9], target: [0.2, 0.68, 0.1], fov: 40 }}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={{ smile: 1, squint: 0.5, cheeks: 0.8 }} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={{ smile: 1, blink: 0.6 }} />
      </Sala>
    </AbsoluteFill>
  ),
  "pedagio-20-lado": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [1.25, 0.95, 1.75], target: [0.2, 0.68, 0.15], fov: 40 }}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={{ smile: 1 }} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={{ smile: 1 }} />
      </Sala>
    </AbsoluteFill>
  ),
  "pedagio-20-cima": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [0.35, 2.0, 1.3], target: [0.25, 0.55, 0.25], fov: 40 }}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={{ smile: 1 }} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={{ smile: 1 }} />
      </Sala>
    </AbsoluteFill>
  ),
  "abertos-20": () => <AbsoluteFill><Sala cam={{ position: [0.1, 0.72, 2.1], target: [0.05, 0.62, 0.0], fov: 40 }}><NenaPoltrona ik={BRACOS_ABERTOS} morphs={{ smile: 1, open: 0.5 }} /></Sala></AbsoluteFill>,
  "cta-21": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [0.3, 0.85, 2.9], target: [0.2, 0.68, 0.1], fov: 40 }}>
        <NenaPoltrona ik={ABRACO} pose={{ spine: [10, 8, 0] }} morphs={{ smile: 1 }} />
        <PipoSala pos={PIPO_ABRACO} rotY={-0.35} morphs={{ smile: 1, browUp: 0.4 }} ik={{ "hand.R": { target: [-0.2, 1.12, 0.12], pole: [-0.5, 0.7, -0.2] } }} />
      </Sala>
      <CaixaComentario t={30} x={160} y={1000} w={760} digitado={1} texto={T("pt").digitado} />
    </AbsoluteFill>
  ),
  "fecho-22": () => (
    <AbsoluteFill>
      <Sala cam={{ position: [-0.05, 0.6, 3.5], target: [-0.05, 0.78, 0.0], fov: 46 }}>
        <NenaPoltrona morphs={{ smile: 1 }} />
        <PipoSala pos={[0.62, 0, 0.15]} rotY={-0.4} morphs={{ smile: 1 }} />
        <LupaDePe pos={[-0.68, 0, 0.3]} rotY={0.3} morphs={{ smile: 1 }} />
      </Sala>
      <Aviso texto={T("pt").aviso} />
    </AbsoluteFill>
  ),
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
