// The page that film/thumbnails.mjs photographs: one thumbnail at a time, at four pixels to the unit.
import "../styles.css";
import "./film.css";
import { W } from "./kit";
import type { Pen } from "../sims/illustration";
import { tallView, view, type Tongue } from "./thumbnail-kit";

/** One file in thumbs/ for each film. Each paints the whole frame, 960 × 540, or 960 × 720 when `view.tall`. */
const thumbnails = import.meta.glob<{ paint(c: Pen, lang: Tongue): void }>("./thumbs/*.ts", { eager: true });

const DENSITY = 4;

/** Paint one film's thumbnail in the page's language and give back the canvas. `tall` is the 4:3 one. */
async function thumbnail(film: string, tall: boolean) {
  if (tall) tallView();
  const canvas = document.querySelector("canvas")!, lang = document.documentElement.dataset.lang as Tongue;
  canvas.width = W * DENSITY;
  canvas.height = view.height * DENSITY;
  const c = canvas.getContext("2d")!;
  c.scale(DENSITY, DENSITY);
  c.translate(0, -view.top);
  await document.fonts.ready;
  thumbnails[`./thumbs/${film}.ts`].paint(c, lang);
  return canvas;
}

declare global {
  interface Window { thumbnail: typeof thumbnail }
}
window.thumbnail = thumbnail;
