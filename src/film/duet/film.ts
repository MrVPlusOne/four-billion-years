import { film } from "../film";
import { paint as ice } from "./ice";
import { paint as watch } from "./watch";
import { paint as drawers } from "./drawers";
import { paint as kit } from "./kit";
import { paint as river } from "./river";
import { paint as factory } from "./factory";
import { paint as tracing } from "./tracing";
import { paint as bird } from "./bird";
import { paint as flybrain } from "./flybrain";
import { paint as couple } from "./couple";
import { paint as gate } from "./gate";
import { paint as wans } from "./wans";
import { paint as dock } from "./dock";
import { paint as soup } from "./soup";
import { paint as trick } from "./trick";
import { paint as parasite } from "./parasite";
import { paint as birds } from "./birds";
import { paint as cable } from "./cable";
import { paint as islands } from "./islands";
import { paint as supper } from "./supper";
import { paint as late } from "./late";
import { paint as far } from "./far";
import { paint as biosphere } from "./biosphere";
import { paint as ruler } from "./ruler";
import { paint as demon } from "./demon";
import { paint as laststar } from "./laststar";
import { paint as singer } from "./singer";
import { paint as baby } from "./baby";
import { paint as wishes } from "./wishes";
import { paint as eye } from "./eye";

export default film({
  shots: [
    { at: "permafrost", paint: ice },
    { at: "thingorevent", paint: watch },
    { at: "drawers", paint: drawers },
    { at: "cellkit", paint: kit },
    { at: "firstsong", paint: river },
    { at: "factory", paint: factory },
    { at: "tracing", paint: tracing },
    { at: "numbers", paint: bird },
    { at: "flybrain", paint: flybrain },
    { at: "couple", paint: couple },
    { at: "transporter", paint: gate },
    { at: "linwan", paint: wans },
    { at: "harbor", paint: dock },
    { at: "gibberish", paint: soup },
    { at: "souptrick", paint: trick },
    { at: "tierra", paint: parasite },
    { at: "birds", paint: birds },
    { at: "cable", paint: cable },
    { at: "islands", paint: islands },
    { at: "supper", paint: supper },
    { at: "elephantleg", paint: late },
    { at: "distance", paint: far },
    { at: "biosphere", paint: biosphere },
    { at: "ruler", paint: ruler },
    { at: "demon", paint: demon },
    { at: "dyson", paint: laststar },
    { at: "lastsinger", paint: singer },
    { at: "baby", paint: baby },
    { at: "wishes", paint: wishes },
    { at: "blindspot", paint: eye },
  ],
  headings: [],
});
