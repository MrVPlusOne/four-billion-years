import { lang } from "../../i18n";
import { reducedMotion } from "../../sims/lib";
import { setDemo } from "./demos";
import type { Lesson } from "./lesson";

/** Drive the actual experiments. A step can be an animation, a measured
 * interval in a simulation or a pause to compare two conditions in place. */
export const demonstrate: Lesson["demonstrate"] = (el, id, _, p) => {
  const en = lang() === "en";
  const still = reducedMotion();
  const run = (a: number, b: number, start: number, end: number) => {
    const f = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return Math.round(a + (b - a) * (still ? Math.round(f * 4) / 4 : f));
  };
  const show = (part: number, tick = 0, action = "") => setDemo(el, part, tick, action);
  const press = (at: number, name = "advance") => (p >= at - 0.055 && p < at ? name : "");
  const step = (start: number, end: number, from: number, to: number) => show(0, run(from, to, start, end), press(start));
  const swap = (tick: number, start: number, back: number) =>
    show(Number(p >= start && p < back), tick, (p >= start && p < start + 0.11) || (p >= back && p < back + 0.11) ? "switch" : "");
  const identity = (part: number, start: number, back: number) => {
    if (p < start) return show(0);
    if (p < back) return show(part, run(0, 100, start, start + 0.12), p < start + 0.13 ? "switch" : "");
    return show(part, run(101, 200, back, Math.min(0.997, back + 0.1)), p < back + 0.12 ? "switch" : "");
  };

  switch (id) {
    case "lip":
      return show(0);
    case "belly":
      return step(0.06, en ? 0.38 : 0.32, 0, 100);
    case "signal":
      return step(0.04, en ? 0.185 : 0.14, 100, 200);
    case "catch":
      return step(0.05, en ? 0.405 : 0.49, 200, 300);
    case "fates":
      return step(en ? 0.09 : 0.06, 0.64, 300, 400);
    case "control":
      return show(0, 400);
    case "swap":
      return swap(400, 0.065, 0.58);
    case "rod":
      return step(0.05, en ? 0.245 : 0.225, 400, 500);
    case "check":
      return swap(500, en ? 0.155 : 0.205, en ? 0.54 : 0.615);

    case "thresholds":
      return show(0);
    case "source":
      return step(0.07, 0.59, 0, 30);
    case "sixth":
      if (p < 0.6) return step(en ? 0.34 : 0.295, en ? 0.55 : 0.49, 30, 90);
      return step(en ? 0.755 : 0.665, en ? 0.93 : 0.84, 90, 270);
    case "colours":
    case "turnup":
      return show(0, 270);
    case "twice": {
      const end = en ? 0.15 : 0.2;
      return show(
        0,
        p < end ? run(270, 281, 0.035, end) : run(281, 560, end, en ? 0.57 : 0.525),
        p >= 0.035 && p < end + 0.07 ? "source" : "",
      );
    }
    case "reliability":
      return show(0, p < 0.125 ? run(560, 571, 0.025, 0.125) : run(571, 840, 0.125, 0.94), p < 0.205 ? "source" : "");
    case "ninth":
      return show(0);
    case "sixcounts": {
      const counts = en ? [0.12, 0.18, 0.235, 0.3, 0.397] : [0.125, 0.19, 0.26, 0.325, 0.415];
      return show(0, counts.filter((at) => p >= at).length, p < 0.11 ? "advance" : "");
    }
    case "rows":
      return p < 0.07 ? show(0, 5, "advance") : show(0, 160);
    case "straight":
      // Reveal the tallies without advancing the 160-reading sample.
      return show(0, 161);
    case "change":
      if (p < 0.08) return show(0, 161, "double");
      return show(1, run(0, 100, en ? 0.92 : 0.945, 0.998));
    case "lag":
    case "window":
      return show(1, 100);
    case "shorter": {
      const start = en ? 0.29 : 0.225;
      return show(2, p < start ? run(0, 60, 0.015, 0.115) : run(60, 152, start, start + 0.1), p < start + 0.17 ? "scale" : "");
    }
    case "catchup": {
      const pause = en ? 0.235 : 0.18;
      if (p < 0.052) return show(2, 152, "running");
      return show(3, run(0, 270, 0.052, pause), p > pause - 0.052 && p < pause ? "running" : "");
    }
    case "stretch":
      return show(1, 270);
    case "reach":
      return show(1, p < 0.14 ? run(270, 311, 0.02, 0.14) : run(311, 580, 0.14, 0.45), p < 0.2 ? "length" : "");

    // Each of the three rows starts with the same amplitude. The zoom,
    // the three-way race and its equal-diffusion control share that start.
    case "spacing":
      return show(0);
    case "activator":
      return p < 0.075 ? show(0, 0, "advance") : show(1, run(0, 90, 0.21, 0.835));
    case "supply":
      return p < 0.062 ? show(1, 90, "advance") : show(2, run(90, 300, 0.07, 0.7));
    case "share":
      return show(2, 300);
    case "close":
      return p < 0.08 ? show(2, 300, "advance") : show(3, run(0, 200, 0.18, 0.9));
    case "middle":
      return p < 0.07 ? show(3, 200, "advance") : show(4, run(200, 1200, 0.07, en ? 0.765 : 0.79));
    case "matched":
      return p < 0.075 ? show(4, 1200, "advance") : show(5, run(0, 1200, 0.31, 0.72));
    case "sheet":
      return p < 0.07 ? show(5, 1200, "sheet") : show(6);
    case "guess":
      return show(6);
    case "grow": {
      const second = en ? 0.15 : 0.18;
      if (p < 0.32) return show(6, p < 0.085 ? 0 : p < second ? 1 : 2, press(0.32, "running"));
      return show(6, run(3, 2402, 0.32, 0.9));
    }
    case "measure":
      if (p < 0.056) return show(6, 2402, "running");
      return show(6, p < (en ? 0.255 : 0.295) ? 2403 : p < (en ? 0.36 : 0.39) ? 2404 : 2405);
    case "slice":
      return show(6, run(2405, 2419, 0.34, 0.495));
    case "flat": {
      const release = en ? 0.66 : 0.62;
      if (p < 0.065) return show(6, 2419, "flat");
      if (p < release) return show(7, run(0, 2400, 0.065, 0.545), press(release, "flat"));
      return show(8, run(0, 2400, release, 0.94));
    }
    case "tiles": {
      const slow = en ? 0.716 : 0.68;
      if (p < 0.058) return show(8, 2400, "tiles");
      if (p < 0.33) return show(9, run(0, 2400, 0.058, 0.27), press(0.33, "reseed"));
      if (p < slow) return show(10, run(0, 2400, 0.33, 0.56));
      return show(11, run(0, 1200, slow, 0.938), p < slow + 0.15 ? "diffusion" : "");
    }
    case "seeds": {
      const switchAt = en ? 0.417 : 0.389;
      if (p < (en ? 0.065 : 0.086)) return show(11, 1200, "reaction");
      if (p < switchAt) return show(12, run(0, 2800, 0.17, en ? 0.317 : 0.31));
      return show(13, run(0, 2800, switchAt, 0.66), p < switchAt + 0.11 ? "pattern" : "");
    }

    case "fish":
      return show(0);
    case "wider":
      return step(0.05, en ? 0.22 : 0.25, 0, 73);
    case "streak":
      return step(0.05, en ? 0.195 : 0.235, 73, 161);
    case "history":
      return step(0.045, en ? 0.24 : 0.21, 161, 320);
    case "fork":
    case "freeze":
      return show(0, 320);
    case "half": {
      const back = en ? 0.345 : 0.39;
      if (p < back) return show(0, run(320, 640, 0.01, 0.145), p < 0.17 ? "history" : press(back, "freeze"));
      return show(1, 320);
    }
    case "normal":
      return show(0, 0, p < 0.1 ? "switch" : "");
    case "repeat":
      return identity(1, 0.08, en ? 0.935 : 0.92);
    case "antennae":
    case "lumbar":
      return show(0, 100);
    case "order":
    case "match":
    case "spine":
      return show(0);
    case "legs":
      return identity(2, 0.062, en ? 0.395 : 0.415);
    case "ribs":
      return identity(3, 0.065, en ? 0.38 : 0.31);
    case "web":
      return show(0);
    case "shrink":
      return step(0.065, 0.53, 0, 100);
    case "pieces":
      return step(0.065, 0.255, 100, 200);
    case "clear":
      return step(0.055, en ? 0.31 : 0.235, 200, 300);
    case "duck":
      return show(0, 300);
    case "gremlin":
      return swap(300, 0.07, en ? 0.8 : 0.825);
  }
};
