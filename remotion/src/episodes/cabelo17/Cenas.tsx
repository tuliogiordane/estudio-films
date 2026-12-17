// Ep. 17: as 14 cenas faladas, seguindo 04c-plano-direcao.md e os quadros de Modelos.tsx.
// O espelho é a câmera; a volta na cabeça é uma órbita (a parede gira junto, sempre atrás do Nico).
// Braços: só IK de 2 ossos (cotovelo para fora e para baixo) e segurarLupa (ombro e cotovelo).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { autoBlink } from "../../brand/expressions";
import { anda, FPS, Popup, some } from "../lote/montagem";
import { CaixaComentario } from "../miopia10/Adesivos10";
import { Brilho } from "../miopia10/comum";
import { clamp01, MENTA, mix, mix3, mixCam, Palco, type Cam, type V3 } from "../rim14/comum";
import { Aviso, Chamada, Etapa, TituloCapa } from "../rim14/Hud";
import { Luva, Pinca } from "../rim14/Instrumentos";
import { PopupLupa } from "../rim14/PopupLupa";
import { CartinhaTchau, FolhasCaindo, MiniCabeca, VasinhosFundo } from "./Adesivos17";
import { NicoCabelo, type EstadoCabelo } from "./Cabeca";
import { Banheiro, MolduraEspelho, Pia, VasoDeBlocos } from "./Cenario17";
import { CouroCabeludo, NevoaDHT, type Foliculo } from "./Couro";
import { EP, type Id } from "./falas";
import { CAM_CORTE, CHEIO, ENTRADAS, ESPELHO, fol, Lupa, MAOS_NA_PIA, PLANTADO } from "./Modelos";
import { LANG } from "../lote/lang";
import { T } from "./text";

const tx = T(LANG);
const { marca: m, n: N, rosto, falas } = EP;
const pisca = (f: number) => autoBlink(f, FPS, 23);
const PopNico: React.FC<{ id: Id; f: number; morphs?: Record<string, number> }> = ({ id, f, morphs }) => (
  <Popup id="nico_v4" f={f} alvoY={2.45} dist={1.6} morphs={rosto(id, f, morphs)} />
);

/** Câmera em órbita em volta da cabeça: `az` = 0 é o espelho, ±π é atrás. */
const orbita = (az: number, r: number, y: number, alvo: V3, fov: number): Cam => ({ position: [alvo[0] + Math.sin(az) * r, y, alvo[2] + Math.cos(az) * r], target: alvo, fov });
const Sala: React.FC<{ az?: number; estacao?: number }> = ({ az = 0, estacao }) => (
  <group rotation={[0, az, 0]}><Banheiro estacao={estacao} /></group>
);

const Espelho: React.FC<{ estado: EstadoCabelo; ik?: Record<string, { target: V3; pole?: V3 }>; morphs?: Record<string, number>; pose?: Record<string, [number, number, number]>; lupa?: boolean; estacao?: number; cam?: Cam }> = ({ estado, ik, morphs, pose, lupa, estacao = 0.5, cam = ESPELHO }) => (
  <>
    <Palco cam={cam}>
      <Banheiro estacao={estacao} />
      <Pia />
      <NicoCabelo estado={estado} ik={ik} morphs={morphs} pose={pose} />
      {lupa && <Lupa pos={[0.36, 0, -0.38]} rotY={-0.2} morphs={{ smile: 0.3 }} />}
    </Palco>
    <MolduraEspelho />
  </>
);

