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
};
export default short;
