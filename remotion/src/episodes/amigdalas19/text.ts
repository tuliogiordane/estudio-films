// Ep. 19 (amígdalas em criança): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/19-amigdalas/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/3 · Onde ficam",
    "etapa2": "2/3 · A conta",
    "etapa3": "3/3 · O sono",
    "selo1": "FEBRE",
    "selo2": "ÍNGUA",
    "selo3": "PLACA",
    "selo4": "EXAME",
    "marca7": "7 NUM ANO",
    "anosSeguidos": "OU VÁRIAS, ANOS SEGUIDOS",
    "tres": "3 ESTE ANO",
    "caderno": "DOR DE GARGANTA",
    "digitado": "GARGANTA",
    "cartaoPalavra": "AMÍGDALAS",
    "gancho": "VÃO TIRAR AS AMÍGDALAS?",
    "onde": "AMÍGDALAS",
    "conta": "FEBRE, ÍNGUA, PLACA OU EXAME",
    "regra": "7 NUM ANO",
    "espera": "AINDA NÃO: ESPERAR E ANOTAR",
    "sono": "RONCO COM PAUSAS: EXAME DO SONO",
    "cta": "COMENTE: GARGANTA",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "anoTitulo": "ESTE ANO",
    "pipo": "PIPO"
  },
  "en": {
    "etapa1": "1/3 · Where",
    "etapa2": "2/3 · The count",
    "etapa3": "3/3 · Sleep",
    "selo1": "FEVER",
    "selo2": "LUMP",
    "selo3": "SPOTS",
    "selo4": "TEST",
    "marca7": "7 IN ONE YEAR",
    "anosSeguidos": "OR SEVERAL, YEARS IN A ROW",
    "tres": "3 THIS YEAR",
    "caderno": "SORE THROAT",
    "digitado": "THROAT",
    "cartaoPalavra": "TONSILS",
    "gancho": "TAKING OUT MY TONSILS?",
    "onde": "TONSILS",
    "conta": "FEVER, LUMP, SPOTS OR TEST",
    "regra": "7 IN ONE YEAR",
    "espera": "NOT YET: WAIT AND TRACK",
    "sono": "SNORING WITH PAUSES: SLEEP STUDY",
    "cta": "COMMENT: THROAT",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "anoTitulo": "THIS YEAR",
    "pipo": "PIPO"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
