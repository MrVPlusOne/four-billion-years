import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";

// In a walkthrough each press spans 100 ticks. In the trial grid a tick
// is a complete batch, so a seek can never leave a partly sampled comparison.
export const demonstrateLetters: Lesson["demonstrate"] = (el, id, step, progress) => {
  const p = progress * 100, en = lang() === "en", still = reducedMotion();
  const show = (part: number, tick = 100, gesture = "") => setDemo(el, part, Math.round(tick), gesture);
  const during = (a: number, b: number) => p >= a && p < b;
  const press = (at: number, action = "advance") => during(at - 6, at) ? action : "";
  const run = (start: number, end: number) => {
    const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return still ? Math.round(t) : t;
  };
  const advance = (from: number, starts: number[], span = 8, action = "advance") => {
    let tick = from * 100, gesture = "";
    for (const start of starts) {
      tick += run(start, start + span) * 100;
      if (during(start - 4, start)) gesture = action;
    }
    show(0, tick, gesture);
  };

  switch (id) {
    case "zipper": return show(2, 1);
    case "guess": return show(2, Number(p < (en ? 45 : 55)));
    case "partner": {
      const g = en ? 17 : 16, another = en ? 33 : 28, a = en ? 57 : 48;
      const gesture = press(g + 3, "G") || press(another + 2, "another") || press(a + 3, "A");
      return p < another ? show(2, Number(p >= g), gesture) : show(3, Number(p >= a), gesture);
    }

    case "separate": return p < 72 ? show(0, 100, press(72)) : show(1, 100 * run(72, en ? 80 : 83));
    case "grow": {
      const start = en ? 6 : 5, fill = 54;
      if (p < start) return show(1, 100, "advance");
      return p < fill ? show(2, 100 * run(start, start + 9), press(fill)) : show(3, 100 * run(fill, fill + (en ? 13 : 16)));
    }
    case "pieces": return p < 94 ? show(3, 100, press(94)) : show(4);
    case "predictions": {
      const start = en ? 72 : 65;
      return p < start ? show(4, 100, press(start)) : show(5, 100 * run(start, en ? 99 : 98));
    }
    case "record": return p < 6 ? show(5, 100, "advance") : show(6);
    case "again": return p < 6 ? show(6, 100, "advance") : show(7, 100 * run(6, en ? 44 : 37));
    case "uncover": {
      const trace = en ? 61 : 56;
      if (p < 6) return show(7, 100, "advance");
      return show(8, Number(p >= trace), during(trace - 5, trace + 5) ? "trace" : "");
    }
    case "light": return show(8, 1);
    case "mean": {
      const mean = en ? 7 : 11, swap = en ? 31 : 34;
      return show(8, p < mean ? 1 : p < swap ? 2 : 3, press(mean, "mean") || (during(swap, swap + 10) ? "switch" : ""));
    }

    case "adaptor": return show(0, 0);
    case "pairing": return advance(0, [en ? 59 : 45], 7);
    case "arrival": return advance(1, en ? [33, 65] : [28, 61], 11);
    case "join": return advance(3, [en ? 15 : 13], 7);
    case "advance": return advance(4, [en ? 29 : 26], 30);
    case "cycle": return advance(5, en ? [13, 21, 27, 35, 55, 62, 69, 77] : [16, 21, 27, 32, 49, 56, 62, 68], 5);
    case "release": return advance(13, [en ? 50 : 63], 7);
    case "insert": return show(0, 1400);
    case "lost": case "restore": {
      const inserted = (id === "lost") === (p >= 6);
      return show(Number(inserted), inserted ? 1700 : 1400, during(6, 21) ? "switch" : "");
    }
    case "third": case "neighbours": case "first": return show(step);
    case "second": return show(p < 8 ? 2 : p < 93 ? 1 : 0, 100, during(8, 24) || p >= 93 ? "switch" : "");
    case "cushion": return show(p < 7 ? 0 : 2, 100, during(7, 21) ? "switch" : "");

    case "wait": return show(0, 0);
    case "refill": {
      const start = en ? 45 : 49;
      return show(0, run(start, start + 8) * 100, press(start));
    }
    case "equilibrium": return advance(1, en ? [23, 35] : [34, 47], 6, "again");
    case "escort": return advance(3, [en ? 35 : 31], 8);
    case "spend": return advance(4, [en ? 10 : 14], 20);
    case "drop": return advance(5, [2], 8);
    case "race": return advance(6, en ? [1, 9, 37] : [1, 9, 43], 7);
    case "batch": {
      const start = en ? 23 : 22;
      return p < start ? show(0, 900, press(start)) : show(1, 1, during(en ? 44 : 37, en ? 55 : 49) ? "switch" : "");
    }
    case "paid": case "paytry": return show(1, 1);
    case "reject": return show(p < 7 ? 1 : 2, 1, during(7, 22) ? "switch" : "");
    case "fractions": case "twice": return show(2, 1);
    case "many": return p < 7 ? show(2, 1, "many") : show(3, 1 + 99 * run(7, 36), p < 19 ? "many" : "");
    case "challenge": return show(3);
    case "fast": return show(p < 8 ? 3 : 4, 100, p < 18 ? "scale" : "");
    case "slow": {
      const left = en ? 26 : 31;
      return show(p < 5 ? 4 : p < left ? 3 : 5, 100, p < 12 || during(left - 4, left + 9) ? "scale" : "");
    }
    case "gate": return show(p < 6 ? 5 : 3, 100, p < 15 ? "scale" : "");

    case "inside": return show(0);
    case "tips": {
      const bond = en ? 35 : 41;
      if (p < 5) return show(0, 100, "advance");
      if (p < bond) return show(1, 100 * run(en ? 10 : 16, en ? 28 : 34), press(bond));
      return show(2, 100 * run(bond, bond + 7));
    }
    case "return": {
      const exit = en ? 13 : 10, back = en ? 43 : 36, twice = en ? 54 : 48;
      if (p < 3) return show(2, 100, "advance");
      if (p < exit) return show(3, 100 * run(3, exit - 1), press(exit));
      if (p < back) return show(4, 100 * run(exit, exit + 8), press(back, "back"));
      return show(p < twice ? 3 : 2, 100, press(twice, "back"));
    }
    case "heart": return show(2);
    case "before": case "after": {
      const to = id === "before" ? 1 : 2;
      return p < 4 ? show(step) : show(to, 100 * run(4, en ? 12 : 9), p < 16 ? "switch" : "");
    }
  }
};
