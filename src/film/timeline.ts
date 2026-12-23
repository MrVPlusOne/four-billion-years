import type { Moment, Moments } from "./film";

/** What film/build.py writes: when each line is spoken, on the film's one clock. */
export interface Timeline {
  /** The folder its script lies in. */
  film: string;
  episode: number;
  lang: "zh" | "en";
  seconds: number;
  cues: Cue[];
}

export interface Cue {
  id: string;
  kind: "line" | "question" | "card";
  /** The film second at which this cue takes the screen. */
  start: number;
  end: number;
  /** When the voice starts and stops, on the film's clock. Absent on a silent card. */
  voice?: [start: number, end: number];
  text?: string;
  /** The line as the script now has it, when an earlier wording was recorded. */
  script?: string;
  /** Sentences with no recording yet: shown as words on the picture, from one second to another. */
  unspoken?: [start: number, end: number, words: string];
  /** Characters of `text` spoken by a film second, as pairs to interpolate. */
  spoken?: [offset: number, second: number][];
  /** A question's pause for thought. Its answer lights up when that ends. */
  think?: [start: number, end: number];
  /** When its choices come in. */
  asked?: number;
  /** The question in a few words, over the choices. */
  ask?: string;
  /** The article's bet it comes from, when that has another name. */
  bet?: string;
  /** Choices written for the film, and which of them is right, instead of the article's. */
  options?: string[];
  answer?: number;
}

/** The film second at which `phrase` begins to be spoken in a cue. */
export function when(cue: Cue, phrase: string): number {
  let at = cue.text!.indexOf(phrase);
  // Recorded in other words: the same distance into the line.
  if (at < 0 && cue.script?.includes(phrase)) at = cue.script.indexOf(phrase) / cue.script.length * cue.text!.length;
  if (at < 0) throw new Error(`“${phrase}” is not spoken in ${cue.id}`);
  return spokenAt(cue, at);
}

export function spokenAt(cue: Cue, offset: number): number {
  const s = cue.spoken!;
  const i = Math.max(1, s.findIndex(([o]) => o >= offset));
  const [a, ta] = s[i - 1], [b, tb] = s[i];
  // A sentence after a rest begins when it is spoken, not when the one before it ends.
  if (b === offset && s[i + 1]?.[0] === offset && s[i + 1][1] - tb > .7) return s[i + 1][1];
  return ta + (tb - ta) * Math.max(0, Math.min(1, (offset - a) / Math.max(1, b - a)));
}

/** The film's clock, asked by what is being said. */
export function clock(timeline: Timeline) {
  const cue = (id: string) => {
    const found = timeline.cues.find(c => c.id === id);
    if (!found) throw new Error(`No cue called ${id}`);
    return found;
  };
  const moments: Moments = Object.assign(
    (id: string, zh?: string, english?: string) => zh === undefined ? cue(id).start : when(cue(id), timeline.lang === "en" ? english! : zh),
    { end: (id: string) => cue(id).voice?.[1] ?? cue(id).end });
  const second = (at: Moment) => typeof at === "string" ? moments(at) : typeof at === "function" ? at(moments) : moments(...at);
  return { moments, second };
}
