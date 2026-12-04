// On-screen text of ep. 04 that is NOT in the narration file (labels and the card).
// Narration, captions and callouts come from episodes/04-vesicula/02-roteiro.json.
import type { Lang } from "../../reels/reelsTimeline";

export const TEXT: Record<Lang, { duct: string; artery: string; cardWord: string }> = {
  pt: { duct: "DUCTO CÍSTICO", artery: "ARTÉRIA CÍSTICA", cardWord: "BILE" },
  en: { duct: "CYSTIC DUCT", artery: "CYSTIC ARTERY", cardWord: "BILE" },
};
