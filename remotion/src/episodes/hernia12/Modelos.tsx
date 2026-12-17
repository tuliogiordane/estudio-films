// Ep. 12: folha de quadros de teste dos modelos (05-modelos.md). Um quadro por `q` (ver QUADROS no fim).
// Mundo em metros do pipo_v3: Pipo de pé no tapete (origem), de frente para +z. Câmera sempre na altura dos olhos dele (~0,8 m).
// Hérnia do lado DIREITO do Pipo (x negativo = esquerda da tela quando ele está de frente).
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, CartaoFinal, Chamada, Etapa, Rotulo, TituloCapa } from "../rim14/Hud";
import { Luva } from "../rim14/Instrumentos";
import { AroJanela, Carocinho, CirculoCaroco, CruzMenta, IconeAlerta, MascaraAnestesia, SetaPressao } from "./Adesivos12";
import { JanelaBarriga, PLANO_CORTE, PONTOS12, type EstadoJanela } from "./Bacia";
import { Cobertor, LupaMoletom, Pipo, Sala } from "./Sala12";
import { T, type Lang } from "./text";

const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
const OLHO: Cam = { position: [0.2, 0.9, 3.1], target: [0.2, 0.75, 0], fov: 40 };
const CAPA_CIRC = [430, 1200];
const APONTA = { "hand.R": { target: [-0.06, 0.5, 0.12] as V3, pole: [-0.35, 0.55, -0.15] as V3 } };

/** Câmera para uma janela redonda (cx, cy, r em px): `alvo` aparece no centro da janela, com `vao` metros de diâmetro.
 * `de` = direção da câmera a partir do alvo (normalizada por dentro). */
const camJanela = (alvo: V3, vao: number, cx = 500, cy = 870, r = 350, de: V3 = [0, 0.05, 1], dist = 2.5): Cam => {
  const H = (vao * 1920) / (2 * r), W = H * 0.5625;
  const fov = (2 * Math.atan(H / 2 / dist) * 180) / Math.PI;
  const d = new THREE.Vector3(...de).normalize();
  const dir = d.clone().negate();
  const dirX = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const dirY = new THREE.Vector3().crossVectors(dirX, dir).normalize();
  const t = new THREE.Vector3(...alvo).add(dirX.multiplyScalar(-((cx - 540) / 1080) * W)).add(dirY.multiplyScalar(((cy - 960) / 1920) * H));
  return { position: t.clone().add(d.multiplyScalar(dist)).toArray() as V3, target: t.toArray() as V3, fov };
};
const CANAL: V3 = [-0.03, 0.505, 0.01];
const JANELA: Cam = camJanela(CANAL, 0.17);
const Janela: React.FC<{ cx?: number; cy?: number; r?: number; cam?: Cam; children: React.ReactNode }> = ({ cx = 500, cy = 870, r = 350, cam = JANELA, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}>
      <Palco cam={cam}>{children}</Palco>
    </AbsoluteFill>
    <AroJanela cx={cx} cy={cy} r={r} />
  </>
);
const recorta = (root: THREE.Object3D) => root.traverse((o) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  for (const mt of Array.isArray(m.material) ? m.material : [m.material]) mt.clippingPlanes = [PLANO_CORTE];
});
const Barriga: React.FC<{ e: EstadoJanela }> = ({ e }) => (
  <>
    <Pipo vidro={0.22} onPosed={recorta} />
    <JanelaBarriga e={e} />
  </>
);
const SalaDesfocada: React.FC<{ cam?: Cam }> = ({ cam = OLHO }) => (
  <AbsoluteFill style={{ filter: "blur(10px) brightness(.8)" }}>
    <Palco cam={cam}><Sala /><Pipo /></Palco>
  </AbsoluteFill>
);

const Capa: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={OLHO}>
      <Sala />
      <Pipo ik={APONTA} morphs={{ browUp: 1, oh: 0.6 }} />
      <LupaMoletom pos={[0.8, 0, -0.1]} rotY={-0.7} morphs={{ smile: 0.4 }} />
    </Palco>
    <CirculoCaroco x={CAPA_CIRC[0]} y={CAPA_CIRC[1]} r={50} pulso={0.25} />
    <TituloCapa texto={T(lang).gancho} top={300} />
  </AbsoluteFill>
);

