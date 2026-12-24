// Out of a flowing column, down to one exposed residue and back to the fork.
import { tr } from "../../i18n";
import { bloom, dot, line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { aminoAcid } from "../molecules";
import { bead, depths } from "./water-art";
import { fibres } from "./race-art";
import { fork, glide, globin, stream } from "./sickle-art";
import { generations } from "./sickle-generations";

const { sin, cos } = Math;

// Fade the finished picture in one pass. The washes on a cell shouldn't
// become transparent to one another while we change magnification.
function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (!k) return;
  if (k === 1) return paint(c);
  const sheet = cached("dissolve", () => {
    const layer = document.createElement("canvas");
    layer.width = c.canvas.width;
    layer.height = c.canvas.height;
    return layer;
  });
  const p = sheet.getContext("2d")!;
  p.save();
  p.setTransform(c.getTransform());
  p.lineJoin = p.lineCap = "round";
  p.clearRect(0, 0, 960, 540);
  paint(p);
  p.restore();
  faded(c, k, () => c.drawImage(sheet, 0, 0, 960, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  if (t >= m("onelong")) return oneChain(c, t, m);
  const small = m("onebead", "他们细小的血管", "their smallest blood vessels");
  const blocked = m("onebead", "会一阵一阵地堵住", "get blocked");
  const question = ease(t, small, .65);
  const fibre = m("fibre"), answer = ease(t, fibre, .56);
  const stuck = m("fibre", "镰刀卡在", "Sickles jam");
  const jam = ease(t, stuck, .6);
  if (question < 1) inside(c, t, m);
  if (question > 0 && answer < 1) {
    const arrive = glide(t, small, blocked + .68);
    dissolve(c, question, p => fork(p, t, arrive, 0, true));
  }
  if (jam < 1) dissolve(c, answer, p => assemble(p, t, m));
  if (jam > 0) {
    const beyond = m("fibre", "后面的地方", "Whatever lies beyond");
    const name = m("fibre", "这就是镰状细胞病", "This is sickle cell disease");
    dissolve(c, jam, p => {
      fork(p, t, glide(t, stuck, beyond), glide(t, beyond, m("fibre", "疼得厉害", "and it hurts terribly")), false);
      faded(p, ease(t, name), () => {
        const paper = cached("name", () => plate(520, 132, b => {
          for (const seed of [3, 12, 21]) bloom(b, 260, 66, 218, 42, C.paper, .79, seed);
        }));
        p.drawImage(paper, 101, -1, 520, 132);
        say(p, tr("镰状细胞病", "Sickle cell disease"), 361, 65, { size: 38, weight: 680 });
      });
    });
  }
}

function inside(c: Pen, t: number, m: Moments) {
  const r = (zh: string, en: string) => m("redcell", zh, en);
  const cells = r("你的红细胞", "Your red blood cells"), narrow = r("遇到比自己还细", "When they come");
  const fold = r("身子一折", "they fold up"), pass = r("就挤了过去", "squeeze through");
  const into = r("它肚子里", "Inside"), packed = r("塞满了", "they're packed");
  const name = r("叫血红蛋白", "It's called hemoglobin"), four = r("它由四条链", "Hemoglobin is made");
  const two = r("两种", "of two kinds"), change = r("现在", "Now let's change");
  const one = r("就一颗", "Just one"), likes = r("从喜欢水的", "From a bead that likes water");
  const oily = r("换成怕水的", "to one that shies away");
  const many = m("onebead", "长大一点", "and after their first few months");
  const view = glide(t, into, packed + 1.23);
  if (view < 1) {
    const elapsed = t - m("redcell");
    const lead = lerp(-980, -491, clamp(elapsed / (narrow - m("redcell"))));
    const x = lead + 182 * clamp((t - narrow) / (fold - narrow))
      + 360 * glide(t, fold - .38, pass + .2) + 402 * glide(t, pass, into + .26);
    const ahead = 130 * glide(t, cells, narrow + .8) - 130 * glide(t, fold, pass + .53);
    const zoom = 1.05 + .52 * glide(t, cells - 1.6, narrow) - .56 * glide(t, narrow, fold)
      + 1.86 * glide(t, pass, packed);
    stream(c, elapsed, x, ahead, zoom, glide(t, pass, into));
  }
  if (!view) return;
  c.save();
  c.clip(oval(480, 270, 650 * view, 463 * view));
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const focus = glide(t, packed + .24, name + .8);
  const close = glide(t, change, one);
  const retreat = glide(t, m("onebead") + .5, many + 1.36);
  const detail = close * (1 - retreat);
  const size = 54 * (408 / 54) ** focus * (812 / 408) ** close * (114 / 812) ** retreat;
  const x = 480 - .39 * size * detail, y = 261 + 2.4 * sin(1.21 * t);
  depths(c, t, detail);
  crowd(c, t, x, y, size, 1 - focus + retreat, t > oily);
  const trace = glide(t, four, two);
  const separate = trace * (1 - glide(t, change - .2, change + .8));
  const exchange = glide(t, oily, oily + .94);
  const angle = (-.54 * (1 - focus) + .065 * sin(t) - .14) * (1 - detail);
  globin(c, x, y, size, angle, { separate, trace: trace * (1 - retreat), detail, spot: ease(t, change, .9), exchange });
  c.restore();
  faded(c, during(t, name, four + 1.53), () => {
    const left = x - size * (.51 + .09 * separate) - 10;
    line(c, `M${left} 284L212 321H142`, C.inkSoft, 1.7);
    say(c, tr("血红蛋白", "Hemoglobin"), 150, 349, { size: 30, weight: 640 });
  });
  const siteX = x + size * .52;
  const point = during(t, one, many, .6);
  faded(c, point * (1 - ease(t, likes)), () => ring(c, siteX, y, 98, 98, ease(t, one), C.inkSoft));
  const word = exchange < .5 ? tr("喜欢水", "Likes water") : tr("怕水", "Oily");
  const alpha = during(t, likes, m("onebead") + .47) * (1 - during(exchange, .19, .81, .24));
  say(c, word, siteX + 110, y, { size: 28, align: "left", weight: 650, alpha, color: exchange < .5 ? C.membrane : mix(C.oil, C.ink, .54) });
}

// Small copies move independently. A clear interval between neighbours
// matters here: the cause of the blockage is still an open question.
function crowd(c: Pen, t: number, x: number, y: number, size: number, alpha: number, oily: boolean) {
  const tile = cached(oily ? "variant" : "normal", () => plate(132, 132, p => {
    globin(p, 66, 66, 100, 0, { spot: Number(oily) });
  }));
  const pitch = size * 1.3;
  for (let j = -6; j <= 6; j++) for (let i = -9; i <= 9; i++) {
    if (i === 0 && j === 0) continue;
    const k = i * 78 + 7 * j + 13 * i * j;
    const px = x + pitch * (i + .5 * (j % 2) + .086 * sin(t + k));
    const py = y + pitch * (.88 * j + .112 * cos(.84 * t + k));
    if (px < -size || py < -size || px > 960 + size || py > 540 + size) continue;
    const s = size * (1.07 + .16 * cos(48 * k));
    faded(c, alpha * (.81 + .18 * cos(k * 17)), () => {
      c.translate(px, py);
      c.rotate(k * 2.7 + .27 * sin(k + t));
      c.drawImage(tile, -.5 * s, -.5 * s, s, s);
    });
  }
}

function assemble(c: Pen, t: number, m: Moments) {
  const f = (zh: string, en: string) => m("fibre", zh, en);
  const alone = f("单看一个", "On its own"), carry = f("也照样能抓氧气", "and it still carries oxygen");
  const beadAt = f("可换掉的那颗珠子", "But the new bead"), oil = f("像沾了一小块油", "like a small spot of oil");
  const leave = f("等它们放下氧气", "let go of their oxygen"), dent = f("身上又会露出一个小坑", "each one shows a little dent");
  const fit = f("刚好接得住", "just right for the oily spot"), next = f("一个粘一个", "One sticks to the next");
  const rods = f("粘成一根根", "until they've built long"), push = f("把圆饼撑成了", "and the soft cushion");
  const sickle = f("一把镰刀", "the shape of a sickle");
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, 1 - glide(t, rods, push), () => depths(c, t, 1));
  if (t >= next) {
    fibre(c, t, next, rods, push, sickle);
    return;
  }
  // First, the answer in one contact. Dissolve to a single loaded molecule
  // and follow it all the way into that same contact.
  const study = ease(t, alone, .61);
  faded(c, 1 - study, () => pair(c, 0, 1, 1, 1, 0, 0));
  if (!study) return;
  const neighbour = glide(t, oil, leave + .7);
  const release = glide(t, leave, dent + .26);
  const open = glide(t, dent, Math.min(fit, dent + 1.04));
  const join = glide(t, fit, Math.min(fit + 1, next));
  const turn = glide(t, beadAt, oil + .2);
  const angle = (-.92 + .94 * turn + .046 * sin(1.35 * t)) * (1 - neighbour);
  const rock = 3 * sin(t * 1.84) * (1 - join);
  faded(c, study, () => {
    pair(c, angle, neighbour, release, open, 1 - join, rock);
    faded(c, during(t, carry, beadAt + .25), () => {
      const from = 260 + rock + 105 * sin(angle);
      const path = `M${480 + 105 * cos(angle) + 27} ${from}L724 172H765`;
      line(c, path, wash(C.paper, .87), 5);
      line(c, path, C.inkSoft, 1.5);
      say(c, tr("氧气", "Oxygen"), 812, 172, { size: 26, weight: 640, color: C.selfish });
    });
    const px = 480 + 218 * cos(angle), py = 260 + rock + 218 * sin(angle);
    faded(c, during(t, beadAt, oil + .12), () => ring(c, px, py, 48, 48, ease(t, beadAt), C.inkSoft));
    faded(c, during(t, dent, fit + .26), () => ring(c, 576, 260 - rock, 51, 52, ease(t, dent)));
  });
}

function pair(c: Pen, angle: number, neighbour: number, release: number, open: number, apart: number, rock: number) {
  const size = lerp(420, 344, neighbour), dx = .514 * size + 85 * apart;
  globin(c, 480 + dx + (1 - neighbour) * 550, 260 - rock, size, -.17 * (1 - neighbour), { release, open });
  globin(c, 480 - dx * neighbour, 260 + rock, size, angle, { release, open });
}

// The original pair stays at the centre of the near strand. As the field
// widens a second staggered strand closes up behind it, as in the site figure.
function fibre(c: Pen, t: number, next: number, rods: number, push: number, sickle: number) {
  const join = glide(t, next, rods + .66), out = glide(t, rods, push + .18);
  const bend = glide(t, push, sickle + .44);
  const size = 344 * (97 / 344) ** join * (17 / 97) ** out;
  const half = 135 + 45 * join + 92 * glide(t, rods, push + .27);
  const pitch = size * 1.028;
  const tilt = -.21 * out + .014 * sin(t) * bend;
  c.save();
  c.translate(480, 260 + 12 * out - 11 * bend);
  c.rotate(tilt);
  faded(c, glide(t, rods + .23, push), () => {
    redBloodCell(c, 0, 0, 590, { t, sickle: bend });
  });
  const bundle = glide(out, .68, 1);
  if (bundle < 1) strands(c, size, pitch, join, half, 1 - bundle);
  faded(c, bundle, () => fibres(c, half / 272, bend, 590));
  c.restore();
}

function strands(c: Pen, size: number, pitch: number, join: number, half: number, alpha: number) {
  const n = Math.ceil(half / pitch + 1);
  const miniature = cached("link", () => plate(120, 120, p => globin(p, 60, 60, 100, 0, { release: 1, open: 1 })));
  for (const row of [-1, 0]) for (let i = n; i >= -n; i--) {
    const col = i + .5 + row * .36;
    const x = col * pitch;
    const at = (Math.abs(col) + (row ? 1.55 * (1 - join) + .71 : 0)) * pitch;
    const assembled = !row && Math.abs(col) < 1 ? 1 : glide(half - at, -1.21 * pitch, -.12 * pitch);
    if (!assembled) continue;
    const free = 1 - assembled;
    const y = (row + .5 * join) * .74 * pitch;
    faded(c, assembled * alpha, () => {
      c.translate(x + free * pitch * Math.sign(col) * .41, y + free * pitch * (row ? -1.15 : 1.13));
      c.rotate(free * sin(i + 2));
      if (size > 116) globin(c, 0, 0, size, 0, { release: 1, open: 1 });
      else c.drawImage(miniature, -.6 * size, -.6 * size, 1.2 * size, 1.2 * size);
    });
  }
}

/** One continuous strand. The lens is closest to residue six of the mature
 * beta chain. Its other 145 residues are deliberately left uncoloured. */
function oneChain(c: Pen, t: number, m: Moments) {
  const number = m("onelong", "一共一百四十六颗", "a hundred and forty-six");
  const change = m("onelong", "错了一颗", "Change one of them");
  const changed = ease(t, change, .72);
  c.drawImage(ground(), 0, 0, 960, 540);
  const count = 146;
  const weights = Array.from({ length: count }, (_, i) => 1 + 4.7 * Math.exp(-(((i - 5) / 3.6) ** 2)));
  const sum = weights.reduce((a, b) => a + b, 0) - .5 * (weights[0] + weights[count - 1]);
  // Distribute the centres by arc length, especially on the steep return.
  const height = (x: number) => 260 - 163 * cos(.0086 * (x - 47)) + 3 * sin(.021 * x + t);
  const arc = [0];
  for (let x = 61; x <= 902; x++) arc.push(arc.at(-1)! + Math.hypot(1, height(x) - height(x - 1)));
  const gap = arc.at(-1)! / sum;
  let distance = 0, step = 1;
  const points = weights.map((w, i): [number, number] => {
    if (i) distance += .5 * gap * (weights[i - 1] + w);
    while (step < arc.length - 1 && arc[step] < distance) step++;
    const x = 60 + step - (arc[step] - distance) / (arc[step] - arc[step - 1]);
    return [x, height(x)];
  });
  const family = m("onelong", "这么多代了", "So why hasn't natural selection");
  if (t >= family) return generations(c, t, m, family, points, weights.map(w => w * gap * .46));
  const cord = new Path2D();
  for (const [px, py] of points) cord.lineTo(px, py);
  line(c, cord, C.ink, 2);
  for (let i = 0; i < count; i++) {
    const [px, py] = points[i], r = weights[i] * gap * .46;
    if (i === 5) {
      bead(c, px, py, r, false);
      faded(c, changed, () => bead(c, px, py, r, true));
    } else if (r > 5) aminoAcid(c, px, py, 1.1 * r, { kind: " " });
    else {
      dot(c, px, py, r, C.ink);
      dot(c, px, py, .68 * r, C.machine);
    }
  }
  say(c, tr("146 颗珠子", "146 beads"), 406, 177, { size: 52, weight: 640, alpha: ease(t, number) });
}