/** Mão que levanta a franja: palma na testa, cotovelo para baixo e para fora. */
const NA_FRANJA = { "hand.R": { target: [-0.17, 1.69, 0.21] as V3, pole: [-0.55, 1.15, 0.1] as V3 } };

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("gancho");
  const perto: Cam = { position: [0.05, 1.66, 1.78], target: [0.04, 1.64, 0], fov: 38 };
  return (
    <AbsoluteFill>
      <Espelho estado={ENTRADAS} ik={NA_FRANJA} lupa cam={mixCam(ESPELHO, perto, anda(f, 30, n))} morphs={rosto("gancho", f, { browSad: 0.9, smile: 0, browUp: 0.3, blink: f < 36 ? 0 : pisca(f) })} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 318, height: 236, background: "rgba(6,45,51,.86)", border: `5px solid ${MENTA}`, borderRadius: 34 }} />
      <TituloCapa texto={tx.gancho} top={321} />
    </AbsoluteFill>
  );
};

const CENTRO: V3 = [0.18, 1.5, 0];
const Nome: React.FC = () => {
  const f = useCurrentFrame();
  const p = anda(f, 4, m("nome", "transplante") + 30);
  const az = -p * (Math.PI + 0.19);
  const cam = orbita(az, mix(2.0, 1.65, p), 1.6, mix3([0.05, 1.6, 0], CENTRO, p), mix(38, 45, p));
  const acende = some(f, m("nome", "os") - 6, 12);
  const aponta = anda(f, m("nome", "os") - 10, m("nome", "os") + 8);
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala az={az} />
        <NicoCabelo estado={{ ...ENTRADAS, canteiro: acende, cranio: acende }} vidro={1 - 0.45 * acende} morphs={{ browSad: 0.4 * (1 - p), blink: pisca(f) }} />
        <Lupa pos={[0.5, 0, 0.36]} rotY={-2.0} alvo={mix3([-0.3, 0.78, 0.12], [-0.24, 1.14, 0.3], aponta)} morphs={rosto("nome", f, { smile: 0.4 })} />
      </Palco>
      <Etapa texto={tx.etapa1} />
      <Chamada texto={tx.nome} o={some(f, m("nome", "transplante"))} />
      {p > 0.9 && <MiniCabeca lado="tras" right={40} top={340} />}
    </AbsoluteFill>
  );
};

/** De costas, tenta ver a faixa: cabeça para um lado e para o outro (máx. 50° + 10° de pescoço). */
const Piada: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("piada");
  const giro = anda(f, 4, n * 0.3) - 2 * anda(f, n * 0.45, n * 0.75);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0, 1.55, -1.5], target: [0, 1.5, 0], fov: 36 }}>
        <Sala az={Math.PI} />
        <NicoCabelo estado={{ ...ENTRADAS, canteiro: 1 }} pose={{ head: [0, 48 * giro, 0], neck: [0, 10 * giro, 0], spine: [0, 10 * giro, 0] }} />
      </Palco>
      <PopNico id="piada" f={f} morphs={{ smile: 0.6, browUp: 0.5 }} />
    </AbsoluteFill>
  );
};

const CAM_TESTA: Cam = { position: [0.19, 1.93, 0.66], target: [0.04, 1.71, 0.05], fov: 36 };

const Corte: React.FC<{ foliculos: Foliculo[]; nevoa?: number; desvia?: number[]; lado?: "frente" | "tras"; pulso?: number; cam?: Cam }> = ({ foliculos, nevoa = 0, desvia, lado = "frente", pulso = 0, cam = CAM_CORTE }) => (
  <AbsoluteFill>
    <Palco cam={cam}>
      <CouroCabeludo foliculos={foliculos} position={[0, 0, 0]}>
        {nevoa > 0 && <NevoaDHT desce={nevoa} desvia={desvia} />}
        {pulso > 0.01 && <Brilho pos={[0.8, -0.9, 0.3]} tam={1.6 * pulso} cor={MENTA} opacidade={0.8 * pulso} />}
      </CouroCabeludo>
    </Palco>
    <MiniCabeca lado={lado} />
  </AbsoluteFill>
);

