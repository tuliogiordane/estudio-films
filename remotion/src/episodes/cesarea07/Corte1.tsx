import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { autoBlink, visemesFromWords } from "../../brand/expressions";
import { FONT } from "../../common/fonts";
import { BelSentada, Palco, PipoEmPe } from "./Cenarios07";
import { Legenda } from "../catarata05/Legendas";
import { falando } from "../catarata05/Mergulho";
import { Abertura, ABERTURA_FRAMES } from "./Abertura";
import bel from "../../../public/voice/cesarea/pt-v4/bel-passa.words.json";
import definicao from "../../../public/voice/cesarea/pt-v4/definicao.words.json";
import pele from "../../../public/voice/cesarea/pt-v4/surpresa1a.words.json";
import utero from "../../../public/voice/cesarea/pt-v4/surpresa1b.words.json";

const falas = [bel, definicao, pele, utero];
const ids = ["bel-passa", "definicao", "surpresa1a", "surpresa1b"];
const lengths = falas.map(f => Math.ceil((f.duration + 0.3) * 30));
export const CORTE1_FRAMES = ABERTURA_FRAMES + lengths.reduce((a,b) => a+b,0);

export const Atlas: React.FC<{ etapa: number; frame: number }> = ({ etapa, frame }) => {
  const scanner = Math.min(1, frame / 85);
  const clipped = etapa === 1;
  return <svg viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
    <defs>
      <clipPath id="lente"><rect x="230" y={450 + scanner * 130} width="620" height="580" rx="36"/></clipPath>
      <linearGradient id="skin"><stop stopColor="#f3c5a5"/><stop offset="1" stopColor="#c78a70"/></linearGradient>
      <linearGradient id="uterus"><stop stopColor="#bca9d7"/><stop offset="1" stopColor="#8c7fa9"/></linearGradient>
    </defs>
    <path d="M405 415 Q348 470 359 595 Q390 660 390 735 Q392 800 405 900 L425 1120 L650 1120 L655 965 Q880 910 851 730 Q832 550 690 506 L650 415Z"
      fill="#426d71" stroke="#90b7b5" strokeWidth="5"/>
    <g clipPath={clipped ? "url(#lente)" : undefined}>
      <path d="M420 500 Q475 472 652 519 Q814 565 831 748 Q859 922 646 943 L623 1040 L441 1040 Q410 790 420 500Z" fill="url(#skin)"/>
      <path d="M443 515 Q650 512 747 604 Q830 701 792 823 Q763 901 639 914 L610 1006 L466 1006Z" fill="#eddbb0"/>
      <path d="M472 535 Q650 520 731 626 Q807 730 755 826 Q727 875 625 886 L595 988 L490 988Z" fill="#b2c9cd"/>
      <path d="M533 572 Q660 540 723 653 Q792 766 712 846 Q667 883 622 855 L591 932 L552 926 L570 840 Q485 746 533 572Z"
        fill="url(#uterus)" stroke="#d5c7e5" strokeWidth="14"/>
      <path d="M559 604 Q657 581 698 668 Q752 755 690 817 Q635 861 592 807 Q532 742 559 604Z" fill="#dbe5e1"/>
      <g transform="translate(640 712) rotate(18) scale(1.22)">
        <ellipse cx="0" cy="-12" rx="47" ry="65" fill="#d8a37e"/>
        <circle cx="-8" cy="65" r="39" fill="#e8b58c"/>
        <path d="M-21 57q11-8 18 0 M6 57q10-8 18 0" stroke="#7c5041" strokeWidth="4" fill="none"/>
        <path d="M-32-27Q-85-4-44 30 M30-45Q70-80 35-93 M20-65Q-20-95-35-63" fill="none" stroke="#e8b58c" strokeWidth="20" strokeLinecap="round"/>
      </g>
      {etapa >= 2 && <path d="M807 849L780 861" stroke="#5fe3b5" strokeWidth="12" strokeLinecap="round"/>}
      {etapa >= 3 && <path d="M627 873L602 896" stroke="#5fe3b5" strokeWidth="12" strokeLinecap="round"/>}
    </g>
    {clipped && <g><rect x="230" y={450 + scanner * 130} width="620" height="580" rx="36" fill="none" stroke="#5fe3b5" strokeWidth="17"/>
      <path d={`M540 ${1030+scanner*130}v90`} stroke="#5fe3b5" strokeWidth="30" strokeLinecap="round"/></g>}
    <text x="540" y="380" textAnchor="middle" fill="#ffffff" fontSize="40" fontFamily="Inter">VISTA DE PERFIL · ESQUEMA</text>
    {etapa >= 2 && <g><circle cx="857" cy="859" r="8" fill="#5fe3b5"/><text x="810" y="990" fill="#ffffff" fontFamily="Inter" fontSize="37">PELE</text></g>}
    {etapa >= 3 && <g><path d="M548 700 L330 700" stroke="#5fe3b5" strokeWidth="5"/><circle cx="548" cy="700" r="9" fill="#5fe3b5"/>
      <rect x="150" y="668" width="186" height="64" rx="16" fill="#0b4a50" stroke="#5fe3b5" strokeWidth="4"/>
      <text x="243" y="713" textAnchor="middle" fill="#ffffff" fontFamily="Inter" fontWeight="800" fontSize="40">ÚTERO</text></g>}
  </svg>;
};

const Cena: React.FC<{ i: number; musica: boolean }> = ({i, musica}) => {
  const f = useCurrentFrame();
  const fala = falas[i];
  return <AbsoluteFill style={{background:"#0b4a50"}}>
    {i === 0 ? <Palco cen="sala" cam={{ position: [4.1, 2.55, 0.8], target: [1.25, 2.3, 0.15], fov: 36 }}>
      <BelSentada morphs={falando({smile:0.45,blink:autoBlink(f,30,5)},f,visemesFromWords(fala.words,30))}
        pose={{head:[4,5*Math.sin(f/30),2]}}/>
      <PipoEmPe morphs={{ smile: 0.4, blink: autoBlink(f + 9, 30, 6) }} pose={{ head: [-8, 12, 0] }}/>
    </Palco> : <Atlas etapa={i} frame={f}/>}
    <div style={{position:"absolute",top:155,left:50,right:50,color:"white",fontFamily:FONT,fontWeight:900,fontSize:68,textAlign:"center",lineHeight:1.1}}>
      {i===0 ? "" : i===1 ? "POR DENTRO DA BARRIGA" : i===2 ? "CORTE BAIXO E DEITADO" : "ÚTERO ABERTO EMBAIXO"}
    </div>
    <Legenda texto={fala.text} palavras={fala.words}/>
    <Audio src={staticFile(`voice/cesarea/pt-v4/${ids[i]}.mp3`)}/>
    {musica && <Audio src={staticFile("sfx/identidade/trilha-a.wav")} volume={0.1}/>}
    {i>0 && <Audio src={staticFile("sfx/identidade/rotulo.wav")} volume={0.2}/>}
  </AbsoluteFill>;
};

export const Corte1: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  let at = ABERTURA_FRAMES;
  return <AbsoluteFill>
    <Sequence durationInFrames={ABERTURA_FRAMES}><Abertura musica={musica}/></Sequence>
    {lengths.map((n,i) => { const from=at;at+=n;return <Sequence key={ids[i]} from={from} durationInFrames={n}><Cena i={i} musica={musica}/></Sequence>; })}
  </AbsoluteFill>;
};
