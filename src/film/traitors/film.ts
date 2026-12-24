import { film } from "../film";
import { paint as devil } from "./devil";
import { paint as southern } from "./southern";
import { paint as siblings } from "./siblings";
import { paint as eyelid } from "./eyelid";
import { paint as caps } from "./caps";
import { paint as lifetime } from "./lifetime";
import { paint as neighbours } from "./neighbours";
import { paint as elephant } from "./elephant";
import { paint as peto } from "./peto";
import { paint as whale } from "./whale";
import { paint as dog } from "./dog";
import { paint as virus } from "./virus";
import { paint as bacteria } from "./bacteria";
import { paint as backwards } from "./backwards";
import { paint as placenta } from "./placenta";
import { paint as retro } from "./retro";
import { paint as island } from "./island";
import { paint as testtubes } from "./testtubes";
import { paint as repairs } from "./repairs";
import { paint as ending } from "./ending";

export default film({
  shots: [
    { at: "devil", paint: devil },
    { at: "southern", paint: southern },
    { at: "siblings", paint: siblings },
    { at: "eyelid", paint: eyelid },
    { at: "caps", paint: caps },
    { at: "lifetime", paint: lifetime },
    { at: "neighbours", paint: neighbours },
    { at: "elephant", paint: elephant },
    { at: "peto", paint: peto },
    { at: "whale", paint: whale },
    { at: "olddog", paint: dog },
    { at: "virus", paint: virus },
    { at: "bacteria", paint: bacteria },
    { at: "backwards", paint: backwards },
    { at: "placenta", paint: placenta },
    { at: "retrocopy", paint: retro },
    { at: "island", paint: island },
    { at: "testtubes", paint: testtubes },
    { at: "goodenough", paint: repairs },
    { at: "recap", paint: ending },
  ],
  headings: [],
});