/** 4A (entrada, a névoa chega) e 4B (corte: os três folículos encolhem). */
const Dht: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("dht");
  const corte = m("dht", "DHT");
  const enc = anda(f, m("dht", "vai"), n - 12);
  return (
    <AbsoluteFill>
      {f < corte ? (
        <AbsoluteFill>
          <Palco cam={mixCam(CAM_TESTA, { ...CAM_TESTA, fov: 31 }, anda(f, 0, corte))}>
            <Banheiro />
            <NicoCabelo estado={ENTRADAS} morphs={{ browSad: 0.7, blink: pisca(f) }} />
            <group position={[0.07, 1.74, 0.09]} scale={0.05}><NevoaDHT desce={0.7 * anda(f, 0, corte)} /></group>
          </Palco>
        </AbsoluteFill>
      ) : (
        <Corte foliculos={fol([mix(1, 0.45, enc), mix(1, 0.32, enc), mix(1, 0.4, enc)])} nevoa={0.3 + 0.55 * anda(f, corte, n)} />
      )}
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.dht} o={some(f, corte)} />
      <PopupLupa fala={falas.dht} f={f} />
    </AbsoluteFill>
  );
};

const Resiste: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("resiste");
  const d = anda(f, 0, 16);
  return (
    <AbsoluteFill>
      <Corte foliculos={fol([1, 1, 1], { escudo: some(f, m("resiste", "os"), 14) })} nevoa={0.2 + 0.7 * anda(f, 6, n - 10)} desvia={[-0.8, 0, 0.8]} lado="tras"
        cam={{ position: [-2.6 * (1 - d), 0.2, 7.0], target: [-2.6 * (1 - d), -0.2, 0], fov: 40 }} />
      <Etapa texto={tx.etapa2} />
      <Chamada texto={tx.resiste} o={some(f, m("resiste", "resistir"))} />
      <PopupLupa fala={falas.resiste} f={f} entra={-20} />
    </AbsoluteFill>
  );
};

/** Retirada (pinça) e órbita de volta acompanhando o vaso, que passa por cima da cabeça num arco pontilhado. */
const Planta: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("planta");
  const tira = m("planta", "tira");
  const vai = anda(f, m("planta", "deles"), m("planta", "onde") + 8);
  const az = mix(2.3, 0.35, vai);
  const cam = orbita(az, 1.25, mix(2.15, 2.2, vai), [0, 1.62, 0], 40);
  // arco por cima da cabeça: fi = 0 na frente, fi grande atrás
  const arco = (t: number): V3 => {
    const fi = mix(2.5, 1.12, t);
    const r = 0.27 + 0.05 * Math.sin(t * Math.PI);
    return [0.04, 1.62 + Math.sin(fi) * r, Math.cos(fi) * r];
  };
  const planta = anda(f, m("planta", "onde"), n - 8);
  const sai = anda(f, tira + 8, tira + 30);
  const nuca: V3 = [0.02, 1.6, -0.16];
  return (
    <AbsoluteFill>
      <Palco cam={cam}>
        <Sala az={az} />
        <NicoCabelo estado={{ entradas: 1, plantados: planta, escudo: 1, quantos: planta, canteiro: 0.8 }} morphs={{ blink: pisca(f) }} />
        {sai < 1 && (
          <group position={[0, 0.08 * sai, -0.12 * sai]}>
            <Pinca position={[nuca[0] + 0.01, nuca[1] + 0.005, nuca[2] - 0.035]} rotation={[-1.1, 0, 0.15]} abre={mix(0.5, 0.1, anda(f, tira - 6, tira))} comp={0.09} />
            <Luva position={[nuca[0] + 0.02, nuca[1] + 0.085, nuca[2] - 0.11]} rotation={[-2.2, 0, 0.2]} open={0.3} escala={0.3} />
          </group>
        )}
        {f > tira && <VasoDeBlocos position={arco(vai)} rotation={[0, 0.4, 0]} scale={1.1} unidades={4} />}
        {Array.from({ length: Math.round(18 * vai) }, (_, i) => (
          <mesh key={i} position={arco(i / 18)}><sphereGeometry args={[0.006, 8, 6]} /><meshBasicMaterial color={MENTA} /></mesh>
        ))}
      </Palco>
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.planta} o={some(f, m("planta", "planta"))} />
    </AbsoluteFill>
  );
};

