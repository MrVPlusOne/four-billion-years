// Follow one handover out into the forest, then ask what it would cost to
// specify every one. The line on the last page becomes Hebb's conjecture.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { neuron } from "../cells";
import { boundSites, junction, sodium, synapse } from "./synapse";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { BRAIN, brain } from "../replicators/blindspot-art";
import { book } from "../switches/recap-art";
import { account, fragment } from "./wiring-scale";
import { study } from "./wiring-study";

const blue = mix(C.membrane, C.ink, .46);
const copper = mix(C.proton, C.ink, .36);
const gilt = mix(C.energy, C.paper, .42);

export function paint(c: Pen, t: number, m: Moments) {
  const rule = m("rule");
  const sample = m("rule", "有人从人脑里", "Researchers took");
  const plan = m("rule", "所以", "So your DNA");
  const hebb = m("hebb");
  c.drawImage(ground(), 0, 0, W, H);

  const answer = ease(t, rule + .15, .86);
  faded(c, 1 - answer, () => handover(c, t, m));
  const speck = ease(t, sample + .46, .65), open = ease(t, plan + .32, .72);
  const letters = m("rule", "三十亿个字母", "three billion");
  const count = m("rule", "一百万亿个突触", "A hundred trillion synapses");
  // Hold the book under the new total until its own count has been read.
  const compare = ease(t, Math.max(count, letters + 1.94), .62);
  faded(c, answer * (1 - speck), () => account(c, t, m, letters, count, compare));
  // The blue and gold genome from the film about switches. Keep the
  // cover still while the question moves the entire stage to the left.
  const dna = m("wiring", "全都写进 DNA", "in your DNA");
  const one = m("rule", "比方说", "Here's one");
  const fire = m("rule", "老是一起响", "keep firing");
  const zoom = ease(t, one, Math.min(2.12, fire - one));
  const back = ease(t, plan + .41, 1.54);
  const visible = ease(t, dna, .65) * (1 - compare) + open;
  faded(c, visible * (1 - ease(t, hebb, .65)), () => {
    const x = 595 + 88 * answer - 203 * back, y = 246 - 3 * answer + 13 * back;
    const scale = 1.56 + .07 * answer + 1.48 * back;
    c.translate(x, y);
    c.scale(scale, scale);
    if (!open) book(c, "eye", 0);
    else {
      c.translate(-168 * 3 * zoom / scale, 0);
      c.scale(1 + 2 * zoom, 1 + 2 * zoom);
      pages(c, back);
    }
  });
  say(c, "DNA", 595 + 88 * answer, 397 - 13 * answer, {
    alpha: ease(t, dna, .65) * (1 - compare), size: 32, weight: 700, color: blue,
  });
  faded(c, speck * (1 - open), () => fragment(c, t, m, sample));
  faded(c, open * (1 - ease(t, hebb, .74)), () => instructions(c, t, m, back, zoom, fire));
  faded(c, ease(t, hebb, .74), () => history(c, t, m));
}

