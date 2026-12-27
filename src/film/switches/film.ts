import { film } from "../film";
import { paint as school } from "./school";
import { paint as nucleus } from "./nucleus";
import { paint as lunch } from "./lunch";
import { paint as cinema } from "./cinema";
import { paint as memory } from "./memory";
import { paint as mountain } from "./mountain";
import { paint as colony } from "./colony";
import { paint as luck } from "./luck";
import { paint as sleepers } from "./sleepers";
import { paint as mother } from "./mother";
import { paint as power } from "./power";

export default film({
  shots: [
    { at: "report", paint: school },
    { at: ["tadpole", "这只蝌蚪", "Inside this tadpole"], paint: nucleus, fade: .9 },
    { at: "lunch", paint: lunch },
    { at: ["cinema", "一九五八年", "In the summer"], paint: cinema, fade: .8 },
    { at: "pen", paint: memory },
    { at: "slope", paint: mountain },
    { at: "colony", paint: colony },
    { at: "fifty", paint: school, fade: .9 },
    { at: "dice", paint: luck },
    { at: "survivors", paint: sleepers },
    { at: "moved", paint: mother, fade: .9 },
    { at: "finale", paint: power },
  ],
  headings: [],
});
