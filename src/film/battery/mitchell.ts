// A conjecture on the page above three laboratories. Take away the imaginary
// carrier, and in the very same space there are two sides of one membrane.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { atp, electron, membrane, proton, synthase } from "../membrane";
import { laboratory, reservoir } from "./mitchell-art";

const gold = mix(C.energy, C.ink, .29);
const missing = new Path2D("M453 61C468 38 504 49 508 72C538 72 558 103 540 129C561 165 532 191 504 184C494 215 448 211 441 182C404 194 380 165 398 136C365 111 392 67 423 77Q431 54 453 61Z");

function steps(c: Pen, k: number) {
  c.drawImage(cached("stair", () => plate(300, 226, p => {
    const path = new Path2D("M57 84H112V123H171V162H230V201H289V211H57Z");
    fill(p, path, mix(C.machine, C.water, .65));
    p.save();
    p.clip(path);
    bloom(p, 99, 117, 79, 51, C.machine, .38, 3);
    bloom(p, 186, 220, 104, 48, C.membrane, .26, 7);
    grain(p, path, .56);
    p.restore();
    for (let j = 0; j < 4; j++) {
      const x = 56 + j * 59, y = 84 + j * 39;
      const cuts = new Path2D();
      for (let i = 0; i < 17; i++) {
        cuts.moveTo(x + 4 * i, y + 2);
        cuts.lineTo(x + 4 * i - 7, y + 14);
      }
      hatch(p, path, cuts, wash(C.ink, .38));
    }
    line(p, "M55 84H112V123H171V162H230V201H289", C.ink, 3);
  })), 0, 0, 300, 226);
  const step = Math.min(2, Math.floor(k * 3)), u = clamp(k * 3 - step);
  // Clear each lip before falling, then pause on the next tread.
  electron(c, 83 + 59 * (step + ease(u, 0, .96)), 64 + 39 * (step + ease(u, .3, .7)) - Math.sin(Math.PI * u) * 9, 19);
}

function transfer(c: Pen, k: number, path: string, length: number, x: number) {
  drawn(c, path, length, k, gold, 4);
  faded(c, ease(k, .7, .3), () => line(c, `M${x - 13} 118l13 9l-13 9`, gold, 4));
}

function conjecture(c: Pen, t: number, m: Moments) {
  const coin = m("mystery", "造 ATP 的机器", "the machine that makes") + .15;
  const idea = m("mystery", "大多数人都相信", "Most scientists");
  const stairs = m("mystery", "电子走下楼梯", "pick up the energy");
  const energy = m("mystery", "放出来的能量", "the energy from");
  const give = m("mystery", "送给造", "carry it");
  const right = ease(t, idea, .9), receive = ease(t, give - .3, .7);
  const walk = stairs + .25, down = Math.max(1.2, energy - walk);
  const send = ease(t, walk + down, .68);
  const fade = 1 - ease(t, m("mitchell"), .52);
  faded(c, fade, () => {
    faded(c, ease(t, stairs, .46), () => {
      steps(c, clamp((t - walk) / down));
      say(c, tr("电子", "electron"), 254, 236, { size: 27, weight: 600, alpha: send, halo: false });
      transfer(c, send, "M289 166Q310 127 367 127", 94, 367);
    });
    // The question everyone shares, large: energy, something unknown, ATP. Then the machinery takes its places round it.
    const asked = ease(t, idea + .1, .5), join = ease(t, stairs - .4, .6);
    say(c, tr("能量", "Energy"), lerp(178, 316, join), lerp(128, 92, join), { size: lerp(60, 32, join), weight: 700, alpha: asked, color: mix(C.energy, C.ink, .57), halo: false });
    faded(c, asked * (1 - ease(t, walk + down - .1, .35)), () => transfer(c, 1, "M304 127H367", 63, 367));
    faded(c, asked, () => transfer(c, 1, "M566 127H628", 62, 628));
    const made = ease(t, give + .63, .85);
    faded(c, made, () => atp(c, 764 + 77 * made, 168, 28));
    faded(c, ease(t, give + .2, .5), () => synthase(c, 703, 63, 165, { turn: made / 3 }));
    faded(c, ease(t, coin, .62), () => {
      atp(c, lerp(lerp(480, 762, right), 841, receive), 130 - 38 * receive + (1 - right) * Math.sin(t * 1.7) * 3, lerp(lerp(64, 50, right), 28, receive));
    });
  });
}

