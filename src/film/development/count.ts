// A counted loss in the worm, a disappearing tail, and the losses
// that match the number of nerve cells to a growing body.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, neuron } from "../cells";
import { blue, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, machine } from "../molecules";
import { pool } from "./count-frog";
import { night } from "./count-lab";

export function paint(c: Pen, t: number, m: Moments) {
  const genes = ease(t, m("sulston", "后来", "Later"), .62);
  const pond = ease(t, m("sulston", "蝌蚪", "When a tadpole"), .49);
  const nerves = ease(t, m("nerves", "有些地方", "start out"), .68);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - genes, () => night(c, t, m));
  faded(c, genes * (1 - pond), () => comparison(c, t, m));
  faded(c, pond * (1 - nerves), () => pool(c, t, m));
  faded(c, nerves, () => connections(c, t, m));
}

function comparison(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("sulston", zh, en);
  const name = s("霍维茨", "Robert Horvitz");
  const found = s("找到了", "found the genes");
  const match = s("你身上", "you have");
  const split = ease(t, s("一查", "And it turned out"), 1.5);
  const like = ease(t, s("也有一套", "you have a set"), .52);

  function cell(x: number, human: boolean) {
    const size = human ? 392 : 398 - 6 * split;
    const appear = human ? like : ease(t, found, 1);
    const phase = human ? t + 4 : t;
    const y = 250 + 2.6 * Math.sin(phase * .7);
    animalCell(c, x, y, size, { cut: 0, t: phase });
    c.save();
    c.translate(x, y); c.scale(size / 400, size / 400);
    // A stretch of the matching recipe above the machinery it encodes.
    fill(c, oval(0, -63, 131, 54), wash(C.paper, .68));
    line(c, oval(0, -63, 131, 54), C.machine, 1.6);
    dna(c, u => [-113 + u * 226, -65 + 8 * Math.sin(u * 4 - .46)], {
      seq: human ? "GAATCCATGGCAACATCA" : "TGTCCCATGGCAAGCTTT", twist: 1, t,
      mark: i => ({ highlight: i > 4 && i < 13 ? appear : 0 }),
    });
    for (const sign of [-1, 1]) {
      mitochondrion(c, sign * 138, 43 + sign * 12, 52, { t: phase, angle: -.9 * sign });
      mitochondrion(c, -sign * 157, -21 + 13 * sign, 41, { t: phase, angle: sign * 1.23 });
    }
    faded(c, appear, () => {
      const close = ease(appear, .18, .82);
      machine(c, 0, 90, 127, { t: phase, shape: "claw", open: .64 - .55 * close });
      machine(c, 1, 5 + 34 * close, 61, { t: phase, shape: "double", ink: mix(C.machine, C.membrane, .63) });
    });
    c.restore();
    say(c, human ? tr("人的细胞", "Human cell") : tr("线虫的细胞", "Worm cell"), x, 458, {
      weight: 620, size: 27, alpha: human ? 1 : ease(t, found),
    });
  }

  cell(480 - 228 * split, false);
  faded(c, ease(t, match + .17, .62), () => cell(710, true));
  say(c, tr("罗伯特·霍维茨", "Robert Horvitz"), 480, 41, {
    weight: 620, size: 30, alpha: during(t, name, match - .14),
  });
}

function beats(m: Moments) {
  const n = (zh: string, en: string) => m("nerves", zh, en);
  return {
    many: n("一开始会造出", "with far too many"),
    thread: n("它们往远处", "They send threads"),
    target: n("去找能接上的伙伴", "looking for partners"),
    connect: n("接上了", "A partner sends"),
    offer: n("伙伴会送回来", "sends back"),
    receive: n("帮它活下去", "helps them stay alive"),
    little: n("分不到的", "The ones that don't"),
    die: n("就悄悄地", "quietly die"),
    guess: n("谁也不用", "Nobody has to"),
    keep: n("留下够用的", "keep the ones"),
    enough: n("数目就差不多正好", "and the number comes"),
  };
}
type Beats = ReturnType<typeof beats>;

