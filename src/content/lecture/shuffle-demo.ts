import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import "./shuffle.css";

// p is local to the spoken passage. Model coordinates also describe the
// frames we hold for a question, so a direct jump builds the same comparison.
export const demonstrate: Lesson["demonstrate"] = (el, id, step, p) => {
  const en = lang() === "en", still = reducedMotion();
  const pile = 2 + 11 * 60;
  // At frame 70 the embryo has shrunk but no folds are visible yet.
  const beforeFolds = 70;
  const show = (part: number, tick = 0, gesture = "") => setDemo(el, part, Math.round(tick), gesture);
  const go = (a: number, b: number, start: number, end: number) => {
    const u = Math.min(1, Math.max(0, (p - start) / (end - start)));
    return a + (b - a) * (still ? Math.round(4 * u) / 4 : u);
  };
  const press = (at: number, action = "advance") => p >= at - .08 && p < at ? action : "";
  const next = (at: number, end: number, ticks = 100) => p < at
    ? show(step - 1, ticks, press(at)) : show(step, go(0, ticks, at, end));
  // A worked example has a continuous position inside each step. The
  // experiment that follows has its own canvas and a separate model clock.
  const twice = (at: number, again: number) => p < again
    ? show(0, go(0, 100, at, at + .13), press(at) || press(again))
    : show(0, go(100, 200, again, again + .15));

  switch (id) {
    case "count": {
      const bar = en ? .204 : .182, trees = en ? .482 : .3956;
      const mothers = en ? .629 : .4936, offspring = en ? .755 : .6938;
      if (p >= bar && p < trees) return show(0, 1);
      return show(0, p >= mothers && p < offspring ? 2 : 0);
    }
    case "twins": return p < (en ? .118 : .139) ? show(0, 0, "advance") : show(1);
    case "eight": {
      const again = en ? .478 : .418;
      if (p < (en ? .098 : .075)) return show(1, 0, "advance");
      return p < again ? show(2, 0, press(again)) : show(3);
    }
    case "thousand": return p < (en ? .105 : .08) ? show(3, 0, "experiment") : show(0);

    case "embryo": return show(0, go(0, 120, en ? .425 : .405, en ? .65 : .635));
    case "sugar": return next(en ? .07 : .06, en ? .30 : .32, 120);
    case "particles": return show(1, 120);
    case "water": return next(.055, en ? .8 : .72, 120);
    case "dry": {
      if (p < (en ? .104 : .078)) return show(2, 120, "advance");
      const at = .38;
      return show(3, go(0, beforeFolds, at, en ? .74 : .70), p >= at - .04 && p < .75 ? "scale" : "");
    }
    case "coattrial": return show(3, go(beforeFolds, 120, 0, en ? .09 : .145), p < .15 ? "scale" : "");
    case "sync": {
      const undo = en ? .496 : .434;
      if (p < .11) return show(3, 120, "experiment");
      return p < undo ? show(4, 120, press(undo, "experiment")) : show(3, 120);
    }
    case "pods": return p < (en ? .057 : .12) ? show(3, 120, "many") : show(5);
    case "crop": {
      // The first pod has four peas. The next two ticks after drying
      // point at the first and second peas, in the same order as Tab/Arrow.
      if (p < .32) return show(5, go(0, 120, .012, en ? .134 : .155), p < .17 ? "scale" : "");
      return show(5, p < (en ? .514 : .498) ? 121 : 122);
    }
    case "enough": return show(5, 126);
    case "harvest": {
      const at = en ? .654 : .624;
      if (p < at) return show(5, 126, press(at, "many"));
      return show(6, go(0, 120, at, at + .12), p < at + .13 ? "scale" : "");
    }
    case "pair": return show(0, 100);
    // Halfway through each of these two moves, the left pair is
    // finished. Hold it while the speaker names its colours.
    case "exchange": {
      const at = en ? .055 : .076, right = en ? .715 : .814;
      if (p < at) return show(0, 100, "advance");
      return show(1, p < right ? go(0, 50, en ? .204 : .277, en ? .474 : .516)
        : go(50, 100, right, en ? .88 : .954));
    }
    case "sperm": {
      const at = en ? .075 : .081, right = en ? .373 : .337;
      if (p < at) return show(1, 100, "advance");
      return show(2, p < right ? go(0, 50, at, en ? .26 : .223) : go(50, 100, right, en ? .505 : .465));
    }
    case "join": return next(en ? .34 : .42, en ? .46 : .555);
    case "again": {
      const swap = en ? .31 : .265, take = en ? .393 : .345, join = en ? .746 : .795;
      if (p < (en ? .113 : .091)) return show(3, 100, "experiment");
      if (p < swap) return show(4, 100, press(swap));
      if (p < take) return show(5, go(0, 100, swap, take - .025), p >= take - .035 ? "advance" : "");
      if (p < join) return show(6, go(0, 100, take, take + .072), press(join));
      return show(7, go(0, 100, join, join + .084));
    }

    case "crosses": case "strips": case "three": case "ball": return show(0);
    case "clean": return twice(en ? .054 : .067, en ? .593 : .517);
    case "rescue": {
      // The bottom row first has two whole strips. Only the next press
      // combines the two unmarked halves into one blue-and-gold strip.
      const join = en ? .524 : .326;
      return p < join ? show(0, go(0, 100, en ? .066 : .046, en ? .227 : .15), press(.075) || press(join))
        : show(0, go(100, 200, join, en ? .74 : .73));
    }
    case "ponds": return p < .11 ? show(0, 200, "advance") : show(1);
    case "zeros": return p < (en ? .076 : .048) ? show(1, 0, "advance") : show(1, 1);
    case "pondtry": return show(1, 1);
    case "lost": {
      if (p < .066) return show(1, 1, "run");
      // Spend a full sentence at 31. At 32 the ponds exchange places.
      return show(2, p < (en ? .636 : .615) ? go(1, 31, .066, en ? .219 : .211) : 32);
    }
    case "return": return show(2, 32);
    case "fast": {
      const play = en ? .125 : .102, stop = en ? .615 : .516;
      if (p < (en ? .063 : .051)) return show(2, 32, "experiment");
      return show(3, go(32, 120, play, stop), press(play, "run") || press(stop, "run"));
    }

    case "key": return show(0, 100);
    case "fit": {
      const left = en ? .403 : .342, both = en ? .684 : .698;
      if (p < .061) return show(0, 100, "advance");
      if (p < left) return show(1, go(0, 100, .061, .164), press(left));
      if (p < both) return show(2, go(0, 100, left, left + .105), press(both));
      return show(3, go(0, 100, both, en ? .826 : .855));
    }
    case "common": {
      if (p < .05) return show(3, 100, "advance");
      // By 98 all eight keys have tried the slots. Reveal the second
      // frequency only when attention turns to the bars below.
      return show(4, p < (en ? .573 : .594) ? go(0, 98, .05, .226) : 100);
    }
    case "chase": return next(en ? .087 : .065, en ? .386 : .354);
    case "turn": return next(.072, en ? .617 : .575);
    case "onekind": return next(en ? .196 : .268, en ? .695 : .79);
    case "mixed": return next(.071, en ? .348 : .304);
    case "keytry": return p < (en ? .066 : .058) ? show(8, 100, "advance") : show(9, 6);
    case "past": {
      const two = en ? .237 : .19, zero = en ? .373 : .408, back = en ? .55 : .63;
      if (p < two) return show(9, go(6, 3, .008, en ? .132 : .086), p < .14 ? "scale" : "");
      if (p < zero) return show(9, go(3, 2, two, two + .06), p < two + .08 ? "scale" : "");
      if (p < back) return show(9, go(2, 0, zero, zero + .08), p < zero + .11 ? "scale" : "");
      return show(9, go(0, 2, back, back + .08), p < back + .1 ? "scale" : "");
    }
    case "picklock": return show(9, go(2, 6, .01, en ? .146 : .113), p < (en ? .15 : .125) ? "scale" : "");
    case "trace": return p < (en ? .104 : .081) ? show(9, 6) : show(10, 6);
    case "clone": {
      const undo = en ? .917 : .902;
      if (p < .08) return show(10, 6, "clone");
      return p < undo ? show(12, 6, press(undo, "clone")) : show(10, 6);
    }
    case "fixed": {
      const undo = en ? .553 : .573, single = en ? .677 : .672;
      if (p < .1) return show(10, 6, press(.1, "fixed"));
      if (p < undo) return show(13, 6, press(undo, "fixed"));
      return p < single ? show(10, 6, press(single, "single")) : show(11, 6);
    }
    case "running": {
      if (p < .075) return show(11, 6, "single");
      if (p < (en ? .172 : .153)) return show(10, 6, "rewind");
      return show(14, go(0, 12, .24, .93), press(.24, "run") || press(.93, "run"));
    }

    case "fourcopies": return twice(.088, en ? .671 : .679);
    case "cohort": return p < .09 ? show(0, 200, "advance") : show(1, 30);
    case "slash": {
      const at = en ? .49 : .457;
      return p < at ? show(1, 30, press(at)) : show(1, 31);
    }
    case "balance": {
      if (p < .065) return show(1, 31, "advance");
      const play = en ? .242 : .209;
      return show(1, go(32, 110, play, .99), press(play, "run"));
    }
    case "risktry": return show(1, 110);
    case "raised": case "norisk": {
      // Ticks 0–30 hold the original cohort still while the slider moves.
      const high = step === 2, move = high ? (en ? .19 : .235) : .08, end = high ? .355 : (en ? .223 : .163);
      const play = high ? (en ? .678 : .682) : (en ? .445 : .353);
      if (p < .066) return show(step - 1, 110, "reset");
      if (p < play) return show(step, go(0, 30, move, end), p >= move - .04 && p < end + .02 ? "scale" : press(play, "run"));
      return show(step, go(30, 110, play, high ? (en ? .838 : .82) : .925));
    }
    case "bounce": {
      const again = en ? .29 : .31, other = en ? .771 : .813;
      if (p < again) return show(0, go(0, 100, .07, .22), press(.07) || press(again));
      if (p < other) return show(0, go(100, 200, again, .48), press(other));
      return show(0, go(200, 300, other, en ? .912 : .957));
    }
    case "threestacks": return p < .08 ? show(0, 300, "advance") : show(1);
    case "add": {
      const clear = en ? .443 : .414;
      if (p < .08) return show(1, 0, "many");
      if (p < clear) return show(1, 1, press(clear, "reset"));
      return show(1, go(2, pile, clear + .08, 1), press(clear + .08, "run"));
    }
    case "pegtry": return show(1, pile);
    case "more": {
      const five = en ? .492 : .533;
      if (p < .065) return show(1, pile);
      return p < five ? show(2, 0, p < .20 ? "switch" : "") : show(5, 0, p < five + .14 ? "switch" : "");
    }
    case "bell": return p < .07 ? show(5) : show(50, 0, p < .2 ? "switch" : "");
    case "environment": {
      const undo = en ? .878 : .887;
      if (p < .09) return show(50, 0, "experiment");
      return p < undo ? show(51, go(0, 100, en ? .315 : .292, en ? .64 : .583), press(undo, "experiment")) : show(50);
    }
    case "paddle": case "million": return show(0, 100);
    case "straight": {
      const at = en ? .062 : .072;
      return p < at ? show(0, 100, "experiment") : show(1, go(0, 100, at, en ? .21 : .224));
    }
    case "bend": return show(1, 100);
    case "loop": return p < .08 ? show(1, 100, "experiment") : show(2, go(0, 100, .08, en ? .57 : .537));
    case "letter": {
      const at = en ? .471 : .514, paw = en ? .735 : .831;
      if (p < at) return show(2, 100);
      const change = p < paw ? go(0, 50, at, en ? .625 : .646) : go(50, 100, paw, en ? .87 : .953);
      return show(3, change, p < at + .14 ? "switch" : "");
    }
  }
};
