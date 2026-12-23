import { film } from "../film";
import { paint as blindspot } from "./blindspot";
import { paint as retina } from "./retina";
import { paint as origin } from "./origin";
import { paint as doubling } from "./doubling";
import { paint as mistake } from "./mistake";
import { paint as pond } from "./pond";
import { paint as three } from "./three";
import { paint as spiegelman } from "./spiegelman";
import { paint as eye } from "./eye";
import { paint as landscape } from "./landscape";
import { paint as giraffe } from "./giraffe";
import { paint as virus } from "./virus";
import { paint as threshold } from "./threshold";
import { paint as island } from "./island";
import { paint as drift } from "./drift";
import { paint as genes } from "./genes";
import { paint as corn } from "./corn";
import { paint as soup } from "./soup";
import { paint as finale } from "./finale";

export default film({
  shots: [
    { at: "hole", paint: blindspot },
    { at: "cables", paint: retina },
    { at: "title", paint: origin },
    { at: "growth", paint: doubling },
    { at: "mistake", paint: mistake },
    { at: "pond", paint: pond },
    { at: "judge", paint: three },
    { at: "race", paint: spiegelman },
    { at: "patch", paint: eye },
    { at: "map", paint: landscape },
    { at: "giraffe", paint: giraffe },
    { at: "letters", paint: virus },
    { at: "master", paint: threshold },
    { at: "storm", paint: island },
    { at: "drift", paint: drift },
    { at: "who", paint: genes },
    { at: "corn", paint: corn },
    { at: "helpers", paint: soup },
    { at: "finale", paint: finale },
  ],
  headings: [],
});
