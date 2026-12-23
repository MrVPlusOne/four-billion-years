import type { Short } from "../short";
import { series } from "../series";
import { contest, emblem } from "./contest";
import { sheet } from "./sheet";

const short: Short = {
  shots: [
    { at: "tear", paint: sheet },
    { at: "inside", fade: .5, paint: contest },
    { at: "series", fade: .5, paint: (c, t, m) => series(c, t - m("series"), 2, emblem) },
  ],
  covers: [{ at: m => m("tear") + .9, middle: 440, zh: ["它最怕", "有边"], y: 432, size: 92 }],
};
export default short;