function carrier(c: Pen, t: number, m: Moments) {
  const idea = m("mystery", "大多数人都相信", "Most scientists"), appear = m("mystery", "一定有个分子", "some molecule");
  say(c, "?", 470, 128, { size: 90, weight: 700, halo: false, alpha: ease(t, idea + .5, .4) });
  // What they believe in is given a body as it is named.
  faded(c, ease(t, appear, .52), () => {
    c.save();
    c.setLineDash([11, 9]);
    line(c, missing, C.ink, 3.6);
    c.restore();
  });
}

function nib(c: Pen) {
  const metal = mix(C.energy, C.ink, .25);
  const body = new Path2D("M-25-665L-23-135Q-23-98-18-67Q0-62 18-67Q23-99 23-135L25-665Z");
  fill(c, body, C.ink);
  line(c, "M-14-666L-11-142M-11-128L-8-81", C.machine, 3);
  line(c, "M-19-79Q0-76 19-79M-19-72Q0-69 19-72M-24-136Q0-131 24-136", metal, 3);
  for (let i = 0; i < 18; i++) line(c, `M10 ${-87 - 2 * i}l9-3`, wash(C.machine, .55), 1);
  const point = new Path2D("M-14-65L-20-39L0 0L20-39L14-65Z");
  fill(c, point, mix(C.energy, C.paper, .42));
  line(c, point, C.ink, 1.8);
  line(c, "M-11-58L-15-39L-4-15M11-58L14-40L6-24", metal, 2);
  dot(c, 0, -36, 4, C.ink);
  line(c, "M0-36V0", C.ink, 1.6);
}

function paper(c: Pen, t: number, m: Moments) {
  const date = m("mitchell"), name = m("mitchell", "米切尔", "Peter Mitchell");
  const stop = m("mitchell", "别找了", "stop looking");
  const cross = ease(t, stop, .56), retire = ease(t, stop + .56, .68);
  faded(c, ease(t, date, .65), () => {
    say(c, "1961", 211, 98, { size: 62, weight: 700, halo: false });
    line(c, "M78 140H342", C.inkSoft, 1.6);
    say(c, tr("彼得·米切尔", "Peter Mitchell"), 211, 172, { size: 31, weight: 600, alpha: ease(t, name, .46), halo: false });
  });
  drawn(c, "M545 52Q491 117 396 203", 214, cross, C.selfish, 7);
  const enter = ease(t, name, .72);
  faded(c, enter, () => {
    c.translate(lerp(812, 545, enter) - cross * (108 + 41 * cross) + retire * 249,
      lerp(-61, 52, enter) + cross * (130 + 21 * cross) - retire * 36);
    c.rotate(1.23 + .16 * cross - .21 * retire);
    nib(c);
  });
}

function gradient(c: Pen, t: number, emphasis: number) {
  const band = cached("concentration", () => plate(W, 215, p => {
    for (let i = 0; i < 10; i++) {
      bloom(p, 112 * i, 153, 167, 77, C.proton, .12, 71 + i);
      bloom(p, 91 * i, 188, 115, 39, C.energy, .2, 41 + i);
    }
    grain(p, new Path2D("M0 0H960V215H0Z"), .22);
  }));
  faded(c, emphasis, () => c.drawImage(band, 0, -84, W, 215));
  membrane(c, { x0: -36, x1: 996, y: 129, thick: 61, t });
  const rand = brushRandom(1941);
  for (let i = 0; i < 27; i++) {
    const x = 23 + i * 35 + 5 * Math.sin(t * .73 + 9 * i);
    const y = 20 + 23 * rand() + 32 * (i % 2) + 5 * Math.cos(t * .95 + i * 19);
    proton(c, x, y, 12);
  }
  for (const x of [245, 695]) proton(c, x + 10 * Math.sin(t * .65 + x), 197 + 11 * Math.cos(t + x), 12);
  faded(c, emphasis, () => {
    const width = say(c, tr("差别", "the difference"), 480, 206, { size: 34, weight: 700, halo: false });
    const r = width / 2 + 8;
    drawn(c, `M${480 - r} 231Q480 225 ${480 + r} 230`, 2 * r + 2, emphasis, C.energy, 4);
  });
}