const living = mix(C.ok, C.energy, .27);
const deep = mix(C.ok, C.ink, .34);

function tissue() {
  return cached("cord", () => plate(1420, 850, c => {
    c.drawImage(ground("water"), 0, 0, 1420, 850);
    c.translate(230, 155);
    // Young neurons occupy the bluish strip. The threads fan out through
    // the pale space beyond its edge.
    const cord = new Path2D("M-240 -164H284Q329 76 287 250Q254 416 324 704H-244Z");
    c.save(); c.clip(cord);
    fill(c, cord, mix(C.water, C.membrane, .15));
    bloom(c, 107, 327, 245, 333, C.machine, .24, 37);
    bloom(c, -14, -96, 218, 422, C.membrane, .21, 19);
    bloom(c, 205, 563, 152, 296, C.paper, .62, 32);
    const rand = brushRandom(592);
    for (let j = 0; j < 40; j++) {
      const x = 426 * rand() - 219, y = rand() * 860 - 156;
      fill(c, oval(x, y, 16 + 10 * rand(), 37, .56 * rand()), wash(C.paper, .19));
    }
    c.restore();
    line(c, cord, wash(C.membrane, .48), 2);
    line(c, "M278 -158Q319 82 279 248Q244 416 315 709", wash(C.paper, .87), 5);
    bloom(c, 903, 252, 205, 475, C.proton, .11, 11);
  }));
}

function connections(c: Pen, t: number, m: Moments) {
  const b = beats(m);
  const reveal = ease(t, b.many, Math.min(2.36, b.thread - b.many));
  const reach = ease(t, b.thread, b.target - b.thread + .56);
  const z = 1 + 2.9 * (1 - reveal) + .59 * (1 - reach);
  const muscle = ease(t, b.target, .71);
  camera(c, 245 + 235 * reach, 263 - 49 * (1 - reveal), z, () => {
    c.drawImage(tissue(), -230, -155, 1420, 850);
    for (let i = 0; i < 4; i++) {
      const y = 100 + 109 * i;
      faded(c, muscle, () => {
        c.save();
        c.translate(770 + 6 * Math.sin(i * 2), y);
        c.scale(1.6, 1);
        animalCell(c, 143, 0, 280, { shape: "muscle", t: t + i * 2 });
        c.restore();
      });
    }
    for (let i = 0; i < 7; i++) {
      const see = i === 2 ? 1 : ease(reveal, .08, .55);
      faded(c, see, () => thread(c, t, b, i));
    }
  });
  const label = { size: 24, weight: 630 };
  say(c, tr("脊髓", "Spinal cord"), 98, 44, { ...label, alpha: during(t, b.target, b.guess) });
  say(c, tr("肌肉", "Muscle"), 855, 38, { ...label, alpha: during(t, b.target, b.guess) });
}

// One green packet goes back, from the muscle to the cell body. Its
// path follows the bare axon in the shared neuron drawing.
function packet(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 2.5, C.paper);
  dot(c, x, y, r, deep);
  dot(c, x, y, .84 * r, living);
  for (const a of [0, 2, 4]) dot(c, x + .38 * r * Math.cos(a), y + .38 * r * Math.sin(a), .22 * r, C.paper);
}

