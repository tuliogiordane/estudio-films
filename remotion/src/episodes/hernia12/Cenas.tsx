// Ep. 12: as 15 cenas faladas, seguindo 04c-plano-direcao.md e os quadros de Modelos.tsx.
// Duas tomadas: a sala (câmera na altura do Pipo) e a janela redonda da lupa. Pipo sempre vestido.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink } from "../../brand/expressions";
import { anda, FPS, Popup, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { clamp01, mix, mix3, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa, Rotulo, TituloCapa } from "../rim14/Hud";
import { Luva } from "../rim14/Instrumentos";
import { AroJanela, Carocinho, CirculoCaroco, CruzMenta, IconeAlerta, MascaraAnestesia, SetaPressao } from "./Adesivos12";
import { JanelaBarriga, PLANO_CORTE, PONTOS12, type EstadoJanela } from "./Bacia";
import { EP, type Id } from "./falas";
import { LUPA_MOLETOM, LupaMoletom, MOLETOM, Pipo, PIPO_ROUPA, Sala } from "./Sala12";
import { LANG } from "../lote/lang";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto } = EP;
const pisca = (f: number) => autoBlink(f, FPS, 23);
const SEM_SKATE = ["Skate", "Base", "Eixo", "Roda", "Rolamento"];
const OLHO: Cam = { position: [0.2, 0.9, 3.1], target: [0.2, 0.75, 0], fov: 40 };
const APONTA = { "hand.R": { target: [-0.06, 0.5, 0.12] as V3, pole: [-0.35, 0.55, -0.15] as V3 } };
const QUADRIL: V3 = [-0.035, 0.475, 0.08];

/** Ponto do mundo para pixels do quadro (ou de uma janela, que usa a mesma tela 1080x1920). */
const naTela = (p: V3, c: Cam): [number, number] => {
  const k = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 100);
  k.position.set(...c.position);
  k.lookAt(...c.target);
  k.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(k);
  return [(v.x + 1) * 540, (1 - v.y) * 960];
};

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
const Janela: React.FC<{ cx?: number; cy?: number; r?: number; cam: Cam; children: React.ReactNode }> = ({ cx = 500, cy = 870, r = 350, cam, children }) => (
  <>
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}>
      <Palco cam={cam}>{children}</Palco>
    </AbsoluteFill>
    <AroJanela cx={cx} cy={cy} r={r} />
  </>
);
const recorta = (root: THREE.Object3D) => root.traverse((o) => {
  const me = o as THREE.Mesh;
  if (!me.isMesh) return;
  for (const mt of Array.isArray(me.material) ? me.material : [me.material]) mt.clippingPlanes = [PLANO_CORTE];
});
const Barriga: React.FC<{ e: EstadoJanela }> = ({ e }) => (
  <>
    <Pipo vidro={0.22} onPosed={recorta} />
    <JanelaBarriga e={e} />
  </>
);
const SalaDesfocada: React.FC = () => (
  <AbsoluteFill style={{ filter: "blur(10px) brightness(.8)" }}>
    <Palco cam={OLHO}><Sala /><Pipo /></Palco>
  </AbsoluteFill>
);
const PopPipo: React.FC<{ id: Id; f: number; entra?: number; topo?: number }> = ({ id, f, entra, topo }) => (
  <Popup id="pipo_v3" f={f} entra={entra} alvoY={1.43} dist={1.55} hide={PIPO_ROUPA} topo={topo} morphs={rosto(id, f, { smile: 0.8 })} />
);
const PopLupa: React.FC<{ id: Id; f: number }> = ({ id, f }) => (
  <Popup id="lupa_v3" f={f} alvoY={2.45} dist={1.9} hide={LUPA_MOLETOM} tint={{ shirt_v2: MOLETOM }} liso={["shirt_v2"]} esq={800} topo={330} D={240} morphs={rosto(id, f)} />
);
/** Chamada comprida: encolhe um pouco para não encostar nas bordas. */
const ChamadaLarga: React.FC<{ texto: string; o: number }> = ({ texto, o }) => (
  <div style={{ position: "absolute", inset: 0, transform: "scale(.9)", transformOrigin: "540px 235px" }}><Chamada texto={texto} o={o} /></div>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam({ position: [0.2, 0.98, 3.15], target: [0.2, 0.9, 0], fov: 40 }, { position: [0.17, 0.95, 2.85], target: [0.17, 0.87, 0], fov: 40 }, anda(f, 30, N("gancho")));
  const [x, y] = naTela(QUADRIL, cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala />
        <Pipo ik={APONTA} morphs={rosto("gancho", f, { browUp: 1, smile: 0, blink: f < 36 ? 0 : pisca(f) })} />
        <LupaMoletom pos={[0.55, 0, -0.2]} rotY={-1.1} ajoelhada morphs={{ smile: 0.4, blink: pisca(f + 17) }} />
      </Palco>
      <CirculoCaroco x={x} y={y} r={50} pulso={f / 30 + 0.25} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 318, height: 250, background: "rgba(6,45,51,.86)", border: "5px solid #5fe3b5", borderRadius: 34 }} />
      <TituloCapa texto={tx.gancho} top={330} />
    </AbsoluteFill>
  );
};

