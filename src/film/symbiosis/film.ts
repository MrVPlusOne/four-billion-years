import { film } from "../film";
import { paint as tsar } from "./tsar";
import { paint as tsarhim } from "./tsarhim";
import { paint as grave } from "./grave";
import { paint as clues } from "./clues";
import { paint as deaf } from "./deaf";
import { paint as margulis } from "./margulis";
import { paint as merger } from "./merger";
import { paint as swallow } from "./swallow";
import { paint as once } from "./once";
import { paint as giant } from "./giant";
import { paint as battery } from "./battery";
import { paint as moving } from "./moving";
import { paint as address } from "./address";
import { paint as cheater } from "./cheater";
import { paint as mothers } from "./mothers";
import { paint as crowd } from "./crowd";
import { paint as lottery } from "./lottery";
import { paint as corn } from "./corn";
import { paint as leaf } from "./leaf";
import { paint as relic } from "./relic";
import { paint as seaalgae } from "./seaalgae";
import { paint as hatena } from "./hatena";
import { paint as ending } from "./ending";

export default film({
  shots: [
    { at: "forest", paint: tsar },
    { at: "tsarhim", paint: tsarhim },
    { at: "grave", paint: grave },
    { at: "ring", paint: clues },
    { at: "deaf", paint: deaf },
    { at: "margulis", paint: margulis },
    { at: "tentacles", paint: merger },
    { at: "swallow", paint: swallow },
    { at: "once", paint: once },
    { at: "giant", paint: giant },
    { at: "indoors", paint: battery },
    { at: "lost", paint: moving },
    { at: "address", paint: address },
    { at: "yeast", paint: cheater },
    { at: "sperm", paint: mothers },
    { at: "crowd", paint: crowd },
    { at: "lottery", paint: lottery },
    { at: "corn", paint: corn },
    { at: "leaf", paint: leaf },
    { at: "malaria", paint: relic },
    { at: "seaalgae", paint: seaalgae },
    { at: "hatena", paint: hatena },
    { at: "recap", paint: ending },
  ],
  headings: [],
});
