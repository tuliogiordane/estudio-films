// Ep. 11 (prótese de joelho, "Vó Nena quer dançar"): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/11-protese-joelho/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/3 · O problema",
    "etapa2": "2/3 · A prótese",
    "etapa3": "3/3 · Depois",
    "cartaoDanca": "DANÇA DE SALÃO",
    "tempo": "DIA A DIA: 3 A 6 SEMANAS",
    "tempoTotal": "TUDO: MESES",
    "reguaSemanas": "SEMANAS",
    "reguaMeses": "MESES",
    "mas": "PULAR E CORRER: EM GERAL, NÃO",
    "digitado": "JOELHO",
    "cartaoPalavra": "JOELHO",
    "gancho": "AINDA VOU PRO BAILE?",
    "cartilagem": "ARTROSE: CARTILAGEM GASTA",
    "surpresa": "SÓ A SUPERFÍCIE SAI",
    "pecas": "METAL + PLÁSTICO NO MEIO",
    "andador": "ANDANDO CEDO",
    "cta": "COMENTE: JOELHO",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel"
  },
  "en": {
    "etapa1": "1/3 · The problem",
    "etapa2": "2/3 · The implant",
    "etapa3": "3/3 · After",
    "cartaoDanca": "BALLROOM",
    "tempo": "DAILY LIFE: 3-6 WEEKS",
    "tempoTotal": "FULL RECOVERY: MONTHS",
    "reguaSemanas": "WEEKS",
    "reguaMeses": "MONTHS",
    "mas": "JUMPING AND RUNNING: USUALLY NOT",
    "digitado": "KNEE",
    "cartaoPalavra": "KNEE",
    "gancho": "CAN I STILL GO DANCING?",
    "cartilagem": "OSTEOARTHRITIS: WORN CARTILAGE",
    "surpresa": "ONLY THE SURFACE COMES OFF",
    "pecas": "METAL + PLASTIC IN BETWEEN",
    "andador": "WALKING EARLY",
    "cta": "COMMENT: KNEE",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