const PerguntaLupa: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam({ position: [0.3, 0.84, 2.65], target: [0.3, 0.72, 0], fov: 40 }, { position: [0.28, 0.83, 2.5], target: [0.28, 0.72, 0], fov: 40 }, anda(f, 0, N("pergunta-lupa")));
  const [x, y] = naTela(QUADRIL, cam);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala />
        <Pipo rotY={0.5} morphs={{ browUp: 0.6, blink: pisca(f) }} />
        <LupaMoletom pos={[0.45, 0, 0.05]} rotY={-Math.PI / 2} ajoelhada morphs={rosto("pergunta-lupa", f)} />
      </Palco>
      <CirculoCaroco x={x} y={y} r={50} pulso={f / 30} />
    </AbsoluteFill>
  );
};

/** Em pé com o círculo; em "some" corta para o sofá, deitado, e o círculo sumiu. */
const Piada: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("piada", "some");
  const espia = m("piada", "esconde-esconde");
  if (f < corte) {
    const cam: Cam = { position: [0.05, 0.82, 2.2], target: [0.02, 0.72, 0], fov: 40 };
    const [x, y] = naTela(QUADRIL, cam);
    return (
      <AbsoluteFill>
        <Palco cam={cam}><Sala /><Pipo morphs={rosto("piada", f, { smile: 0.8 })} /></Palco>
        <CirculoCaroco x={x} y={y} r={55} pulso={f / 30} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.55, 1.2, 1.7], target: [0.53, 0.48, -0.7], fov: 42 }}>
        <Sala />
        <Pipo position={[-0.3, 0.44, -0.66]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} morphs={{ smile: 1, blink: pisca(f) }} />
      </Palco>
      <PopPipo id="piada" f={f} entra={corte} />
      {f >= espia && <Carocinho x={860} y={mix(900, 800, anda(f, espia, espia + 10))} s={0.8} espia />}
    </AbsoluteFill>
  );
};

const Nome: React.FC = () => {
  const f = useCurrentFrame();
  const r = mix(60, 350, anda(f, 0, 14));
  return (
    <AbsoluteFill>
      <SalaDesfocada />
      <Janela r={r} cam={camJanela(CANAL, mix(0.2, 0.17, anda(f, 0, N("nome"))))}><Barriga e={{ portinha: 0 }} /></Janela>
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.nome} o={some(f, m("nome", "hérnia"))} />
      <PopLupa id="nome" f={f} />
    </AbsoluteFill>
  );
};

