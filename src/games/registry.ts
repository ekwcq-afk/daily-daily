/**
 * Client-safe game list (no answers). To add a game, see README → "Adding a game".
 * Order here = order on the home page.
 *
 * Not in the lineup right now (code and data kept): pricele/, how-many/, how-old/.
 * To bring one back, add it here and in server-registry.ts.
 */
import type { GameDefinition } from "./types";
import { whoSaidIt } from "./who-said-it/meta";
import { ranked } from "./ranked/meta";
import { ten } from "./ten/meta";
import { shade } from "./shade/meta";
import { unicorn } from "./unicorn/meta";
import { balance } from "./balance/meta";
import { sizeUp } from "./size-up/meta";

export const games: GameDefinition[] = [
  { ...whoSaidIt, load: () => import("./who-said-it/Game") },
  { ...ranked, load: () => import("./ranked/Game") },
  { ...ten, load: () => import("./ten/Game") },
  { ...shade, load: () => import("./shade/Game") },
  { ...balance, load: () => import("./balance/Game") },
  { ...sizeUp, load: () => import("./size-up/Game") },
  { ...unicorn, load: () => import("./unicorn/Game") },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
export const allSlugs = games.map((g) => g.slug);
