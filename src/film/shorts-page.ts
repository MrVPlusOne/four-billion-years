// The page of the Shorts: upright films of 540 × 960 units.
import "../styles.css";
import "./film.css";
import { setLang } from "../i18n";
import { easeInOut } from "../sims/lib";
import { discard, shelve, wash } from "./kit";
import { captions } from "./shorts/captions";
import { readySeries } from "./shorts/series";
import type { Short } from "./shorts/short";
import { TH, tallWords, TW } from "./shorts/tall";
import { SHAPES, type Shape } from "./shorts/cover";
import { clock, type Timeline } from "./timeline";
import type { Pen } from "../sims/illustration";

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
  document.documentElement.dataset.lang = timeline.lang;
  setLang(timeline.lang);
  const { default: short } = await shorts[`./shorts/${timeline.film}/film.ts`]();
  const { moments, second } = clock(timeline);
  const words = captions(timeline, short.captions);
  const shots = short.shots.map(shot => ({ ...shot, from: second(shot.at), fade: shot.fade ?? .32 }));
  await Promise.all([document.fonts.ready, readySeries()]);
  const c = sheet(devicePixelRatio);
  const picture = (t: number) => {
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
  };
  return {
    shots: shots.map(s => s.from),
    async frame(t: number) {
      picture(t);
      words(c, t);
    },
    covers: short.covers?.length ?? 0,
    /** One of the Short's covers, `tall` times as high as it is wide. */
    cover(i: number, tall: number) {
      const { at, middle, zh, y, size } = short.covers![i], wide = tall < .7;
      const ink = { ink: "#fff4d8", edge: wash("#040c17", .6) };
      picture(second(at));
      if (!wide) zh.forEach((line, n) => tallWords(c, [line], y + n * size * 1.14, { size, x: TW / 2, ...ink }));
      const out = document.createElement("canvas"), d = devicePixelRatio, o = out.getContext("2d")!;
      // A wide one shows a square of the picture, with the words beside it.
      const width = wide ? TW / tall : TW, high = TW * (wide ? 1 : tall), left = width - TW;
      out.width = Math.round(width * d);
      out.height = Math.round(high * d);
      o.scale(d, d);
      o.drawImage(c.canvas, 0, Math.min(TH - high, Math.max(0, middle - high / 2)) * d, TW * d, high * d, left, 0, TW, high);
      if (wide) {
        const shade = o.createLinearGradient(left, 0, left + .3 * TW, 0);
        shade.addColorStop(0, "#07121c");
        shade.addColorStop(1, wash("#07121c", 0));
        o.fillStyle = shade;
        o.fillRect(0, 0, width, high);
        zh.forEach((line, n) => tallWords(o, [line], 262 + 134 * n, { size: 116, x: 232, ...ink }));
      }
      return out.toDataURL("image/jpeg", .93);
    },
  };
}

const covers = import.meta.glob<{ paint(c: Pen, shape: Shape): void; ready?(): Promise<void> }>("./shorts/covers/*.ts", { eager: true });

/** Paint a cover in one of its shapes, at four pixels to the unit, as a JPEG address. */
async function cover(name: string, shape: Shape, tongue: "zh" | "en") {
  document.documentElement.dataset.density = "4";
  document.documentElement.dataset.lang = tongue;
  setLang(tongue);
  await Promise.all([document.fonts.ready, covers[`./shorts/covers/${name}.ts`].ready?.()]);
  const canvas = document.createElement("canvas"), [w, h] = SHAPES[shape];
  canvas.width = 4 * w;
  canvas.height = 4 * h;
  const c = canvas.getContext("2d")!;
  c.scale(4, 4);
  c.lineCap = c.lineJoin = "round";
  covers[`./shorts/covers/${name}.ts`].paint(c, shape);
  return canvas.toDataURL("image/jpeg", .93);
}

(window as unknown as { film: unknown }).film = { load, cover };