function handover(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("wiring", zh, en);
  const gap = at("很窄很窄的缝", "very narrow gap");
  const stop = at("过不去了", "can't cross");
  const end = at("神经的末端", "So the end");
  const puff = at("就放出", "lets out");
  const drift = at("飘到对面", "They drift");
  const gates = at("敲开", "open the gates");
  const place = at("这个交接", "The place");
  const name = at("叫突触", "called a synapse");
  const pull = at("你的脑子里", "Your brain");
  const count = at("一百万亿", "a hundred trillion");
  const write = at("要是把", "Suppose you wrote");
  const together = ease(t, write, 2.58);
  const away = ease(t, pull, Math.min(2.95, write - pull + .24));
  const detail = ease(t, place, Math.min(1.5, name - place + .4));
  const start = m("wiring");
  const enter = ease(t, start + .55, Math.max(1.55, gap - start - .29));
  const follow = enter * (1 - ease(t, gap, 1.12));
  const x = 480 - 104 * together, y = 303 + 82 * follow - 31 * detail - 18 * away;
  const lens = lerp(620, 192, detail) * (1 - away);
  if (lens < 590) forest(c, t, x, y, away, together);
  if (lens > 1) {
    const disc = oval(x, y, lens);
    c.save();
    c.clip(disc);
    c.drawImage(ground(), 0, 0, W, H);
    const size = (.16 + .84 * enter) * (848 + 57 * ease(t, gap, 2.7) - 323 * detail) * (1 - away);
    const dock = ease(t, end, puff - end);
    const spill = .5 * clamp((t - puff) / (drift - puff)) + .5 * clamp((t - drift) / (gates - drift));
    const open = ease(t, gates, .55);
    c.translate(x + 137 * (1 - enter), y - 43 * (1 - enter));
    c.rotate(-1.21 * (1 - enter));
    c.save();
    c.scale(size / 100, size / 100);
    const shaft = "M0 -560V-42";
    line(c, shaft, blue, 22);
    line(c, shaft, mix(C.water, C.membrane, .18), 19);
    for (let j = 0; j < 5; j++) {
      const from = -67 - j * 90;
      line(c, `M0 ${from}v-45`, copper, 34);
      line(c, `M0 ${from}v-45`, mix(C.oil, C.paper, .34), 31);
      line(c, `M-7 ${from}v-45`, gilt, 6);
    }
    const lower = "M-50 36Q-58 54 -138 79L-460 142L-458 161L-136 100Q0 55 136 100L458 161L460 142L138 79Q58 54 50 36Z";
    fill(c, lower, mix(C.water, C.membrane, .15));
    line(c, lower, blue, 1);
    c.restore();
    synapse(c, 0, 0, size, { t, dock, spill, open });
    c.scale(size / 100, size / 100);
    // The head of the pulse stays in view as the camera catches up.
    const approach = ease(t, start + .18, Math.max(1.38, gap - start - .09));
    const v = -40 - 305 * (1 - approach) / (1 + 7 * enter);
    faded(c, 1 - ease(t, gap - .17, .31), () => {
      const length = lerp(34, 5, enter);
      line(c, `M0 ${v - length}v${length}`, C.proton, 13 - 6 * enter);
      dot(c, 0, v, 7 - 3 * enter, C.energy);
    });
    // The electrical front stops at the presynaptic membrane.
    const front = ease(t, gap - .14, .72);
    faded(c, ease(t, gap - .21, .36) * (1 - ease(t, stop, .82)), () => {
      const v = -40 + 31.2 * front, r = 5 + 14 * front;
      const arc = `M${-r} ${v - .8}Q0 ${v + .55} ${r} ${v - .8}`;
      line(c, arc, wash(C.proton, .37), 2.2);
      line(c, arc, C.energy, 1.05);
    });
    // Through the opened lips, the positive charge seen at the last
    // set of gates can now enter the receiving cell.
    for (const i of boundSites) {
      const px = i * 12, base = 9 + .16 * i * i;
      if (open > .2) {
        c.fillStyle = C.water;
        c.fillRect(px - 1.33 * open, base - 1.5, 2.66 * open, 3.4);
      }
      faded(c, during(t, gates + .35, gates + 2.11, .41), () => {
        const py = base - 2.6 + 15 * ease(t, gates + .47, 1.14);
        sodium(c, px, py, 1.13);
      });
    }
    c.restore();
    faded(c, detail * (1 - away), () => line(c, disc, blue, 2.3));
  }
  faded(c, during(t, gap, end + .25), () => {
    const h = (848 + 57 * ease(t, gap, 2.7)) * .081;
    line(c, `M204 ${y - h}h-18v${2 * h}h18`, blue, 2.5);
    say(c, tr("窄缝", "Gap"), 128, y, { size: 32, weight: 650, color: blue });
  });
  faded(c, during(t, name, count + .56, .42), () => {
    c.drawImage(cached("synapse-label", () => plate(249, 96, p => {
      for (let i = 0; i < 6; i++) bloom(p, 124, 48, 104, 33, C.paper, .52, i + 16);
    })), 695, 221, 249, 96);
    const leader = `M${x + lens + 2} ${y}L720 270`;
    line(c, leader, C.paper, 6);
    line(c, leader, C.ink, 1.7);
    say(c, tr("突触", "Synapse"), 738, 269, { align: "left", size: 38, weight: 700 });
  });
  const seen = ease(t, count);
  say(c, tr("约 100 万亿", "≈ 100 trillion"), x, 407, {
    size: lerp(51, 37, together), alpha: seen, weight: 720, color: blue,
  });
  say(c, tr("突触", "synapses"), x, 452, { size: 28, weight: 600, alpha: seen, color: blue });
}

