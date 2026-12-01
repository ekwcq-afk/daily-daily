export interface Quote {
  id: string;
  text: string;
  isReal: boolean;
  attribution: string;
  sourceUrl: string;
  [k: string]: unknown;
}

export interface WhoSaidItView {
  total: number;
  quotes: {
    text: string;
    /** Present once the player has answered this quote. */
    reveal?: { guessedReal: boolean; correct: boolean; isReal: boolean; attribution: string; sourceUrl: string };
  }[];
}
