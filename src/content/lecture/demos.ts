import { lang } from "../../i18n";
import { easeInOut, reducedMotion } from "../../sims/lib";

// A tick is a model coordinate, never a count of browser frames. Adjacent
// clips share the same run when the comparison depends on its history.
export function demonstrate(figure: HTMLElement, id: string, step: number, p: number) {
  const still = reducedMotion();
  const ramp = (start: number, end: number, from: number, to: number) =>
    Math.round(from + (to - from) * (still ? Number(p >= (start + end) / 2) : easeInOut((p - start) / (end - start))));
  const run = (from: number, to: number) => Math.round(from + p * (to - from));
  let tick = 0;
  let gesture = "";
  switch (id) {
    // Each invitation holds the frame the clip before it ends on.
    case "clocktry": tick = 72; break;
    case "pooltry": tick = 1800; break;
    case "jumptry": step = 0; tick = 150; break;
    case "lenstry": tick = 100; break;
    case "errortry": tick = 80; break;
    case "bursttry": step = 1; tick = 390; break;
    case "clock":
      tick = ramp(.34, .66, 0, 72);
      if (p > .27 && p < .7) gesture = "time";
      break;
    case "earth":
      tick = p < .5 ? ramp(.03, .31, 72, 133) : ramp(.52, .73, 133, 144);
      gesture = "time";
      break;
    case "pond": tick = run(0, 1140); break;
    case "speed": tick = run(1140, 1800); break;
    case "perfect":
      step = p < .08 ? 0 : 1;
      tick = step ? ramp(.08, .98, 0, 440) : 1800;
      gesture = "rule";
      break;
    case "hill": tick = run(0, 60); break;
    case "valley": {
      // The landscape first uses Large for generation 85 and Wild jumps
      // for generation 97. Hold small steps through the explanation.
      const en = lang() === "en";
      const large = en ? .685 : .639, wild = en ? .787 : .724;
      step = 0;
      tick = p < large ? 60 + Math.floor(25 * p / large)
        : p < wild ? 85 + Math.floor(12 * (p - large) / (wild - large))
        : 97 + Math.round(53 * (p - wild) / (1 - wild));
      if (p >= large && p < wild + .07) gesture = "stride";
      break;
    }
    case "blur": tick = 100; break;
    case "pinhole": tick = ramp(.02, .24, 20, 5) * 5; gesture = "diameter"; break;
    case "widen": tick = ramp(.02, .24, 5, 20) * 5; gesture = "diameter"; break;
    case "focus": tick = ramp(.03, .3, 0, 20) * 5; gesture = "lens"; break;
    case "detour": case "finale": tick = 100; break;
    case "neck": tick = ramp(.05, .42, 0, 38); gesture = "neck"; break;
    case "tall": tick = ramp(.01, .21, 38, 100); gesture = "neck"; break;
    case "master": tick = run(0, 80); break;
    case "fade":
      step = 0;
      tick = p < .3 ? run(80, 180) : Math.round(110 + (p - .3) * 40 / .7);
      if (tick < 108) gesture = "error";
      break;
    case "longer":
      step = 0;
      tick = run(150, 280);
      if (tick < 160) gesture = "error";
      if (tick >= 177 && tick < 207) gesture = "length";
      if (tick >= 238) gesture = "error";
      break;
    case "drift": tick = ramp(.2, .94, 0, 200); break;
    case "small":
      step = p < .53 ? 0 : p < .78 ? 1 : 3;
      tick = step === 0 ? 200 : step === 1 ? ramp(.53, .75, 0, 200) : ramp(.78, .99, 0, 200);
      gesture = step === 3 ? "replay" : "advantage";
      break;
    case "large":
      step = p < .08 ? 3 : 2;
      tick = step === 3 ? 200 : ramp(.08, .88, 0, 200);
      gesture = "size";
      break;
    case "neutral": tick = 200; break;
    case "copies":
      step = p < .8 ? 0 : 1;
      tick = step ? ramp(.8, .96, 0, 390) : Math.round(p * 750);
      if (p >= .75 && p < .87) gesture = "restart";
      break;
    case "waves": tick = run(600, 1200); break;
    case "restore": tick = ramp(.05, .32, 0, 20); break;
    case "pair": tick = ramp(.03, .26, 20, 40); break;
    case "spot": tick = ramp(.01, .61, 40, 160); break;
    case "timing":
      step = p < .69 ? 4 : 5;
      tick = p < .31 ? ramp(.03, .28, 7, 1) : ramp(.32, .56, 1, 7);
      gesture = p < .57 ? "timing" : "grid";
      break;
    case "soup": tick = run(0, 43); break;
    case "commons": case "rooms": tick = 43; break;
  }
  setDemo(figure, step, tick, gesture);
}

/** Updating a cue before lazy mounting is safe. The model reads it on mount. */
export function setDemo(figure: HTMLElement, step: number, tick: number, gesture = "") {
  if (figure.dataset.gesture !== gesture) figure.dataset.gesture = gesture;
  if (figure.dataset.lectureStep === String(step) && figure.dataset.lectureTick === String(tick)) return;
  figure.dataset.lectureStep = String(step);
  figure.dataset.lectureTick = String(tick);
  figure.dispatchEvent(new Event("lecture-step"));
}

/** Hand the live model back to the reader. A later demonstration starts
 * with a clean replay, even if exploration changed every control. */
export function releaseDemo(figure: HTMLElement) {
  delete figure.dataset.lectureStep;
  delete figure.dataset.lectureTick;
  delete figure.dataset.gesture;
  figure.removeAttribute("inert");
  figure.dispatchEvent(new Event("lecture-step"));
}
