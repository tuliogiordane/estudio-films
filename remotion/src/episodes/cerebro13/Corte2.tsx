// Ep. 13, CORTE 2 "O mapa": 3 cada área (mergulho pela janela do pano → mapa zenital, dolly in) → 4A tumor cresce (zenital) →
// 4B "a meta" (plongée, borda) → 5A Lupa explica (contra-plongée 8°) → 5B estímulo ponto a ponto (plongée 45°) → descida ao rosto.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cast3D } from "../../brand/Cast3D";
import { autoBlink, visemesFromWords, type Morphs } from "../../brand/expressions";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { segurarLupa } from "../catarata05/vidro";
import { Mao } from "../cesarea07v2/Maos";
import { Estimulador } from "./Aderecos";
import { AMARELO, AnelToque, CerebroMapa, ContornoCabeca, PontoMarcado, PONTOS, TumorBlocos, usePontoNoGiro, type Regiao, type V3 } from "./Cerebro";
import { Chamada, FALAS, FPS, framesDe, K, lerp, mix3, mixOrbita, orbita, PopupLupa, qp, Som, SombraTopo, Trilha } from "./Comum";
import { Mesa, TOPO } from "./Corte1";
import { Etapa, IconeFuncao, MiniCabeca, Rotulo } from "./Hud";
import { Palco, type Cam } from "./Palco";
import { CABECA } from "./Sala";
import { ix, LANG, voz } from "./lang";
import { T } from "./text";

const tx = T(LANG);
export const F_PORQUE = framesDe(FALAS.porque);
export const F_TUMOR = framesDe(FALAS.tumor);
export const F_ESTIMULO = framesDe(FALAS.estimulo);
export const C2_FRAMES = F_PORQUE + F_TUMOR + F_ESTIMULO;

const FUNDO_MAPA = "#08303a";
const zen = (dist: number, y = -0.1, z = 0.05, fov = 30): Cam => ({ position: [dist, y, z], target: [0, y, z], fov, up: [0, 0, 1] });

