// Four equal pieces per strand let us follow the same material for two
// doublings. Each daughter slot points into the parent or takes fresh light
// material (−1). The dispersed model mixes even the previously light pieces.
const rules = [
  [[0, 1, 2, 3, 4, 5, 6, 7], [-1, -1, -1, -1, -1, -1, -1, -1]],
  [[0, 1, 2, 3, -1, -1, -1, -1], [-1, -1, -1, -1, 4, 5, 6, 7]],
  [[0, -1, 1, -1, -1, 4, -1, 5], [2, -1, 3, -1, -1, 6, -1, 7]],
];

// Idealised positions read separately from Meselson & Stahl (1958),
// Fig. 4 and Results, p. 676. Darkness is not used for comparison.
export const observed = [[1], [0.5], [0, 0.5]];

function molecule(pieces: boolean[], from: number[]) {
  return { pieces, from, fraction: pieces.filter(Boolean).length / pieces.length };
}

export const predictions = rules.map(rule => {
  let copies = [molecule(Array(8).fill(true), [])];
  return observed.map((bands, round) => {
    if (round) {
      copies = copies.flatMap(parent => rule.map(from =>
        molecule(from.map(index => index >= 0 && parent.pieces[index]), from)));
    }
    const positions = new Set(copies.map(copy => copy.fraction));
    const matches = positions.size === bands.length && bands.every(f => positions.has(f));
    const mean = copies.reduce((sum, copy) => sum + copy.fraction, 0) / copies.length;
    return { copies, matches, mean };
  });
});
