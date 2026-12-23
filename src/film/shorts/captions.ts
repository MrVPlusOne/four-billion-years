// The words of a Short on its picture, a few at a time: most people meet it with the sound off.
import type { Pen } from "../../sims/illustration";
import { clamp, ease, faded, wash } from "../kit";
import { spokenAt, type Timeline } from "../timeline";
import { tallWords } from "./tall";

interface Caption { from: number; to: number; lines: string[]; y: number }

/** Longest line, in letters, that fits beside YouTube's buttons. */
const LINE = 24;
const Y = 684;

/** Break a sentence into pieces of at most two short lines, at commas where it can. */
function pieces(text: string): [offset: number, words: string][] {
  const out: [number, string][] = [];
  for (const { 0: sentence, index } of text.matchAll(/[^.?!]+[.?!]+\s*/g)) {
    let from = index, now = "";
    for (const part of sentence.split(/(?<=, )|(?=until )/)) {
      for (const word of part.length > 2 * LINE ? part.match(/\S+\s*/g)! : [part]) {
        if (now && (now + word).trimEnd().length > (part.length > 2 * LINE ? 1.7 : 1.3) * LINE) {
          out.push([from, now.trim()]);
          from += now.length;
          now = "";
        }
        now += word;
      }
    }
    out.push([from, now.trim()]);
  }
  return out;
}

function lines(words: string): string[] {
  if (words.length <= LINE) return [words];
  const all = words.split(" ");
  const cuts = all.slice(1).map((_, i) => [all.slice(0, i + 1).join(" "), all.slice(i + 1).join(" ")]);
  return cuts.reduce((a, b) => Math.max(...b.map(s => s.length)) < Math.max(...a.map(s => s.length)) ? b : a);
}

/** Captions for a timeline. `heights` moves a line's words out of the way of its picture. */
export function captions(timeline: Timeline, heights: Record<string, number> = {}) {
  const all: Caption[] = timeline.cues.filter(cue => cue.voice).flatMap(cue => {
    const parts = pieces(cue.text!), end = cue.voice![1];
    return parts.map(([at, words], i) => ({
      from: spokenAt(cue, at) - .06,
      to: Math.min(i + 1 < parts.length ? spokenAt(cue, parts[i + 1][0]) - .06 : end + .5, spokenAt(cue, at + words.length) + .7),
      lines: lines(words), y: heights[cue.id] ?? Y,
    }));
  });
  return (c: Pen, t: number) => {
    const now = all.find(p => p.from <= t && t < p.to);
    if (!now) return;
    faded(c, ease(t, now.from, .1) * clamp((now.to - t) / .12), () =>
      tallWords(c, now.lines, now.y - (now.lines.length - 1) * 20, { size: 35, x: 246, ink: "#fffaf0", edge: wash("#040c17", .72) }));
  };
}