const Leva: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("leva");
  const r = m("leva", "resistentes");
  const d = anda(f, r, n);
  return (
    <AbsoluteFill>
      <Corte foliculos={[{ x: -0.8, tam: mix(0.5, 0.36, anda(f, 0, r)) }, { x: 0, tam: 1, escudo: 1 }, { x: 0.8, tam: 1, escudo: 1 }]} nevoa={0.2 + 0.65 * anda(f, 0, r)} desvia={[0, 0.8]}
        pulso={f < r ? 0 : Math.sin(clamp01((f - r) / 26) * Math.PI)} cam={{ position: [0, 0.2, mix(7.0, 7.3, d)], target: [0, -0.2, 0], fov: 40 }} />
      <Etapa texto={tx.etapa3} />
      <Chamada texto={tx.leva} o={some(f, r)} />
      <PopupLupa fala={falas.leva} f={f} />
    </AbsoluteFill>
  );
};

const Queda: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("queda");
  const q = anda(f, m("queda", "primeiras"), n - 4);
  return (
    <AbsoluteFill>
      <Palco cam={CAM_TESTA}>
        <Banheiro />
        <NicoCabelo estado={{ entradas: 1, plantados: 1, escudo: 1, queda: q }} morphs={{ browSad: 0.6, blink: pisca(f) }} />
      </Palco>
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.queda} o={some(f, m("queda", "primeiras"))} />
      <FolhasCaindo p={q} o={0.9 * some(f, m("queda", "primeiras"))} />
    </AbsoluteFill>
  );
};

const Piada2: React.FC = () => {
  const f = useCurrentFrame();
  const d = m("piada2", "demissão");
  return (
    <AbsoluteFill>
      <Espelho estado={{ entradas: 1, plantados: 0, escudo: 1 }} ik={MAOS_NA_PIA} morphs={rosto("piada2", f, { browUp: 1, smile: 0, browSad: 0.3 })} />
      <CartinhaTchau t={f - d} x={300} y={620} texto={tx.cartinha} anda={clamp01((f - d) / 30)} />
    </AbsoluteFill>
  );
};

const Volta: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("volta");
  const v = m("volta", "voltam");
  const broto = anda(f, v - 6, n - 6);
  return (
    <AbsoluteFill>
      <Corte foliculos={[-0.8, 0, 0.8].map((x, i) => ({ x, tam: 1, fio: mix(0.02, [0.22, 0.34, 0.16][i], broto), raizMenta: 1 }))}
        cam={{ position: [0, 0.2, mix(7.0, 6.6, anda(f, v - 6, n))], target: [0, -0.2, 0], fov: 40 }} />
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.volta} o={some(f, v)} />
      <PopupLupa fala={falas.volta} f={f} />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("final");
  const g = anda(f, 4, n - 14);
  return (
    <AbsoluteFill>
      <Espelho estado={{ entradas: mix(1, 0.55, g), plantados: 0.85 * g, escudo: 0, quantos: 1 }} estacao={g} morphs={{ smile: 0.6 * anda(f, m("final", "um"), n), blink: pisca(f) }} />
      <Etapa texto={tx.etapa4} />
      <Chamada texto={tx.final} o={some(f, m("final", "um"))} />
    </AbsoluteFill>
  );
};

