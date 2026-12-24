import type { Short } from "../short";
import { series } from "../series";
import { breath, cell, emblem } from "./cell";
import { father } from "./father";
import { ancestors } from "./line";

const short: Short = {
  shots: [
    { at: "on", paint: cell },
    { at: ["mother", "所以", "So yours came"], fade: .7, paint: ancestors },
    { at: "father", fade: .7, paint: father },
    { at: "breath", fade: .7, paint: breath },
    { at: "series", fade: .5, paint: (c, t, m) => series(c, t - m("series"), 3, emblem) },
  ],
  // The thread ends where the words usually stand.
  captions: { mother: 748, back: 748 },
};
export default short;