const Ajoelha: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.2, 0.82, 2.4], target: [0.2, 0.72, 0], fov: 40 }}>
      <Sala />
      <Pipo rotY={0.5} morphs={{ browUp: 0.6 }} />
      <LupaMoletom pos={[0.45, 0, 0.05]} rotY={-Math.PI / 2} ajoelhada morphs={{ smile: 0.4 }} />
    </Palco>
    <CirculoCaroco x={280} y={1190} r={50} pulso={0.6} />
  </AbsoluteFill>
);

/** Plano 3: deitado no sofá rindo; o carocinho espia atrás da almofada. */
const Piada: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.5, 0.8, 1.7], target: [0.5, 0.5, -0.7], fov: 42 }}>
      <Sala />
      <Pipo position={[-0.3, 0.44, -0.66]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} morphs={{ smile: 1 }} pose={{ "upperarm.L": [0, 0, 40], "upperarm.R": [0, 0, -40] }} />
    </Palco>
    <Carocinho x={990} y={850} s={0.5} espia />
  </AbsoluteFill>
);

const Nome: React.FC<{ lang: Lang; e: EstadoJanela; chave: "nome" | "passagem" | "logo"; etapa: string; cam?: Cam; rotulo?: boolean; children?: React.ReactNode }> = ({ lang, e, chave, etapa, cam, rotulo, children }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <SalaDesfocada />
      <Janela cam={cam}><Barriga e={e} /></Janela>
      {rotulo && <Rotulo texto={tx.antesDeNascer} x={620} y={1330} ax={500} ay={880} />}
      <Etapa texto={etapa} />
      <Chamada texto={tx[chave]} />
      {children}
    </AbsoluteFill>
  );
};

/** Plano 6: duas janelas — FORÇA (mini Pipo pula, caroço aparece) e CALMO (deitado, volta). */
const Forca: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  const caroco = PONTOS12.anelSuperficial;
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <Janela cx={540} cy={560} r={220} cam={camJanela([0, 0.66, 0], 1.25, 540, 560, 220, [0, 0.05, 1], 6)}>
        <Sala />
        <group position={[0, 0.12, 0]}>
          <Pipo pose={{ "upperarm.L": [0, 0, 140], "upperarm.R": [0, 0, -140], "thigh.L": [-20, 0, 0], "shin.L": [35, 0, 0], "thigh.R": [-20, 0, 0], "shin.R": [35, 0, 0] }} morphs={{ smile: 0.6 }} />
          <mesh position={[caroco[0] - 0.005, caroco[1] + 0.005, 0.07]} scale={[1, 0.8, 0.6]}><sphereGeometry args={[0.022, 16, 12]} /><meshStandardMaterial color="#8ca7c4" roughness={0.8} /></mesh>
        </group>
      </Janela>
      <SetaPressao x={420} y={520} />
      <Janela cx={540} cy={1020} r={220} cam={camJanela([0, 0.1, -0.45], 1.2, 540, 1020, 220, [1, 0.5, 0.25], 6)}>
        <Sala />
        <Pipo position={[0, 0.08, 0]} rot={[-Math.PI / 2, 0, 0]} morphs={{ smile: 0.4 }} />
      </Janela>
      <div style={{ position: "absolute", left: 0, right: 0, top: 805, textAlign: "center" }}><span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 44, color: "#fff" }}>{tx.forca}</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, textAlign: "center" }}><span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 44, color: "#fff" }}>{tx.calmo}</span></div>
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx["forca-deita"]} />
    </AbsoluteFill>
  );
};

