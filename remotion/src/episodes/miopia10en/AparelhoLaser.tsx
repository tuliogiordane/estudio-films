// Ep. 10 (miopia a laser): o APARELHO DO LASER inteiro (escala real, metros) e a mão de luva no controle.
// Forma guiada pela referência 10-1 (gabinete branco e cinza, braço que passa por cima da cabeça do paciente deitado, cabeça do
// laser com o bico para baixo, microscópio binocular em cima, monitor e console com joystick), desenhado do zero, sem marca.
// A equipe aparece só por mãos de luva (regra do canal): a luva lilás do maos.glb (Cast3D "maos") segura o joystick, com a pegada
// do Ep. 06 (`MaoSegurando`/`matrizMao`, reaproveitadas sem mudar nada). Nada de olho real aberto: o bico aponta para um
// alvo esquemático (anel menta) na altura do rosto do paciente, que fica fora deste modelo.
//
// Origem = chão, embaixo do bico. +x = para onde o braço avança; o gabinete fica em −x. O feixe sai do bico para −y.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MaoSegurando, matrizMao } from "../apendicite06/Bloco4Modelos";
import { Brilho, clamp01, LASER, MENTA, type V3 } from "./comum";

const BRANCO = "#eef1f2";
const CINZA = "#9aa6ad";
const GRAFITE = "#4b555c";

/** Caixa de cantos arredondados (carenagem de aparelho médico). `r` = raio do canto (m). */
const Caixa: React.FC<{ p: V3; s: V3; cor: string; r?: number; brilho?: number }> = ({ p, s, cor, r = 0.04, brilho = 0.1 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 4, Math.min(r, Math.min(...s) / 2 - 0.001)), [s[0], s[1], s[2], r]);
  return (
    <mesh position={p} geometry={geo}>
      <meshStandardMaterial color={cor} roughness={0.42} emissive={cor} emissiveIntensity={brilho} />
    </mesh>
  );
};
const Cil: React.FC<{ p: V3; r: number; h: number; cor: string; rot?: V3; r2?: number; metal?: number }> = ({ p, r, h, cor, rot = [0, 0, 0], r2, metal = 0.2 }) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[r, r2 ?? r, h, 32]} />
    <meshStandardMaterial color={cor} roughness={0.38} metalness={metal} emissive={cor} emissiveIntensity={0.08} />
  </mesh>
);

/** Altura do bico (boca do laser) e o ponto do joystick, no espaço do aparelho. */
export const APARELHO = { bico: [0, 1.32, 0] as V3, alvo: [0, 1.02, 0] as V3, joystick: [-0.55, 0.975, 0.62] as V3 };

export type AparelhoLaserProps = {
  /** 0..1 feixe saindo do bico (sem flash). */
  feixe?: number;
  /** Mostra a mão de luva no joystick. */
  mao?: boolean;
  /** 0..1 a tela do monitor acende (mapa esquemático da córnea). */
  monitor?: number;
  /** Inclinação do joystick (graus), para o gesto de comando (pequena, movimento humano). */
  joystick?: [number, number];
};

