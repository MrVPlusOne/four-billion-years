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
  // Play goes straight to the tests after the eighth beat.
  const train = (part: number, start: number, end: number) => {
    if (p >= end) return show(part, 9000);
    const beats = (p - start) * 8 / (end - start);
    const progress = beats % 1;
    const tick = 1000 * (1 + Math.floor(beats)) + (still ? 900 : Math.min(900, progress * 1250));
    return show(part, tick);
  };

  switch (id) {
    case "library": return show(0, run(en ? .4 : .887, en ? .595 : 1, 0, 850));
    case "pick": return show(0, 850);
    case "join": return gene(1, en ? .242 : .29, .98);
    case "count": return show(0, 1850);
    case "slip": {
      // Hold the misaligned brackets until the speaker reaches the stop.
      const stop = en ? .828 : .788;
      if (p < .055) return show(0, 1850, press(.055));
      if (p < stop) return show(0, run(.055, .682, 2000, 2600));
      return show(0, run(stop, stop + .095, 2670, 2850));
    }
    case "aligned":
      if (p < .046) return show(0, 2850, "advance");
      return show(0, p < .33 ? run(.046, .33, 3000, 3500) : run(.33, .8, 3500, 3850));
    case "third": return gene(4, en ? .91 : .907, 1);
    case "hundred": return show(0, 4850, during(en ? .79 : .686, .969, "advance"));
    case "resample": return gene(5, en ? .32 : .372, .967);
    case "tally": return show(0, 5850);

    case "notches": return show(0);
    case "sisters": return step(1, .056, en ? .285 : .205);
    case "catch":
      if (p < .41) return step(2, .054, .385);
      return step(3, en ? .492 : .442, en ? .692 : .64);
    case "places": return step(4, en ? .683 : .731, en ? .765 : .832);
    case "draw": return step(5, en ? .411 : .501, en ? .74 : .798);
    case "dishes": return p < .06 ? show(5, 1000, "advance") : show(6, 0);
    case "hidden": {
      const start = en ? .772 : .768;
      return show(6, p < .26 ? 0 : run(start, .98, 1, 49), press(.26, "mask") || press(start, "rounds"));
    }
    case "guess":
      return show(6, p < .064 ? 49 : 50, during(0, .16, "four") ||
        during(en ? .651 : .699, .799, "pairs") || during(.799, .959, "mask"));
    case "reveal": {
      const reveal = en ? .21 : .181;
      return show(6, p < reveal ? 50 : 51, press(reveal, "mask"));
    }
    case "scores": return show(6, 51);
    case "zoom": return show(6, p < .27 ? 51 : 52, press(.27, "detail"));
    case "off":
      if (p < .069) return show(6, 52, "detail");
      if (p < .17) return show(6, 51, press(.17, "first"));
      return show(6, 53, during(en ? .567 : .532, .77, "off"));
    case "rerun":
      if (p < .318) return show(6, 53, press(.318, "off"));
      return show(7, run(.318, .94, 1, 49), during(.318, .44, "switch"));
    case "fixed": return show(7, 49);
    case "high": {
      const high = en ? .19 : .235, normal = en ? .51 : .497;
      if (p < high) return show(7, 49, press(high, "high"));
      if (p < normal) return show(8, run(high, .349, 1, 49), during(high, .33, "switch") || press(normal, "normal"));
      return show(9, run(normal, .624, 1, 49), during(normal, .618, "switch"));
    }
    case "threecells": return show(0);
    case "miss": {
      // Show the failed contact during the question. The cell fades only
      // when the lecturer explains why it cannot survive.
      const answer = en ? .876 : .868;
      if (p < .043) return show(0, 1000, press(.043));
      return show(1, p < answer ? run(.043, .205, 0, 410) : run(answer, .985, 435));
    }
    case "tight": return step(2, .064, en ? .506 : .555);
    case "gentle": return step(3, .045, en ? .336 : .31);
    case "missing": return show(3);
    case "escape": return step(4, en ? .095 : .053, en ? .777 : .725);

    // Never replace this plate during the fourteen-cue nerve experiment.
    // Each passage from one landmark to the next uses the recorded voltage
    // samples, including the two waves closing in on the middle patch.
    case "flat": case "voltage": return show(0);
    case "centre": return step(1, en ? .132 : .097, en ? .432 : .384);
    case "downhill": return step(2, .05, en ? .188 : .201);
    case "neighbours": return step(3, .047, .181);
    case "ends":
      if (p < .046) return show(3, 1000, "advance");
      return show(4, p < .27 ? run(.046, .26, 0, 410) : run(.27, en ? .64 : .65, 410));
    case "refractory": {
      // Stop at the first patch’s peak while patch two is still locked.
      const peak = 364;
      return show(4, p < .3 ? run(.044, .203, 1000, peak) : run(en ? .731 : .667, .878, peak, 1000));
    }
    case "collision": return step(5, en ? .121 : .154, en ? .451 : .495);
    case "meeting":
      if (p < .29) return step(6, .052, en ? .234 : .265);
      return step(7, en ? .331 : .37, en ? .448 : .468);
    case "direction": return show(7);
    case "twice": {
      const edit = en ? .267 : .222, first = en ? .401 : .307, slide = en ? .481 : .413;
      if (p < edit) return show(7, 1000, press(edit));
      if (p < first) return show(8, 0, press(first, "fourth"));
      if (p < slide) return show(9, run(first, slide), during(first, first + .042, "fourth"));
      if (p < .714) return show(9, run(slide, .653, 1008, 1005), p < .665 ? "scale" : "fourth");
      return show(10, run(.714, .92), p < .779 ? "fourth" : "");
    }
    case "again": return show(10, 1000, during(en ? .457 : .43, .806, "scale"));
    case "retry":
      if (p < .553) return show(10, run(.144, .553, 1005, 1032), during(.072, .553, "scale"));
      return show(11, run(.553, .92));
    case "reset": return show(11);

    case "bare": return step(1, en ? .881 : .85, en ? .975 : .943);
    case "upstroke": return step(2, .046, en ? .236 : .28);
    case "insulate": return step(3, en ? .108 : .077, .16);
    case "gap": return step(4, .097, .389);
    case "jump": return step(5, .465, .621);
    case "race": {
      const start = en ? .067 : .096, arrival = en ? .205 : .248;
      if (p < start) return show(5, 1000, "advance");
      return show(6, p < arrival ? run(start, arrival, 0, 260) : run(arrival, .564, 260));
    }
    case "challenge": return show(6, 1000, during(en ? .147 : .111, .427, "wraps") || during(en ? .715 : .696, .97, "presets"));
    case "apart":
      if (p < .063) return show(6, 1000, "apart");
      return show(7, p < .2 ? 0 : p < .64 ? run(.2, .64, 0, 600) : run(.64, .8, 600), p < .16 ? "apart" : "");
    case "together":
      if (p < .157) return show(7, 1000, "together");
      return show(8, run(.157, en ? .548 : .628), p < .235 ? "together" : "");
    case "inspect": return show(8, 1000, during(en ? .579 : .534, .832, "gap"));
    case "peak": return show(p < .19 ? 8 : 9, 1000, during(.075, .27, "gap"));
    case "blocked": return show(9);
    case "repair": return p < .054 ? show(9, 1000, "intact") : show(10, run(.054, .222), p < .159 ? "intact" : "");

    case "inputs": case "weight": case "doors": return show(0);
    case "bellonly": return step(1, .052, .335);
    case "foodonly": return step(2, .05, .23);
    case "both":
      if (p < .048) return show(2, 1000, "advance");
      return show(3, p < .246 ? run(.048, .246, 0, 660) : run(.666, .936, 660));
    case "extra": return step(4, en ? .277 : .291, .524);
    case "quiet":
      if (p < .46) return step(5, .041, .161);
      return step(6, en ? .5 : .522, .677);
    case "bells": return p < .474 ? show(6, 1000, press(.474)) : show(7, 0);
    case "schedule": {
      const first = en ? .439 : .462;
      if (p < first) return show(7, 0, press(first));
      const second = en ? .692 : .717;
      if (p < second) return show(7, run(first, .59, 1000, 1900), press(second));
      if (p < .932) return show(7, run(second, .807, 2000, 2900), press(.932));
      return show(7, run(.932, .991, 3000, 3900));
    }
    case "training": {
      const beats = en ? [.039, .282, .426, .521, .648] : [.051, .302, .448, .535, .663];
      const n = beats.filter(t => p >= t).length;
      if (!n) return show(7, 3900, "advance");
      const base = (n + 3) * 1000;
      return show(7, run(beats[n - 1], beats[n - 1] + (n === 5 ? .143 : .087), base, base + 900),
        n < 5 ? press(beats[n]) : "");
    }
    case "tests":
      if (p < .079) return show(7, 8900, press(.079));
      return show(7, 9000, during(en ? .484 : .434, .728, "tests"));
    case "sound":
      if (p < .197) return show(7, 9000, press(.197, "test-a"));
      if (p < .622) return show(7, run(.197, .434, 10000, 10900), press(.622, "test-b"));
      return show(7, run(.622, .881, 11000, 11900));
    case "trained": return show(7, 11900);
    case "move": {
      const edit = en ? .335 : .362, start = .878;
      if (p < edit) return show(7, 11900, press(edit, "edit"));
      if (p < start) return show(8, p < .469 ? 0 : p < .574 ? 1 : 2,
        during(.413, .469, "pick") || during(.48, .58, "drop") || press(start, "play"));
      return train(8, start, .99);
    }
    case "neither": {
      const second = en ? .277 : .247;
      if (p < .042) return show(8, 9000, "test-a");
      if (p < second) return show(8, run(.042, .126, 10000, 10900), press(second, "test-b"));
      return show(8, run(second, second + .084, 11000, 11900));
    }
    case "meals":
      if (p < .078) return show(8, 11900, press(.078, "edit"));
      return show(9, 0, during(.141, .388, "meals") || during(.393, .526, "play"));
    case "reverse": {
      const start = .633;
      if (p < start) return show(9, Math.floor(run(en ? .248 : .218, .564, 0, 6.99)), press(start, "play"));
      if (p < .822) return train(9, start, .797);
      if (p < .914) return show(9, run(.822, .904, 10000, 10900), "test-b");
      return show(9, run(.914, .99, 11000, 11900), "test-a");
    }
    case "answerb": return show(9, 11900);
  }
};
