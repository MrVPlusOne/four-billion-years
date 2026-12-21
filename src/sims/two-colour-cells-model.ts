// A teaching model, not measured fluorescence. At fixed size the two
// reporters are independent Poisson processes, each with mean 12 × size.
export const COUNT = 96;
const MEAN = 12;

export interface Reading {
  cyan: number;
  yellow: number;
  size: number;
}

/** Keep the same arrivals for both size treatments. Only the yellow row
 * indices change on a shuffle, so every original pair remains available. */
export function sample(seed: number) {
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) + 0.5) / 4294967296;
  const arrivals = () => {
    const times: number[] = [];
    let t = 0;
    while ((t -= Math.log(random())) < MEAN * 1.72) times.push(t);
    return times;
  };
  const equal: Reading[] = [], varied: Reading[] = [];
  const trail = [{ cyan: 0, yellow: 0 }];
  let peak = 0;
  for (let i = 0; i < COUNT; i++) {
    const size = 0.28 + 1.44 * random();
    const cyan = arrivals(), yellow = arrivals();
    // Changing the rate stretches the same event clock for the same
    // observation period. It does not give either reporter a fresh roll.
    for (const group of [equal, varied]) {
      const s = group === equal ? 1 : size;
      const a = cyan.filter(t => t < MEAN * s).length;
      const b = yellow.filter(t => t < MEAN * s).length;
      group.push({ cyan: a, yellow: b, size: s });
      peak = Math.max(peak, a, b);
    }
    if (i !== 0) continue;
    // The worked example records event order, not equal intervals of time.
    let a = 0, b = 0;
    while (a + b < equal[0].cyan + equal[0].yellow) {
      if (b === equal[0].yellow || cyan[a] < yellow[b]) a++;
      else b++;
      trail.push({ cyan: a, yellow: b });
    }
  }

  function shuffle() {
    const order = equal.map((_, i) => i);
    for (let i = COUNT - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  return { equal, varied, trail, shuffle, limit: 5 * Math.ceil((peak + 1) / 5) };
}