export const AparelhoLaser: React.FC<AparelhoLaserProps> = ({ feixe = 0, mao = true, monitor = 1, joystick = [0, 0] }) => {
  const fx = clamp01(feixe);
  const [jx, jz] = joystick;
  // topo do joystick (onde a mão fecha), depois da inclinação
  const base = new THREE.Vector3(...APARELHO.joystick);
  const haste = new THREE.Vector3(0, 0.13, 0).applyEuler(new THREE.Euler((jz * Math.PI) / 180, 0, (-jx * Math.PI) / 180));
  const pegada = base.clone().add(haste.clone().multiplyScalar(0.72));
  const eixo = haste.clone().normalize();
  const mMao = useMemo(() => matrizMao(eixo, new THREE.Vector3(-0.25, -0.35, 1), pegada, 0.9, 30), [jx, jz]);
  const tela = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0b3a40";
    g.fillRect(0, 0, 256, 256);
    const cores = ["#14605e", "#1f9c8a", MENTA, "#a6ea8f", "#e9ef6e", "#ffd84a"];
    for (let i = 0; i < 6; i++) {
      g.fillStyle = cores[i];
      g.beginPath();
      g.arc(128, 128, 104 - i * 17, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      {/* gabinete */}
      <Caixa p={[-0.95, 0.62, -0.1]} s={[0.8, 1.24, 0.8]} cor={BRANCO} />
      <Caixa p={[-0.95, 0.6, 0.3]} s={[0.62, 0.86, 0.02]} cor="#dfe5e7" r={0.008} />
      <Caixa p={[-0.95, 1.1, 0.31]} s={[0.5, 0.03, 0.02]} cor={MENTA} r={0.008} brilho={0.5} />
      {/* coluna e braço por cima da cabeça do paciente */}
      <Caixa p={[-0.85, 1.42, -0.1]} s={[0.5, 0.36, 0.5]} cor={CINZA} />
      <Caixa p={[-0.38, 1.55, -0.05]} s={[0.9, 0.24, 0.34]} cor={BRANCO} />
      {/* cabeça do laser */}
      <Caixa p={[0, 1.5, 0]} s={[0.42, 0.3, 0.4]} cor={BRANCO} />
      <Caixa p={[0, 1.5, 0.2]} s={[0.3, 0.16, 0.02]} cor={CINZA} r={0.008} />
      <Cil p={[0, 1.36, 0]} r={0.065} r2={0.085} h={0.1} cor={GRAFITE} metal={0.5} />
      <mesh position={[0, APARELHO.bico[1] - 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.05, 0.008, 10, 32]} />
        <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.5 + fx} toneMapped={false} />
      </mesh>
      {/* microscópio binocular em cima */}
      <Cil p={[0.02, 1.72, 0.02]} r={0.07} h={0.16} cor={BRANCO} />
      <Cil p={[0.08, 1.84, 0.1]} r={0.03} h={0.16} cor={GRAFITE} rot={[0.9, 0, 0.25]} metal={0.4} />
      <Cil p={[-0.04, 1.84, 0.1]} r={0.03} h={0.16} cor={GRAFITE} rot={[0.9, 0, -0.25]} metal={0.4} />
      {/* monitor */}
      <Cil p={[-0.95, 1.68, -0.1]} r={0.025} h={0.24} cor={CINZA} />
      <Caixa p={[-0.95, 1.92, -0.08]} s={[0.46, 0.32, 0.04]} cor={GRAFITE} />
      <mesh position={[-0.95, 1.92, -0.057]}>
        <planeGeometry args={[0.4, 0.26]} />
        <meshBasicMaterial map={tela} color={new THREE.Color(0.35 + 0.65 * monitor, 0.35 + 0.65 * monitor, 0.35 + 0.65 * monitor)} toneMapped={false} />
      </mesh>
      {/* console com o joystick */}
      <Caixa p={[-0.55, 0.92, 0.55]} s={[0.5, 0.08, 0.34]} cor={BRANCO} />
      <Caixa p={[-0.55, 0.6, 0.45]} s={[0.12, 0.6, 0.12]} cor={CINZA} />
      <Cil p={[-0.55, 0.965, 0.62]} r={0.045} h={0.02} cor={GRAFITE} />
      <group position={APARELHO.joystick} rotation={[(jz * Math.PI) / 180, 0, (-jx * Math.PI) / 180]}>
        <Cil p={[0, 0.065, 0]} r={0.0135} h={0.13} cor="#2b3238" />
        <mesh position={[0, 0.135, 0]}>
          <sphereGeometry args={[0.02, 18, 12]} />
          <meshStandardMaterial color={MENTA} emissive={MENTA} emissiveIntensity={0.35} />
        </mesh>
      </group>
      <Cil p={[-0.7, 0.97, 0.5]} r={0.018} h={0.012} cor={MENTA} />
      <Cil p={[-0.42, 0.97, 0.5]} r={0.018} h={0.012} cor="#ffd84a" />
      {/* feixe (esquemático; o excimer é invisível de verdade) e alvo menta na altura do rosto */}
      {fx > 0.001 ? (
        <group>
          <mesh position={[0, (APARELHO.bico[1] + APARELHO.alvo[1]) / 2, 0]}>
            <cylinderGeometry args={[0.006, 0.01, APARELHO.bico[1] - APARELHO.alvo[1], 12, 1, true]} />
            <meshBasicMaterial color={LASER} transparent opacity={0.6 * fx} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <Brilho pos={APARELHO.alvo} tam={0.06} cor={LASER} opacidade={fx} />
        </group>
      ) : null}
      <mesh position={APARELHO.alvo} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.03, 0.036, 40]} />
        <meshBasicMaterial color={MENTA} transparent opacity={0.8} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {mao ? <MaoSegurando matriz={mMao} /> : null}
    </group>
  );
};