const cells = [
  [177, 185, 49, .27, 242], [359, 107, 47, .882, 190], [525, 305, 66, .25, 250],
  [670, 131, 52, 2.54, 150], [251, 386, 62, -.57, 249], [64, 448, 72, -.32, 165],
  [903, 401, 76, -2.03, 221], [791, 253, 42, -1.04, 234], [427, 524, 51, -1.06, 190],
  [954, 30, 61, 2.85, 212],
];

function forest(c: Pen, t: number, x: number, y: number, away: number, together: number) {
  c.save();
  c.translate(x, y);
  const z = (1.8 - .8 * away) * (1 - .12 * together);
  c.scale(z, z);
  c.translate(-480, -254);
  const behind = cached("arbor", () => plate(W, H, p => {
    const rand = brushRandom(114);
    for (let i = 0; i < 27; i++) {
      const u = rand() * W, v = rand() * H;
      bloom(p, u, v, 148, 105, i % 2 ? C.membrane : C.reporterA, .05, i + 3);
      neuron(p, u, v, 22 + rand() * 26, { length: 149, t: i, alpha: .29, angle: 6 * rand(), cut: 0 });
    }
    p.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 14; i++) {
      bloom(p, 84 * i, -48, 168, 106, C.paper, .92, 17 + i);
      bloom(p, 84 * i, 575, 183, 96, C.paper, .89, 31 + i);
    }
  }));
  faded(c, .19 + .81 * away, () => c.drawImage(behind, 0, 0, W, H));
  for (const [i, [u, v, size, angle, length]] of cells.entries()) {
    neuron(c, u, v, size, { angle, length, t: t + i, alpha: i === 1 || i === 2 ? 1 : .3 + .6 * away });
    const phase = (.22 * t + i * .618) % 1;
    const a = lerp(.44 * size, length, phase);
    const b = -size * (.12 * Math.sin(phase * 6.28) + .04 * Math.sin(phase * 12.56));
    c.save();
    c.translate(u, v);
    c.rotate(angle);
    faded(c, .95 * during(phase, 0, 1, .14), () => dot(c, a, b, 4.3, C.energy));
    dot(c, length, 0, 5.1, copper);
    dot(c, length, 0, 3.4, C.energy);
    c.restore();
  }
  c.restore();
  const mist = cached("paper-edge", () => plate(W, H, p => {
    for (let i = 0; i < 14; i++) bloom(p, 476, 502, 280, 110, C.paper, .56, 11 + i);
    for (let i = 0; i < 8; i++) bloom(p, 481, 430, 230, 56, C.paper, .64, 34 + i);
  }));
  faded(c, away, () => c.drawImage(mist, 0, 0, W, H));
  faded(c, together, () => c.drawImage(cached("margin", () => plate(W, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    p.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 12; i++) bloom(p, 134, 218, 302 + i * 5, 286, C.paper, .92, i + 5);
    p.globalCompositeOperation = "source-over";
    for (let i = 0; i < 11; i++) {
      bloom(p, 637, i * 53, 139, 115, C.paper, .75, i + 47);
      bloom(p, i * 54, -62, 185, 107, C.paper, .8, i + 10);
    }
  })), 0, 0, W, H));
}

