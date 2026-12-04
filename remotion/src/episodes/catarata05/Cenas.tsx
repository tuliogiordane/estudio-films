// Cada instrumento em uso, em quadro parado (para aprovação). Mesmas posições servirão de pose-chave na animação.
import React from "react";
import { Blefarostato, Canula, Capsulorrexe, Colirio, Eixo, Fragmentos, Injetor, Lamina, Onda, Pinca, PontaFaco, pontoRexe, R_JANELA } from "./Instrumentos";
import { Capsula, CRIST, CristalinoNatural, Olho, yCrist } from "./Olho";

export type Cena = "mesa" | "incisao" | "rexe" | "hidro" | "faco" | "injetor";

const PUPILA = 3.4; // dilatada na cirurgia

/** Cristalino um pouco menor que o saco, deixando espaço para a cápsula aparecer. */
const Nucleo: React.FC<{ corte: boolean; escala: number }> = ({ corte, escala }) => (
  <group position={[0, CRIST.yEq, 0]} scale={escala}>
    <group position={[0, -CRIST.yEq, 0]}>
      <CristalinoNatural corte={corte} turvo={1} />
    </group>
  </group>
);

export const CenaCirurgia: React.FC<{ cena: Cena }> = ({ cena }) => {
  if (cena === "mesa")
    return (
      <group>
        <group position={[-2.1, -0.4, 0]} rotation={[0, 0, 0.42]}>
          <Colirio />
        </group>
        <group position={[-0.4, -5.2, 0]} rotation={[-0.3, 0, 0]} scale={0.92}>
          <Blefarostato />
        </group>
      </group>
    );
  if (cena === "incisao")
    return (
      <>
        <Olho turvo={1} pupila={PUPILA} />
        <Eixo ponta={[4.15, 10.2, 0.5]} fora={[9.6, 12.3, 0.9]} giro={-0.55}>
          <Lamina />
        </Eixo>
      </>
    );
  if (cena === "rexe") {
    const { pegar } = pontoRexe(0.68);
    return (
      <>
        <Olho corte={false} turvo={1} pupila={PUPILA} />
        <Capsulorrexe p={0.68} />
        <Eixo ponta={pegar.toArray()} fora={[9.5, 12.6, 1.4]} giro={0.15}>
          <Pinca />
        </Eixo>
      </>
    );
  }
  if (cena === "hidro")
    return (
      <Olho pupila={PUPILA} conteudo="nenhum">
        <Nucleo corte escala={0.92} />
        <Capsula corte janela={R_JANELA} />
        <Onda p={0.72} />
        <Eixo ponta={[2.95, yCrist(2.95, true) - 0.08, 0.35]} fora={[8.8, 12.4, 0.7]}>
          <Canula />
        </Eixo>
      </Olho>
    );
  if (cena === "faco")
    return (
      <Olho pupila={PUPILA} conteudo="nenhum">
        <Capsula corte janela={R_JANELA} />
        <Fragmentos boca={[1.35, 8.35, 0.5]} />
        <Eixo ponta={[1.2, 8.3, 0.55]} fora={[8.6, 12.2, 1]}>
          <PontaFaco />
        </Eixo>
      </Olho>
    );
  return (
    <Olho pupila={PUPILA} conteudo="nenhum">
      <Capsula corte janela={R_JANELA} />
      <Eixo ponta={[1.5, 8.6, 0.55]} fora={[9, 12.4, 1]}>
        <Injetor />
      </Eixo>
    </Olho>
  );
};
