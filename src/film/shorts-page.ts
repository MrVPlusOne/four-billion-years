// The page of the Shorts: upright films of 540 × 960 units.
import "../styles.css";
import "./film.css";
import { setLang } from "../i18n";
import { easeInOut } from "../sims/lib";
import { discard, shelve } from "./kit";
import { captions } from "./shorts/captions";
import { readySeries } from "./shorts/series";
import type { Short } from "./shorts/short";
import { TH, TW } from "./shorts/tall";
import { clock, type Timeline } from "./timeline";

const shorts = import.meta.glob<{ default: Short }>("./shorts/*/film.ts");

function sheet(density: number) {
  const canvas = document.querySelector("canvas")!;
  canvas.width = TW * density;
  canvas.height = TH * density;
  const c = canvas.getContext("2d")!;
  c.scale(density, density);
  return c;
}

/** Prepare a Short. `frame(t)` then shows it at any second. */
async function load(timeline: Timeline) {
  document.documentElement.dataset.density = "4";
  setLang(timeline.lang);
  const { default: short } = await shorts[`./shorts/${timeline.film}/film.ts`]();
  const { moments, second } = clock(timeline);
  const words = captions(timeline, short.captions);
  const shots = short.shots.map(shot => ({ ...shot, from: second(shot.at), fade: shot.fade ?? .32 }));
  await Promise.all([document.fonts.ready, readySeries()]);
  const c = sheet(devicePixelRatio);
  return {
    shots: shots.map(s => s.from),
    async frame(t: number) {
      shots.forEach(({ from, fade, paint }, i) => {
        const next = shots[i + 1];
        // A shot stays under the next one until that has covered it.
        if (i && t < from || next && t >= next.from + next.fade) return void discard(`shot ${i}`);
        c.save();
        c.globalAlpha = i && fade ? easeInOut((t - from) / fade) : 1;
        c.lineCap = c.lineJoin = "round";
        shelve(`shot ${i}`);
        paint(c, t, moments);
        c.restore();
      });
      words(c, t);
    },
  };
}

(window as unknown as { film: unknown }).film = { load };