/** Mapa: cérebro + preenchimento atrás do sulco lateral (sem buraco escuro) + contorno da cabeça. */
const Mapa: React.FC<{ acesas?: Partial<Record<Regiao, number>>; apaga?: number; contorno?: number; children?: React.ReactNode }> = ({ acesas, apaga = 0, contorno = 0.9, children }) => {
  const cor = useMemo(() => new THREE.Color("#163a52"), []);
  return (
    <group>
      <mesh position={[0.02, 0.0, 0.02]} scale={[0.12, 0.19, 0.3]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color={cor.clone().multiplyScalar(1 - 0.6 * apaga)} roughness={0.75} />
      </mesh>
      <CerebroMapa modo="mapa" acesas={acesas} apaga={apaga} />
      {contorno > 0 && <ContornoCabeca x={0.3} opacidade={contorno} espessura={0.006} />}
      {children}
    </group>
  );
};

/** HUD comum das cenas do mapa. */
const Hud: React.FC<{ mini?: boolean }> = ({ mini = true }) => (
  <>
    <SombraTopo />
    <Etapa texto={tx.etapa2} />
    {mini && <MiniCabeca />}
  </>
);

/* ───────────── 3 · cada área, uma função ───────────── */
/** Onde cada região aparece na tela com a câmera parada do fim do dolly (medido nos quadros de teste). */
const ALVOS = { fala: [600, 690], mover: [690, 920], sentir: [760, 1080] } as const;
const ROTULOS = { fala: [300, 520], mover: [850, 640], sentir: [830, 1215] } as const;
const ICONES = { fala: [ix(95, 55), 455], mover: [890, 660], sentir: [560, 1150] } as const;

const Porque: React.FC = () => {
  const f = useCurrentFrame();
  const fala = FALAS.porque;
  const t = { fala: qp(fala, ix(8, 9)), mover: qp(fala, ix(9, 10)), sentir: qp(fala, ix(12, 13)) };
  const acende = (de: number, ate: number) => lerp(f, de, de + 8, 0, 1) * (1 - 0.55 * lerp(f, ate, ate + 8, 0, 1));
  const acesas = { fala: acende(t.fala, t.mover), mover: acende(t.mover, t.sentir), sentir: acende(t.sentir, 1e6) };
  // mergulho pela janela do pano (a grua do corte 1 terminou aqui), girando meia volta até o nariz ficar no alto
  const m = lerp(f, 0, 24, 0, 1, Easing.inOut(Easing.cubic));
  const a = m * Math.PI;
  const camSala = orbita({ ...TOPO, dist: TOPO.dist + (0.2 - TOPO.dist) * m });
  const passa = lerp(f, 18, 30, 0, 1);
  const d = lerp(f, 18, 80, 0, 1, Easing.inOut(Easing.sin));
  const cam = zen(4.9 - 0.45 * d - 1.2 * (1 - lerp(f, 16, 36, 0, 1, Easing.out(Easing.cubic))));
  return (
    <AbsoluteFill>
      {passa < 1 && (
        <Palco cam={{ ...camSala, up: [Math.sin(a), 0, -Math.cos(a)] }} luzes="sala" fundo="#0b4a50">
          <Mesa morphs={{ smile: 0.3 }} janela={1} fundo={0} />
        </Palco>
      )}
      <AbsoluteFill style={{ opacity: passa }}>
        <Palco cam={cam} fundo={FUNDO_MAPA}>
          <Mapa acesas={acesas} />
        </Palco>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: lerp(f, 20, 30, 0, 1) }}>
        <Hud />
        <Chamada texto={tx.porque} f={f} entra={24} />
        {(["fala", "mover", "sentir"] as const).map((r) => (
          <React.Fragment key={r}>
            <Rotulo texto={r === "fala" ? tx.falar : r === "mover" ? tx.mover : tx.sentir} x={ROTULOS[r][0]} y={ROTULOS[r][1]} ax={ALVOS[r][0]} ay={ALVOS[r][1]} cor={AMARELO} t={lerp(f, t[r], t[r] + 8, 0, 1)} />
            {f >= t[r] && (
              <div style={{ position: "absolute", left: ICONES[r][0], top: ICONES[r][1] }}>
                <IconeFuncao tipo={r === "mover" ? "mao" : r} tam={104} t={lerp(f, t[r], t[r] + 10, 0, 1)} />
              </div>
            )}
          </React.Fragment>
        ))}
      </AbsoluteFill>
      <PopupLupa fala={fala} f={f} entra={24} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(voz("porque"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 4A e 4B · o tumor ───────────── */
/** Tumor no giro frontal médio; `margem` = anel branco fixo (a borda que não se passa). */
const Tumor: React.FC<{ cresce: number; margem?: number }> = ({ cresce, margem = 0 }) => {
  const p = usePontoNoGiro(PONTOS.tumor.giro, PONTOS.tumor.u, PONTOS.tumor.v);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...p.n).normalize()), [p]);
  const pos: V3 = [p.p[0] + p.n[0] * 0.035, p.p[1] + p.n[1] * 0.035, p.p[2] + p.n[2] * 0.035];
  return (
    <>
      <TumorBlocos position={pos} normal={p.n} cresce={cresce} tamanho={0.098} />
      {margem > 0 && (
        <mesh position={[pos[0] + p.n[0] * 0.012, pos[1] + p.n[1] * 0.012, pos[2] + p.n[2] * 0.012]} quaternion={q} renderOrder={9}>
          <torusGeometry args={[0.172, 0.0075, 10, 80, Math.PI * 2 * Math.min(1, margem)]} />
          <meshBasicMaterial color="#ffffff" transparent depthTest={false} />
        </mesh>
      )}
    </>
  );
};

const TumorCena: React.FC = () => {
  const f = useCurrentFrame();
  const fala = FALAS.tumor;
  const meta = qp(fala, ix(7, 7)); // "A meta"
  const b = f >= meta;
  const cresce = b ? 1 - 0.42 * lerp(f, qp(fala, ix(10, 11)), qp(fala, ix(15, 17)) + 6, 0, 1) : lerp(f, qp(fala, 1), qp(fala, 6) + 8, 0.02, 1, Easing.out(Easing.cubic));
  const margem = b ? lerp(f, meta + 4, meta + 26, 0, 1) : 0;
  const d = lerp(f, meta, F_TUMOR, 0, 1, Easing.out(Easing.sin));
  const alvoB: V3 = [0.12, 0.06, 0.16];
  const cam: Cam = b
    ? { position: mix3([2.45, 0.95, 1.15], [1.75, 0.7, 0.85], d), target: alvoB, fov: 30, up: [0, 0, 1] }
    : zen(3.6, -0.02, 0.1);
  return (
    <AbsoluteFill>
      <Palco cam={cam} fundo={FUNDO_MAPA}>
        <Mapa acesas={{ fala: 0.75, mover: 0.75, sentir: 0.75 }} contorno={b ? 0 : 0.9}>
          <Tumor cresce={cresce} margem={margem} />
        </Mapa>
      </Palco>
      <Hud />
      <Chamada texto={tx.tumor} f={f} entra={meta} />
      {!b && <Rotulo texto={tx.tumorRotulo} x={230} y={520} ax={628} ay={745} t={lerp(f, qp(fala, 1) + 6, qp(fala, 1) + 16, 0, 1)} />}
      <PopupLupa fala={fala} f={f} entra={-20} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(voz("tumor"))} />
    </AbsoluteFill>
  );
};

