import { film } from "../film";
import { paint as brow } from "./brow";
import { paint as gate } from "./gate";
import { paint as scissors } from "./scissors";
import { paint as poses } from "./poses";
import { paint as water } from "./water";
import { paint as pocket } from "./pocket";
import { paint as sickle } from "./sickle";
import { paint as prion } from "./prion";
import { paint as relatives } from "./relatives";
import { library } from "./library";
import { paint as funnel } from "./funnel";
import { paint as alone } from "./alone";

export default film({
  shots: [
    { at: "brow", paint: brow },
    { at: "scissors", paint: scissors, fade: 1 },
    { at: "joints", paint: poses },
    { at: "oil", paint: water },
    { at: "funnel", paint: funnel },
    { at: "swap", paint: water, fade: 0 },
    { at: "pocket", paint: pocket },
    { at: "redcell", paint: sickle },
    { at: "twoshapes", paint: prion },
    { at: "alone", paint: alone },
    { at: "prusiner", paint: prion, fade: 0 },
    { at: "guess", paint: relatives },
    { at: "salt", paint: brow, fade: 1.2 },
    { at: "onegone", paint: gate, fade: 1 },
    { at: "breath", paint: brow, fade: 1 },
    { at: "finale", paint: library, fade: 1 },
  ],
  headings: [],
});
