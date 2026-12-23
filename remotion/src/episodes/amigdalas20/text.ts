// Ep. 20 (amígdalas, parte 2: a cirurgia do Pipo): TODOS os textos de tela, PT e EN. Nenhum texto fixo nas cenas.
// Origem: episodes/20-amigdalas-cirurgia/04-decupagem.json (bloco "textos"; mesmas chaves) + extras dos adesivos da modelagem.
export type Lang = "pt" | "en";

export const TEXT = {
  "pt": {
    "etapa1": "1/4 · Consulta",
    "etapa2": "2/4 · Cirurgia",
    "etapa3": "3/4 · Em casa",
    "etapa4": "4/4 · Aviso",
    "regua7": "7 NUM ANO",
    "depois": "DEPOIS",
    "hospital": "HOSPITAL",
    "digitado": "SORVETE",
    "gancho": "SETE CRISES. E AGORA?",
    "considerar": "PENSAR, NÃO OBRIGAR",
    "consulta": "DECISÃO EM FAMÍLIA",
    "anestesia": "ANESTESIA: DORME E NÃO SENTE",
    "como": "SAEM PELA BOCA",
    "recuperacao": "BEBER BASTANTE",
    "gelado": "GELADO ALIVIA",
    "alerta": "SANGUE VERMELHO: HOSPITAL JÁ",
    "cta": "COMENTE: SORVETE",
    "cartaoPalavra": "AMÍGDALAS",
    "aviso": "Este vídeo não substitui consulta médica.",
    "avisoIA": "Vídeo produzido com ferramentas de IA, com roteiro, direção e revisão humanos.",
    "arroba": "@suturaempixel",
    "pipo": "PIPO",
    "tracinhos": "CRISES",
    "ultima": "TCHAU, AMÍGDALAS!",
    "semanas": "2 SEMANAS",
    "gelatina": "GELATINA",
    "picole": "PICOLÉ",
    "sorvete": "SORVETE"
  },
  "en": {
    "etapa1": "1/4 · Check-up",
    "etapa2": "2/4 · Surgery",
    "etapa3": "3/4 · At home",
    "etapa4": "4/4 · Warning",
    "regua7": "7 IN A YEAR",
    "depois": "LATER",
    "hospital": "HOSPITAL",
    "digitado": "ICE CREAM",
    "gancho": "SEVEN. NOW WHAT?",
    "considerar": "CONSIDER, NOT AUTOMATIC",
    "consulta": "A FAMILY DECISION",
    "anestesia": "ANESTHESIA: ASLEEP, NO PAIN",
    "como": "OUT THROUGH THE MOUTH",
    "recuperacao": "DRINK PLENTY",
    "gelado": "COLD SOOTHES",
    "alerta": "BRIGHT RED BLOOD: GO NOW",
    "cta": "COMMENT: ICE CREAM",
    "cartaoPalavra": "TONSILS",
    "aviso": "This video does not replace a medical consultation.",
    "avisoIA": "Made with AI tools, with human script, direction and review.",
    "arroba": "@sutureinpixels",
    "pipo": "PIPO",
    "tracinhos": "EPISODES",
    "ultima": "BYE-BYE, TONSILS!",
    "semanas": "2 WEEKS",
    "gelatina": "JELLY",
    "picole": "POPSICLE",
    "sorvete": "ICE CREAM"
  }
} as const;

export type Textos = { [K in keyof (typeof TEXT)["pt"]]: string };
export const T = (lang: Lang): Textos => TEXT[lang];