const NaoFecha: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.2, 0.85, 3.0], target: [0.2, 0.78, 0], fov: 40 }}>
        <Sala />
        <Pipo rotY={0.5} morphs={{ browUp: 0.8 }} />
        <LupaMoletom pos={[0.45, 0, 0.05]} rotY={-Math.PI / 2} ajoelhada morphs={{ smile: 0.6 }} ik={{ "hand.L": { target: [0.03, 1.15, 0.27], pole: [0.4, 0.85, -0.1] } }} />
      </Palco>
      <Janela cx={900} cy={430} r={120} cam={camJanela(CANAL, 0.17, 900, 430, 120)}><Barriga e={{ portinha: 1, abre: 0.6 }} /></Janela>
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx["nao-fecha"]} />
    </AbsoluteFill>
  );
};

/** Plano 9B: luvas encostam a portinha; ponto menta; pulso único. */
const Logo9B: React.FC<{ lang: Lang }> = ({ lang }) => {
  const a = PONTOS12.anelProfundo;
  return (
    <AbsoluteFill>
      <SalaDesfocada />
      <Janela cam={camJanela(CANAL, 0.15, 500, 870, 350, [0.34, 0.05, 0.94])}>
        <Barriga e={{ portinha: 1, abre: 0.05, ponto: 1, pulso: 1, funde: 0.3 }} />
        <Luva position={[a[0] - 0.03, a[1] + 0.04, a[2] + 0.05]} rotation={[0.3, 0, -2.4]} open={0.3} escala={0.12} />
        <Luva position={[a[0] + 0.06, a[1] - 0.02, a[2] + 0.05]} rotation={[0.3, 0, 2.2]} open={0.3} escala={0.12} esq />
      </Janela>
      <MascaraAnestesia x={880} y={560} />
      <Carocinho x={880} y={1250} s={0.7} dorme />
      <Etapa texto={T(lang).etapa3} />
      <Chamada texto={T(lang).logo} />
    </AbsoluteFill>
  );
};

const MesmoDia: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.85, 0.9, 2.1], target: [0.42, 0.5, -0.6], fov: 42 }}>
        <Sala sol={0.55} />
        <Pipo position={[-0.3, 0.44, -0.66]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} morphs={{ smile: 0.7 }} />
        <Cobertor position={[0.15, 0.53, -0.66]} />
      </Palco>
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx["mesmo-dia"]} />
    </AbsoluteFill>
  );
};

/** Plano 12: Pipo sentado levanta o controle (cotovelo na frente do corpo); TV ligada com o carocinho. */
const Piada2: React.FC = () => (
  <AbsoluteFill>
    <Palco cam={{ position: [-0.05, 0.85, 1.75], target: [-0.22, 0.62, -0.6], fov: 48 }}>
      <Sala tv={1} />
      <group position={[0.1, 0.39, -0.62]}>
        <Pipo position={[0, -0.47, 0]} pose={{ "thigh.L": [-90, 0, 0], "thigh.R": [-90, 0, 0], "shin.L": [90, 0, 0], "shin.R": [90, 0, 0] }}
          ik={{ "hand.R": { target: [-0.05, 0.8, 0.24], pole: [-0.15, 0.45, 0.35] } }} morphs={{ smile: 0.8 }} />
        {/* controle remoto na mão */}
        <mesh position={[-0.05, 0.8 - 0.47 + 0.03, 0.27]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.035, 0.1, 0.018]} /><meshStandardMaterial color="#37474f" /></mesh>
      </group>
    </Palco>
    
  </AbsoluteFill>
);

const Urgencia: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <CruzMenta x={540} y={820} s={1.8} o={0.5} />
      <Palco cam={{ position: [0, 0.6, 2.1], target: [0, 0.6, 0], fov: 40 }}>
        <Pipo morphs={{ smile: 0.2 }} />
      </Palco>
      <CirculoCaroco x={500} y={1110} r={50} ambar />
      <IconeAlerta x={180} y={560} texto={tx.duro} tipo="duro" />
      <IconeAlerta x={900} y={560} texto={tx.dor} tipo="dor" />
      <IconeAlerta x={180} y={1000} texto={tx.naoVolta} tipo="naoVolta" />
      <IconeAlerta x={900} y={1000} texto={tx.vomito} tipo="vomito" />
      <Chamada texto={tx.urgencia} />
    </AbsoluteFill>
  );
};

