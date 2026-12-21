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
  function notches(first: number, ...times: number[]) {
    let i = first - 1;
    for (const at of times) {
      if (p < at) return show(i, 100, press(at));
      i++;
      if (p < at + .105) return show(i, run(0, 100, at, at + .105));
    }
    show(i, 100);
  }
  switch (id) {
    case "ribbon": return show(0, 0, point("advance", [.66, .75], [.69, .79]) || point("other", [.82, .9], [.83, .91]));
    case "pairing": return show(0, 0, point("advance", [.64, .73], [.58, .65]) || point("both", [.73, .8], [.65, .73]));
    case "build": return sequence(0, 0, [en ? .05 : .07, .41]);
    case "copy": return sequence(0, 1, [.06, en ? .36 : .39]);
    case "badges": return sequence(0, 2, [.11, .23], [.28, en ? .4 : .36]);
    case "dent": {
      const at = en ? .16 : .11;
      return show(p < at ? 0 : 1, 400, p >= at && p < at + .09 ? "switch" : "");
    }

    case "joined":
      // The edited triangle and the random change appear 62% and 65%
      // of the way through their moves, respectively.
      return sequence(0, 0, [.035, .09], [.125, en ? .505 : .425], [en ? .58 : .56, en ? .86 : .91]);
    case "twin": return sequence(0, 3, [.035, en ? .215 : .145], [en ? .29 : .245, en ? .56 : .53], [en ? .715 : .735, .8]);
    case "spread":
      if (p < (en ? .45 : .43)) return sequence(0, 6, [.04, en ? .19 : .18]);
      return show(1, 700, p < .55 ? "switch" : "");
    case "off":
      if (p < .05) return show(1, 700, "reset");
      return sequence(1, 0, [en ? .115 : .09, .135], [.14, .174], [.18, .235],
        [.418, .49], [en ? .52 : .5, en ? .62 : .58], [en ? .71 : .64, en ? .795 : .705]);

    case "quick": return sequence(0, 0, [en ? .33 : .38, en ? .46 : .465], [.815, en ? .93 : .92]);
    case "second":
      if (p >= .6) return show(0, 400, point("other", [.71, .8], [.68, .81]));
      return sequence(0, 2, [en ? .09 : .065, en ? .177 : .143], [en ? .206 : .237, en ? .32 : .346]);
    case "slow":
      if (p < .05) return show(0, 400, "reset");
      if (p < .09) return show(0, 0);
      if (p < .14) return show(1, 0, "switch");
      return sequence(1, 0, [.15, .222], [en ? .24 : .255, en ? .305 : .32], [en ? .535 : .54, .686], [en ? .76 : .715, .82]);
    case "blank": return sequence(1, 4, [.06, en ? .325 : .305]);
    case "heat": return sequence(1, 5, [en ? .565 : .665, en ? .68 : .765]);
    case "limit": return show(1, 600);
    case "reuse":
      if (p < (en ? .47 : .41)) return sequence(1, 6, [.055, en ? .355 : .31]);
      return show(0, 700, p < .57 ? "switch" : "");

    case "birds": return show(0, 0);
    case "choose": return show(0, 0, point("both", [.07, .23], [.09, .26])
      || point("advance", [.44, .53], [.42, .51]) || point("hear", [.73, .88], [.65, .77]));
    case "low": {
      const at = en ? .30 : .274;
      return show(p < .04 ? 0 : p < at ? 1 : 2, 0, p >= .04 && p < .14 ? "select" : press(at));
    }
    case "replace": {
      const at = en ? .176 : .145;
      return show(p < at ? 2 : 3, 0, press(at));
    }

    case "ancestor": return show(0, 100, point("advance", [.66, .77], [.59, .67]));
    case "cut": case "borrow": case "neighbours": {
      const end = id === "cut" ? .4 : id === "borrow" ? (en ? .51 : .56) : en ? .405 : .465;
      if (p < .055) return show(part - 1, 100, "advance");
      return show(part, run(0, 100, .055, end));
    }

    case "caller": return show(0, 0, point("pitch", [.80, .88], [.84, .92]));
    case "pitch": return show(0, run(0, 100, .075, en ? .27 : .212), press(.075, "pitch"));
    case "material": case "families": case "lots": {
      if (p < .06) return show(part - 1, 100, "advance");
      const ponds = en ? .44 : .405;
      if (id === "lots" && p >= ponds) return show(4, 100);
      const end = id === "material" ? .55 : id === "families" ? .32 : en ? .18 : .21;
      return show(part, run(1, 100, .06, end), id === "lots" ? press(ponds) : "");
    }
    case "beat": {
      const at = en ? .11 : .145;
      return show(4, run(100, 1300, at, en ? .325 : .375), p > at - .05 && p < .29 ? "many" : "");
    }
    case "rules": return show(4, 1300, point("other", [.17, .27], [.06, .18])
      || point("single", [.55, .62], [.56, .67]) || point("many", [.75, .83], [.72, .84]));
    case "vary":
      if (p < .05) return show(4, 1300);
      return show(5, 0, p < .18 ? "select" : "");
    case "average": case "fixed": {
      if (id === "fixed" && p < .05) return show(5, 1300);
      const draw = en ? .445 : .42;
      const many = id === "average" ? (en ? .635 : .60) : .60;
      if (p < draw - .025) return show(part, 0, id === "fixed" && p < .18 ? "select" : "");
      if (p < many - .025) return show(part, run(0, 100, draw, draw + .047), p < draw + .06 ? "single" : "");
      return show(part, run(100, 1300, many, many + .081), p < many + .081 ? "many" : "");
    }

    case "ruler": return show(0, run(0, 100, .08, en ? .31 : .415), point("advance", [.66, .76], [.57, .69]));
    case "century": return notches(1, .055, en ? .31 : .36);
    case "disc": return notches(3, .04, .292, en ? .645 : .66);
    case "sun": return notches(6, .035, en ? .305 : .36, en ? .745 : .8);
    case "dwarf": return notches(9, en ? .345 : .365, en ? .635 : .56);
    case "fuel": return notches(11, .025, en ? .247 : .316, en ? .585 : .61);
    case "dot": case "fifth": return setDemo(el, 0, 0);
    case "ending": {
      const present = en ? .55 : .49;
      return show(0, p < present ? run(0, 528, .04, present) : run(528, 792, present, .9));
    }
  }
};
