// Illustrative strengths in hundredths, not measured voltages. A beat is one
// independent encounter. Only the two synaptic strengths carry over.
export type Bell = 0 | 1;
export type Weights = readonly [number, number];
export const BELLS: readonly Bell[] = [0, 1, 1, 0, 0, 1, 1, 0];
export const START: Weights = [20, 20];
export const THRESHOLD = 100;
export const CEILING = 120;
const GAIN = 22;

export function doors(strength: number) {
  return 1 + Math.ceil((strength - START[0]) / GAIN);
}

/** The two sites share the voltage rise, but only one can have a bound signal.
 * Food starts at the ceiling. Each trial leaves its input snapshot untouched. */
export function encounter(before: Weights, bell: Bell | null, food: boolean) {
  const received = (bell === null ? 0 : before[bell]) + (food ? CEILING : 0);
  const fires = received >= THRESHOLD;
  const calcium = fires ? bell : null;
  const after: [number, number] = [...before];
  if (calcium !== null) after[calcium] = Math.min(CEILING, before[calcium] + GAIN);
  return { before, bell, food, received, fires, calcium, after };
}

export type Trial = ReturnType<typeof encounter>;
