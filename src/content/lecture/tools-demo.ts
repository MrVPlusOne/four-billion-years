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
    case "days": {
      const nextDay = en ? 5 : 6;
      if (p < nextDay) return show(3, 200, press(nextDay));
      return show(4, p < 32 ? move(200, 470, nextDay, 32) : move(470, 1000, 32, 51),
        p >= (en ? 65 : 63) ? "scale" : "");
    }
    case "rewind": {
      const forward = en ? 76 : 71;
      const day = p < forward ? move(1000, 200, 3, en ? 27 : 22) : move(200, 500, forward, 93);
      return show(day <= 200 ? 3 : 4, day, "scale");
    }

    case "alarmbell": return show(4, 500);

    case "tip": case "guide": case "words": return show(0);
    case "cover": return next(10, 12, en ? 39 : 34);
    case "spear": {
      if (p < 9) return show(1, 100, press(9));
      const spring = 52;
      return show(2, p < spring ? move(0, 45, 10, spring) : move(45, 100, spring, 93));
    }
    case "late": return p >= (en ? 63 : 58) ? show(3, 100, "back") : next(5, 6, 27);
    case "portrait": return next(7, 8, en ? 69 : 66);

    case "glance": return next(9, 11, en ? 90 : 84);
    case "mismatch": return next(8, 8, en ? 81 : 77);
    case "match": return next(5, 6, 47);
    case "cut": return next(en ? 22 : 20, 23, 38);
    case "file": return next(7, 10, en ? 80 : 69);
    case "walk": return p < 9 ? show(5, 100, press(9)) : show(6, 0);
    case "twice": {
      const second = en ? 29 : 27;
      if (p < 17) return show(6, move(0, 100, 6, 12), press(6));
      return show(6, move(100, 200, second, 35), press(second));
    }
    case "many": return p < 8 ? show(6, 200, press(8)) : show(7, 0);
    case "thirty": return show(7, move(0, 30, 6, en ? 26 : 24), press(6, "play"));
    case "trysearch": {
      const choose = en ? 50 : 46, back = en ? 84 : 87;
      return show(7, 30, p < choose ? "" : p < back ? "unique" : "select");
    }
    case "skip": {
      const choose = en ? 16 : 17, back = en ? 91 : 92;
      if (p < choose) return show(7, 30, press(choose, "unique"));
      return p < back ? show(8, 30, hit(choose, "select")) : show(7, 30, hit(back, "select"));
    }
    case "one": {
      const enter = en ? 40 : 39, seven = en ? 66 : 65, eight = 76;
      if (p < (en ? 18 : 19)) return show(8, 30);
      if (p < enter) return show(7, 30, press(enter, "review"));
      if (p < seven) return show(9, move(0, 6, en ? 48 : 45, seven - 3), "advance");
      return show(9, p < eight ? 7 : 8, press(eight) || hit(seven, "advance"));
    }
    case "last": {
      if (p < 7) return show(9, 8, press(7, "review"));
      // Play pauses every thirty rounds. Keep those pauses on the same batch.
      const stops = en ? [12, 37, 46, 55, 61, 64, 66, 70, 79, 89] : [12, 35, 44, 50, 61, 63.5, 64.5, 68, 73, 80];
      for (let k = 0; k < 5; k++) {
        const start = stops[k * 2], end = stops[k * 2 + 1];
        if (p < end) return show(7, move(30 * (k + 1), Math.min(157, 30 * (k + 2)), start, end), press(start, "play"));
      }
      return show(7, 157);
    }
    case "longest": {
      const open = en ? 8 : 5, drag = en ? 45 : 42, start = en ? 57 : 56;
      if (p < open) return show(7, 157, press(open, "review"));
      if (p < start) return show(10, move(20, 1, drag, start - 4), press(start, "play") || (p >= drag ? "scale" : ""));
      return show(11, move(0, 46, start, en ? 74 : 76), p >= (en ? 84 : 86) ? "scale" : "");
    }

    case "join": {
      if (p < 7) return show(0, 100, press(7));
      const second = en ? 23 : 33;
      if (p < second) return show(1, move(0, 100, 7, second - 3), press(second));
      return show(2, move(0, 100, second, en ? 38 : 52));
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
    case "treatment": return next(en ? 8 : 6, en ? 61 : 53, en ? 84 : 79);
    // The first fibre forms at 22.77% of a crossing. Keep the cell round
    // while the question is open, then let the fibre catch it on screen.
    case "race": {
      const start = en ? 12 : 10;
      return p < start ? show(2, 100, press(start)) : show(3, move(0, 21, en ? 85 : 83, 99));
    }
    case "fibre": return show(3, p < 23 ? move(21, 24, 6, 22) : move(24, 100, 23, 45));
    case "crossing": return next(10, 15, en ? 80 : 83);
    // Keep all 64 cells at the start while explaining both marks.
    case "batches": {
      const at = en ? 27 : 29;
      return p < at ? show(4, 100, press(at)) : show(5, 0);
    }
    case "counts": {
      const second = en ? 67 : 71;
      return p < second ? show(5, move(0, 100, 4, en ? 40 : 25), press(second, "cell"))
        : show(6, move(0, 100, second, en ? 80 : 85));
    }
    case "mean": return show(6, 100, p >= (en ? 40 : 39) ? "scale" : "");
    case "six": return show(7, move(12, 6, 0, en ? 8 : 10), p < 15 ? "scale" : "");
    case "more": return show(7, move(6, 24, 1, en ? 18 : 16), p < 22 ? "scale" : "");
    case "again": {
      const high = en ? 21 : 19, back = en ? 39 : 36, fresh = en ? 51 : 50;
      if (p < high) return show(7, move(24, 6, 0, 5), p < 9 ? "scale" : "");
      if (p < back) return show(7, move(6, 24, high, 27), p < 30 ? "scale" : "");
      if (p < fresh) return show(7, move(24, 12, back, fresh - 5), press(fresh, "resample") || "scale");
      return show(8, move(0, 100, fresh, en ? 58 : 55), p >= 86 ? "resample" : "");
    }

    // The two patches stay unselected until the lecturer takes a turn.
    case "ten": return show(0, 0);
    case "fan": {
      if (p < 11) return show(0, 0);
      if (p < 18) return show(9, 0);
      if (p < 51) return show(10, 0, press(51));
      return show(0, move(0, 100, 51, 55), p >= (en ? 82 : 80) ? "choose" : "");
    }
    case "touch": {
      if (p < 8) return show(0, 100);
      const at = en ? 32 : 36, other = en ? 54 : 60, back = en ? 80 : 84;
      if (p < other) return show(1, move(100, 200, at, at + (en ? 4 : 6)), hit(8, "select") || press(at));
      return p < back ? show(2, 200, hit(other, "select")) : show(1, 200, hit(back, "select"));
    }
    case "corner": {
      const five = en ? 49 : 40;
      if (p < 32) return show(1, move(200, 300, 4, 19), press(4));
      return show(1, move(300, 400, five, five + 6), press(five));
    }
    case "alone": {
      const solo = en ? 34 : 32, both = en ? 63 : 61;
      if (p < solo) return show(1, move(400, 500, 7, 15), press(7) || press(solo, "solo"));
      return p < both ? show(3, 500, press(both, "solo")) : show(1, 500);
    }
    case "flip": {
      const five = en ? 45 : 38, six = en ? 65 : 58, seven = en ? 77 : 71;
      if (p < (en ? 28 : 22)) return show(1, 500);
      if (p < five) return show(4, 500, "scale");
      if (p < six) return show(p < six - 6 ? 1 : 5, 400, "scale");
      if (p < seven) return show(p < seven - 5 ? 1 : 6, 500, "scale");
      return show(1, 600);
    }
    case "lineage": {
      if (p < 10) return show(1, 600, "compare");
      const plain = en ? 55 : 46, steps = en ? 81 : 73;
      const selected = p < plain || p >= steps;
      return show(selected ? 7 : 8, 600, hit(23, "select") || hit(plain, "select") || hit(steps, "select"));
    }

    case "gut": return show(0, move(0, 100, 35, en ? 68 : 72));
    case "receive": return next(en ? 10 : 7, 11, en ? 65 : 58);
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
