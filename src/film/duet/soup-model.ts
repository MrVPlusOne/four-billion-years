// A small simulation with the lecture's five-place strips and three
// instructions. The thousand trials in the distance are the published
// result (Agüera y Arcas et al., fig. 5), independent of this illustration.
import { BACK, COPY, STEP } from "../../sims/byte-soup";
import { seeded } from "../../sims/random";

export const size = 256;

// Run a joined pair in place. A write can change a later instruction.
// Limit even a loop that never advances either head.
function execute(left: string, right: string) {
  const tape = (left + right).split("");
  let head = 0;
  for (let pc = 0, tick = 0; tick < 64 && pc < 10 && head < 5; pc++, tick++) {
    const op = Number(tape[pc]);
    if (op === COPY) tape[5 + head] = tape[head];
    if (op === STEP) head++;
    if (op === BACK) pc = -1;
  }
  return tape.slice(5).join("");
}

function replay() {
  const random = seeded(112);
  // As in the larger experiment, most marks do nothing. Here each
  // instruction has one chance in 36, the three inert marks share the rest.
  const draw = () => {
    const n = Math.floor(36 * random());
    return n < 3 ? [COPY, STEP, BACK][n] : [2, 4, 5][n % 3];
  };
  const strips = Array.from({ length: size }, () => Array.from({ length: 5 }, draw).join(""));
  const history = [strips.slice()];
  const order = strips.map((_, i) => i);
  let pair!: { round: number; a: number; b: number; result: string };
  for (let round = 0; round < 94; round++) {
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let i = 0; i < size; i += 2) {
      const a = order[i], b = order[i + 1];
      // A draw in which the triangle writes one mark, the circle
      // advances the heads and the rest of the run does nothing.
      strips[b] = execute(strips[a], strips[b]);
      if (round === 8 && i === 252) pair = { round, a, b, result: strips[b] };
    }
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < 5; j++) {
        if (random() < .00024) strips[i] = strips[i].slice(0, j) + draw() + strips[i].slice(j + 1);
      }
    }
    history.push(strips.slice());
  }
  return { history, pair };
}

export function experiment() {
  const { history, pair } = replay();
  const pattern = history.at(-1)![0];
  const first = history.findIndex(row => row.includes(pattern));
  const neighbour = history[first + 1].findIndex((s, i) => s === pattern && history[first][i] !== pattern);
  // Collect identical strips in the middle as in a pictogram. Only
  // exchange places when necessary. The pairing itself is never spatial.
  const slots = history[0].map((_, i) => i);
  const display = history.map((row, round) => {
    // Place the first recipient beside the original before the close-up.
    if (round === first) [slots[1], slots[neighbour]] = [slots[neighbour], slots[1]];
    const n = row.filter(s => s === pattern).length;
    let outside = n;
    for (let i = 0; i < n; i++) {
      if (row[slots[i]] === pattern) continue;
      while (row[slots[outside]] !== pattern) outside++;
      [slots[i], slots[outside]] = [slots[outside], slots[i]];
    }
    return slots.map(i => row[i]);
  });
  return { display, pattern, pair, first };
}
