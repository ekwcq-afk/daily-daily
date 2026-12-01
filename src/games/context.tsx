"use client";
import { createContext, useContext } from "react";
import type { GameContextValue } from "./types";

export const GameContext = createContext<GameContextValue | null>(null);

/** Use inside a game component: today's server view + submit(). */
export function useGame<G, V>(): GameContextValue<G, V> {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame() must be used inside <GameShell>");
  return ctx as unknown as GameContextValue<G, V>;
}
