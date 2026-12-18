// The closing comparisons redraw only during the short response to a choice.
import { C, animate, easeInOut, mix, reducedMotion } from "./lib";
import { bloom, grain, plate, type Pen } from "./illustration";

/** Pigment for quantitative marks. Its scale stays fixed as a bar changes length. */
export function barInk(ctx: Pen, colour: string) {
  const tile = plate(192, 96, c => {
    c.fillStyle = mix(colour, C.paper, 0.12);
    c.fillRect(0, 0, 192, 96);
    bloom(c, 58, 44, 42, 34, C.paper, 0.13, 67);
    bloom(c, 127, 54, 50, 28, colour, 0.76, 81);
    const paper = new Path2D();
    paper.rect(0, 0, 192, 96);
    grain(c, paper, 0.55);
  });
  const ink = ctx.createPattern(tile, "repeat")!;
  ink.setTransform(new DOMMatrix().scale(0.5));
  return ink;
}

/** Retarget a comparison from its current drawing, even on rapid repeated taps. */
export function transition(host: HTMLElement) {
  let elapsed = 1;
  let paint: (progress: number) => void;
  animate(host, (dt) => {
    if (elapsed >= 1) return;
    elapsed = Math.min(1, elapsed + dt / 0.36);
    paint(easeInOut(elapsed));
  });
  return (render: typeof paint) => {
    paint = render;
    elapsed = reducedMotion() ? 1 : 0;
    paint(elapsed);
  };
}
