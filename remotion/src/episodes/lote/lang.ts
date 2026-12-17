// Idioma do bundle: "pt" por padrão; os entry-video-en.tsx importam "../lote/en" ANTES de tudo.
export const LANG: "pt" | "en" = (globalThis as { __LANG?: "pt" | "en" }).__LANG ?? "pt";
