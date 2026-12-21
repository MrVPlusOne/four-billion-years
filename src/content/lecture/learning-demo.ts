import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import "./learning.css";

// Position each model from the media clock. Most single motions use a
// thousand ticks from one stop to the next, regardless of playback speed.
export const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const en = lang() === "en", still = reducedMotion();
  const show = (part: number, tick = 1000, gesture = "") => setDemo(el, part, Math.round(tick), gesture);
  const during = (a: number, b: number, gesture: string) => p >= a && p < b ? gesture : "";
  const press = (when: number, gesture = "advance") => during(when - .054, when, gesture);
  const run = (a: number, b: number, from = 0, to = 1000) => {
    const t = Math.max(0, Math.min(1, (p - a) / (b - a)));
    return from + (to - from) * (still ? Math.round(t * 5) / 5 : t);
  };
  const step = (i: number, start: number, end: number) =>
    p < start ? show(i - 1, 1000, press(start)) : show(i, run(start, end));
  const gene = (page: number, start: number, end: number) =>
    show(0, p < start ? page * 1000 - 150 : run(start, end, page * 1000, page * 1000 + 850), press(start));
  // In each faster replay keep all eight beats, even with motion reduced.
  // The step key changes to Test bells after the eighth meal slot.
  const train = (part: number, start: number, end: number) => {
    if (p >= end) return show(part, 9000);
    const beats = (p - start) * 8 / (end - start);
    const progress = beats % 1;
    const tick = 1000 * (1 + Math.floor(beats)) + (still ? 900 : Math.min(900, progress * 1250));
    return show(part, tick, progress > .72 ? "advance" : "");
  };

  switch (id) {
    case "library": return show(0, run(.75, .97, 0, 850));
    case "pick": return show(0, 850);
    case "join": return gene(1, en ? .22 : .28, .98);
    case "count": return show(0, 1850);
    case "slip": return gene(2, .055, en ? .91 : .87);
    case "aligned":
      if (p < .046) return show(0, 2850, "advance");
      return show(0, p < .33 ? run(.046, .33, 3000, 3500) : run(.33, .8, 3500, 3850));
    case "third": return gene(4, en ? .825 : .903, 1);
    case "hundred": {
      const start = en ? .642 : .588;
      if (p < start) return show(0, 4850, during(en ? .31 : .24, en ? .5 : .42, "advance") || press(start));
      return gene(5, start, en ? .767 : .724);
    }

    case "notches": return show(0);
    case "sisters": return step(1, .056, en ? .285 : .205);
    case "catch":
      if (p < .41) return step(2, .054, .385);
      return step(3, en ? .492 : .442, en ? .692 : .64);
    case "places": return step(4, en ? .53 : .595, en ? .69 : .79);
    case "draw": return step(5, en ? .317 : .382, en ? .645 : .704);
    case "dishes": return p < .06 ? show(5, 1000, "advance") : show(6, 0);
    case "hidden": {
      const start = en ? .68 : .733;
      return show(6, p < .052 ? 0 : run(start, .99, 1, 49), press(.052, "mask") || press(start, "rounds"));
    }
    case "guess": {
      const ask = en ? .50 : .45;
      return show(6, p < .083 ? 49 : 50, during(.025, .15, "four") ||
        during(ask, en ? .745 : .68, "pairs") || during(en ? .745 : .68, en ? .92 : .825, "mask"));
    }
    case "reveal": return show(6, p < .052 ? 50 : 51, press(.052, "mask"));
    case "trace": {
      const choose = en ? .745 : .733;
      return show(6, p < .113 ? 51 : p < choose ? 52 : 53,
        during(.066, .157, "first") || during(.29, .53, "family") || press(choose, "family"));
    }
    case "zoom": return show(6, p < .052 ? 53 : 54, press(.052, "detail"));
    case "off": {
      const start = en ? .472 : .56;
      if (p < .044) return show(6, 54, "detail");
      if (p < start) return show(6, 55, during(en ? .065 : .074, .28, "off") || press(start, "off"));
      return show(7, run(start, en ? .615 : .705, 1, 49), during(start, start + .12, "switch"));
    }
    case "high": {
      const high = en ? .19 : .235, normal = en ? .51 : .497;
      if (p < high) return show(7, 49, press(high, "high"));
      if (p < normal) return show(8, run(high, .349, 1, 49), during(high, .33, "switch") || press(normal, "normal"));
      return show(9, run(normal, .624, 1, 49), during(normal, .618, "switch"));
    }
    case "threecells": return show(0);
    case "miss": return step(1, .043, .32);
    case "tight": return step(2, .064, en ? .506 : .555);
    case "gentle": return step(3, .051, .42);
    case "missing": return show(3, 1000, during(en ? .40 : .45, en ? .58 : .61, "advance"));
    case "escape": return step(4, .054, en ? .76 : .67);

    // Never replace this plate during the fourteen-cue nerve experiment.
    // Each passage from one landmark to the next uses the recorded voltage
    // samples, including the two waves closing in on the middle patch.
    case "flat": case "voltage": return show(0);
    case "centre": return step(1, .066, en ? .258 : .255);
    case "downhill": return step(2, .05, en ? .188 : .201);
    case "neighbours": return step(3, .047, .181);
    case "ends":
      if (p < .046) return show(3, 1000, "advance");
      return show(4, p < .27 ? run(.046, .26, 0, 410) : run(.27, en ? .64 : .65, 410));
    case "refractory": return show(4);
    case "collision": return step(5, en ? .121 : .154, en ? .451 : .495);
    case "meeting":
      if (p < .29) return step(6, .052, en ? .234 : .265);
      return step(7, en ? .331 : .37, en ? .448 : .468);
    case "direction": return show(7);
    case "interval": {
      const one = en ? .163 : .15, seven = en ? .24 : .203;
      if (p < .052) return show(7, 1000, "advance");
      if (p < one) return show(8, 0, press(one, "one"));
      if (p < seven) return show(9, run(one, seven, 0, 333), p < one + .022 ? "one" : "seven");
      return show(10, run(seven, en ? .443 : .415),
        p < seven + .025 ? "seven" : during(en ? .28 : .23, .375, "scale") || during(en ? .49 : .55, .795, "scale"));
    }
    case "fifth": {
      const start = en ? .34 : .452, release = en ? .465 : .58;
      if (p < release) return show(10, run(start, release, 1008, 1005), during(start - .04, release, "scale"));
      return show(11, run(release, en ? .799 : .844), during(release, release + .09, "scale"));
    }
    case "again":
      if (p < .094) return show(11, 1000, press(.094, "fourth"));
      if (p < .163) return show(12, run(.094, .163, 0, 208), press(.163, "fourth"));
      return show(13, run(.163, .36), during(.456, .695, "scale") || during(.849, .96, "patches"));
    case "reset":
      if (p < .085) return show(13, run(.006, .085, 1005, 1032), "scale");
      return show(14, run(.085, en ? .21 : .17), p < .145 ? "scale" : "");

    case "bare": return step(1, en ? .753 : .782, .914);
    case "upstroke": return step(2, .046, en ? .236 : .28);
    case "insulate": return step(3, .04, .08);
    case "gap": return step(4, en ? .407 : .413, .683);
    case "jump": return step(5, .465, .621);
    case "race":
      if (p < .048) return show(5, 1000, "advance");
      return show(6, p < .21 ? run(.048, .21, 0, 260) : run(.21, en ? .55 : .53, 260));
    case "challenge": return show(6, 1000, during(.093, .456, "wraps") || during(.733, .97, "presets"));
    case "apart":
      if (p < .063) return show(6, 1000, "apart");
      return show(7, p < .2 ? 0 : p < .64 ? run(.2, .64, 0, 600) : run(.64, .8, 600), p < .16 ? "apart" : "");
    case "together":
      if (p < .065) return show(7, 1000, "together");
      return show(8, run(.065, en ? .415 : .44), p < .174 ? "together" : "");
    case "inspect": return show(p < (en ? .295 : .21) ? 8 : 9, 1000, p < (en ? .356 : .285) ? "gap" : "");
    case "repair": return p < .054 ? show(9, 1000, "intact") : show(10, run(.054, .222), p < .159 ? "intact" : "");

    case "inputs": case "weight": case "doors": return show(0);
    case "bellonly": return step(1, .052, .335);
    case "foodonly": return step(2, .05, .23);
    case "both":
      if (p < .048) return show(2, 1000, "advance");
      return show(3, p < .246 ? run(.048, .246, 0, 660) : run(.666, .936, 660));
    case "extra": return step(4, en ? .25 : .283, .523);
    case "quiet":
      if (p < .46) return step(5, .041, .161);
      return step(6, en ? .5 : .522, .677);
    case "meals":
      if (p < .054) return show(6, 1000, "advance");
      return show(7, 0, during(en ? .60 : .54, .82, "meals"));
    case "schedule": {
      const first = en ? .439 : .462;
      if (p < first) return show(7, 0, press(first));
      if (p < .673) return show(7, run(first, .58, 1000, 1900), press(.673));
      if (p < .862) return show(7, run(.673, .764, 2000, 2900), press(.862));
      return show(7, run(.862, .955, 3000, 3900));
    }
    case "training": {
      const beats = en ? [.039, .125, .33, .402, .521] : [.061, .165, .39, .476, .609];
      const n = beats.filter(t => p >= t).length;
      if (!n) return show(7, 3900, "advance");
      const base = (n + 3) * 1000;
      return show(7, run(beats[n - 1], beats[n - 1] + (n === 5 ? .143 : .087), base, base + 900),
        n < 5 ? press(beats[n]) : "");
    }
    case "tests": {
      if (p < .049) return show(7, 8900, "advance");
      const a = en ? .379 : .426, b = en ? .606 : .665;
      if (p < a) return show(7, 9000, during(.069, .27, "tests") || press(a, "test-a"));
      if (p < b) return show(7, run(a, a + .092, 10000, 10900), press(b, "test-b"));
      return show(7, run(b, b + .083, 11000, 11900));
    }
    case "move": {
      const edit = en ? .205 : .177, start = en ? .57 : .59;
      if (p < edit) return show(7, 11900, press(edit, "edit"));
      if (p < start) return show(8, p < .266 ? 0 : p < .344 ? 1 : 2,
        during(.217, .266, "pick") || during(.27, .353, "drop") || press(start));
      return train(8, start, .868);
    }
    case "neither":
      if (p < .074) return show(8, 9000, "test-a");
      if (p < (en ? .174 : .26)) return show(8, run(.074, .15, 10000, 10900), press(en ? .174 : .26, "test-b"));
      return show(8, run(en ? .174 : .26, .35, 11000, 11900));
    case "reverse": {
      const edit = en ? .204 : .23, start = en ? .606 : .638;
      if (p < edit) return show(8, 11900, press(edit, "edit"));
      if (p < start) return show(9, Math.floor(run(en ? .302 : .352, .554, 0, 6.99)), press(start));
      if (p < .762) return train(9, start, .748);
      if (p < .85) return show(9, run(.762, .822, 10000, 10900), "test-b");
      return show(9, run(.85, .925, 11000, 11900), p < .905 ? "test-a" : "");
    }
  }
};