/** Plano 14A: Zeca se abaixa dobrando os joelhos e bagunça o cabelo do Pipo. */
const Cta: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tx = T(lang);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.3, 1.0, 3.2], target: [0.3, 0.9, 0], fov: 42 }}>
        <Sala />
        <Pipo morphs={{ smile: 1 }} />
        <group position={[0.5, -0.14, -0.05]}>
          <Cast3D id="zeca_v3" scale={1} rotY={-0.6} hide={SEM_SKATE} morphs={{ smile: 0.8 }}
            pose={{ "thigh.L": [-35, 0, 0], "shin.L": [60, 0, 0], "thigh.R": [-35, 0, 0], "shin.R": [60, 0, 0], spine: [12, 0, 0] }}
            ik={{ "hand.R": { target: [-0.36, 1.2, 0.37], pole: [0.1, 0.9, 0.6] } }} />
        </group>
      </Palco>
      <Chamada texto={tx.cta} />
      <CaixaComentario t={30} x={160} y={1180} w={760} digitado={1} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill>
    <Palco cam={{ position: [0.2, 0.95, 3.2], target: [0.2, 0.85, 0], fov: 40 }}>
      <Sala />
      <Pipo position={[-0.35, 0, -0.35]} morphs={{ smile: 1 }} ik={{ "hand.L": { target: [0.22, 0.95, 0.1], pole: [0.4, 0.5, -0.2] } }} />
      <group position={[0.1, 0, -0.6]}>
        <Cast3D id="zeca_v3" scale={1} rotY={-0.2} hide={SEM_SKATE} morphs={{ smile: 0.8 }} ik={{ "hand.L": { target: [0.42, 1.75, 0.15], pole: [0.8, 1.2, -0.2] } }} />
      </group>
      <LupaMoletom pos={[0.45, 0, 0.3]} rotY={-0.2} alvo={[-0.28, 1.05, 0.3]} morphs={{ smile: 0.7 }} />
    </Palco>
    <Aviso texto={T(lang).aviso} />
  </AbsoluteFill>
);

const QUADROS: Record<string, React.FC> = {
  "capa-pt": () => <Capa lang="pt" />,
  "capa-en": () => <Capa lang="en" />,
  "ajoelha-2": () => <Ajoelha />,
  "piada-3": () => <Piada />,
  "nome-4": () => <Nome lang="pt" e={{ portinha: 0 }} chave="nome" etapa={T("pt").etapa1} />,
  "passagem-5a": () => <Nome lang="pt" e={{ fechando: 1 }} chave="passagem" etapa={T("pt").etapa2} rotulo />,
  "passagem-5b": () => <Nome lang="pt" e={{ portinha: 1, abre: 0.5 }} chave="passagem" etapa={T("pt").etapa2} cam={camJanela(CANAL, 0.17, 500, 870, 350, [-0.5, 0.05, 0.87])} />,
  "forca-6": () => <Forca lang="pt" />,
  "naofecha-8": () => <NaoFecha lang="pt" />,
  "logo-9b": () => <Logo9B lang="pt" />,
  "mesmodia-11": () => <MesmoDia lang="pt" />,
  "piada2-12": () => <Piada2 />,
  "urgencia-13": () => <Urgencia lang="pt" />,
  "urgencia-13-en": () => <Urgencia lang="en" />,
  "cta-14": () => <Cta lang="pt" />,
  "fecho-15": () => <Fecho lang="pt" />,
  "cartao-pt": () => <CartaoFinal palavra={T("pt").cartaoPalavra} arroba={T("pt").arroba} avisoIA={T("pt").avisoIA} />,
  "cartao-en": () => <CartaoFinal palavra={T("en").cartaoPalavra} arroba={T("en").arroba} avisoIA={T("en").avisoIA} />,
};

export const Modelos: React.FC<{ q: string }> = ({ q }) => {
  const Q = QUADROS[q] ?? QUADROS["capa-pt"];
  return <Q />;
};
export const LISTA_QUADROS = Object.keys(QUADROS);
