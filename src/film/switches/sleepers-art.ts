import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import { fission, lobes, pen } from "../cells-art";
import { C, W, H, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { WIDTH, diameter, dividing, type Rod } from "./sleepers-colony";

const violet = mix(C.membrane, C.selfish, .38), indigo = mix(violet, C.ink, .48);
const sea = mix(C.membrane, C.ok, .53);

function water(exposed: boolean) {
  return cached(exposed ? "storm" : "fair", () => plate(W, H, c => {
    c.drawImage(ground(exposed ? "deep" : "paper"), 0, 0, W, H);
    const pigment = exposed ? violet : mix(C.ok, C.energy, .3), random = brushRandom(1447);
    const frame = new Path2D();
    frame.rect(0, 0, W, H);
    fill(c, frame, wash(pigment, exposed ? .13 : .038));
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4, x = 480 + 515 * Math.cos(a), y = 270 + 290 * Math.sin(a);
      const ink = i % 3 ? pigment : exposed ? C.membrane : sea;
      bloom(c, x, y, 145 + 150 * random(), 80 + 130 * random(), ink,
        (exposed ? .17 : .12) * (.44 + random()), i + 6);
    }
    bloom(c, 487, 248, 368, 203, exposed ? C.water : C.card, .34, 9);
    for (let i = 0; i < 2900; i++) {
      const x = W * random(), y = H * random(), r = random() ** 3;
      dot(c, x, y, .3 + 1.45 * r, wash(i % 3 ? pigment : C.paper, .1 + .18 * random()));
    }
    grain(c, frame, exposed ? .26 : .23);
  }));
}

// The wet edge travels ahead of the dense pigment. On the way back the
// very same scallops and flecks retreat, like film running backwards.
function front(k: number, margin: number) {
  const shape = new Path2D();
  shape.moveTo(-10, -10);
  for (let y = -10; y < H + 16; y += 4) {
    const edge = 1570 * k - 185 - y * .45;
    const x = edge + 56 * Math.sin(.025 * y + 4 * k) + 16 * Math.cos(y * .082) + 6 * Math.sin(y * .19 - 9 * k);
    shape.lineTo(x + margin, y);
  }
  shape.lineTo(-10, H + 10);
  shape.closePath();
  return shape;
}

/** A large mark at the seam, or one of the little marks drifting with the drug. */
export function drug(c: Pen, x: number, y: number, a: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
  const d = "M-6 -3L-1 -6 7 -2 5 4 -2 5Z";
  fill(c, d, violet);
  line(c, d, indigo, 1.5);
  line(c, "M-4 -2L-1 -4 3 -2", C.paper, 1.25);
  c.restore();
}

export function liquid(c: Pen, t: number, k: number) {
  c.drawImage(water(false), 0, 0, W, H);
  const random = brushRandom(9849);
  if (k > 0) {
    c.save();
    if (k < 1) {
      fill(c, front(k, 80), wash(violet, .15));
      fill(c, front(k, 38), wash(violet, .23));
      c.clip(front(k, 0));
    }
    c.drawImage(water(true), 0, 0, W, H);
    for (let i = 0; i < 64; i++) {
      const x = 1040 * random() - 40 + 12 * Math.sin(t * .69 + i) + 80 * (k - 1);
      const y = 600 * random() - 30 + 10 * Math.sin(.93 * t + 7 * i);
      const r = random();
      faded(c, .32 + .58 * r, () => drug(c, x, y, i + t * .38, .54 + .55 * r));
    }
    c.restore();
  }
  const mote = brushRandom(487);
  for (let i = 0; i < 174; i++) {
    const x = 1020 * mote() - 30 + Math.sin(.57 * t + 6 * i) * 11;
    const y = 620 * mote() - 40 + Math.cos(t * .44 + 4 * i) * 13;
    dot(c, x, y, .55 + 2.2 * mote() ** 3, wash(i % 3 ? C.card : sea, .4));
  }
}

interface Life {
  sleep?: number;
  pinch?: number;
  burst?: number;
  cut?: number;
  steady?: number;
}

/** The same rod in every view. A sleeper keeps its loop and its outline.
 * Settle cool pigment along its lower edge and let everything inside stop. */
