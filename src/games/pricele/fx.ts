/**
 * Approximate US dollars per 1 unit of each currency, used to put every
 * country's sale prices on one USD scale. Rough recent averages: good enough
 * for $100k-wide tiers. Update occasionally. A listing can also carry its own
 * `priceUsd` (converted at the sale date), which then wins.
 */
export const USD_PER: Record<string, number> = {
  USD: 1,
  GBP: 1.27,
  EUR: 1.08,
  SGD: 0.75,
  JPY: 0.0067,
  AED: 0.2723, // pegged
  AUD: 0.65,
  TWD: 0.031,
  CAD: 0.72,
  NZD: 0.59,
  HKD: 0.128, // pegged
};