const Passagem: React.FC = () => {
  const f = useCurrentFrame();
  const vira = m("passagem", "Na");
  const abriu = m("passagem", "portinha");
  const depois = f >= vira;
  const g = anda(f, vira, vira + 24);
  const cam = camJanela(CANAL, 0.17, 500, 870, 350, mix3([0, 0.05, 1], [-0.5, 0.05, 0.87], g));
  const e: EstadoJanela = depois
    ? { portinha: some(f, vira, 14), abre: 0.5 * anda(f, abriu, abriu + 12) + 0.12 * Math.sin((f - vira) / 6) * some(f, abriu + 12) }
    : { fechando: anda(f, m("passagem", "passagem"), m("passagem", "fechar") + 8) };
  return (
    <AbsoluteFill>
      <SalaDesfocada />
      <Janela cam={cam}><Barriga e={e} /></Janela>
      {!depois && <Rotulo texto={tx.antesDeNascer} x={620} y={1170} ax={500} ay={880} o={some(f, m("passagem", "Antes"))} />}
      <Etapa texto={tx.etapa1} />
      <ChamadaLarga texto={tx.passagem} o={some(f, abriu)} />
      <PopLupa id="passagem" f={f} />
    </AbsoluteFill>
  );
};

const Legendinha: React.FC<{ t: string; top: number; o?: number }> = ({ t, top, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: o }}><span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 44, color: "#fff", background: "rgba(6,45,51,.86)", borderRadius: 14, padding: "4px 20px" }}>{t}</span></div>
);

/** Em cima FORÇA (pula, o caroço aparece); embaixo CALMO (deitado, o caroço some). */
const Forca: React.FC = () => {
  const f = useCurrentFrame();
  const sai = m("forca-deita", "pedacinho");
  const deita = m("forca-deita", "Deitado");
  const volta = m("forca-deita", "volta");
  const pulo = f < deita ? Math.abs(Math.sin(((f - m("forca-deita", "força")) / 24) * Math.PI)) * some(f, m("forca-deita", "força")) : 0;
  const k = anda(f, sai, sai + 14);
  const c = PONTOS12.anelSuperficial;
  const cima = camJanela([0, 0.66, 0], 0.95, 540, 540, 225, [0, 0.05, 1], 6);
  const baixo = camJanela([0, 0.08, 0.2], 1.15, 540, 1010, 215, [0, 1, 0.55], 6);
  const [x, y] = naTela([c[0] - 0.01, c[1] + 0.07 * pulo, 0.09], cima);
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <Janela cx={540} cy={540} r={225} cam={cima}>
        <Sala />
        <group position={[0, 0.07 * pulo, 0]}>
          <Pipo pose={{ "upperarm.L": [0, 0, 20 + 35 * pulo], "upperarm.R": [0, 0, -20 - 35 * pulo] }} morphs={{ smile: 0.6, blink: pisca(f) }} />
          {k > 0.01 && <mesh position={[c[0] - 0.005, c[1] + 0.005, 0.07]} scale={[k, 0.8 * k, 0.6 * k]}><sphereGeometry args={[0.026, 16, 12]} /><meshStandardMaterial color="#8ca7c4" roughness={0.8} /></mesh>}
        </group>
      </Janela>
      {k > 0.5 && <CirculoCaroco x={x} y={y} r={34} pulso={f / 30} />}
      <SetaPressao x={385} y={500} p={pulo} />
      <Legendinha t={tx.forca} top={680} />
      <div style={{ position: "absolute", inset: 0, opacity: mix(0.25, 1, some(f, deita)) }}>
        <Janela cx={540} cy={1010} r={215} cam={baixo}>
          <Sala />
          <Pipo position={[-0.45, 0.08, 0.2]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} morphs={{ smile: 0.4, blink: f > volta ? 1 : pisca(f) }} />
        </Janela>
      </div>
      <Legendinha t={tx.calmo} top={1135} o={some(f, deita)} />
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx["forca-deita"]} o={some(f, m("forca-deita", "escapa"))} />
    </AbsoluteFill>
  );
};

const Sozinho: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.02, 0.92, 1.55], target: [0, 0.82, 0], fov: 37 }}>
        <Sala />
        <Pipo morphs={rosto("sozinho", f, { browUp: 0.9, smile: 0.4 })}
          ik={{ "hand.L": { target: [0.022, 0.62, 0.14], pole: [0.35, 0.45, 0] }, "hand.R": { target: [-0.022, 0.62, 0.14], pole: [-0.35, 0.45, 0] } }} />
      </Palco>
    </AbsoluteFill>
  );
};

