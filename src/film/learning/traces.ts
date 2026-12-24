// From one cleft to the memory of a face, and back to the two quiet
// places where a change can outlast the event that made it.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { neuron } from "../cells";
import { boundSites, sodium, synapse } from "./synapse";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, wash } from "../kit";
import { constellation } from "./traces-portrait";
import { atRest, featherEnds } from "./traces-rest";

const { sin, cos } = Math;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("local", zh, en);
  return {
    start: m("local"),
    one: a("一个突触", "A synapse"),
    signal: a("信号来的时候", "whether its own"),
    here: a("自己这一边", "two ends"),
    both: a("是不是也正热闹着", "active together"),
    many: a("数不清的小地方", "Countless little places"),
    gather: a("合起来", "And put together"),
    face: a("你妈妈的脸", "your mother's face"),
    question: m("traces"),
    illness: m("traces", "对一场病的记忆", "The memory of an illness"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const pull = Math.max(p.many, p.both + 1.75);
  // Use one linear clock for the independently eased camera and washes.
  const wide = clamp((t - pull) / clamp(p.gather - pull, 1.65, 3.2));
  const face = ease(t, p.face, .79);
  const forget = ease(t, Math.max(p.face + 2.35, p.question + .38), 1.36);
  const rest = ease(t, p.illness, .95);
  c.drawImage(ground("night"), 0, 0, W, H);
  if (rest < 1) {
    const far = ease(wide, .09, .75);
    faded(c, far * (1 - rest), () => {
      const light = ease(t, p.gather, Math.max(.5, p.face - p.gather));
      faded(c, (1 - .81 * face) * (1 - .72 * light) + .34 * forget, () => {
        const size = 1 + (1 - far) * .71;
        c.translate(480, 270);
        c.scale(size, size);
        c.drawImage(cached("arbor", arbor), -480, -270, W, H);
      });
      faded(c, (1 - .86 * forget) * (.64 + .36 * light), () => constellation(c, t - p.many, face * (1 - forget)));
    });
    if (wide < 1) meeting(c, t, p, wide);
  }
  if (rest > 0) atRest(c, t, m, rest);
}

// A large field, seen in two depths. Only the nearer branches are in focus.
function arbor() {
  return plate(W, H, c => {
    const rng = brushRandom(1703);
    for (let i = 0; i < 48; i++) {
      const x = rng() * W, y = rng() * H;
      bloom(c, x, y, 141, 113, i % 3 ? C.membrane : C.machine, .06, i + 11);
      neuron(c, x, y, 20 + rng() * 46, { angle: rng() * 6.28, alpha: .14, cut: 0 });
    }
    for (const [x, y, size, angle] of [
      [72, 85, 106, .69], [358, 346, 96, -2.06], [757, 205, 123, 2.2],
      [887, 495, 82, -1.68], [154, 490, 138, -.18], [536, -8, 101, .14],
    ]) neuron(c, x, y, size, { angle, alpha: .37, length: 421 });
  });
}

// The branch below the spine and the narrow fibre behind the terminal
// continue past the edges of the shared close-up drawing.
function branches() {
  return plate(W, H, c => {
    c.translate(480, 270);
    const rng = brushRandom(59);
    const trunk = new Path2D(`M-20.13 -64V-78C-19 -128 -56 -110 -97 -161S-114 -261 -155 -285
      L-127 -285C-88 -265 -113 -208 -73 -183S27 -117 20.13 -78V-64
      M-91.5 65.88C-97 97 -133 105 -231 104C-365 102 -373 55 -486 67
      V152C-368 125 -321 230 -58 201S239 117 486 169V57
      C326 14 282 70 170 80C118 83 95 81 91.5 65.88Q84.18 20.13 51.24 18.3Q0 14.64 -51.24 18.3Q-80.52 20.13 -91.5 65.88`);
    fill(c, trunk, pale(C.membrane, .81));
    c.save(); c.clip(trunk);
    bloom(c, 112, 123, 218, 38, C.membrane, .16, 73);
    bloom(c, 5, 46, 125, 48, C.machine, .33, 24);
    bloom(c, -6, -80, 27, 76, C.membrane, .18, 34);
    bloom(c, -241, 52, 101, 148, C.machine, .28, 19);
    for (let i = 0; i < 410; i++) dot(c, rng() * W - 480, rng() * H - 270, 1 + 2.5 * rng(), wash(C.ink, .28));
    grain(c, trunk, .45);
    c.restore();
    line(c, trunk, edge(C.membrane), 2.3);
    line(c, trunk, pale(C.membrane, .3), .8);
    for (let i = 0; i < 9; i++) line(c,
      `M-506 ${125 + 3 * i}C-312 ${101 + i * 3} -381 ${223 + 3 * i} -30 ${158 + i * 4}S291 ${79 + i * 4} 521 ${111 + i * 6}`,
      wash(C.membrane, .56), 1.15);
    for (const [x, y, r] of [[-303, 128, 21], [228, 107, 13], [381, 85, 22], [-180, 153, 12]]) {
      const vesicle = oval(x, y, r * 1.6, r, -.21);
      fill(c, vesicle, wash(C.paper, .58));
      line(c, vesicle, wash(C.membrane, .72), 1.4);
    }
    featherEnds(c, 1.83);
  });
}

function meeting(c: Pen, t: number, p: Plan, wide: number) {
  const close = ease(t, p.start + .43, clamp(p.one - p.start, 1.65, 4));
  const size = lerp(239, 795, close) * .248 ** ease(wide, 0, .66);
  const age = t - p.start;
  const air = 1 - ease(wide, .04, .49);
  faded(c, air, () => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    const distant = 1 + .48 * close;
    c.translate(480, 270);
    c.scale(distant, distant);
    faded(c, .38 - .30 * close, () => c.drawImage(cached("arbor", arbor), -480, -270, W, H));
    const rng = brushRandom(840);
    for (let i = 0; i < 90; i++) {
      const x = rng() * W - 480, y = rng() * H - 270;
      dot(c, x + 7 * sin(.5 * age + i), y + 6 * cos(.6 * age + i), .65 + rng() * 2, wash(C.membrane, .22));
    }
  });

  // The two patches can light independently. The lower one starts at
  // the other end of the dendrite, while the messengers are still crossing.
  const pulse = ease(t, p.signal, Math.max(.6, p.here - p.signal));
  const release = lerp(p.signal, p.here, .65);
  const dock = ease(t, p.signal, release - p.signal);
  const spill = clamp((t - release) / (p.both - release));
  const firing = ease(t, p.here, Math.max(.59, p.both - p.here));
  const active = ease(t, p.both + .23, .4) * (1 - ease(wide, .11, .22));
  faded(c, 1 - ease(wide, .29, .36), () => {
    c.translate(480, 270 + 8 * sin(age * .7) * (1 - close));
    c.rotate((1 - close) * -.16);
    c.scale(size / 183, size / 183);
    synapse(c, 0, 0, 183, { t: age, dock, spill, open: ease(t, p.both, .42) });
    c.drawImage(cached("branches", branches), -480, -270, W, H);
    faded(c, pulse, () => {
      c.clip(new Path2D("M-20 -75V-64C-68 -59 -84 -22 -49 -16Q-4 -11 49 -16C81 -20 66 -59 20 -64V-75"));
      c.globalCompositeOperation = "multiply";
      bloom(c, 0, -59 + pulse * 24, 24 + 25 * pulse, 18, C.energy, .34, 91);
    });
    faded(c, firing, () => {
      const path = new Path2D("M-91 66Q-81 20 -51 18Q0 15 51 18Q83 20 91 66L94 147H-94Z");
      c.clip(path);
      bloom(c, lerp(89, 6, firing), 52, 52 + 32 * firing, 30, C.energy, .68, 17);
    });
    faded(c, active, () => {
      for (const i of boundSites) {
        const v = clamp((t - p.both - .19 - .04 * i) / .73);
        const x = i * 21.96, y = 27 + .29 * i * i + v * 16;
        sodium(c, x, y, 3.38);
      }
    });
  });
}
