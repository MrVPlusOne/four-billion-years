import "./duet.css";
import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";

// A hundred ticks cover one transition. Keep the old label lit while
// pressing a button, before the next frame changes what that button does.
export const duetDemo: Lesson["demonstrate"] = (el, id, part, p) => {
  const en = lang() === "en", still = reducedMotion();
  const show = (mode: number, tick: number, gesture = "") => setDemo(el, mode, Math.round(tick), gesture);
  const run = (from: number, to: number, a: number, b: number) => {
    const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
    return from + (to - from) * (still ? Math.round(t) : t);
  };
  const press = (at: number, action = "advance") => p >= at - .05 && p < at ? action : "";
  // An invitation only points. Keep the lecturer's current selection and
  // clock, including the first molecule's 1 and the pond at generation 13.
  const point = (action: string, zh: [number, number], english: [number, number]) => {
    const [from, to] = en ? english : zh;
    return p >= from && p < to ? action : "";
  };

  // Each pair gives the press and the end of the motion. A condition
  // change can also compare the two versions at precisely the same step.
  function sequence(mode: number, start: number, ...moves: [number, number][]) {
    let tick = start * 100;
    for (const [at, end] of moves) {
      if (p < at) return show(mode, tick, press(at));
      if (p < end) return show(mode, run(tick, tick + 100, at, end), p < at + .025 ? "advance" : "");
      tick += 100;
    }
    show(mode, tick);
  }
  // For a move the lecturer talks through part by part: the tick to reach at
  // each moment of the clip. A moment that starts a whole step is a press.
  function spoken(mode: number, ...moments: [number, number][]) {
    let [at, tick] = moments[0];
    for (const [next, to] of moments.slice(1)) {
      if (p < next) {
        tick = run(tick, to, at, next);
        break;
      }
      [at, tick] = [next, to];
    }
    const pressing = moments.some(([when, from], i) => from % 100 === 0 && (moments[i + 1]?.[1] ?? 0) > from
      && p >= when - .03 && p < when + .02);
    show(mode, tick, pressing ? "advance" : "");
  }
  function notches(first: number, ...times: number[]) {
    let i = first - 1;
    for (const at of times) {
      if (p < at) return show(i, 100, press(at));
      i++;
      // A press near the end of a clip still finishes its move within it.
      const end = Math.min(at + .105, .995);
      if (p < end) return show(i, run(0, 100, at, end));
    }
    show(i, 100);
  }
  switch (id) {
    case "ribbon": {
      // The ribbon starts unchanged. Each change appears as it is named.
      const edit = en ? .519 : .55, dent = en ? .716 : .732;
      const yours = en ? .79 : .802;
      return show(p < edit ? 2 : p < dent || p >= yours ? 0 : 1, 0, point("advance", [.802, .892], [.79, .894])
        || point("other", [.904, .947], [.899, .955]));
    }
    case "build": return sequence(0, 0, [en ? .213 : .203, en ? .549 : .49]);
    case "copy": return sequence(0, 1, [en ? .064 : .061, en ? .439 : .425]);
    case "badges": return sequence(0, 2, [.11, .23], [.28, en ? .4 : .36]);
    case "dent": {
      const at = en ? .184 : .153;
      return show(p < at ? 0 : 1, 400, p >= at && p < at + .09 ? "switch" : "");
    }
    case "twice": {
      // Both endings, each while its sentence is spoken.
      const dented = en ? .229 : .221;
      return show(p < dented ? 0 : 1, 400);
    }

    case "pairing": return show(0, 0);
    case "sketch": return show(0, 0, point("advance", [.431, .628], [.394, .556])
      || point("other", [.812, .894], [.827, .872]));
    case "joined":
      // The run reaches the triangle at 120, has copied by 138, steps from
      // 140 to 156 and skips on from 160. Chance changes a mark at 265.
      return spoken(0, [en ? .062 : .05, 0], [en ? .082 : .142, 100],
        [en ? .262 : .313, 120],
        [en ? .409 : .467, 138], [en ? .446 : .499, 140],
        [en ? .535 : .591, 156], [en ? .573 : .618, 160],
        [en ? .677 : .696, 200], [en ? .702 : .722, 200],
        [en ? .769 : .751, 258], [en ? .886 : .877, 262],
        [en ? .93 : .935, 300]);
    case "twin":
      // Each turn of the loop is twenty ticks: on the triangle from the fourth,
      // copied by the ninth, stepped by the thirteenth, on the square until the
      // sixteenth, then back to the start.
      return spoken(0, [en ? .004 : 0, 300], [en ? .069 : .066, 400],
        [en ? .084 : .092, 400], [en ? .163 : .162, 404],
        [en ? .208 : .216, 409], [en ? .267 : .288, 412.9],
        [en ? .29 : .315, 413],
        [en ? .369 : .38, 416], [en ? .42 : .421, 420],
        [en ? .543 : .531, 440],
        [en ? .79 : .758, 500], [en ? .822 : .781, 500],
        [en ? .941 : .917, 600]);
    case "spread": {
      const leave = en ? .786 : .674;
      if (p >= leave) return show(0, 700, "other");
      return sequence(0, 6, [en ? .042 : .039, en ? .323 : .238]);
    }
    case "outcome": {
      // For someone who skipped the run: the chance change, the loop it
      // makes, how each history ends, and the one that spread once more.
      const loop = en ? .17 : .143, later = en ? .441 : .423;
      const other = en ? .593 : .585;
      const moral = en ? .799 : .784;
      if (p < loop) return show(0, 300);
      if (p < later) return show(0, run(400, 500, loop, en ? .43 : .393));
      return show(p < other || p >= moral ? 0 : 1, 700);
    }

    case "quick": return show(0, 0, point("advance", [.72, .812], [.692, .801])
      || point("other", [.823, .87], [.818, .853]));
    case "track": return sequence(0, 0, [en ? .213 : .225, en ? .377 : .459],
      [en ? .808 : .809, en ? .962 : .954]);
    case "second": return sequence(0, 2, [en ? .119 : .12, en ? .197 : .2],
      [en ? .272 : .305, en ? .427 : .415]);
    case "slow": {
      const [swap, chosen] = en ? [.05, .09] : [.035, .111];
      if (p < swap) return show(0, 400, "reset");
      if (p < chosen) return show(0, 0);
      if (p < chosen + .05) return show(1, 0, "switch");
      if (en) return sequence(1, 0, [.15, .222], [.24, .305], [.535, .686], [.76, .82]);
      return sequence(1, 0, [.189, .248], [.307, .408],
        [.593, .69], [.736, .902]);
    }
    case "blank": return sequence(1, 4, [en ? .025 : .049, en ? .369 : .367]);
    case "heat": return sequence(1, 5, [en ? .686 : .725, en ? .837 : .846]);
    case "limit": return show(1, 600);

    case "birds": return show(0, 0);
    case "choose": return show(0, 0, point("both", [.04, .22], [.01, .174])
      || point("advance", [.478, .627], [.439, .594])
      || point("hear", [.65, .769], [.629, .73]));
    case "low": {
      const pick = en ? .181 : .134, at = en ? .587 : .454;
      return show(p < pick ? 0 : p < at ? 1 : 2, 0, p >= pick && p < pick + .1 ? "select" : press(at));
    }
    case "replace": {
      const at = en ? .442 : .365;
      return show(p < at ? 2 : 3, 0, press(at));
    }
    case "list": return show(3, 0);

    case "ancestor": return show(0, 100, point("advance", [.741, .865], [.724, .86]));
    case "cut": case "borrow": case "neighbours": {
      const [at, end] = id === "cut" ? [en ? .131 : .142, en ? .565 : .555]
        : id === "borrow" ? [.055, en ? .51 : .56] : [en ? .048 : .045, en ? .584 : .541];
      if (p < at) return show(part - 1, 100, press(at));
      return show(part, run(0, 100, at, end));
    }
    // The result names the borrowing, so show it rather than the two neighbourhoods.
    case "ears": return show(2, 100);

    case "caller": {
      const at = en ? .747 : .78;
      return show(0, run(0, 100, at, .909), press(at, "pitch"));
    }
    case "material": case "families": case "lots": {
      const at = id === "material" ? .06 : id === "families" ? en ? .065 : .055 : en ? .083 : .055;
      if (p < at) return show(part - 1, 100, "advance");
      const ponds = en ? .491 : .553;
      if (id === "lots" && p >= ponds) return show(4, 100);
      const end = id === "material" ? .55 : id === "families" ? en ? .175 : .13 : en ? .195 : .24;
      return show(part, run(1, 100, at, end), id === "lots" ? press(ponds) : "");
    }
    case "beat": {
      const at = en ? .11 : .145;
      return show(4, run(100, 1300, at, en ? .325 : .375), p > at - .05 && p < .29 ? "many" : "");
    }
    case "rules": return show(4, 1300, point("other", [.18, .299], [.196, .321])
      || point("single", [.708, .765], [.74, .779]) || point("many", [.776, .811], [.789, .835]));
    case "vary": {
      const pick = en ? .152 : .156;
      if (p < pick) return show(4, 1300);
      return show(5, 0, p < pick + .13 ? "select" : "");
    }
    case "average": case "fixed": {
      const pick = en ? .131 : .115;
      if (id === "fixed" && p < pick) return show(5, 1300);
      const draw = id === "average" ? en ? .516 : .528 : en ? .598 : .565;
      const many = id === "average" ? en ? .733 : .79 : en ? .808 : .738;
      if (p < draw - .025) return show(part, 0, id === "fixed" && p < pick + .13 ? "select" : "");
      if (p < many - .025) return show(part, run(0, 100, draw, draw + .047), p < draw + .06 ? "single" : "");
      return show(part, run(100, 1300, many, many + .081), p < many + .081 ? "many" : "");
    }
    case "kept": {
      // The same three ponds at generation 13, each while its rule is summed up.
      const vary = en ? .313 : .297, same = en ? .657 : .637;
      return show(p < vary ? 4 : p < same ? 5 : 6, 1300);
    }

    case "ruler": return show(0, run(0, 100, en ? .283 : .247, en ? .566 : .559),
      point("advance", [.733, .838], [.736, .84]));
    case "century": return notches(1, en ? .127 : .112, en ? .349 : .391);
    case "disc": return notches(3, .04, .292, en ? .645 : .66);
    case "sun": return notches(6, en ? .021 : .02, en ? .441 : .469, en ? .871 : .896);
    case "tenfold": return show(8, 100);
    case "dwarf": return notches(9, en ? .333 : .415, en ? .575 : .633);
    case "fuel": return notches(11, .025, en ? .247 : .316, en ? .585 : .61);
    case "dot": case "fifth": return setDemo(el, 0, 0);
    case "ending": {
      const present = en ? .55 : .49;
      return show(0, p < present ? run(0, 528, .04, present) : run(528, 792, present, .9));
    }
  }
};