const NaoFecha: React.FC = () => {
  const f = useCurrentFrame();
  const cam = mixCam({ position: [0.26, 0.86, 3.0], target: [0.26, 0.78, 0], fov: 40 }, { position: [0.24, 0.85, 2.85], target: [0.24, 0.78, 0], fov: 40 }, anda(f, 0, N("nao-fecha")));
  const nega = Math.sin(f / 4) * 8 * (1 - some(f, m("nao-fecha", "filho"), 10));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala />
        <Pipo rotY={0.5} morphs={{ browUp: 0.8, blink: pisca(f) }} />
        <LupaMoletom pos={[0.45, 0, 0.05]} rotY={-Math.PI / 2} ajoelhada morphs={rosto("nao-fecha", f, { smile: 0.6 })} pose={{ head: [0, nega, 0] }}
          ik={{ "hand.L": { target: [0.03, 1.15, 0.27], pole: [0.4, 0.85, -0.1] } }} />
      </Palco>
      <Janela cx={900} cy={430} r={120} cam={camJanela(CANAL, 0.17, 900, 430, 120)}><Barriga e={{ portinha: 1, abre: 0.6 + 0.15 * Math.sin(f / 6) }} /></Janela>
      <Etapa texto={tx.etapa3} />
      <ChamadaLarga texto={tx["nao-fecha"]} o={some(f, m("nao-fecha", "tem"))} />
    </AbsoluteFill>
  );
};

/** Primeiro ele dorme (máscara), depois as luvas encostam a portinha, o ponto prende, um pulso. */
const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const anest = m("logo", "anestesia");
  const fecha = m("logo", "fecha");
  const porta = m("logo", "portinha");
  const corte = m("logo", "corte");
  const chega = anda(f, fecha - 12, porta);
  const a = PONTOS12.anelProfundo;
  const giro = anda(f, fecha - 12, fecha + 8);
  const cam = camJanela(CANAL, mix(0.17, 0.15, anda(f, fecha, N("logo"))), 500, 870, 350, mix3([0, 0.05, 1], [0.34, 0.05, 0.94], giro));
  const pulso = f > corte ? Math.max(0, 1 - Math.abs(f - (corte + 8)) / 9) : 0;
  return (
    <AbsoluteFill>
      <SalaDesfocada />
      <Janela cam={cam}>
        <Barriga e={{ portinha: 1, abre: 0.55 * (1 - anda(f, porta - 6, porta + 12)), ponto: anda(f, porta + 8, corte), pulso, funde: 0.9 * anda(f, corte + 10, corte + 28) }} />
        {chega > 0 && (
          <>
            <Luva position={[a[0] - mix(0.14, 0.035, chega), a[1] + mix(0.06, 0.012, chega), a[2] + 0.05]} rotation={[0.3, 0, -2.4]} open={0.3} escala={0.12} />
            <Luva position={[a[0] + mix(0.16, 0.06, chega), a[1] - mix(0.08, 0.02, chega), a[2] + 0.05]} rotation={[0.3, 0, 2.2]} open={0.3} escala={0.12} esq />
          </>
        )}
      </Janela>
      <MascaraAnestesia x={140} y={1130} o={some(f, anest)} />
      <Carocinho x={890} y={1130} s={0.7} dorme={f >= anest} o={some(f, anest)} />
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.logo} o={some(f, m("logo", "logo"))} />
      <PopLupa id="logo" f={f} />
    </AbsoluteFill>
  );
};

/** Sentado na beira do sofá (grupo compartilhado por `dormir` e `piada2`). */
const Sentado: React.FC<{ ik: Record<string, { target: V3; pole?: V3 }>; morphs: Record<string, number>; children?: React.ReactNode }> = ({ ik, morphs, children }) => (
  <group position={[0.1, 0.39, -0.62]}>
    <group position={[0, -0.47, 0]}>
      <Pipo pose={{ "thigh.L": [-90, 0, 0], "thigh.R": [-90, 0, 0], "shin.L": [90, 0, 0], "shin.R": [90, 0, 0] }} ik={ik} morphs={morphs} />
      {children}
    </group>
  </group>
);

