// Registry of vertical (Reels/Shorts) episodes: id → definition.
// To add an episode: create src/episodes/<id>/index.tsx exporting an EpisodeDef,
// add it here and register its compositions in src/Root.tsx.
import { catarata } from "./catarata";
import { catarata3d } from "./catarata3d";
import { stent } from "./stent";
import type { EpisodeDef } from "./types";
import { vesicula } from "./vesicula";
import { vesicula3d } from "./vesicula3d";

export const EPISODES = { catarata, catarata3d, stent, vesicula, vesicula3d } satisfies Record<string, EpisodeDef>;
export type EpisodeId = keyof typeof EPISODES;
export type { EpisodeDef } from "./types";
