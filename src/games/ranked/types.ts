export interface RankedItem {
  id: string;
  /** e.g. "Sort by population, biggest first" */
  prompt: string;
  /** "people", "m", "km²", "year"… */
  unit: string;
  /** true = smallest/oldest first */
  asc?: boolean;
  items: { name: string; value: number; source?: string }[];
  [k: string]: unknown;
}

/** A guess is the order the player chose, as indexes into `view.names`. */
export type RankedGuess = number[];

export interface RankedView {
  prompt: string;
  /** The five names, in a fixed shuffled order. Guesses refer to these indexes. */
  names: string[];
  maxTries: number;
  /** Each attempt: the order tried and which positions were right. */
  attempts: { order: number[]; correct: boolean[] }[];
  /** Once finished: the right order with values and sources. */
  answer: { name: string; value: string; source: string | null }[] | null;
}
