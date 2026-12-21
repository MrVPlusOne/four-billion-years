import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";
import { drawing } from "./tools-art";
import "./tools.css";

export const demonstrate: Lesson["demonstrate"] = (el, id, part, progress) => {
  const p = progress * 100, en = lang() === "en", still = reducedMotion();
  const show = (step: number, tick = 100, gesture = "") => setDemo(el, step, Math.round(tick), gesture);
  const press = (at: number, action = "advance") => p >= at - 6 && p < at ? action : "";
  const move = (a: number, b: number, start: number, end: number) => {
    const f = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return a + (b - a) * (still ? Math.round(4 * f) / 4 : f);
  };
  const next = (at: number, start: number, end: number) => p < at
    ? show(part - 1, 100, press(at)) : show(part, move(0, 100, start, end));

  const hit = (at: number, action: string) => p >= at && p < at + 10 ? action : "";
  switch (id) {
    // One tick is a hundredth of a day. Delay the last two spikes and
    // the immune cell until the lecturer points to the cell surface.
    case "bubble": return show(0, 10);
    case "pocket": return p < 9 ? show(0, 10, press(9)) : show(1, move(10, 20, 11, 39));
    case "escape": return p < 8 ? show(1, 20, press(8)) : show(2, move(20, 40, 9, 64));
    case "surface": {
      if (p < 5) return show(2, 40, press(5));
      const meet = en ? 62 : 59;
      if (p < 38) return show(3, move(40, 84, 6, 38));
      return show(3, p < meet ? move(84, 130, 38, meet) : move(130, 200, meet, en ? 79 : 78));
    }
    case "days":
      if (p < 10) return show(3, 200, press(10));
      return show(4, p < 46 ? move(200, 470, 11, en ? 43 : 46) : move(470, 1000, 46, 86));
    case "rewind": {
      const start = en ? 50 : 56;
      if (p < start) return show(4, 1000, p < 34 ? "scale" : "");
      if (p < 74) {
        const day = move(1000, 200, start, en ? 62 : 68);
        return show(day <= 200 ? 3 : 4, day, "scale");
      }
      return show(4, move(200, 500, 74, en ? 84 : 82), "scale");
    }

    case "tip": case "guide": case "words": return show(0);
    case "cover": return next(10, 12, en ? 39 : 34);
    case "spear": {
      if (p < 9) return show(1, 100, press(9));
      const spring = en ? 47 : 52;
      return show(2, p < spring ? move(0, 45, 10, spring) : move(45, 100, spring, 93));
    }
    case "late": return p >= (en ? 65 : 60) ? show(3, 100, "back") : next(5, 6, 27);
    case "portrait": return next(7, 8, en ? 69 : 66);

    case "glance": return next(9, 11, en ? 90 : 84);
    case "mismatch": return next(8, 8, en ? 81 : 77);
    case "match": return next(5, 6, 47);
    case "cut": return next(en ? 22 : 20, 23, 38);
    case "file": return next(7, 10, en ? 72 : 68);
    case "walk": return p < 9 ? show(5, 100, press(9)) : show(6, 0);
    case "twice": {
      const second = en ? 25 : 27;
      if (p < 17) return show(6, move(0, 100, 6, 12), press(6));
      return show(6, move(100, 200, second, 35), press(second));
    }
    case "many": return p < 8 ? show(6, 200, press(8)) : show(7, 0);
    case "thirty": return show(7, move(0, 30, 6, en ? 26 : 24), press(6, "play"));
    case "trysearch": return show(7, 30, p < (en ? 33 : 49) ? "unique" : "select");
    case "skip": {
      const back = en ? 57 : 62;
      if (p < 8) return show(7, 30);
      return p < back ? show(8, 30, hit(8, "select")) : show(7, 30, hit(back, "select"));
    }
    case "one": {
      const enter = en ? 29 : 31, seven = en ? 44 : 52, eight = en ? 60 : 66;
      if (p < enter) return show(7, 30, p < 12 ? "review" : press(enter, "review"));
      if (p < seven) return show(9, move(0, 6, enter, seven - 3), "advance");
      return show(9, p < eight ? 7 : 8, press(eight) || hit(seven, "advance"));
    }
    case "last": {
      if (p < 7) return show(9, 8, press(7, "review"));
      // Play pauses every thirty rounds. Keep those pauses on the same batch.
      const stops = en ? [12, 37, 46, 55, 61, 64, 66, 70, 79, 89] : [12, 35, 44, 50, 55, 58, 60, 64, 73, 80];
      for (let k = 0; k < 5; k++) {
        const start = stops[k * 2], end = stops[k * 2 + 1];
        if (p < end) return show(7, move(30 * (k + 1), Math.min(157, 30 * (k + 2)), start, end), press(start, "play"));
      }
      return show(7, 157);
    }
    case "longest": {
      if (p < 8) return show(7, 157, press(8, "review"));
      const start = en ? 52 : 48;
      if (p < start) return show(10, move(20, 1, en ? 39 : 35, start - 6), press(start, "play") || (p >= (en ? 30 : 26) ? "scale" : ""));
      return show(11, move(0, 46, start, 96));
    }

    case "join": {
      if (p < 7) return show(0, 100, press(7));
      const second = en ? 19 : 28;
      if (p < second) return show(1, move(0, 100, 7, second - 3), press(second));
      return show(2, move(0, 100, second, en ? 49 : 53));
    }
    case "stop": return next(11, 13, 87);
    case "template": return next(9, 15, 53);
    case "compare": {
      if (p >= (en ? 61 : 58)) return show(6, 100, "back");
      if (p < 6) return show(4, 100, press(6));
      const second = en ? 25 : 28;
      return p < second ? show(5, move(0, 100, 6, second - 4), press(second))
        : show(6, move(0, 100, second, en ? 39 : 41));
    }

    case "fetal": return show(0);
    case "afterbirth": return next(9, en ? 41 : 43, 82);
    case "treatment": return next(10, 18, en ? 61 : 57);
    // The first fibre forms at 22.77% of a crossing. Keep the cell round
    // while the question is open, then let the fibre catch it on screen.
    case "race": {
      const start = en ? 16 : 18;
      return p < start ? show(2, 100, press(start)) : show(3, move(0, 21, start, 73));
    }
    case "fibre": return show(3, p < 23 ? move(21, 24, 6, 22) : move(24, 100, 23, 45));
    case "crossing": return next(10, 15, en ? 80 : 83);
    case "batches": return next(10, 42, 96);
    case "counts": {
      const second = en ? 86 : 85;
      return p < second ? show(5, 100, press(second, "cell")) : show(6, move(0, 100, second, 98));
    }
    case "mean": return show(6, 100, p < 40 ? "scale" : "");
    case "six": return show(7, move(12, 6, 0, en ? 8 : 10), p < 15 ? "scale" : "");
    case "more": return show(7, move(6, 24, 1, en ? 18 : 16), p < 22 ? "scale" : "");
    case "again": {
      const fresh = en ? 13 : 15;
      if (p < fresh) return show(7, move(24, 12, 0, fresh - 7), press(fresh, "resample") || "scale");
      return show(8, move(0, 100, fresh, en ? 20 : 23), p >= (en ? 32 : 35) && p < 51 ? "resample" : "");
    }

    // Only the highlighted patch changes when switching the view. No
    // selection is made during the invitation on frame two.
    case "ten": return show(0, 0);
    case "fan": return show(0, move(0, 100, 8, 15), p >= (en ? 46 : 52) ? "choose" : press(8));
    case "touch": {
      if (p < 7) return show(0, 100);
      const at = en ? 39 : 37, other = en ? 56 : 57, back = en ? 77 : 83;
      if (p < other) return show(1, move(100, 200, at, at + 8), hit(7, "select") || press(at));
      return p < back ? show(2, 200, hit(other, "select")) : show(1, 200, hit(back, "select"));
    }
    case "corner":
      if (p < 32) return show(1, move(200, 300, 4, 19), press(4));
      return show(1, move(300, 400, 40, 47), press(40));
    case "alone": {
      const solo = en ? 34 : 32, both = en ? 63 : 61;
      if (p < solo) return show(1, move(400, 500, 7, 15), press(7) || press(solo, "solo"));
      return p < both ? show(3, 500, press(both, "solo")) : show(1, 500);
    }
    case "flip": {
      const five = en ? 23 : 30, six = en ? 34 : 39;
      if (p < 13) return show(1, 500, "scale");
      if (p < five) return show(4, 500, "scale");
      if (p < six) return show(p < six - 5 ? 1 : 5, 400, "scale");
      if (p < 63) return show(p < 55 ? 1 : 6, 500, p < 46 || p >= 55 ? "scale" : "");
      return show(1, 600);
    }

    case "gut": return show(0, move(0, 100, 35, en ? 68 : 72));
    case "receive": return next(10, 11, en ? 60 : 57);
    case "snip": return next(8, 9, en ? 66 : 64);
    case "filter": return next(10, 26, 64);
    case "medicine": return next(6, 7, 85);
    case "albumin": return next(9, 10, 77);
    case "week": return p >= (en ? 52 : 48) ? show(6, 100, "back") : next(en ? 24 : 19, en ? 25 : 21, en ? 50 : 47);
    case "scenes":
      if (!el.querySelector(".sketch")) el.prepend(drawing("objects", "all"));
      return show(0);
  }
};
