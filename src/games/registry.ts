/**
 * Client-safe game list (no answers). To add a game, see README → "Adding a game".
 * Order here = order on the home page.
 */
import type { GameDefinition } from "./types";
import { pricele } from "./pricele/meta";
import { whoSaidIt } from "./who-said-it/meta";
import { unicorn } from "./unicorn/meta";
import { ten } from "./ten/meta";
import { shade } from "./shade/meta";
import { howMany } from "./how-many/meta";

export const games: GameDefinition[] = [
  { ...pricele, load: () => import("./pricele/Game") },
  { ...whoSaidIt, load: () => import("./who-said-it/Game") },
  { ...unicorn, load: () => import("./unicorn/Game") },
  { ...ten, load: () => import("./ten/Game") },
  { ...shade, load: () => import("./shade/Game") },
  { ...howMany, load: () => import("./how-many/Game") },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
export const allSlugs = games.map((g) => g.slug);
