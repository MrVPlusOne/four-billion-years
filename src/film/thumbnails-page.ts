// The page that film/thumbnails.mjs photographs: one thumbnail at a time, at four pixels to the unit.
import "../styles.css";
import "./film.css";
import { H, W } from "./kit";
import type { Pen } from "../sims/illustration";
import type { Tongue } from "./thumbnail-kit";

/** One file in thumbs/ for each film. Each paints the whole 960 × 540 frame. */
const thumbnails = import.meta.glob<{ paint(c: Pen, lang: Tongue): void }>("./thumbs/*.ts", { eager: true });

const DENSITY = 4;

/** Paint one film's thumbnail in the page's language and give back the canvas. */
async function thumbnail(film: string) {
  const canvas = document.querySelector("canvas")!, lang = document.documentElement.dataset.lang as Tongue;
  canvas.width = W * DENSITY;
  canvas.height = H * DENSITY;
  const c = canvas.getContext("2d")!;
  c.scale(DENSITY, DENSITY);
  await document.fonts.ready;
  thumbnails[`./thumbs/${film}.ts`].paint(c, lang);
  return canvas;
}

declare global {
  interface Window { thumbnail: typeof thumbnail }
}
window.thumbnail = thumbnail;