export function rod(c: Pen, p: Rod, t: number, { sleep = 0, pinch = 0, burst = 0, cut = .55, steady = 0 }: Life = {}) {
  if (burst >= 1) return;
  const size = pinch ? dividing(pinch) : p.size;
  const time = t + p.x * .044 + p.y * .07;
  const motion = (1 - sleep) * (1 - steady);
  const angle = p.angle + .016 * Math.sin(time * .82) * motion * (1 - pinch);
  const now = Math.sin(time) * motion;
  bacterium(c, p.x, p.y, size, {
    t: now, angle, pinch, burst, width: diameter(pinch), colour: mix(C.ok, C.ink, sleep * .72),
    cut: lerp(cut, .48, sleep), alpha: 1 - ease(burst, .25, .75),
  });
  if (burst >= .4) return;
  const { neck, gap } = fission(pinch);
  const half = WIDTH / 2;
  const body = lobes(size * (.5 + .27 * pinch), half, neck, size * gap / 100, .045 * half * Math.sin(now) * (1 - pinch));
  faded(c, (1 - sleep) * (1 - clamp(burst * 2.5)), () => {
    c.translate(p.x, p.y);
    c.rotate(angle);
    c.clip(body);
    const jade = cached("jade", () => plate(160, 46, q => {
      bloom(q, 92, 39, 97, 24, C.ok, .46, 3);
      bloom(q, 129, 22, 54, 18, sea, .24, 71);
      bloom(q, 24, 8, 56, 14, C.ok, .15, 6);
    }));
    // As the waist closes, let each daughter carry a full wash.
    const halfSpan = size * (.5 + .27 * pinch), two = ease(pinch, .25, .54);
    const gapWidth = size * gap / 100;
    faded(c, 1 - two, () => c.drawImage(jade, -halfSpan, -23, 2 * halfSpan, 46));
    faded(c, two, () => {
      c.drawImage(jade, -halfSpan, -23, halfSpan - gapWidth, 46);
      c.drawImage(jade, gapWidth, -23, halfSpan - gapWidth, 46);
    });
  });
  faded(c, sleep, () => {
    c.translate(p.x, p.y);
    c.rotate(angle);
    fill(c, body, wash(mix(sea, C.ink, .31), .43));
    line(c, body, C.ink, pen(c, 1.5));
    const cuts = new Path2D();
    for (let i = -48; i < 44; i += 3) {
      cuts.moveTo(i, 21);
      cuts.lineTo(i + 7, 9.5 - 3 * Math.sin(i * .07));
    }
    hatch(c, lobes(size / 2 - 4.2, half - 4.2, 0, 0, 0), cuts, wash(C.ink, .6));
  });
}

/** New stretches of the wall, at the flanks of the lengthening cell.
 * The antibiotic reaches this seam, and a gap opens there. */
export function seam(c: Pen, build: number, arrive: number, tear: number) {
  if (!build) return;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, side);
    for (let i = 0; i < 9; i++) {
      const shift = i === 4 ? -1 : i === 5 ? 1 : 0;
      const x = 6.5 * (i - 4) + 1.6 * shift * tear, k = ease(build, .085 * i, .29);
      const y = -18.6 - 3 * (1 - k) - 2.6 * Math.abs(shift) * tear;
      faded(c, k, () => {
        c.translate(x, y);
        c.rotate(.56 * shift * tear);
        const d = new Path2D();
        d.roundRect(-3.05, -1.7, 6.1, 3.4, .7);
        fill(c, d, mix(C.ok, C.paper, .18));
        line(c, d, C.ink, .55);
        line(c, "M-2 -.55h3", C.paper, .38);
      });
    }
    faded(c, clamp(arrive * 4), () => drug(c, lerp(45, 3, arrive) + 6 * tear, lerp(-48, -23, arrive) - 4 * tear, 1.7 * arrive + tear, .7));
    faded(c, tear, () => {
      const gap = "M1 -21L3 -17 1 -15 4 -10 4 -15 6 -17 5 -21";
      fill(c, gap, C.water);
      line(c, gap, indigo, .66);
    });
    c.restore();
  }
}
