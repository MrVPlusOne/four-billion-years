// One abstract target among equally likely sites. A search ends on arrival.
export const SITES = 30;
export const TARGET = 24;
export const SEARCHES = 64;

/** Keep the draws so a replay, or switching rules, never resamples a search. */
export function sampleSearches(draw = Math.random) {
  const random = Array.from({ length: SEARCHES }, () => {
    const path: number[] = [];
    do {
      path.push(Math.floor(draw() * SITES));
    } while (path[path.length - 1] !== TARGET);
    return path;
  });
  // Among unseen sites each is equally likely to come up next. Their order
  // of first appearance gives a paired comparison without replacement.
  return { random, fresh: random.map(path => [...new Set(path)]) };
}
