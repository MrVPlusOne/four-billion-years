import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import "./symbiosis.css";

// Positions belong to the recording. A change of part selects the real
// control. Highlight its current label before the press changes that label.
export const demonstrate: Lesson["demonstrate"] = (el, id, step, p) => {
  const en = lang() === "en", still = reducedMotion();
  const run = (a: number, b: number, start: number, end: number) => {
    const u = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return a + (b - a) * (still ? Math.round(4 * u) / 4 : u);
  };
  const show = (part: number, tick: number, gesture = "") => setDemo(el, part, Math.round(tick), gesture);
  const press = (at: number, gesture = "advance") => p >= at - .09 && p < at ? gesture : "";
  const next = (at: number, end: number) => p < at
    ? show(step - 1, 100, press(at)) : show(step, run(0, 100, at, end));
  switch (id) {
    case "verdict": return show(0, 100);
    case "philip": {
      if (p < .055) return show(0, 100);
      // Let the fork reach Alexandra before following Philip's grandmother.
      const fork = en ? .40 : .46;
      return show(1, p < fork ? run(0, 50, en ? .22 : .24, fork) : run(50, 100, fork, .94), p < .19 ? "switch" : "");
    }
    case "charlesline": return p < .06 ? show(1, 100) : show(2, run(0, 100, .06, .31), p < .25 ? "switch" : "");
    case "match": {
      if (p < .055) return show(2, 100);
      return show(p < (en ? .41 : .46) ? 0 : 3, 100, p < .18 ? "switch" : "");
    }

    case "pool": return show(0, run(0, 800, .61, 1));
    case "alone": return show(0, run(800, 36000, 0, en ? .32 : .28));
    case "consumer": return p < .09 ? show(0, 36000, "advance") : show(1, run(0, 36000, en ? .32 : .35, en ? .68 : .62));
    case "together": {
      // Press in the pause after 放到一起. Allow the new graph to settle
      // before the lecturer reads 15.8 at 16.13 s in Mandarin.
      const at = en ? .116 : .074;
      return p < at ? show(1, 36000, "advance") : show(2, run(0, 9360, at, .7));
    }
    case "near": {
      const start = en ? .17 : .21;
      if (p < start) return show(2, 9360, press(start));
      return show(3, p < .47 ? run(0, 1560, start, .47) : run(1560, 9560, .47, en ? .75 : .8), p < .48 ? "scale" : "");
    }
    case "uptake": return show(3, 9560);
    case "off": return show(3, run(9560, 45560, .09, en ? .61 : .53), press(.09, "experiment"));
    case "resume": return show(3, run(45560, 57560, .1, en ? .45 : .36), press(.1, "experiment"));
    case "conjecture": {
      const at = en ? .856 : .79;
      return p < at ? show(3, 57560, press(at, "challenge")) : show(4, 100);
    }
    case "arms": {
      const reach = en ? .2 : .155, close = en ? .534 : .49;
      if (p < reach) return show(4, 100, press(reach));
      if (p < close) return show(5, run(0, 100, en ? .226 : .19, close - .095), press(close));
      return show(6, run(0, 100, close, close + (en ? .103 : .14)));
    }
    case "daughters": {
      const start = en ? .644 : .595, host = en ? .798 : .757;
      if (p < start) return show(6, 100, press(start));
      return show(7, p < host ? run(0, 48, start, host - .03) : run(48, 100, host, en ? .912 : .90));
    }
    case "ancestor": return show(8, 100);
    case "weakness": return show(2, 200);
    case "later": return next(.06, en ? .29 : .27);

    case "scale": {
      // Both designs fit at 6.3 µm. Shrink them only once the speaker
      // asks what could fit in a cell one micrometre across.
      const at = en ? .74 : .705;
      return show(0, run(50, 0, at, .837), p >= at - .025 && p < .86 ? "scale" : "");
    }
    case "small": return show(0, run(0, 50, .025, en ? .19 : .16), p < .21 ? "scale" : "");
    case "powertry": return show(0, 50);
    case "twenty": return show(0, run(50, 81, .025, en ? .156 : .15), p < .19 ? "scale" : "");
    case "grow": return show(0, run(81, 100, .025, en ? .15 : .152), p < .19 ? "scale" : "");

    case "spill": case "dots": return show(0, 100);
    case "silent": return next(.07, en ? .25 : .28);
    case "switch": return next(.07, en ? .205 : .21);
    case "message": {
      if (p < .09) return show(2, 100, "advance");
      return show(3, run(0, 100, en ? .34 : .436, en ? .855 : .87));
    }
    case "address": return next(.075, en ? .36 : .34);
    case "import": return next(en ? .224 : .216, en ? .45 : .49);
    case "original": return next(.04, en ? .215 : .175);
    case "many": {
      // Back twice from step 7. Hold the square outside the gate, then
      // retrace the two steps to bring the Many transfers button back.
      if (p < .026) return show(6, 100, "back");
      if (p < .068) return show(5, 100, p >= .044 ? "back" : "");
      const forward = en ? .23 : .192;
      if (p < forward) return show(4, 100, p >= forward - .02 ? "advance" : "");
      if (p < forward + .037) return show(5, run(0, 100, forward, forward + .025), p > forward + .02 ? "advance" : "");
      if (p < forward + .09) return show(6, 100, p > forward + .05 ? "advance" : "");
      const start = en ? .519 : .506;
      return show(7, run(0, 600, start, 1), press(start, "run") || press(1, "run"));
    }
    case "overlap": return show(7, 600);
    case "thirteen": return show(7, run(600, 2802, .07, en ? .285 : .27), press(.07, "run"));

    case "halves": {
      if (p < .079) return show(0, 100, "advance");
      // The father's red copy leaves halfway through the animation.
      return show(1, p < .44 ? run(0, 48, .09, .44) : run(48, 100, en ? .47 : .51, en ? .64 : .69));
    }
    case "oneparent": return next(.075, en ? .395 : .42);
    case "ten": return next(en ? .482 : .48, en ? .57 : .552);
    case "odds": return next(en ? .182 : .195, en ? .34 : .38);
    // The extra tick reveals the probability after the red copy’s weight.
    case "advantage": return show(4, p < (en ? .79 : .81) ? 100 : 101);
    case "draw": {
      if (p < .073) return show(4, 101, "advance");
      // The mother is chosen before any of her ten copies are drawn.
      const copies = en ? .544 : .626;
      return show(5, p < copies ? run(0, 20, .078, .21) : run(20, 100, copies, en ? .89 : .93));
    }
    case "first": return next(en ? .395 : .402, en ? .563 : .6);
    case "histogram": return next(en ? .25 : .29, en ? .56 : .51);
    case "expect": case "spreadtry": return show(7, 100);
    case "spread": {
      const third = en ? .345 : .283, all = en ? .614 : .53;
      const tick = p < third ? run(100, 200, .015, en ? .119 : .088)
        : p < all ? run(200, 300, third, en ? .42 : .36) : run(300, 1000, all, en ? .719 : .649);
      return show(7, tick, p < .14 || p >= third && p < .44 || p >= all && p < .75 ? "scale" : "");
    }
    case "redraw": {
      const at = en ? .31 : .276;
      return p < at ? show(7, run(1000, 1900, en ? .145 : .13, at - .055), p < .12 ? "" : p < at - .055 ? "scale" : "experiment")
        : show(7, 2000);
    }
    case "comparison": return p < .176 ? show(7, 2000, press(.176)) : show(8, 0);
    case "children": return show(11, run(0, 100, en ? .157 : .199, en ? .38 : .45));
    case "generation": {
      if (p < .09) return show(11, 100, "return");
      const at = en ? .535 : .538;
      return show(8, run(0, 100, at, at + (en ? .085 : .058)), press(at));
    }
    case "twentygen": {
      const stop = en ? .448 : .509;
      return show(8, run(100, 2000, .066, stop), press(.066, "run") || press(stop, "run"));
    }
    case "forty": return show(8, run(2000, 4000, .053, en ? .19 : .177), press(.053, "run"));
    case "repeat": return p < (en ? .1 : .086) ? show(8, 4000, "many") : show(9, 4000);
    case "outcome": return show(9, 4000);
    case "fresh": {
      if (p < (en ? .081 : .057)) return show(9, 4000, "experiment");
      const start = en ? .15 : .105;
      return show(10, run(0, 4000, start, en ? .294 : .242), press(start, "run"));
    }

    case "alga": return show(0, 0);
    case "nested": return p < .075 ? show(0, 0) : show(1, run(0, 100, .095, en ? .404 : .446), p < .22 ? "switch" : "");
    case "count": return show(1, 100);
    case "remnant": {
      const at = en ? .244 : .298;
      return p < at ? show(1, 100) : show(2, run(100, 200, at, en ? .45 : .51), p < at + .16 ? "switch" : "");
    }
    case "need": return show(2, 200);
  }
};
