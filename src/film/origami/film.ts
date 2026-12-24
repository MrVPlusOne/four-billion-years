import { film } from "../film";
import { paint as scissors } from "./scissors";
import { paint as poses } from "./poses";
import { paint as water } from "./water";
import { paint as pocket } from "./pocket";
import { paint as sickle } from "./sickle";
import { paint as prion } from "./prion";
import { paint as relatives } from "./relatives";
import { paint as recap } from "./recap";
import { paint as snaps } from "./snaps";
import { paint as lattice } from "./lattice";
import { paint as funnel } from "./funnel";
import { paint as manyways } from "./manyways";
import { paint as helpers } from "./helpers";
import { paint as peanut } from "./peanut";
import { paint as measured } from "./measured";
import { paint as charge } from "./charge";
import { paint as race } from "./race";
import { paint as alone } from "./alone";
import { paint as replicator } from "./replicator";
import { paint as caution } from "./caution";
import { paint as notpath } from "./notpath";

export default film({
  shots: [
    { at: "scissors", paint: scissors },
    { at: "anfinsen", paint: snaps },
    { at: "promise", paint: scissors, fade: 0 },
    { at: "joints", paint: poses },
    { at: "oil", paint: water },
    { at: "lattice", paint: lattice },
    { at: "funnel", paint: funnel },
    { at: "swap", paint: water, fade: 0 },
    { at: "manyways", paint: manyways },
    { at: "helpers", paint: helpers },
    { at: "pocket", paint: pocket },
    { at: "peanut", paint: peanut },
    { at: "teatime", paint: pocket, fade: 0 },
    { at: "measured", paint: measured },
    { at: "pass", paint: pocket, fade: 0 },
    { at: "plus", paint: charge },
    { at: "redcell", paint: sickle },
    { at: "race", paint: race },
    { at: "onelong", paint: sickle, fade: 0 },
    { at: "twoshapes", paint: prion },
    { at: "alone", paint: alone },
    { at: "prusiner", paint: prion, fade: 0 },
    { at: "replicator", paint: replicator },
    { at: "guess", paint: relatives },
    { at: "caution", paint: caution },
    { at: "alphafold", paint: relatives, fade: 0 },
    { at: "notpath", paint: notpath },
    { at: "recap", paint: recap },
  ],
  headings: [],
});
