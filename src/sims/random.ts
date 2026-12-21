/** A repeatable stream for a model run. Start with a positive seed. */
export function seeded(seed: number) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}
