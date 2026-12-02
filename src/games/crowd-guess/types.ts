export interface CrowdGuessItem {
  id: string;
  question: string;
  /** The true percentage, 0–100 */
  answer: number;
  /** e.g. "Pew Research Center" */
  source: string;
  year?: number;
  url?: string;
  /** Set true once a person has checked the number against the source. */
  checked?: boolean;
  [k: string]: unknown;
}

export interface CrowdGuessView {
  question: string;
  /** Once guessed: */
  guess: number | null;
  answer: { value: number; off: number; source: string; year: number | null; url: string | null } | null;
}
