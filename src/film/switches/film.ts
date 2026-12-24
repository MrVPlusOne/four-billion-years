import { film } from "../film";
import { paint as nucleus } from "./nucleus";
import { paint as lunch } from "./lunch";
import { paint as memory } from "./memory";
import { paint as mountain } from "./mountain";
import { paint as luck } from "./luck";
import { paint as sleepers } from "./sleepers";
import { paint as recap } from "./recap";
import { paint as brush } from "./brush";
import { paint as messenger } from "./messenger";
import { paint as loop } from "./loop";
import { paint as jumpers } from "./jumpers";
import { paint as colony } from "./colony";
import { paint as timing } from "./timing";
import { paint as average } from "./average";
import { paint as again } from "./again";

export default film({
  shots: [
    { at: "tadpole", paint: nucleus },
    { at: "brush", paint: brush },
    { at: "samebook", paint: nucleus },
    { at: "lunch", paint: lunch },
    { at: "messenger", paint: messenger },
    { at: "verdict", paint: lunch },
    { at: "pen", paint: memory },
    { at: "loop", paint: loop },
    { at: "packing", paint: memory },
    { at: "jumpers", paint: jumpers },
    { at: "slope", paint: mountain },
    { at: "colony", paint: colony },
    { at: "fifty", paint: mountain },
    { at: "lean", paint: timing },
    { at: "twins", paint: luck },
    { at: "average", paint: average },
    { at: "survivors", paint: sleepers },
    { at: "again", paint: again },
    { at: "insurance", paint: sleepers },
    { at: "recap", paint: recap },
  ],
  headings: [],
});
