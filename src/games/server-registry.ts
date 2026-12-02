/** Server-only: game logic + answers. Never import from a client component. */
import "server-only";
import type { GameServer } from "./types";
import { whoSaidItServer } from "./who-said-it/server";
import { rankedServer } from "./ranked/server";
import { tenServer } from "./ten/server";
import { shadeServer } from "./shade/server";
import { unicornServer } from "./unicorn/server";
import { balanceServer } from "./balance/server";
import { sizeUpServer } from "./size-up/server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const gameServers: Record<string, GameServer<any, any, any>> = {
  [whoSaidItServer.slug]: whoSaidItServer,
  [rankedServer.slug]: rankedServer,
  [tenServer.slug]: tenServer,
  [shadeServer.slug]: shadeServer,
  [balanceServer.slug]: balanceServer,
  [sizeUpServer.slug]: sizeUpServer,
  [unicornServer.slug]: unicornServer,
};
