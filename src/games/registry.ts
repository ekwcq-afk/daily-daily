/**
 * Client-safe game list (no answers). To add a game, see README → "Adding a game".
 * Order here = order on the home page (within its Skill / Trivia section).
 *
 * Not in the lineup right now (code and data kept): pricele/, unicorn/, how-many/.
 * To bring one back, add it here and in server-registry.ts.
 */
import type { GameDefinition } from "./types";
import { ten } from "./ten/meta";
import { shade } from "./shade/meta";
import { balance } from "./balance/meta";
import { sizeUp } from "./size-up/meta";
import { blindCatch } from "./blind-catch/meta";
import { deadCenter } from "./dead-center/meta";
import { sweetSpot } from "./sweet-spot/meta";
import { whoSaidIt } from "./who-said-it/meta";
import { ranked } from "./ranked/meta";
import { howOld } from "./how-old/meta";
import { crowdGuess } from "./crowd-guess/meta";
import { halfway } from "./halfway/meta";

export const games: GameDefinition[] = [
  { ...ten, load: () => import("./ten/Game") },
  { ...shade, load: () => import("./shade/Game") },
  { ...sweetSpot, load: () => import("./sweet-spot/Game") },
  { ...balance, load: () => import("./balance/Game") },
  { ...blindCatch, load: () => import("./blind-catch/Game") },
  { ...sizeUp, load: () => import("./size-up/Game") },
  { ...deadCenter, load: () => import("./dead-center/Game") },
  { ...whoSaidIt, load: () => import("./who-said-it/Game") },
  { ...ranked, load: () => import("./ranked/Game") },
  { ...howOld, load: () => import("./how-old/Game") },
  { ...crowdGuess, load: () => import("./crowd-guess/Game") },
  { ...halfway, load: () => import("./halfway/Game") },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
export const allSlugs = games.map((g) => g.slug);
