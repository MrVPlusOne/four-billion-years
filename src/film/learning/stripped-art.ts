// A lengthwise section, as in spike.ts. Each gold cuff shows the
// same winding above and below the continuous blue membrane.
import { channel, RIM } from "../../sims/cable-art";
import { LAST, SPAN, WIDTH, type Trial } from "../../sims/cable-model";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { neuron } from "../cells";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { membrane } from "../membrane";
import { sodium } from "./synapse";

const pitch = 136, radius = 32;
export const gap = (i: number) => 480 + (i - 3) * pitch;
const amber = mix(C.oil, C.proton, .34), rust = mix(C.proton, C.ink, .34);

export function water(c: Pen, t: number, close: number) {
  const field = cached("tissue", () => plate(1000, 580, p => {
    p.drawImage(ground("water"), 0, 0, 1000, 580);
    const rand = brushRandom(127);
    for (let i = 0; i < 36; i++) {
      const x = rand() * 1000, y = rand() * 580;
      bloom(p, x, y, 55 + 178 * rand(), 29 + 99 * rand(), i % 3 ? C.paper : C.membrane, i % 3 ? .23 : .06, 70 + i);
    }
    neuron(p, 81, 36, 102, { length: 770, myelin: 1, angle: .31, alpha: .059 });
    neuron(p, 928, 541, 148, { length: 900, myelin: 1, angle: 3.44, alpha: .064 });
  }));
  c.drawImage(field, -20 + 6 * Math.sin(.32 * t), -20 + 10 * close, 1000, 580);
  const rand = brushRandom(31);
  for (let i = 0; i < 120; i++) {
    const x = rand() * 960 + 7 * Math.sin(1.3 * t + i), y = rand() * 540 + 8 * Math.cos(.92 * t + i);
    dot(c, x, y, 1 + rand() ** 4 * 2.5, wash(C.membrane, .09 + rand() * .12));
  }
}

const outline = new Path2D("M-54 10C-57 25 -48 35 -36 35Q-7 38 31 36C48 36 56 28 54 13C53 4 45 3 35 3Q3 5 -34 3Q-50 2 -54 10Z");

function wrap() {
  return cached("myelin", () => plate(232, 82, p => {
    p.scale(2, 2);
    p.translate(58, 0);
    fill(p, outline, mix(C.oil, C.paper, .39));
    p.save();
    p.clip(outline);
    bloom(p, -31, 31, 67, 17, C.paper, .92, 7);
    bloom(p, 29, 10, 43, 25, amber, .69, 2);
    bloom(p, 46, 22, 8, 37, C.ink, .16, 9);
    bloom(p, -14, 6, 39, 11, C.oil, .58, 32);
    const turn = "M-51 27Q-55 8 -36 9C-10 10 13 8 36 9C53 10 51 30 32 30Q-3 31 -34 29C-45 29 -50 15 -33 15Q-5 16 34 14C47 14 45 24 31 24Q-6 26 -31 23Q-37 22 -32 20L28 19";
    line(p, turn, wash(C.paper, .58), 2.6);
    line(p, turn, wash(RIM, .9), .96);
    const cuts = new Path2D();
    for (let i = 0; i < 13; i++) {
      const x = 19 + 3 * i;
      cuts.moveTo(x, 30 - .05 * i ** 2);
      cuts.quadraticCurveTo(x + 2.8, 35 - .08 * i ** 2, x + 6, 36 - .07 * i ** 2);
    }
    hatch(p, outline, cuts, wash(RIM, .73));
    grain(p, outline, .61);
    p.restore();
    line(p, outline, RIM, 1.55);
  }));
}

// Position of the fraying edge relative to the centre of the cuff.
export const cut = (taken: number) => 56 - 85 * taken;

function erode(c: Pen, taken: number) {
  const tear = `M${cut(taken)} 0l-4 8 8 4 -6 4 8 3 -7 5 4 4 -8 5 5 9`;
  c.clip(outline);
  line(c, tear, RIM, 1.6);
  c.clip(new Path2D(tear + "H-60V0Z"));
}

function cuffs(c: Pen, mask: number, lifted: number, taken: number, marked: number) {
  for (let i = 0; i < 6; i++) {
    const k = (mask & (1 << i)) ? lifted : 0;
    for (const side of [-1, 1]) {
      c.save();
      c.translate(gap(i + .5), side * radius);
      c.scale(1, side);
      if (mask & (1 << i)) {
        faded(c, marked * (1 - k), () => {
          line(c, outline, C.paper, 9);
          line(c, outline, C.selfish, 5);
        });
        // Ragged, still attached edges distinguish a lesion from a node.
        for (const s of [-1, 1]) faded(c, k, () => {
          c.scale(s, 1);
          const torn = "M-54 8Q-50 0 -25 4L-38 9L-27 13L-45 17L-32 25L-44 24L-41 32Q-57 27 -54 8Z";
          fill(c, torn, mix(C.oil, C.paper, .4));
          line(c, torn, rust, 1.8);
          line(c, "M-37 6Q-56 6 -47 23", amber, 2.6);
        });
      }
      faded(c, 1 - ease(k, .46, .54), () => {
        c.translate(0, 60 * k);
        c.rotate((i % 2 ? 1 : -1) * .32 * k);
        if (i === 1 && taken && side < 0) erode(c, taken);
        c.drawImage(wrap(), -58, 0, 116, 41);
      });
      c.restore();
    }
  }
}