/** 12A (a Lupa fala para a câmera) e 12B (a área doadora acende de novo). */
const Caso: React.FC = () => {
  const f = useCurrentFrame();
  const corte = m("caso", "a", 0) - 2;
  const area = m("caso", "área");
  if (f < corte)
    return (
      <AbsoluteFill>
        <VasinhosFundo />
        <Palco cam={{ position: [0.02, 1.32, mix(1.85, 1.79, anda(f, 0, corte))], target: [-0.02, 1.27, 0], fov: 34 }}>
          <Lupa pos={[0, 0, 0]} rotY={0} alvo={[-0.19, 1.14, 0.32]} morphs={rosto("caso", f, { smile: 0.4 })} />
        </Palco>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.55, 1.6, -2.15], target: [0.32, 1.4, 0], fov: 45 }}>
        <Sala az={Math.PI} />
        <NicoCabelo estado={{ ...PLANTADO, plantados: 0.3, canteiro: some(f, area, 12) }} />
        <Lupa pos={[0.56, 0, 0.12]} rotY={-1.75} morphs={rosto("caso", f, { smile: 0.3 })} />
      </Palco>
    </AbsoluteFill>
  );
};

/** 13A (aponta a caixa) e 13B (confere no espelho e pisca). */
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("cta");
  const espelho = m("cta", "confere");
  const digita = m("cta", "RAIZ");
  const sobe = anda(f, 2, 14);
  return (
    <AbsoluteFill>
      {f < espelho ? (
        <>
          <Palco cam={{ position: [mix(-0.2, 0.0, anda(f, 0, espelho)), 1.62, 2.05], target: [0.04, 1.62, 0], fov: 40 }}>
            <Banheiro estacao={1} />
            <NicoCabelo estado={CHEIO} morphs={rosto("cta", f, { smile: 0.8 })} ik={{ "hand.L": { target: mix3([0.3, 1.1, 0.2], [0.34, 1.62, 0.24], sobe), pole: [0.7, 1.05, -0.05] } }} />
          </Palco>
          <CaixaComentario t={f - 4} x={190} y={300} w={700} digitado={clamp01((f - digita) / 16)} texto={tx.digitado} />
        </>
      ) : (
        <Espelho estado={CHEIO} estacao={1} cam={{ position: [0.05, 1.62, 2.05], target: [0.05, 1.62, 0], fov: 38 }} morphs={rosto("cta", f, { smile: 0.75, wink: f > n - 16 ? 1 : 0 })} pose={{ head: [0, 14 * Math.sin(clamp01((f - espelho) / 24) * Math.PI), 0] }} />
      )}
      <Chamada texto={tx.cta} top={170} />
    </AbsoluteFill>
  );
};

const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const n = N("fecho");
  const onda = Math.sin(f / 5) * anda(f, 4, 16) * (1 - anda(f, n - 18, n));
  const d = anda(f, 0, n);
  return (
    <AbsoluteFill>
      <Palco cam={{ position: [0.08, 1.45, mix(2.6, 2.8, d)], target: [0.06, 1.38, 0], fov: 40 }}>
        <Banheiro estacao={1} />
        {/* o Nico acena com a mão DIREITA (lado livre, longe da Lupa) */}
        <NicoCabelo estado={CHEIO} position={[-0.22, 0, -0.45]} morphs={{ smile: 0.8, blink: pisca(f) }} ik={{ "hand.R": { target: [-0.36 - 0.04 * onda, 1.5, 0.14], pole: [-0.65, 1.0, -0.15] } }} />
        <Lupa pos={[0.3, 0, 0.25]} rotY={-0.15} alvo={[-0.24 + 0.04 * onda, 1.08, 0.3]} morphs={rosto("fecho", f, { smile: 0.7 })} />
      </Palco>
      <Aviso texto={tx.aviso} />
    </AbsoluteFill>
  );
};

export const CENAS: Record<Id, React.FC> = {
  gancho: Gancho, nome: Nome, piada: Piada, dht: Dht, resiste: Resiste, planta: Planta, leva: Leva, queda: Queda,
  piada2: Piada2, volta: Volta, final: Final, caso: Caso, cta: Cta, fecho: Fecho,
};
