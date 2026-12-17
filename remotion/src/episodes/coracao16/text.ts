// Ep. 16 (transplante de coração): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/16-transplante-coracao/04-decupagem.json (bloco "textos"). "dias" = iniciais da caixinha de remédio (seg a dom).
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "gancho": "QUEM FAZ O TRABALHO DELE?",
    "nome": "TRANSPLANTE DE CORAÇÃO",
    "maquina": "MÁQUINA CORAÇÃO-PULMÃO",
    "sai": "CORAÇÃO DOENTE SAI",
    "pressa": "POUCAS HORAS",
    "entra": "NO MESMO LUGAR",
    "devolve": "O TRABALHO VOLTA AO CORAÇÃO",
    "internacao": "SEMANAS NO HOSPITAL",
    "remedio": "REMÉDIO TODO DIA",
    "resposta2": "CADA CASO, UM PLANO",
    "cta": "COMENTE: BATIDA",
    "etapa1": "1/4 · A máquina",
    "etapa2": "2/4 · Sai",
    "etapa3": "3/4 · Entra",
    "etapa4": "4/4 · Bate",
    "rotAtrio": "ÁTRIO",
    "rotCavas": "VEIAS CAVAS",
    "rotPulmonar": "ARTÉRIA PULMONAR",
    "rotAorta": "AORTA",
    "digitado": "BATIDA",
    "cartaoPalavra": "CORAÇÃO",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "dias": "STQQSSD"
  },
  "en": {
    "gancho": "WHO DOES ITS JOB?",
    "nome": "HEART TRANSPLANT",
    "maquina": "HEART-LUNG MACHINE",
    "sai": "THE OLD HEART COMES OUT",
    "pressa": "A FEW HOURS",
    "entra": "IN THE SAME SPOT",
    "devolve": "THE JOB GOES BACK TO THE HEART",
    "internacao": "WEEKS IN THE HOSPITAL",
    "remedio": "MEDICINE EVERY DAY",
    "resposta2": "EVERY CASE, ITS OWN PLAN",
    "cta": "COMMENT: BEAT",
    "etapa1": "1/4 · The machine",
    "etapa2": "2/4 · Out",
    "etapa3": "3/4 · In",
    "etapa4": "4/4 · Beat",
    "rotAtrio": "ATRIUM",
    "rotCavas": "VENAE CAVAE",
    "rotPulmonar": "PULMONARY ARTERY",
    "rotAorta": "AORTA",
    "digitado": "BEAT",
    "cartaoPalavra": "HEART",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "dias": "MTWTFSS"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
