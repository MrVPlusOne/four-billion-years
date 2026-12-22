import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";

export const demonstrate: Lesson["demonstrate"] = (el, id, part, progress) => {
  const p = progress * 100, en = lang() === "en", still = reducedMotion();
  const show = (layer: number, tick: number, gesture = "") => setDemo(el, layer, Math.round(tick), gesture);
  const press = (at: number, action = "advance") => p >= at - 6 && p < at ? action : "";
  const during = (at: number, action: string) => p >= at && p < at + 13 ? action : "";
  const move = (a: number, b: number, start: number, end: number) => {
    const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
    return a + (b - a) * (still ? Math.round(t * 4) / 4 : t);
  };
  const next = (from: number, at: number, end: number) =>
    show(part, move(from, from + 100, at, end), press(at));

  switch (id) {
    case "square": return show(0, 0);
    case "daughter": return next(0, en ? 11 : 8, en ? 53 : 59);
    case "caught": return next(100, en ? 9 : 7, en ? 43 : 39);

    // The same 720 eighths of a year, once with and once without the checkpoint.
    case "lifetime": {
      const play = en ? 42 : 54;
      if (p < 8) return show(0, 200, press(8, "group"));
      return show(1, move(0, 240, play, 98), press(play, "play"));
    }
    case "older":
      return show(1, p < 36 ? move(240, 480, 3, en ? 10 : 16) : move(480, 720, 37, en ? 43 : 49),
        during(4, "speed"));
    case "retry": {
      const play = en ? 27 : 22;
      return show(1, 720, p < play ? "broken" : p < (en ? 35 : 30) ? "play" : "");
    }
    case "broken": {
      const play = en ? 29 : 23, slow = en ? 55 : 52;
      if (p < 9) return show(1, 720);
      // Hold the last ordinary cell until the voice points to row six.
      const tick = p < slow ? move(0, 160, play, en ? 37 : 31)
        : p < 74 ? move(161, 196, slow, 73) : move(196, 197, 74, en ? 82 : 88);
      return show(2, tick, press(play, "play") || during(9, "check") || during(slow, "speed"));
    }
    case "lost":
      // The first family dies out between tick 200 and 201. Hold that
      // absence before the new four-hit family appears in the next row.
      if (p < 45) return show(2, p < 10 ? move(197, 199, 2, 8) : move(199, 201, 10, en ? 19 : 15));
      return show(2, p < 66 ? move(201, 203, 58, 65) : move(203, 240, 66, en ? 87 : 80));
    case "meaning": return show(2, move(240, 720, 3, en ? 27 : 25), during(4, "speed"));
    case "edge": {
      const zoom = en ? 25 : 32.8;
      return p < zoom ? show(2, 720, press(zoom, "zoom")) : show(3, 0);
    }
    case "gain": return next(0, en ? 78 : 72, en ? 90 : 85);
    case "push": return show(3, p < 50 ? move(100, 200, 6, 29) : move(200, 300, en ? 72 : 68, en ? 89 : 85),
      press(6) || press(en ? 72 : 68));
    case "pairs": {
      const group = en ? 36 : 35;
      return p < group ? show(3, 300, press(group, "group")) : show(4, 0);
    }
    case "tally": {
      const one = en ? 31 : 36, far = en ? 35 : 41, near = en ? 45 : 50, play = en ? 65 : 72;
      if (p < one) return show(4, 0, press(one));
      if (p < far) return show(4, 1);
      if (p < near) return show(7, 1, "far");
      return show(4, move(1, 20, play, 97), during(near, "near") || press(play, "play"));
    }
    case "firstpair": {
      const far = en ? 44 : 56, near = en ? 77 : 76;
      if (p < far) return show(4, 20);
      return p < near ? show(7, 20, during(far, "far")) : show(4, 20, during(near, "near"));
    }
    case "trygap": {
      const play = en ? 12 : 14, reset = en ? 30 : 28;
      return show(4, 20, p < play ? "gap" : p < play + 8 ? "play" : during(reset, "reset"));
    }
    case "gap": {
      const play = 38;
      if (p < 5) return show(4, 20);
      return show(5, move(0, 20, play, en ? 48 : 46), during(5, "layout") || press(play, "play"));
    }
    case "equal": {
      const slow = en ? 49 : 46;
      if (p < 8) return show(5, 20);
      if (p < slow) return show(4, 0, during(8, "layout") || press(slow, "slow"));
      return show(6, move(0, 20, slow + 6, en ? 67 : 62), press(slow + 6, "play"));
    }
    case "reason": return show(6, 20);

    case "twocounts": case "fourlocks": case "years": return show(part, 100);
    case "whale": return show(part, 100, p < 22 || p >= 74 && p < 91 ? "options" : "");
    case "fifth": {
      const five = en ? 8 : 5;
      return p < five ? show(4, 100) : show(5, move(0, 100, five, en ? 33 : 25), during(five, "select"));
    }
    case "seventh": {
      const six = en ? 4 : 3.8, seven = en ? 43 : 35.5;
      if (p < six) return show(5, 100);
      return p < seven ? show(6, move(0, 100, six, en ? 9 : 6.5), during(six, "select"))
        : show(7, move(0, 100, seven, en ? 54 : 51.5), during(seven, "select"));
    }

    // Each step is a separate scene. Keep the old control visible while
    // pressing Next, especially before it turns into a restart button.
    case "guest": return show(0, p < 83 ? move(0, 60, en ? 55 : 62, 83) : move(60, 100, 83, 98));
    case "message": return show(0, 100);
    case "backwards": {
      const at = en ? 5 : 7, second = en ? 50 : 44;
      if (p < at) return show(0, 100, press(at));
      return show(1, p < second ? move(0, 72, en ? 10 : 18, second) : move(72, 100, second, en ? 63 : 58));
    }
    case "insert":
      if (p < 9) return show(1, 100, press(9));
      return show(2, p < 60 ? move(0, 66, en ? 29 : 37, en ? 52 : 59)
        : move(66, 100, en ? 66 : 64, en ? 87 : 81));
    case "family": {
      const at = en ? 24 : 28;
      return p < at ? show(2, 100, press(at)) : show(3, p < 57 ? move(0, 33, en ? 29 : 40, en ? 50 : 57) : move(33, 100, en ? 61 : 68, 96));
    }
    case "saved": return show(0, move(0, 100, en ? 42 : 45, en ? 69 : 66));
    case "spikes": {
      const at = en ? 5 : 9;
      return p < at ? show(0, 100, press(at)) : show(1, move(0, 100, at, 47));
    }
    case "join": return p < 9 ? show(1, 100, press(9)) : show(2, move(0, 100, en ? 11 : 10, en ? 37 : 34));

    // One hundred ticks per month. Changing the hazard restarts the rack.
    case "rack": return show(0, 0);
    case "month": {
      const at = 28;
      return p < at ? show(0, 0, press(at)) : show(1, move(0, 100, en ? 34 : 41, en ? 54 : 65));
    }
    case "six": return p < 8 ? show(1, 100, press(8)) : show(2, move(100, 600, 8, en ? 31 : 34));
    case "steady": return p < 10 ? show(2, 600, press(10)) : show(3, move(600, 6000, 10, en ? 80 : 83));
    case "hazard": return show(3, 6000, p >= (en ? 65 : 62) && p < 90 ? "options" : "");
    case "rates": {
      const low = en ? 49 : 46;
      if (p < 6) return show(3, 6000);
      return p < low ? show(4, move(0, 6000, 6, 23), during(6, "select"))
        : show(5, move(0, 6000, low, 67), during(low, "select"));
    }
    case "back": return p < 9 ? show(5, 6000) : show(3, move(0, 6000, 9, en ? 24 : 25), during(9, "select"));
    case "late": return show(0, 24);
    case "drag": return show(0, 24, p < 45 ? "scale" : "");
    case "early": {
      const left = en ? 14 : 19, right = en ? 31 : 49, end = en ? 60 : 71;
      return show(0, p < right ? move(24, 6, 2, left) : move(6, 36, right, end),
        p < left + 4 || (p >= right && p < end + 4) ? "scale" : "");
    }
    case "blind": return show(0, move(36, 24, 1, 8), p < 17 ? "scale" : "");
  }
};