const Dormir: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.32, 1.12, 0.95], target: [0.1, 0.66, -0.55], fov: 38 }}>
        <Sala sol={0.3} />
        <Sentado morphs={rosto("dormir", f, { browSad: 0.8, smile: 0 })}
          ik={{ "hand.L": { target: [0.105, 0.58, 0.19], pole: [0.4, 0.45, 0] }, "hand.R": { target: [-0.105, 0.58, 0.19], pole: [-0.4, 0.45, 0] } }}>
          <mesh position={[0, 0.58, 0.17]} scale={[1, 0.85, 0.5]} castShadow><sphereGeometry args={[0.105, 32, 20]} /><meshStandardMaterial color="#ffd84a" roughness={0.9} /></mesh>
        </Sentado>
      </Palco>
    </AbsoluteFill>
  );
};

const MesmoDia: React.FC = () => {
  const f = useCurrentFrame();
  const p = anda(f, 0, N("mesmo-dia"));
  const cam = mixCam({ position: [1.0, 1.3, 1.95], target: [0.7, 0.75, -0.8], fov: 44 }, { position: [0.6, 1.3, 1.6], target: [0.5, 0.52, -0.66], fov: 42 }, p);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala sol={mix(0.3, 0.75, p)} />
        <Pipo position={[-0.3, 0.44, -0.66]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} morphs={{ smile: 0.7, blink: pisca(f) }} />
        {/* cobertor macio por cima das pernas e da barriga */}
        <mesh position={[0.0, 0.45, -0.66]} rotation={[0, 0, Math.PI / 2]} scale={[0.85, 1, 1.25]} castShadow receiveShadow>
          <capsuleGeometry args={[0.13, 0.4, 10, 28]} /><meshStandardMaterial color="#f7c6d0" roughness={0.95} />
        </mesh>
      </Palco>
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx["mesmo-dia"]} o={some(f, m("mesmo-dia", "casa"))} />
    </AbsoluteFill>
  );
};

const Piada2: React.FC = () => {
  const f = useCurrentFrame();
  const liga = m("piada2", "desenho");
  const sobe = anda(f, 0, 14);
  const mao: V3 = [-0.14, mix(0.55, 0.68, sobe), 0.2];
  const cam = mixCam({ position: [-0.2, 0.95, 2.05], target: [-0.42, 0.68, -0.6], fov: 54 }, { position: [-0.22, 0.93, 1.96], target: [-0.43, 0.68, -0.6], fov: 54 }, anda(f, 0, N("piada2")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala tv={f >= liga ? 1 : 0} />
        <Sentado morphs={rosto("piada2", f, { smile: 1 })} ik={{ "hand.R": { target: mao, pole: [-0.4, 0.45, 0.05] } }}>
          <mesh position={[mao[0], mao[1] + 0.03, mao[2] + 0.03]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.035, 0.1, 0.018]} /><meshStandardMaterial color="#37474f" /></mesh>
        </Sentado>
        {/* o carocinho vira personagem do desenho, na tela da TV */}
        {f >= liga && (
          <group position={[-1.05, 0.78 + 0.03 * Math.abs(Math.sin(f / 4)), -0.55]} rotation={[0, 0.7, 0]}>
            <mesh position={[0, -0.02, 0.05]} scale={[1.2, 0.95, 0.25]}><sphereGeometry args={[0.11, 24, 16]} /><meshBasicMaterial color="#e9c9a2" /></mesh>
            {[-0.04, 0.04].map((x) => <mesh key={x} position={[x, 0, 0.085]}><sphereGeometry args={[0.017, 12, 10]} /><meshBasicMaterial color="#063b42" /></mesh>)}
          </group>
        )}
      </Palco>
      <PopPipo id="piada2" f={f} topo={240} />
    </AbsoluteFill>
  );
};

