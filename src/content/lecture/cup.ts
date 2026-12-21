import { C, arrow, easeInOut, mix, reducedMotion, wash } from "../../sims/lib";
import { bloom, fill, grain, line, plate } from "../../sims/illustration";

// A constant length of tissue curls into a circular arc. A parallel ray
// travels down and left, so x + slope * y is constant along it.
const halfLength = 161;
const top = 17;
const gold = mix(C.energy, C.ink, .26);

function receptor(lit: boolean) {
  return plate(16, 34, c => {
    const body = new Path2D("M2 2Q8 -1 14 2L15 21Q15 30 8 33Q1 30 1 21Z");
    const pigment = lit ? C.energy : C.membrane;
    fill(c, body, mix(pigment, C.paper, lit ? .42 : .7));
    c.save();
    c.clip(body);
    bloom(c, 3, 7, 9, 20, pigment, .63, 9);
    bloom(c, 13, 25, 7, 14, C.ink, .33, 13);
    grain(c, body, .6);
    c.restore();
    line(c, body, C.inkSoft, 1);
    line(c, "M3 6Q8 4 13 6M3 9Q8 7 13 9M3 12Q8 10 13 12M3 15Q8 13 13 15", wash(C.ink, .69), .85);
    fill(c, "M6 20Q10 17 11 23Q11 29 7 28Q3 26 6 20", mix(C.ink, pigment, .3));
  });
}

/** Draw only while the audio is advancing through a bend or a change of
 * lighting. Seeking to a time reconstructs that exact shape and shadow. */
export function lightCup() {
  const field = plate(520, 280, c => {
    const sea = new Path2D("M35 147Q52 51 169 62T387 39Q483 46 486 133T412 228Q273 275 141 244T35 147Z");
    c.clip(sea);
    bloom(c, 208, 156, 235, 111, C.membrane, .11, 83);
    bloom(c, 401, 127, 99, 119, C.machine, .12, 13);
    grain(c, sea, .12);
  });
  const cells = [receptor(false), receptor(true)];
  const canvas = plate(520, 280, () => {});
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  const c = canvas.getContext("2d")!;
  const still = reducedMotion();
  let lastBend = -1, lastSlope = 0;

  function draw(bend: number, slope: number) {
    if (lastBend === bend && lastSlope === slope) return;
    lastBend = bend;
    lastSlope = slope;
    c.clearRect(0, 0, 520, 280);
    c.drawImage(field, 0, 0, 520, 280);
    c.save();
    c.translate(260, 0);
    if (slope < 0) c.scale(-1, 1);
    const k = Math.abs(slope);
    const angle = Math.max(.0001, bend * 1.55);
    const radius = halfLength / angle;
    const x = (u: number) => radius * Math.sin(angle * u);
    const y = (u: number) => 211 - radius * (1 - Math.cos(angle * u));
    const ray = (u: number) => x(u) + k * (y(u) - top);
    // Only rays between the two lips enter. On the illuminated branch the
    // projection increases monotonically. The far lip cuts off the rest.
    function hit(source: number) {
      let lo = -1, hi = 1;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (ray(mid) < source) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    }
    const edge = hit(ray(1));
    const light = new Path2D();
    light.moveTo(ray(-1), top);
    light.lineTo(ray(1), top);
    for (let i = 60; i >= 0; i--) {
      const u = -1 + (edge + 1) * i / 60;
      light.lineTo(x(u), y(u));
    }
    light.closePath();
    fill(c, light, wash(C.energy, .17));
    c.save();
    c.clip(light);
    bloom(c, ray(0) - 55, 161, 136, 99, C.energy, .24, 57);
    c.restore();
    for (let i = 0; i < 11; i++) {
      const source = ray(-1) + (i + .5) / 11 * (ray(1) - ray(-1));
      const u = hit(source);
      line(c, `M${source} ${top}L${x(u)} ${y(u)}`, i % 2 ? wash(gold, .62) : gold, i % 2 ? 1 : 1.8);
      if (i % 4 === 1) arrow(c, source - k * 16, top + 16, source - k * 37, top + 37, gold, 2.2);
    }
    // A narrow break at the rim separates the incoming bundle from the
    // shaded wall. The last illuminated cell follows the limiting ray.
    line(c, `M${ray(1)} ${top}L${x(1)} ${y(1)}L${x(edge)} ${y(edge)}`, gold, 2);
    const membrane = new Path2D();
    for (let i = 0; i <= 100; i++) {
      const u = i / 50 - 1;
      membrane.lineTo(x(u) + 31 * Math.sin(angle * u), y(u) + 31 * Math.cos(angle * u));
    }
    line(c, membrane, C.ink, 14);
    line(c, membrane, mix(C.membrane, C.paper, .63), 10);
    line(c, membrane, wash(C.machine, .72), 4);
    for (let i = 0; i < 24; i++) {
      const u = (i + .5) / 12 - 1;
      c.save();
      c.translate(x(u), y(u));
      c.rotate(-angle * u);
      c.drawImage(cells[Number(u <= edge)], -7, 0, 14, 31);
      line(c, "M0 26L0 35M-3 35Q0 32 3 35", C.inkSoft, 1);
      c.restore();
    }
    c.restore();
  }

  return {
    canvas,
    show(p: number, introduction: boolean) {
      const start = introduction ? .23 : .18;
      const bend = still ? Number(p >= start) : easeInOut((p - start) / .1);
      const turn = introduction ? 0 : still ? Number(p > .6) : easeInOut((p - .46) / .24);
      draw(bend, (.42 + .69 * bend) * (1 - 2 * turn));
    },
  };
}