function leaf(c: Pen, k: number) {
  if (!k) return;
  const tip = cached("spinach-tip", () => plate(268, 230, p => {
    const shape = new Path2D("M9 10Q35 23 80 17Q144 18 156 33C195 33 255 87 274 123L270 234H129C53 209 25 152 26 112Q12 95 18 69Q19 37 9 10Z");
    const green = mix(C.ok, C.ink, .31), vein = mix(C.ok, C.paper, .49);
    fill(p, shape, C.ok);
    p.save();
    p.clip(shape);
    const rand = brushRandom(633);
    fill(p, "M7 9Q81 53 248 229H1Z", wash(green, .68));
    for (let i = 0; i < 40; i++) bloom(p, 268 * rand(), 230 * rand(), 53, 36, i % 2 ? green : vein, .21, i + 1);
    for (let j = 0; j < 5; j++) {
      const x = 60 + j * 44, y = 48 + 38 * j;
      line(p, `M${x} ${y}q-28-6-32-22M${x} ${y}q-12 6-18 49M${x} ${y}q25-12 66 1`, vein, 1.6);
    }
    fill(p, "M12 12Q87 58 255 221L251 229Q89 62 12 12", vein);
    grain(p, shape, .9);
    p.restore();
    line(p, shape, green, 2.4);
  }));
  c.drawImage(tip, 965 - 193 * k, 514 - 143 * k, 268, 230);
}

export function paint(c: Pen, t: number, m: Moments) {
  const night = m("mystery", "上世纪五十年代", "In the nineteen fifties");
  const money = m("mystery", "大多数人都相信", "Most scientists") - .3;
  const search = m("mystery", "一间又一间", "Lab after lab"), nobody = m("mystery", "谁也没找到", "Nobody ever found it");
  const stored = m("mitchell", "能量", "The energy"), two = m("mitchell", "膜两边", "the difference");
  const doubt = m("mitchell", "没有几个人", "Hardly anyone"), test = m("mitchell", "怎么才能知道", "So how could you");
  const near = ease(t, test, 2.05), lab = ease(t, night, 2.55);
  const page = ease(t, money, .64), reveal = ease(t, stored - .2, .7);
  if (page < 1) {
    c.save();
    c.translate(0, -204 * lab);
    reservoir(c, t);
    c.restore();
  }
  if (reveal < 1) {
    faded(c, page, () => c.drawImage(ground(), 0, 0, W, H));
    // Let the name and ink lift clear of the paper before the protons appear.
    const deny = m("mitchell", "根本没有", "There is no such molecule");
    faded(c, 1 - ease(t, Math.max(deny, stored - .35), .5), () => {
      conjecture(c, t, m);
      carrier(c, t, m);
      paper(c, t, m);
    });
  }
  if (reveal) {
    faded(c, reveal, () => c.drawImage(ground("water"), 0, 0, W, H));
  }
  camera(c, 480, lerp(270, 144, near), 1 + .68 * near, () => {
    faded(c, ease(t, stored - .05, .5), () => gradient(c, t, ease(t, two, .74)));
    c.translate(0, lerp(557, 274, lab) + 62 * near);
    laboratory(c, t, search, nobody, doubt);
  });
  leaf(c, ease(t, m.end("mitchell"), .91));
}
