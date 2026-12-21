import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import "./dimensions.css";

// Positions in a recording are fractions of one spoken clip. Model ticks
// continue across clips so a seek also reproduces the preceding changes.
export const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const en = lang() === "en", still = reducedMotion();
  const show = (part: number, tick: number, gesture = "") => setDemo(el, part, Math.round(tick), gesture);
  const run = (a: number, b: number, start: number, end: number) => {
    const u = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return a + (b - a) * (still ? Math.round(4 * u) / 4 : u);
  };
  // A button can name the next action as soon as its current action starts.
  const press = (at: number, gesture = "advance") => p >= at - .055 && p <= at ? gesture : "";
  const point = (start: number, end: number, gesture: string) => p >= start && p < end ? gesture : "";
  const move = (a: number, b: number, start: number, end: number) =>
    show(0, run(a, b, start, end), p >= start - .035 && p <= end + .035 ? "scale" : "");
  const advance = (a: number, b: number, at: number, end: number) =>
    show(0, run(a, b, at, end), press(at));

  switch (id) {
    case "length": return show(0, run(0, 400, 0, 1));
    case "stretch":
      if (p < .56) return show(0, run(400, 600, 0, .56), point(.18, en ? .31 : .32, "scale"));
      if (p < .75) return move(600, 720, en ? .59 : .606, .704);
      if (p < .79) return show(0, run(720, 810, .75, .79));
      return move(810, 920, en ? .803 : .81, en ? .883 : .896);
    case "rich": {
      const change = en ? .125 : .108;
      if (p < change) return show(0, run(920, 1099, 0, change));
      return show(0, run(1100, 1450, change, 1), p < change + .12 ? "switch" : "");
    }
    case "limit":
      if (p < .18) return show(0, run(1450, 1550, 0, .18));
      if (p < .5) return move(1550, 1740, en ? .196 : .208, en ? .426 : .363);
      return show(0, run(1740, 2000, .5, 1));

    case "daily": {
      const start = en ? .156 : .088, end = en ? .23 : .174;
      if (p < start) return show(0, run(0, 45, 0, start));
      if (p < end) return move(45, 120, start, end);
      return show(0, run(120, 350, end, 1));
    }
    case "mass":
      if (p < .4) return show(0, run(350, 560, 0, .4), point(en ? .16 : .18, en ? .35 : .39, "scale"));
      if (p < .63) return move(560, 710, en ? .422 : .482, en ? .543 : .603);
      if (p < .84) return show(0, run(710, 950, .63, .84));
      return move(950, 1100, en ? .87 : .864, .985);
    case "kilos": return show(0, run(1100, 1600, 0, 1));
    case "skin": return show(0, run(0, 400, en ? .36 : .34, 1));
    case "burn": {
      const cut = en ? .49 : .445;
      const invite = point(en ? .17 : .13, en ? .33 : .29, "rates");
      return show(p < cut ? 0 : 1, run(400, 900, 0, 1), invite || point(cut, cut + .14, "switch"));
    }
    case "cool": {
      const cut = en ? .301 : .272;
      return show(p < cut ? 1 : 0, run(900, 1400, 0, 1), p >= cut && p < cut + .14 ? "switch" : "");
    }
    case "estimate": {
      const start = en ? .295 : .344;
      if (p < start) return show(1, run(0, 120, 0, start));
      if (p < .48) return show(1, run(120, 260, start, en ? .392 : .425), p < start + .12 ? "scale" : "");
      return show(1, run(260, 600, .48, 1));
    }

    // The first sprout appears partway through a step. Separate binding,
    // growth, opening a route, and the oxygen crossing the gauge's tick.
    case "call": return show(0, run(0, 179, 0, 1));
    case "bud":
      if (p < .7) return advance(179, 197, .298, .7);
      return show(0, p < .9 ? run(197, 228, .7, en ? .884 : .857) : run(228, 359, .9, 1));
    case "gap": {
      const stop = en ? .149 : .174;
      if (p < stop) return advance(359, 417, .035, stop);
      return show(0, run(417, 539, stop, 1));
    }
    case "level": {
      const join = en ? .505 : .543;
      if (p < .415) return advance(539, 570, en ? .253 : .301, en ? .35 : .408);
      if (p < join - .055) return show(0, run(570, 719, .415, join - .055));
      if (p < .74) return advance(719, 756, join, en ? .691 : .728);
      return show(0, run(756, 899, .74, 1));
    }
    case "push":
      if (p < .6) return advance(899, 928, en ? .205 : .245, .598);
      return show(0, run(928, 1079, .6, .97));
    case "clip":
      if (p < .64) return advance(1079, 1118, en ? .36 : .387, en ? .614 : .636);
      return show(0, run(1118, 1259, .64, .97));
    case "upper": {
      // Tick 1305 opens the branch. Tick 1332 brings oxygen to the cell.
      const filled = en ? .468 : .414, zoom = en ? .64 : .616;
      if (p < .204) return advance(1259, 1305, .089, .204);
      if (p < filled) return show(0, run(1305, 1332, .204, filled));
      if (p < zoom) return show(0, run(1332, 1439, filled, zoom), press(zoom));
      return show(0, run(1439, 1550, zoom, en ? .82 : .809));
    }
    case "bypass": return show(0, run(1550, 1619, 0, 1), point(0, .42, "bypass"));
    case "lower": {
      // The count reaches 30 at tick 1715, after the last cell loses its supply.
      const stop = en ? .132 : .101;
      if (p < stop) return show(0, run(1619, 1715, .027, stop), "bypass");
      return show(0, run(1715, 1799, stop, 1), p < .16 ? "bypass" : "");
    }
    case "test": {
      const back = en ? .124 : .118, use = en ? .294 : .283, tap = en ? .386 : .352;
      if (p < back) return show(0, run(1799, 1809, .024, back), p < .093 ? "bypass" : "");
      if (p < use) return show(0, run(1809, 1989, back, .264), p < .219 ? "bypass" : "");
      if (p < tap) return show(0, run(1990, 1999, use, tap), "switch");
      const probe = en ? .79 : .84, centre = en ? .84 : .88;
      if (p < probe) return show(0, run(2000, 2149, tap, probe),
        p < tap + .07 ? "switch" : point(en ? .65 : .67, probe, "probe"));
      if (p < centre) return show(0, run(2150, 2159, probe, centre), "probe");
      return show(0, run(2160, 2179, centre, 1));
    }
    case "sprouts": {
      const grow = en ? .376 : .351;
      if (p < grow) return show(0, run(2180, 2200, 0, grow), press(grow, "grow"));
      return show(0, run(2200, 2494, grow, .96), p < grow + .072 ? "grow" : "");
    }

    // Each step starts with 36 ticks of actual change. The blood and heat
    // markers keep moving afterwards while the lecturer reads the values.
    case "rabbit": return show(0, run(0, 225, 0, 1));
    case "flow": {
      const change = en ? .324 : .419;
      if (p < change) return show(0, run(225, 359, 0, change), press(change));
      return show(0, run(359, 719, change, 1));
    }
    case "equal": return advance(719, 1079, en ? .062 : .053, 1);
    case "hot":
      if (p < .11) return advance(1079, 1116, .039, .105);
      return show(0, run(1116, 1439, .11, 1));
    case "halve":
      if (p < .16) return advance(1439, 1476, en ? .062 : .079, en ? .116 : .157);
      return show(0, run(1476, 1649, .16, 1), point(.21, .64, "scale") || point(.64, .78, "area"));
    case "arearesult": {
      const half = en ? .434 : .459;
      if (p < .2) return move(1650, 1740, en ? .061 : .083, en ? .149 : .173);
      if (p < .31) return move(1770, 1800, en ? .234 : .263, en ? .255 : .284);
      if (p < half - .045) return move(1830, 1890, en ? .316 : .345, half - .045);
      if (p < half) return show(0, run(1890, 1919, half - .045, half), "area");
      if (p < .53) return show(0, run(1920, 1956, half, en ? .49 : .521));
      return show(0, run(1956, 2120, .53, 1));
    }
    case "restore": {
      const size = en ? .663 : .614;
      if (p < size) return show(0, run(2120, 2339, 0, size), p > size - .06 ? "area" : "");
      return show(0, run(2340, 2490, size, 1));
    }

    case "meal": return show(0, 0);
    case "usual": {
      const next = en ? .47 : .516;
      if (p < next - .06) return advance(0, 100, en ? .044 : .035, en ? .122 : .109);
      return advance(100, 200, next, en ? .575 : .625);
    }
    case "late": return advance(200, 300, en ? .045 : .053, en ? .484 : .531);
    case "overshoot": return advance(300, 400, en ? .062 : .049, en ? .19 : .177);
    case "swing": return advance(400, 500, en ? .055 : .066, en ? .609 : .568);

    // During a slider move the last reading stays on screen. A press of
    // Eat a meal starts a fresh curve sampled at half-minute intervals.
    case "knobs": {
      const start = en ? .097 : .081;
      if (p < start) return show(0, 500, "advance");
      const eat = en ? .822 : .83;
      const invite = point(en ? .59 : .63, .73, "delay") || point(.73, eat, "experiment");
      return show(1, run(0, 180, eat, 1), invite || point(eat, eat + .032, "eat"));
    }
    case "delay": {
      const drag = en ? .322 : .355, eat = en ? .489 : .49;
      if (p < eat) return show(1, run(180, 186, drag, eat - .033), p < drag - .03 ? "" : p < eat - .033 ? "delay" : "experiment");
      return show(2, run(0, 180, eat, en ? .596 : .588), p < eat + .072 ? "experiment" : "");
    }
    case "double": {
      const drag = en ? .168 : .194, eat = en ? .349 : .371;
      if (p < eat) return show(2, run(180, 190, drag, eat - .04), p < drag - .03 ? "" : p < eat - .04 ? "strength" : "experiment");
      return show(3, p < .74 ? run(0, 180, eat, en ? .514 : .487) : run(180, 186, .74, .85), p < eat + .09 ? "experiment" : "");
    }
    case "types": {
      const type = en ? .646 : .709;
      if (p < type) return show(3, p < .065 ? run(186, 196, 0, .065) : run(196, 202, .065, .118),
        p < .065 ? "strength" : p < .12 ? "delay" : point(.12, en ? .34 : .30, "types"));
      return show(4, run(0, 180, type, .94), p < type + .16 ? "switch" : "");
    }
    case "second":
      if (p < .035) return show(4, 180);
      return show(5, run(0, 180, .035, en ? .353 : .325), p < .18 ? "switch" : "");
  }
};
