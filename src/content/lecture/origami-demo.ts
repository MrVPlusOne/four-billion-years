import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";

// The two takes place several instructions on opposite sides of a pause.
// Keep every movement a function of the playhead, including partial turns.
export const demonstrateOrigami: Lesson["demonstrate"] = (el, id, step, progress) => {
  const p = progress * 100, en = lang() === "en", still = reducedMotion();
  const show = (part: number, tick = 100, action = "") => setDemo(el, part, Math.round(tick), action);
  const at = (zh: number, english: number) => en ? english : zh;
  const press = (start: number, name = "advance") => p >= start - 6 && p < start ? name : "";
  const motion = (start: number, end: number, from = 0, to = 100) => {
    const f = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return from + (to - from) * (still ? Math.round(f) : f);
  };
  const advance = (start: number, end: number) =>
    p < start ? show(step, 100, press(start)) : show(step + 1, motion(start, end));

  switch (id) {
    // In the first plate 12 and 119 select ruler marks. View 1 turns
    // the whole crystal. View 0 follows the original 360-unit slider.
    case "ruler": {
      const choose = at(54, 49);
      return show(p < choose ? 0 : 119, 0, p >= choose && p < choose + 10 ? "select" : "");
    }
    case "turn":
      return show(p < at(5, 7) ? 119 : p < at(13, 16) ? 12 : 0, 0, p < 22 ? "select" : "");
    case "pocket": {
      const front = at(28, 30), next = at(34, 35);
      if (p < front) return show(1, motion(1, 15, 0, 107), press(front, "front"));
      return show(0, motion(next, next + 10, 0, 20), press(next));
    }
    case "studs": return show(0, motion(4, 18, 20, 40), press(4));
    case "model": {
      const next = at(36, 32);
      return show(0, motion(next, next + 19, 40, 80), press(next));
    }
    case "unwind": return show(0, motion(4, 28, 80, 180), press(4));
    case "rewind": {
      const next = at(34, 37);
      return show(0, p < next ? motion(at(11, 12), 20, 180, 240) : motion(next, next + 8, 240, 360),
        press(at(11, 12)) || press(next));
    }
    case "limits": return show(0, 360);

    case "grid": case "contact": return show(step);
    case "clash": {
      const down = at(57, 61);
      if (p < 6) return show(0, 100, "advance");
      if (p < down) return show(1, motion(6, 16), press(down));
      return show(2, motion(down, down + 11));
    }
    case "draw": return p < 5 ? show(2, 100, "advance") : show(3, 0);
    case "release": {
      const again = at(56, 63);
      if (p < again) return show(3, motion(at(5, 9), at(20, 23)), press(again));
      return show(4, motion(at(66, 73), 92));
    }
    case "catalogue": return advance(at(32, 29), 38);
    case "overlay": return advance(6, at(45, 40));
    case "gallery": {
      const tap = at(61, 52);
      return show(p < tap ? 6 : p < tap + 12 ? 14 : p < at(86, 80) ? 15 : 16, 100, p >= tap ? "gallery" : "");
    }
    case "swap": return advance(at(49, 39), at(62, 59));
    case "best": return advance(7, 12);
    // A tick in these four runs is one attempted turn on every chain.
    case "run": {
      const undo = at(35, 33), start = at(65, 62);
      if (p < undo) return show(8, 100, press(undo, "undo"));
      if (p < start) return show(9, 100, press(start, "run"));
      return show(10, motion(start, 97, 0, 1024));
    }
    case "rings": case "bias": return show(10, 1024);
    case "replay": {
      const change = at(7, 12);
      return p < change ? show(10, 1024) : show(11, motion(change, at(22, 26), 0, 1024), p < change + 9 ? "select" : "");
    }
    case "fresh": {
      const change = at(51, 47), end = at(65, 58);
      if (p < 5) return show(11, 1024, "fresh");
      if (p < change) return show(12, motion(5, 21, 0, 1024));
      return show(13, motion(change, end, 0, 1024), p < end ? "select" : "");
    }

    // Two separate excursions in water. The dot peaks at ticks 25 and 75.
    case "stretch": return show(1, motion(at(45, 49), at(78, 76), 0, 50) + motion(at(85, 81), 98, 0, 50));
    case "grip": return advance(6, at(21, 29));
    case "charge": return advance(at(34, 31), at(57, 56));
    case "lower": case "capillary": return show(3);
    case "leave": return advance(4, at(36, 31));
    case "contrast": return advance(6, 12);

    case "loaded": return show(0);
    case "ordinary": {
      const start = at(20, 22);
      if (p < start) return show(0, 100, press(start));
      return show(1, motion(start, 40, 0, 40) + motion(56, 94, 0, 60));
    }
    case "stick": return advance(at(9, 12), at(37, 41));
    case "fibre": return p < 5 ? show(2, 100, "advance") : show(3, motion(at(39, 36), 69));
    case "oxygen": return advance(at(9, 14), at(25, 35));
    case "race": return advance(at(40, 44), 97);
    case "double": return advance(at(33, 40), at(79, 76));
    case "crowd": return advance(at(10, 15), at(31, 26));
    case "pick": return show(7);
    case "ends": {
      const last = at(31, 30);
      if (p < 4) return show(7);
      return p < last ? show(8, motion(4, at(14, 16))) : show(9, motion(last, last + 15));
    }
    case "dilute": return show(9);
    case "counts": {
      const thin = at(55, 57);
      return show(p < 7 ? 9 : p < thin ? 10 : 11, 100, press(7, "time") || press(thin, "dilute"));
    }
    case "mixture": return show(p < 7 ? 11 : 12, 100, press(7, "time"));
    case "closeup": {
      const restore = at(39, 41), usual = at(56, 59), low = at(64, 66);
      if (p < 6) return show(12, 100, "zoom");
      if (p < restore) return show(13, motion(6, 29));
      if (p < usual) return show(14, motion(restore, restore + 11), p < restore + 8 ? "oxygen" : "");
      if (p < low) return show(15, 100, "kind");
      return show(16, motion(low, 91), p < low + 8 ? "oxygen" : "");
    }

    case "shape": return show(0, 0);
    case "edge": return show(0, motion(17, at(47, 41)), press(17));
    case "side": return show(0, motion(5, at(31, 34), 100, 200), press(5));
    case "neighbour": return show(0, 200);
    case "arrows": {
      const split = at(60, 55);
      return show(0, motion(4, 17, 200, 300) + motion(split, split + 13), press(4) || press(split));
    }
    case "normal": return show(0, motion(4, 15, 400, 500), press(4));
    case "source": {
      const back = at(56, 50);
      if (p < 8) return show(0, 500);
      return show(Number(p < back), 0, p < 20 || (p >= back && p < back + 11) ? "select" : "");
    }

    case "bumps": case "trade": return show(0, 0);
    case "hide": {
      const hide = at(22, 24);
      if (p < 6) return show(0, 0, "advance");
      return show(1, p < hide ? 0 : 300, press(hide, "cover"));
    }
    case "five": {
      if (p < 5) return show(1, 300, "cover");
      if (p < 85) return show(1, 0, press(85));
      return show(2, p < 95 ? 0 : 300, press(95, "cover"));
    }
    case "seven": {
      const reveal = at(47, 50);
      return show(2, p < reveal ? 300 : 0, press(reveal, "cover"));
    }
    case "swing": {
      const second = at(68, 71);
      if (p < 10) return show(2, 0, press(10));
      // Highlight the two additional pairs in the table before folding them.
      if (p < second) return show(p < at(51, 58) ? 3 : 5, motion(10, 22), press(second));
      return show(4, motion(second, 86, 100, 200));
    }
  }
};