// Turn the same blue cover back to show an atlas on one leaf, a rule on the other.
function pages(c: Pen, open: number) {
  const leaf = cached("leaves", () => plate(360, 444, p => {
    p.scale(3, 3);
    p.translate(59, 72);
    book(p, "eye", 0);
    p.translate(-59, -72);
    const paper = new Path2D("M2 9Q44 -2 111 4V123Q54 116 2 132Z");
    fill(p, "M2 9H111V133Q56 125 2 141Z", gilt);
    for (let i = 0; i < 4; i++) line(p, `M2 ${132 + 2 * i}Q54 ${116 + i * 2.8} 111 ${123 + i * 2.4}`, copper, .35);
    fill(p, paper, C.paper);
    line(p, paper, copper, .66);
    p.clip(paper);
    bloom(p, 101, 122, 80, 65, C.energy, .14, 11);
    bloom(p, 0, 64, 12, 109, C.ink, .22, 15);
    grain(p, paper, .22);
  }));
  const k = Math.cos(Math.PI * open);
  c.translate(-57 * (1 + Math.min(0, k)), -72);
  c.drawImage(leaf, -2, 0, 120, 148);
  c.scale(k, 1);
  if (k < 0) c.drawImage(leaf, -2, 0, 120, 148);
  else {
    c.translate(57, 72);
    book(c, "eye", 0);
  }
}

function instructions(c: Pen, t: number, m: Moments, back: number, zoom: number, fire: number) {
  const map = m("rule", "只能管个大概", "a rough plan");
  const grow = m("rule", "哪一片往哪一片长", "what grows");
  const rule = m("rule", "规矩", "only has rules");
  const cells = m("rule", "哪两个细胞", "When two cells");
  const strengthen = m("rule", "加粗一点", "a little stronger");
  const z = 1 + 2 * zoom;
  const spread = ease(back, .86, .14);
  faded(c, (1 - ease(zoom, 0, .43)) * spread * ease(t, map), () => {
    c.translate(480 - 504 * zoom, 256);
    c.scale(z, z);
    c.translate(-168, 0);
    say(c, tr("大概", "Rough plan"), 0, -138, { size: 30, weight: 670, halo: false });
    c.scale(.364, .364);
    c.save();
    c.translate(-BRAIN.w / 2, -BRAIN.h / 2);
    brain(c);
    c.restore();
    const k = ease(t, grow, 1.65);
    for (const [u, v] of [[-179, -103], [152, -106], [105, 118]]) {
      fill(c, oval(u, v, 61, 45, -.24), wash(C.paper, .86));
      fill(c, oval(u, v, 53, 38, -.24), wash(blue, .84));
    }
    for (const side of [-1, 1]) for (let i = -2; i <= 2; i++) {
      const path = side === -1
        ? `M-193 ${-99 + 8 * i}Q-23 ${-294 + 35 * i} 149 ${-108 - 9 * i}`
        : `M${-177 - 12 * i} -95Q${-117 - 33 * i} ${172 + 19 * i} 104 ${112 + 9 * i}`;
      drawn(c, path, 486, k, C.paper, 13);
      drawn(c, path, 486, k, blue, 7);
    }
  });
  const x = lerp(648, 480, zoom);
  say(c, tr("规矩", "Rule"), x, 118 - zoom * 51, {
    size: 30 + 6 * zoom, weight: 670, halo: false, alpha: ease(t, rule),
  });
  const flashes = [fire, Math.max(fire + .95, lerp(fire, strengthen, .49))];
  faded(c, ease(t, rule + .28, .7), () => {
    const scale = lerp(.302, .93, zoom);
    // Find the line on the page before looking at the two ends.
    const seen = ease(t, cells, .7);
    pair(c, t, x, 256, scale, flashes, ease(t, Math.max(strengthen, flashes[1] + .79), .65), false, .67 + seen * .33);
  });
}

