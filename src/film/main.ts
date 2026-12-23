import "../styles.css";
import "../lecture.css";
import "./film.css";
import { loadEpisode } from "../load";
import { setLang } from "../i18n";
import { BET_ORDER } from "../content/bet-order";
import type { Lesson } from "../content/lecture/lesson";
import type { Film, Moment, Moments } from "./film";
import { stage, type Beat } from "./stage";
import { when, type Timeline } from "./timeline";

const lessons = import.meta.glob<{ default: Lesson }>("../content/lecture/episode-*.ts");
const films = import.meta.glob<{ default: Film }>("./*/film.ts");

/** Prepare a film. `frame(t)` then shows it at any second. */
async function load(timeline: Timeline) {
  document.documentElement.dataset.density = "4";
  setLang(timeline.lang);
  const en = timeline.lang === "en";
  const ep = await loadEpisode(timeline.episode);
  const { default: lesson } = await lessons[`../content/lecture/episode-${timeline.episode}.ts`]();
  // The figures live in the article. Keep it off screen and lend them out.
  const article = document.createElement("main");
  article.className = "episode wings";
  article.innerHTML = [ep.opening, ...ep.acts, ep.ending].map(a => `<section class="act">${a.html}</section>`).join("");
  document.body.append(article);
  for (const bet of article.querySelectorAll<HTMLElement>(".bet")) {
    bet.classList.add("revealed");
    bet.querySelector<HTMLElement>(".bet-reveal")!.hidden = false;
    const options = bet.querySelector(".bet-opts")!;
    for (const i of BET_ORDER[`${ep.number}.${bet.dataset.bet}`] ?? []) options.append(options.querySelector(`[data-i="${i}"]`)!);
  }
  const root = document.getElementById("film")!;
  root.dataset.episode = String(ep.number);
  root.innerHTML = `<div class="world"></div><h1 class="title"></h1>`;

  const cue = (id: string) => {
    const found = timeline.cues.find(c => c.id === id);
    if (!found) throw new Error(`No cue called ${id}`);
    return found;
  };
  const moments: Moments = Object.assign(
    (id: string, zh?: string, english?: string) => zh === undefined ? cue(id).start : when(cue(id), en ? english! : zh),
    { end: (id: string) => cue(id).voice?.[1] ?? cue(id).end });
  const second = (at: Moment) => typeof at === "string" ? moments(at) : typeof at === "function" ? at(moments) : moments(...at);
  const cueAt = (t: number) => timeline.cues.filter(c => c.start <= t + .001).pop()!;

  const { default: film } = await films[`./${lesson.key}/film.ts`]();
  const beats: Beat[] = film.shots.map((shot, i) => {
    const at = second(shot.at);
    return { at, cue: cueAt(at), picture: shot.picture ?? `shot ${i}`, focus: shot.focus ?? "", shot };
  });
  // A lecture figure needs to know which line is being spoken over it.
  const spoken = beats.flatMap((b, i) => {
    const until = beats[i + 1]?.at ?? Infinity;
    return b.picture.startsWith("shot ") ? [b] : [b, ...timeline.cues.filter(c => c.start > b.at + .01 && c.start < until - .01)
      .map(c => ({ ...b, at: c.start, cue: c }))];
  });
  const headings = film.headings.map(([at, zh, english]): [number, string] => [second(at), en ? english : zh]);
  for (const { unspoken } of timeline.cues) {
    if (!unspoken) continue;
    const [from, to, words] = unspoken, sentences = (words.match(/[^.。?？!！]+[.。?？!！]*/g) ?? [words]).map(x => x.trim());
    const all = sentences.reduce((n, x) => n + x.length, 0);
    let read = 0;
    for (const x of sentences) {
      headings.push([from + (to - from) * read / all, x]);
      read += x.length;
    }
    headings.push([to, ""]);
  }
  headings.sort((a, b) => a[0] - b[0]);
  for (const [what, times] of [["Shots", beats.map(b => b.at)], ["Headings", headings.map(([at]) => at)]] as const) {
    times.forEach((at, i) => { if (i && at < times[i - 1]) throw new Error(`${what} out of order at ${at.toFixed(2)} s (number ${i})`); });
  }
  const film$ = stage(root, article, lesson, timeline, spoken, headings, moments);
  await document.fonts.ready;
  return { frame: film$.show, shots: beats.map(b => b.at) };
}

declare global {
  interface Window { film: { load: typeof load } }
}
window.film = { load };