function thread(c: Pen, t: number, b: Beats, i: number) {
  const missed = i % 2 !== 0, shared = i === 3;
  const x = missed ? 78 + 10 * Math.sin(i * 7) : 218 + 10 * Math.sin(4 * i);
  const y = 100 + 54.5 * i + (missed ? 6 * Math.sin(i * 5) : 0);
  const size = missed ? 35 : 42;
  const end = missed && !shared ? 522 + Math.sin(i * 2) * 98 : 784 + 6 * Math.sin(i);
  const dy = shared ? 21 : missed || i === 4 ? 6 : -7;
  const length = Math.hypot(end - x, dy);
  const lag = (Math.abs(i - 2) % 5) * .15;
  const age = (t - b.thread - lag) / (b.connect - b.thread - .31);
  const grow = lerp(clamp(age), ease(age, 0, 1), .42);
  const dim = missed ? ease(t, b.little + lag * .4, .8) : 0;
  const fade = missed ? ease(t, b.die + lag * .4, 1.21) : 0;
  if (fade === 1) return;

  const start = b.offer + lag * 1.4;
  const travel = Math.max(1.37, b.receive - b.offer + .26);
  const alive = ease(t, start + travel, .32);
  c.save();
  c.translate(x, y); c.rotate(Math.atan2(dy, end - x));
  const reach = lerp(.64 * size, length + size * .2, grow);
  const diameter = size * (1 - .22 * fade - .1 * dim);
  faded(c, (1 - fade) * (1 - .26 * dim), () => sprout(c, t + i * 3, diameter, length, reach, shared));
  if (grow < 1) {
    const u = clamp((reach - .44 * size) / (length - .44 * size));
    dot(c, reach, axonY(u, size), 3.45, C.membrane);
  }

  if (!missed) {
    const period = travel + 1.91;
    const sent = start + period * Math.floor((t - start) / period);
    const elapsed = t - sent;
    if (sent >= start && elapsed <= travel + .32 && (sent === start || sent + travel < b.enough)) {
      const prog = clamp((elapsed - .18) / (travel - .18));
      const u = 1 - lerp(prog, ease(prog, 0, 1), .27);
      const r = 15;
      const strength = during(t, sent, sent + travel + .32, .32);
      faded(c, strength, () => {
        // The packet first forms in the muscle against the terminal.
        const leave = ease(elapsed, .06, .41);
        const x = lerp(-2, length, u) + (1 - leave) * r * 1.9;
        packet(c, x, axonY(clamp((x - .44 * size) / (length - .44 * size)), size), r);
      });
    }
    faded(c, alive, () => {
      const pulse = Math.sin(t * 2 + i) + 3 * during(t, b.keep, b.enough + .75);
      bloom(c, 0, 0, 39 + 2 * pulse, 36 + 2 * pulse, living, .37, 304);
      packet(c, -2, 0, 12 + pulse);
    });
  }
  c.restore();
}

// Keep the fine dendrites behind the threads. Uncover the axon from
// the soma outwards. Only a single small bouton makes the weak contact.
function sprout(c: Pen, t: number, size: number, length: number, reach: number, single: boolean) {
  const focus = oval(0, 0, .55 * size, .56 * size);
  focus.rect(.4 * size, -size * .24, length * .8, size * .48);
  c.save();
  c.beginPath();
  c.rect(-120, -120, 120 + reach, 240);
  c.rect(-120, -120, 120 + size * 2.1, 120 - size * .24);
  c.rect(-120, size * .24, 120 + size * 2.1, 120 - size * .24);
  c.clip();
  c.save();
  c.beginPath(); c.rect(-120, -120, 120 + 2.1 * size, 240); c.clip();
  neuron(c, 0, 0, size, { t, length, alpha: .45 });
  c.restore();
  if (single) {
    // Carry the cable straight through the last fifth, without a fork.
    const cable = new Path2D();
    for (let i = 38; i <= 48; i++) {
      const u = i / 48;
      cable.lineTo(lerp(.44 * size, length, u), axonY(u, size));
    }
    line(c, cable, blue, size * .14);
    line(c, cable, pale(C.membrane), size * .1);
    line(c, cable, C.water, size * .03);
    focus.addPath(oval(length, 0, .2 * size, .15 * size));
  } else focus.rect(.8 * length, -size, .25 * length, 2 * size);
  c.clip(focus);
  neuron(c, 0, 0, size, { t, length });
  c.restore();
}

function axonY(u: number, size: number) {
  return -size * (.12 * Math.sin(u * Math.PI * 2) + .04 * Math.sin(u * Math.PI * 4));
}
