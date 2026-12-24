import { film } from "../film";
import { paint as online } from "./online";
import { paint as borrow } from "./borrow";
import { paint as note } from "./note";
import { paint as spike } from "./spike";
import { paint as thirty } from "./thirty";
import { paint as gone } from "./gone";
import { paint as wanted } from "./wanted";
import { paint as scissors } from "./scissors";
import { paint as search } from "./search";
import { paint as mend } from "./mend";
import { paint as therapy } from "./therapy";
import { paint as evenly } from "./evenly";
import { paint as patients } from "./patients";
import { paint as plate } from "./plate";
import { paint as nosteps } from "./nosteps";
import { paint as signal } from "./signal";
import { paint as stopping } from "./stopping";
import { paint as everyday } from "./everyday";
import { paint as milk } from "./milk";
import { paint as line } from "./line";

export default film({
  shots: [
    { at: "online", paint: online },
    { at: "borrow", paint: borrow },
    { at: "slip", paint: note },
    { at: "spike", paint: spike },
    { at: "thirty", paint: thirty },
    { at: "howlong", paint: gone },
    { at: "wanted", paint: wanted },
    { at: "casnine", paint: scissors },
    { at: "search", paint: search },
    { at: "mend", paint: mend },
    { at: "firsttherapy", paint: therapy },
    { at: "evenly", paint: evenly },
    { at: "twentynine", paint: patients },
    { at: "plate", paint: plate },
    { at: "nosteps", paint: nosteps },
    { at: "twominutes", paint: signal },
    { at: "stopping", paint: stopping },
    { at: "handgel", paint: everyday },
    { at: "milk", paint: milk },
    { at: "recap", paint: line },
  ],
  headings: [],
});
