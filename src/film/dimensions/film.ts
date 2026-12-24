import { film } from "../film";
import { paint as ant } from "./ant";
import { paint as danger } from "./danger";
import { paint as beetle } from "./beetle";
import { paint as griffin } from "./griffin";
import { paint as birds } from "./birds";
import { paint as lung } from "./lung";
import { paint as blood } from "./blood";
import { paint as cornea } from "./cornea";
import { paint as sprout } from "./sprout";
import { paint as heat } from "./heat";
import { paint as hearts } from "./hearts";
import { paint as small } from "./small";
import { paint as ears } from "./ears";
import { paint as sugar } from "./sugar";
import { paint as steady } from "./steady";
import { paint as boy } from "./boy";
import { paint as typetwo } from "./typetwo";
import { paint as drip } from "./drip";
import { paint as meal } from "./meal";
import { paint as ending } from "./ending";

export default film({
  shots: [
    { at: "ant", paint: ant },
    { at: "danger", paint: danger },
    { at: "beetle", paint: beetle },
    { at: "griffin", paint: griffin },
    { at: "birds", paint: birds },
    { at: "lung", paint: lung },
    { at: "slowblood", paint: blood },
    { at: "cornea", paint: cornea },
    { at: "sprout", paint: sprout },
    { at: "elephantburn", paint: heat },
    { at: "heartbeats", paint: hearts },
    { at: "hummingbird", paint: small },
    { at: "ears", paint: ears },
    { at: "spoon", paint: sugar },
    { at: "steady", paint: steady },
    { at: "boy", paint: boy },
    { at: "typetwo", paint: typetwo },
    { at: "drip", paint: drip },
    { at: "onemeal", paint: meal },
    { at: "recap", paint: ending },
  ],
  headings: [],
});