function history(c: Pen, t: number, m: Moments) {
  const h = (zh: string, en: string) => m("hebb", zh, en);
  const year = h("一九四九年", "nineteen forty-nine");
  const canada = h("加拿大", "a Canadian");
  const name = h("赫布", "Donald Hebb");
  const unseen = h("他没有亲眼看见过", "He'd never seen");
  const thought = h("只是觉得", "He just thought");
  const need = h("总得有", "there had to be");
  const lived = h("经历过的事", "nothing we live through");
  const later = h("后来", "Later,");
  const rhyme = h("一起响的", "Cells that fire");
  const wire = h("就连在一起", "wire together");
  const leave = Math.max(unseen, name + 1.45);
  const rise = ease(t, leave, Math.min(2.4, thought + .56 - leave));
  const saying = ease(t, later, Math.min(2.8, rhyme - later - .16));
  if (rise < 1) {
    study(c, t, m("hebb"), unseen, 1 - ease(t, leave - .35, .51));
    for (const [label, y, start, size] of [
      ["1949", 101, year, 59], [tr("加拿大", "Canada"), 158, canada, 30], [tr("赫布", "Donald Hebb"), 217, name, 39],
    ] as const) say(c, label, 475, y, { alpha: ease(t, start, .46) * (1 - rise), size, serif: true, weight: 650, color: C.paper, halo: false });
    faded(c, rise, () => c.drawImage(ground(), 0, 0, W, H));
  }
  const a = Math.max(need - .52, thought + .32), b = Math.max(lived - .5, a + 1.5);
  const flashes = [a, b, rhyme];
  const weight = .62 * ease(t, b + .83) + .38 * ease(t, Math.max(wire, rhyme + .79), .55);
  const size = lerp(.22, .95, rise) - .29 * saying;
  faded(c, ease(t, name, .8), () => {
    pair(c, t, 480, lerp(430, 260, rise) - 96 * saying, size, flashes, weight, true);
  });
  say(c, tr("猜想", "A guess"), 480, 66, {
    size: 33, weight: 650, color: blue, alpha: ease(rise, .66, .34) * (1 - saying),
  });
  const style = { serif: true, weight: 650, size: 57, halo: false };
  say(c, tr("一起响的，", "Cells that fire together,"), 480, 356, { ...style, alpha: ease(t, rhyme, .45) });
  say(c, tr("就连在一起", "wire together."), 480, 432, { ...style, color: blue, alpha: ease(t, wire, .45) });
}

// The stroke on the page shows the strength of the connection.
function pair(c: Pen, t: number, x: number, y: number, size: number, flashes: number[], strength: number, guess: boolean, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const charge = Math.max(...flashes.map(at => during(t, at, at + .88, .25)));
  const thickness = lerp(7, 17, strength);
  // The receiver's lower left branch points towards the incoming axon.
  // Mask the two default axons, leaving the hillocks intact.
  const cells = [[-241, -9, 1.05, .06], [245, 10, 1.09, .58]];
  for (const [u, v, scale, angle] of cells) {
    c.save();
    c.translate(u, v);
    c.rotate(angle);
    c.scale(scale, scale);
    if (u > 0) {
      // The outgoing fibre recedes into the paper. Keep the only
      // emphatic stroke on the connection whose strength is changing.
      const fibre = "M52 -5C94 -23 125 26 191 10C129 32 86 -8 52 7";
      fill(c, fibre, mix(C.water, C.membrane, .22));
      line(c, fibre, blue, 1.6);
    }
    c.clip(new Path2D("M-236 -226H216V-39L54 -19V15L216 54V226H-236Z"));
    neuron(c, 0, 0, 100, { t, cut: .92, alpha });
    c.restore();
  }
  const axon = "M-184 -6C-111 -50 6 46 163 10";
  c.save();
  if (guess) c.setLineDash([18, 19]);
  line(c, axon, C.paper, thickness + 3.5);
  line(c, axon, blue, thickness);
  line(c, axon, C.membrane, thickness * .48);
  c.restore();
  junction(c, 162, 10, strength, Math.max(charge, strength * .88), 1.63);
  faded(c, charge, () => {
    for (const [u, v, scale] of cells) {
      const r = 42 * scale;
      dot(c, u, v, r, wash(C.energy, .62));
      dot(c, u, v, r * .6, wash(gilt, .74));
      line(c, oval(u, v, r + 9 + 11 * charge), copper, 3.4);
      for (let i = 0; i < 10; i++) {
        const angle = (i + .48) * Math.PI / 5;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const a = r + 24 + 6 * charge, b = 11 + 12 * charge;
        line(c, `M${u + a * dx} ${v + a * dy}l${b * dx} ${b * dy}`, copper, 3.1);
      }
    }
  });
  c.restore();
}