// Same voltage colour as the model, with the width of the orange band
// also tracking depolarisation so a weak wave narrows visibly.
function wave(c: Pen, trial: Trial, tick: number, leak: boolean) {
  const low = Math.floor(tick), high = Math.ceil(tick);
  const area = new Path2D();
  const ink = c.createLinearGradient(gap(0), 0, gap(6), 0);
  const heights = [];
  for (let i = 0; i <= LAST; i++) {
    const v = lerp(trial.voltage[low * WIDTH + i], trial.voltage[high * WIDTH + i], tick - low);
    const u = clamp((v + 65) / 103);
    // Fade the small passive changes near rest so they don't look like a spike.
    const x = gap(i / SPAN), h = (radius - 5) * u * ease(u, .06, .22);
    heights.push(h);
    area.lineTo(x, h);
    ink.addColorStop(i / LAST, wash(C.proton, clamp(u * 6 - .12)));
    if (leak && i > 2 * SPAN && i < 3 * SPAN && i % 3 === 0) {
      faded(c, clamp(5.6 * u), () => {
        for (const s of [-1, 1]) {
          const end = x + (i - 2.5 * SPAN) * 3.2, out = s * (radius + 32 + 32 * u);
          arrow(c, x, s * 15, end, out, C.paper, 6);
          arrow(c, x, s * 15, end, out, rust, 4);
        }
      });
    }
  }
  for (let i = LAST; i >= 0; i--) area.lineTo(gap(i / SPAN), -heights[i]);
  c.save();
  c.fillStyle = ink;
  c.fill(area);
  c.clip(area);
  c.drawImage(cached("current", () => plate(832, 60, p => {
    const rand = brushRandom(742);
    for (let i = 0; i < 35; i++)
      bloom(p, 832 * rand(), 30 + 6 * Math.sin(i), 31 + 85 * rand(), 3 + 9 * rand(), C.energy, .2, i + 10);
    grain(p, new Path2D("M0 0H832V60H0Z"), .44);
  })), gap(0) - 8, -30, 832, 60);
  line(c, area, wash(rust, .62), 2.9);
  c.restore();
}

function gates(c: Pen, trial: Trial, tick: number, t: number, ions: number) {
  const n = Math.round(tick);
  trial.sites.forEach((site, i) => {
    const open = clamp(site.m[n] ** 3 * site.h[n] * 6);
    const start = site.crossings[0];
    const flow = start === undefined ? 0 : clamp((tick - start + 9) / 70);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(gap(i), side * radius);
      c.scale(1.57, -side * 1.57);
      channel(c, 0, 0, open, RIM);
      faded(c, i === 3 && (side > 0 || tick === 0) ? ions : 0, () => {
        for (let j = 0; j < 3; j++) {
          const u = clamp((flow - .155 * j) / .69);
          const x = (j - 1) * 9 + 1.9 * Math.sin(t * 1.9 + 3 * j + side);
          const y = -32 + 4 * Math.sin(j * 4) + 1.4 * Math.cos(t + j);
          sodium(c, x * (1 - ease(u, 0, .35)) + (2 - j) * 9 * ease(u, .8, .2), lerp(y, 17, u), 3.95);
        }
      });
      c.restore();
    }
  });
}

export function fibre(c: Pen, t: number, trial: Trial & { mask: number }, tick: number,
  { lift = 0, taken = 0, ions = 0, marked = 0 } = {}) {
  const { mask } = trial;
  c.fillStyle = C.water;
  c.fillRect(-32, -radius, 1024, radius * 2);
  c.drawImage(cached("axolemma", () => plate(2020, 164, p => {
    p.scale(2, 2);
    p.translate(25, 41);
    for (const s of [-1, 1]) {
      const y = s * radius;
      membrane(p, { x0: -24, x1: 984, y, thick: 12, t: 0 });
      for (const side of [-1, 1]) line(p, `M-24 ${y + side * 5}H984`, wash(C.membrane, .71), 2.8);
    }
  })), -25, -41, 1010, 82);
  if (tick > 0) wave(c, trial, tick, mask === 12);
  cuffs(c, mask, lift, taken, marked);
  gates(c, trial, tick, t, ions);
}
