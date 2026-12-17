// Ep. 15 (vida sem vesícula): TODOS os textos de tela, PT e EN. Nenhum texto fixo dentro das cenas.
// Origem: episodes/15-vesicula/04-decupagem.json (bloco "textos"), plano aprovado pelo Tulio em 2026-12-16
// (capa com a pergunta inteira "DÁ PARA VIVER SEM UM ÓRGÃO?"; vesícula num ramal; prancha de frente).
export type Lang = "pt" | "en";

export const TEXT = {
  pt: {
    pergunta: "DÁ PARA VIVER SEM UM ÓRGÃO?",
    bolsinha: "BOLSINHA SOB O FÍGADO",
    bile: "BILE",
    guarda: "RESERVATÓRIO",
    pedra: "SAÍDA TRAVADA",
    caminho: "CAMINHO DIRETO",
    gordura: "GORDURA AOS POUCOS",
    cta: "COMENTE: ÓRGÃO",
    estacaoFigado: "FÍGADO",
    estacaoVesicula: "VESÍCULA",
    estacaoIntestino: "INTESTINO",
    cartaoVida: "VIDA",
    comentario: "ÓRGÃO",
    etapa1: "1/3 · Função",
    etapa2: "2/3 · Caminho",
    etapa3: "3/3 · Depois",
    aviso: "Vídeo educativo. Não substitui consulta médica.",
    palavraFinal: "VESÍCULA",
    arroba: "@suturaempixel",
    avisoIA: "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
  },
  en: {
    pergunta: "CAN YOU LIVE WITHOUT AN ORGAN?",
    bolsinha: "POUCH UNDER THE LIVER",
    bile: "BILE",
    guarda: "RESERVOIR",
    pedra: "BLOCKED EXIT",
    caminho: "DIRECT ROUTE",
    gordura: "GO EASY ON FAT",
    cta: "COMMENT: ORGAN",
    estacaoFigado: "LIVER",
    estacaoVesicula: "GALLBLADDER",
    estacaoIntestino: "INTESTINE",
    cartaoVida: "LIFE",
    comentario: "ORGAN",
    etapa1: "1/3 · Its job",
    etapa2: "2/3 · The route",
    etapa3: "3/3 · After",
    aviso: "Educational video. Not a substitute for a doctor.",
    palavraFinal: "GALLBLADDER",
    arroba: "@sutureinpixels",
    avisoIA: "Made with AI tools, with human script, direction and review.",
  },
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