/* ───────────── 5A e 5B · o estímulo ───────────── */
/** 5A: a Lupa (jaleco) aponta a lupa para o mapa grande, que se apaga ("ainda não sabemos onde ficam"). */
const Explica: React.FC<{ f: number }> = ({ f }) => {
  const fala = FALAS.estimulo;
  const lupa: Morphs = falando({ smile: 0.5, browUp: 0.3, blink: autoBlink(f, FPS, 25) }, f, visemesFromWords(fala.words, FPS));
  const sobe = lerp(f, 4, 30, 0, 1);
  const apaga = lerp(f, qp(fala, 1), qp(fala, ix(3, 2)) + 6, 0, 1);
  const luz = 0.9 * (1 - apaga);
  const posar = (root: THREE.Object3D) => {
    const v = mix3([0.02, 1.2, 0.45], [-0.04, 1.5, 0.4], sobe);
    segurarLupa(root, new THREE.Vector3(...v).multiplyScalar(K), new THREE.Vector3(0.25, 0, 1), [0.3, 0.6, 0.6], [0, 0, 0], { torcao: 0, rolo: 2.3 });
  };
  const alvo: V3 = [0, 2.42, 0];
  const p = (8 * Math.PI) / 180, dist = 5.9;
  return (
    <Palco cam={{ position: [alvo[0], alvo[1] - Math.sin(p) * dist, Math.cos(p) * dist], target: alvo, fov: 32 }} fundo="#0b4a50">
      <group position={[-0.34, 2.96, -0.1]} rotation={[0, -Math.PI / 2 + 0.12, 0]} scale={1.08}>
        <Mapa acesas={{ fala: luz, mover: luz, sentir: luz }} apaga={0.35 * apaga} contorno={0} />
      </group>
      <group scale={K}>
        <group position={[0.3, 0, 0]}>
          <Cast3D id="lupa_v3" scale={1} rotY={-0.3} hide={["mag_shine"]} morphs={lupa} pose={{ head: [-4, -12, 0] }} onPosed={posar} />
        </group>
      </group>
    </Palco>
  );
};

const inclina = (n: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] * 0.35 + 0.25, n[1] * 0.2 + 0.55, -0.75).normalize());
/** 5B: a mão enluvada leva o estimulador a um ponto de cada vez (3 toques). `toques` = quadro de cada toque. */
const Toques: React.FC<{ f: number; toques: number[] }> = ({ f, toques }) => {
  const a = usePontoNoGiro(PONTOS.sentir.giro, PONTOS.sentir.u, PONTOS.sentir.v);
  const b = usePontoNoGiro(PONTOS.fala.giro, PONTOS.fala.u, PONTOS.fala.v);
  const c = usePontoNoGiro(PONTOS.mao.giro, PONTOS.mao.u, PONTOS.mao.v);
  const pts = [a, b, c];
  // trajeto: desce no ponto, encosta, sobe, desliza para o próximo
  let i = 0; while (i < 2 && f > toques[i] + 8) i++;
  const de = i === 0 ? pts[0] : pts[i - 1];
  const vai = i === 0 ? 1 : lerp(f, toques[i - 1] + 8, toques[i] - 6, 0, 1);
  const base = mix3(de.p, pts[i].p, vai);
  const n = mix3(de.n, pts[i].n, vai);
  const perto = lerp(f, toques[i] - 9, toques[i], 0, 1) * (1 - lerp(f, toques[i] + 6, toques[i] + 14, 0, 1));
  const alt = 0.13 * (1 - perto);
  const pos: V3 = [base[0] + n[0] * alt, base[1] + n[1] * alt, base[2] + n[2] * alt];
  const brilho = f >= toques[i] && f < toques[i] + 7 ? 1 : 0;
  return (
    <>
      {pts.map((p, k) => (
        <React.Fragment key={k}>
          <AnelToque position={p.p} normal={p.n} t={(f - toques[k]) / 16} raio={0.07} />
          {f >= toques[k] + 8 && <PontoMarcado position={p.p} normal={p.n} cor="#ffffff" raio={0.012} brilho={0.4} />}
        </React.Fragment>
      ))}
      <group position={pos} quaternion={inclina(n)} scale={3.9}>
        <Estimulador ponta={brilho} />
        <Mao position={[0.0, 0.3, 0.035]} rotation={[Math.PI, 0, 0]} open={0.2} scale={0.8} cor="#8fd3e8" manga="#a8d5cf" sleeve={0.25} />
      </group>
    </>
  );
};

