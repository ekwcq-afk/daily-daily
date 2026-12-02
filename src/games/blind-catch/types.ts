export interface Roll {
  /** Ball speed in px per second (440-px-wide track). */
  speed: number;
  /** Where the wall starts hiding the ball. */
  wallX: number;
  /** The flag the ball must reach. */
  flag: number;
}

export interface BlindCatchView {
  rolls: number;
  start: number;
  /** Rolls revealed so far: finished ones plus the one to play now. */
  track: Roll[];
  /** off = tap time minus the true arrival time, in ms (+ late, − early). */
  results: { off: number; tone: "good" | "close" | "bad" }[];
  average: number | null;
}
