import { film } from "../film";
import { paint as lizard } from "./lizard";
import { paint as komodo } from "./komodo";
import { paint as peas } from "./peas";
import { paint as wrinkle } from "./wrinkle";
import { paint as loose } from "./loose";
import { paint as hidden } from "./hidden";
import { paint as jumper } from "./jumper";
import { paint as deck } from "./deck";
import { paint as doubleShot } from "./double";
import { paint as ponds } from "./ponds";
import { paint as clicks } from "./clicks";
import { paint as ychrom } from "./ychrom";
import { paint as worms } from "./worms";
import { paint as chase } from "./chase";
import { paint as snails } from "./snails";
import { paint as sickle } from "./sickle";
import { paint as settle } from "./settle";
import { paint as dice } from "./dice";
import { paint as pots } from "./pots";
import { paint as ending } from "./ending";

export default film({
  shots: [
    { at: "lizard", paint: lizard },
    { at: "komodo", paint: komodo },
    { at: "pod", paint: peas },
    { at: "peawater", paint: wrinkle },
    { at: "loose", paint: loose },
    { at: "enough", paint: hidden },
    { at: "jumper", paint: jumper },
    { at: "deck", paint: deck },
    { at: "double", paint: doubleShot },
    { at: "ponds", paint: ponds },
    { at: "clicks", paint: clicks },
    { at: "ychrom", paint: ychrom },
    { at: "worms", paint: worms },
    { at: "chase", paint: chase },
    { at: "snails", paint: snails },
    { at: "sicklecount", paint: sickle },
    { at: "settle", paint: settle },
    { at: "dice", paint: dice },
    { at: "korea", paint: pots },
    { at: "recap", paint: ending },
  ],
  headings: [],
});