const DESCE = 24;
const Estimulo: React.FC = () => {
  const f = useCurrentFrame();
  const fala = FALAS.estimulo;
  const corte = qp(fala, ix(6, 5)); // 5A até "dá"; 5B a partir dali
  const toques = [qp(fala, ix(8, 7)) + 4, qp(fala, ix(10, 9)) + ix(4, 10), qp(fala, ix(12, 11)) + ix(2, 8)];
  const g = lerp(f, F_ESTIMULO - DESCE, F_ESTIMULO, 0, 1, Easing.inOut(Easing.cubic));
  const alvo: V3 = [0.16, 0.12, -0.01];
  const camB: Cam = { position: [alvo[0] + 2.9, alvo[1] + 1.7, alvo[2] + 2.0], target: alvo, fov: 24, up: [0, 0, 1] };
  // volta ao rosto: desce do alto do pano até perto do Nico
  const volta = mixOrbita(TOPO, { alvo: [CABECA[0] + 0.05, CABECA[1] + 0.1, 0.1], yaw: 6, pitch: 12, dist: 1.9, fov: 34, roll: 14 }, lerp(f, F_ESTIMULO - DESCE + 4, F_ESTIMULO, 0, 1));
  return (
    <AbsoluteFill>
      {f < corte ? <Explica f={f} /> : (
        <Palco cam={camB} fundo={FUNDO_MAPA}>
          <Mapa apaga={0.45} contorno={0}>
            <Toques f={f} toques={toques} />
          </Mapa>
        </Palco>
      )}
      <Hud mini={f >= corte} />
      <Chamada texto={tx.estimulo} f={f} entra={qp(fala, ix(8, 7))} />
      {g > 0 && (
        <AbsoluteFill style={{ opacity: lerp(g, 0, 0.3, 0, 1) }}>
          <Palco cam={orbita(volta)} luzes="sala" fundo="#0b4a50">
            <Mesa morphs={{ smile: 0.4, open: 0.15, blink: autoBlink(f, FPS, 5) }} janela={1 - g} fundo={1 - lerp(volta.pitch, 35, 65, 0, 1)} />
          </Palco>
        </AbsoluteFill>
      )}
      <PopupLupa fala={fala} f={f} entra={corte + 4} sai={F_ESTIMULO - DESCE} />
      <Legenda texto={fala.text} palavras={fala.words} />
      <Audio src={staticFile(voz("estimulo"))} />
    </AbsoluteFill>
  );
};

export const Corte2: React.FC = () => {
  const i2 = F_PORQUE, i3 = F_PORQUE + F_TUMOR;
  const p = FALAS.porque, t = FALAS.tumor, e = FALAS.estimulo;
  return (
    <AbsoluteFill style={{ background: FUNDO_MAPA }}>
      <Sequence durationInFrames={F_PORQUE}><Porque /></Sequence>
      <Sequence from={i2} durationInFrames={F_TUMOR}><TumorCena /></Sequence>
      <Sequence from={i3} durationInFrames={F_ESTIMULO}><Estimulo /></Sequence>
      <Trilha total={C2_FRAMES} />
      <Som de={0} arq="identidade/zoom-entra" vol={0.32} />
      <Som de={qp(p, ix(8, 9))} arq="tick" vol={0.35} />
      <Som de={qp(p, ix(9, 10))} arq="tick" vol={0.35} />
      <Som de={qp(p, ix(12, 13))} arq="tick" vol={0.35} />
      <Som de={i2 + qp(t, 1)} arq="unfold" vol={0.3} />
      <Som de={i2 + qp(t, 7) + 4} arq="shimmer" vol={0.22} />
      <Som de={i3 - 6} arq="whoosh" vol={0.18} />
      <Som de={i3 + 4} arq="pop" vol={0.22} />
      <Som de={i3 + qp(e, ix(8, 7)) + 4} arq="tap" vol={0.45} />
      <Som de={i3 + qp(e, ix(10, 9)) + ix(4, 10)} arq="tap" vol={0.45} />
      <Som de={i3 + qp(e, ix(12, 11)) + ix(2, 8)} arq="tap" vol={0.45} />
      <Som de={i3 + F_ESTIMULO - DESCE} arq="identidade/zoom-sai" vol={0.28} />
    </AbsoluteFill>
  );
};
