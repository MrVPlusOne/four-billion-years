import { film } from "../film";
import { paint as rabbit } from "./rabbit";
import { paint as clay } from "./clay";
import { paint as machines } from "./machines";
import { paint as keys } from "./keys";
import { paint as cutpaste } from "./cutpaste";
import { paint as yshape } from "./yshape";
import { paint as basel } from "./basel";
import { paint as race } from "./race";
import { paint as evolution } from "./evolution";
import { paint as errors } from "./errors";
import { paint as exam } from "./exam";
import { paint as memory } from "./memory";
import { paint as nerve } from "./nerve";
import { paint as frogleg } from "./frogleg";
import { paint as middle } from "./middle";
import { paint as oneway } from "./oneway";
import { paint as squid } from "./squid";
import { paint as stripped } from "./stripped";
import { paint as wiring } from "./wiring";
import { paint as dog } from "./dog";
import { paint as doors } from "./doors";
import { paint as traces } from "./traces";
import { paint as ending } from "./ending";

export default film({
  shots: [
    { at: "rabbit", paint: rabbit },
    { at: "clay", paint: clay },
    { at: "twomachines", paint: machines },
    { at: "repertoire", paint: keys },
    { at: "cutpaste", paint: cutpaste },
    { at: "yshape", paint: yshape },
    { at: "basel", paint: basel },
    { at: "tighter", paint: race },
    { at: "evolution", paint: evolution },
    { at: "toomany", paint: errors },
    { at: "exam", paint: exam },
    { at: "fluold", paint: memory },
    { at: "speed", paint: nerve },
    { at: "frogleg", paint: frogleg },
    { at: "middle", paint: middle },
    { at: "oneway", paint: oneway },
    { at: "squid", paint: squid },
    { at: "stripped", paint: stripped },
    { at: "wiring", paint: wiring },
    { at: "dog", paint: dog },
    { at: "doors", paint: doors },
    { at: "local", paint: traces },
    { at: "recap", paint: ending },
  ],
  headings: [],
});
