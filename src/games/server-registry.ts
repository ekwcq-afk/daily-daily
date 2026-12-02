/** Server-only: game logic + answers. Never import from a client component. */
import "server-only";
import type { GameServer } from "./types";
import { tenServer } from "./ten/server";
import { shadeServer } from "./shade/server";
import { balanceServer } from "./balance/server";
import { sizeUpServer } from "./size-up/server";
import { blindCatchServer } from "./blind-catch/server";
import { deadCenterServer } from "./dead-center/server";
import { sweetSpotServer } from "./sweet-spot/server";
import { whoSaidItServer } from "./who-said-it/server";
import { rankedServer } from "./ranked/server";
import { howOldServer } from "./how-old/server";
import { crowdGuessServer } from "./crowd-guess/server";
import { halfwayServer } from "./halfway/server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const gameServers: Record<string, GameServer<any, any, any>> = Object.fromEntries(
  [tenServer, shadeServer, balanceServer, sizeUpServer, blindCatchServer, deadCenterServer, sweetSpotServer, whoSaidItServer, rankedServer, howOldServer, crowdGuessServer, halfwayServer].map((s) => [s.slug, s]),
);
