/** Server-only: game logic + answers. Never import from a client component. */
import "server-only";
import type { GameServer } from "./types";
import { priceleServer } from "./pricele/server";
import { whoSaidItServer } from "./who-said-it/server";
import { unicornServer } from "./unicorn/server";
import { tenServer } from "./ten/server";
import { shadeServer } from "./shade/server";
import { howManyServer } from "./how-many/server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const gameServers: Record<string, GameServer<any, any, any>> = {
  [priceleServer.slug]: priceleServer,
  [whoSaidItServer.slug]: whoSaidItServer,
  [unicornServer.slug]: unicornServer,
  [tenServer.slug]: tenServer,
  [shadeServer.slug]: shadeServer,
  [howManyServer.slug]: howManyServer,
};