const Urgencia: React.FC = () => {
  const f = useCurrentFrame();
  const cam: Cam = { position: [0, 0.68, 2.2], target: [0, 0.68, 0], fov: 40 };
  const [x, y] = naTela(QUADRIL, cam);
  const em = m("urgencia", "emergência");
  const icone = (palavra: string) => some(f, m("urgencia", palavra));
  return (
    <AbsoluteFill style={{ background: "#062d33" }}>
      <CruzMenta x={540} y={760} s={1.8} o={0.55 * some(f, em)} />
      <Palco cam={cam}><Pipo morphs={{ smile: 0.2, blink: pisca(f) }} /></Palco>
      <CirculoCaroco x={x} y={y} r={50} ambar />
      <IconeAlerta x={180} y={590} texto={tx.duro} tipo="duro" o={icone("duro")} />
      <IconeAlerta x={900} y={590} texto={tx.dor} tipo="dor" o={icone("dor")} />
      <IconeAlerta x={180} y={1010} texto={tx.naoVolta} tipo="naoVolta" o={icone("volta")} />
      <IconeAlerta x={900} y={1010} texto={tx.vomito} tipo="vomito" o={icone("vômito")} />
      <Chamada texto={tx.urgencia} o={some(f, m("urgencia", "É"))} />
    </AbsoluteFill>
  );
};

/** Mundo para o espaço do personagem (para o IK). */
const noCorpo = (p: V3, pos: V3, rotY: number): V3 =>
  new THREE.Vector3(...p).sub(new THREE.Vector3(...pos)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -rotY).toArray() as V3;

const ZECA: V3 = [0.36, 0, -0.1];
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const bagunca = 0.02 * Math.sin(f / 2.5) * clamp01(1 - (f - 45) / 10);
  const digita = m("cta", "CAROÇO");
  const cam = mixCam({ position: [0.2, 1.05, 3.1], target: [0.2, 1.05, 0], fov: 42 }, { position: [0.22, 1.14, 3.35], target: [0.22, 1.16, 0], fov: 42 }, anda(f, 20, 55));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala />
        <Pipo position={[-0.08, 0, 0]} morphs={{ smile: 1, blink: pisca(f) }} />
        <group position={ZECA}>
          <Cast3D id="zeca_v3" scale={1} rotY={-0.35} hide={SEM_SKATE} morphs={rosto("cta", f, { smile: 0.8 })}
            pose={{ head: [8, -12, 0] }}
            ik={{ "hand.R": { target: noCorpo([-0.02 + bagunca, 1.01, 0.01], ZECA, -0.35), pole: [-0.5, 1.2, -0.2] } }} />
        </group>
      </Palco>
      <CaixaComentario t={f - digita + 6} x={160} y={200} w={760} digitado={anda(f, digita, digita + 18)} texto={tx.digitado} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const onda = Math.sin(f / 5) * 0.05;
  const cam = mixCam({ position: [0.18, 1.05, 3.05], target: [0.18, 0.98, 0], fov: 40 }, { position: [0.18, 1.08, 3.35], target: [0.18, 1.0, 0], fov: 40 }, anda(f, 0, N("fecho")));
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala />
        <Pipo position={[-0.3, 0, -0.2]} morphs={{ smile: 1, blink: pisca(f) }} ik={{ "hand.R": { target: [-0.22 + onda * 0.6, 0.82, 0.08], pole: [-0.4, 0.5, -0.1] } }} />
        <group position={[0.03, 0, -0.32]}>
          <Cast3D id="zeca_v3" scale={1} rotY={-0.1} hide={SEM_SKATE} morphs={{ smile: 0.8, blink: pisca(f + 9) }} ik={{ "hand.R": { target: [-0.36 + onda, 1.32, 0.14], pole: [-0.6, 0.9, -0.1] } }} />
        </group>
        <LupaMoletom pos={[0.5, 0, 0.1]} rotY={-0.25} alvo={[-0.3 + onda, 1.05, 0.28]} morphs={rosto("fecho", f, { smile: 0.7 })} />
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  gancho: Gancho, "pergunta-lupa": PerguntaLupa, piada: Piada, nome: Nome, passagem: Passagem, "forca-deita": Forca,
  sozinho: Sozinho, "nao-fecha": NaoFecha, logo: Logo, dormir: Dormir, "mesmo-dia": MesmoDia, piada2: Piada2,
  urgencia: Urgencia, cta: Cta, fecho: Fecho,
};
