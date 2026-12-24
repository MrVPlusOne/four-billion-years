// The wait inside a cell, seen against the time it has to clear a vessel.
import { tr } from "../../i18n";
import { bloom, line, plate, type Pen } from "../../sims/illustration";
import { capillary, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, lerp, say, wash } from "../kit";
import { watch } from "./poses-art";
import { air, cargo, fibres, passage, squeeze, tissue } from "./race-art";
import { experiment, preview } from "./race-grid";
import { glide, globin } from "./sickle-art";

const { sin, cos, PI } = Math;

// Dissolve complete washes, keeping the ink inside each picture opaque.
function change(c: Pen, k: number, paint: (p: Pen) => void) {
  if (k <= 0) return;
  if (k >= 1) return paint(c);
  const sheet = cached("race-change", () => {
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
  const second = m("race", "要是棍子先长出来", "If the rods come first");
  const repeat = m("race", "每一趟", "on every trip");
  const compare = m("dilute"), run = m("dilute", "四十八颗红细胞", "Forty-eight red cells") - .94;
  const treat = Math.max(m("dilute", "有的治疗", "some treatments"),
    m("dilute", "四十颗", "forty of them") + 2.23);
  if (t < second + .56) first(c, t, m);
  if (t < repeat + .7) change(c, ease(t, second, .56), p => jam(p, t, m, second));
  if (t < compare + .7) change(c, ease(t, repeat, .7), p => trips(p, t, m, repeat));
  if (t < run + .71) change(c, ease(t, compare, .7), p => preview(p, t, m));
  if (t < treat + 1.2) change(c, ease(t, run, .9), p => experiment(p, t, m, treat));
  change(c, ease(t, treat + .55, .65), p => mixture(p, t, m, treat));
}

function first(c: Pen, t: number, m: Moments) {
  const r = (zh: string, en: string) => m("race", zh, en);
  const release = r("一放下氧气", "the oxygen is gone");
  const seed = r("最开头那一小段", "The first little piece");
  const move = r("而红细胞", "And the red cell");
  const through = r("要是它先挤过了", "If it gets through");
  const lung = r("回到肺里", "it goes back to the lungs");
  const oxygen = r("重新装上氧气", "and picks up oxygen");
  const loose = r("那些分子就散开了", "the molecules let go");
  const soft = r("它还是一块软饼", "and it's a soft cushion");
  const start = m("race");
  const travel = glide(t, move - .6, lung + .17);
  const arrive = glide(t, lung - .34, oxygen + .61);
  const x = -725 + 165 * glide(t, start, move + .37) + 1125 * travel + 164 * arrive;
  const focus = glide(t, start, seed + .5) - glide(t, move - .6, through);
  const screen = 402 + 71 * focus + 148 * travel - 65 * arrive;
  const zoom = 1.19 + .26 * focus - .23 * glide(t, move, through) + .33 * arrive;
  const joined = (.72 * glide(t, seed, through) + .28 * glide(t, through, lung + .3))
    * (1 - glide(t, loose, soft));
  const unload = glide(t, release, release + 1.15);
  const load = glide(t, oxygen, loose + .3);
  passage(c, t, p => {
    const behind = squeeze(x - 556);
    redBloodCell(p, -556, (1 - behind) * 26 * sin(.85 * t), 393, { t, squeeze: behind });
    const close = ease(t, soft, .8);
    redBloodCell(p, 0, 0, 400, { t, squeeze: squeeze(x) });
    faded(p, 1 - close, () => cargo(p, t, squeeze(x), joined, unload, load));
  }, x, screen, zoom);
  // This is elapsed time, not a countdown to a predetermined seed.
  faded(c, during(t, seed, lung + .1, .56), () => {
    watch(c, 816, 111, .41, .84 * (t - seed) / (lung - seed));
  });
  faded(c, ease(t, lung), () => {
    for (let i = 0; i < 8; i++) {
      const x = 828 + 69 * sin(4.15 * i);
      const y = 270 + 188 * sin(1.7 * i + .36 * t);
      air(c, x + 14 * cos(t + i), y, 7, i + .63 * t);
    }
    say(c, tr("肺", "Lungs"), 145, 151, { size: 32, weight: 650 });
  });
}

function jam(c: Pen, t: number, m: Moments, second: number) {
  const stuck = m("race", "它就可能卡在半路", "it may get stuck");
  const repeat = m("race", "每一颗", "For every cell");
  const growth = glide(t, second + .42, stuck + .08);
  const bend = glide(t, lerp(second, stuck, .66), stuck + .52);
  const jammed = glide(t, second, stuck + .41);
  const queue = glide(t, stuck - .21, repeat - .4);
  const x = -492 + 218 * jammed;
  passage(c, t, p => {
    for (let i = 1; i <= 2; i++) {
      const gap = 429 + 290 * (1 - glide(queue, .11 * (i - 1), 1));
      redBloodCell(p, -gap * i + 3 * sin(4 * t), 15 * sin(i * 3.6 + t * .42), 395, { t, angle: .38 * i });
    }
    p.translate(0, 49 * bend);
    p.rotate(-.2 * bend);
    redBloodCell(p, 0, 0, 400, { t, squeeze: squeeze(x), sickle: bend });
    faded(p, 1 - glide(growth, .1, .55), () => cargo(p, t, squeeze(x), 1, 1, 0));
    faded(p, glide(growth, 0, .42) * (1 - glide(queue, .28, .93)), () => fibres(p, growth, bend));
  }, x, 436 + 226 * queue, 1.23 - .61 * queue);
}

// Follow a succession of cells around a turn. The first one rounding
// the bend recovers its dimple. One behind it keeps both points.
const arc = 150 * PI;
function turn(d: number): [number, number, number] {
  if (d < 0) return [648 + d, 120, 0];
  if (d > arc) return [648 - d + arc, 420, PI];
  const a = d / 150;
  return [648 + 150 * sin(a), 270 - 150 * cos(a), a];
}

function trips(c: Pen, t: number, m: Moments, begin: number) {
  const laps = m("race", "跑的次数多了", "And after enough trips");
  const some = m("race", "有些细胞", "some of them");
  const lung = m("race", "回到肺里，也弹不回来", "even in the lungs");
  const arrive = glide(t, laps, lung + .6);
  const d = -334 + 665 * clamp((t - begin) / (some - begin)) + 414 * glide(t, some - 1.03, lung + 1.05);
  tissue(c);
  camera(c, 480 - 87 * arrive, 270 + 127 * arrive, 1 + 1.22 * arrive, () => {
    const at = (u: number) => u * (arc + 1896) - 948;
    const neck = (s: number) => 1 - glide(Math.abs(s + 357), 42, 215);
    capillary(c, u => {
      const [x, y] = turn(at(u));
      return [x, y];
    }, u => 158 - 90 * neck(at(u)), { t });
    for (let i = -5; i < 5; i++) {
      const s = d + 242 * i, [x, y, angle] = turn(s);
      const sickle = i < 0 ? 0 : glide(s, -84, 95) * (i === 0 ? 1 : 1 - glide(s, arc + 38, arc + 188));
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      redBloodCell(c, 0, 0, 163, { t: t + i, sickle, squeeze: 1 - glide(Math.abs(s + 357), 100, 270) });
      c.restore();
    }
    for (let i = 0; i < 15; i++) {
      const f = (i * .357 + t * .33) % 1;
      const x = 215 + i * 24 + 9 * sin(t + i);
      faded(c, during(f, 0, 1, .13), () => air(c, x, 264 + 187 * f, 4.2, i + t * .61));
    }
  });
  const y = 267 - 209 * arrive;
  const paper = cached("lung", () => plate(173, 80, p => {
    for (let i = 0; i < 3; i++) bloom(p, 86, 40, 71, 24, C.paper, .72, 51 + i);
  }));
  c.drawImage(paper, 26, y - 40, 173, 80);
  say(c, tr("肺", "Lungs"), 112, y, { size: 28, weight: 640 });
}

// The left pair seats its gold spot. The blue bead on a newcomer makes
// a brief encounter at the next pocket, then drifts off again.
function mixture(c: Pen, t: number, m: Moments, start: number) {
  const mixIn = m("dilute", "多混进一些", "mix in more");
  const unlike = m("dilute", "不会粘的", "that doesn't stick");
  const wait = m("dilute", "只要能让棍子", "Keep the rods waiting");
  const out = m("dilute", "它就过去了", "and the cell is through");
  const magnify = glide(t, start + .76, Math.max(start + 2.24, mixIn + .32));
  const pull = glide(t, wait, out + .12);
  const move = glide(t, wait + .11, out + .03);
  const x = -545 + 1137 * move;
  const fold = squeeze(x);
  const zoom = (1.12 + 1.81 * magnify) * (1 - .64 * pull);
  const enter = glide(t, mixIn - .27, unlike);
  const drift = glide(t, unlike + .09, wait + .42);
  const spread = 1 - glide(t, start + .65, mixIn + .42);
  const label = during(t, unlike, Math.max(unlike + 2, wait + .42), .36);
  const size = 63 - 16 * fold;
  const screen = 480 + 97 * move;
  passage(c, t, p => {
    redBloodCell(p, 0, 0, 400, { t, squeeze: fold });
    faded(p, 1 - glide(pull, .72, 1), () => {
      const j = 1.3 * sin(t * 1.84);
      for (const i of [-1, 0]) {
        globin(p, (i - .68) * size * 1.028 + 19 * i * spread, -6 + j + spread * i * 36, size, -.64 * spread * i, { release: 1, open: 1 });
      }
      const dx = 27 + 7 * drift;
      const dy = -6 + 99 * (1 - enter) + drift * (41 - 24 * fold);
      const a = .56 * (1 - enter) + .36 * drift;
      globin(p, dx, dy, size, a, { release: 1, open: 1, exchange: 0 });
      globin(p, 93 + 22 * drift + 12 * (1 - enter), -6 - j - (28 - 15 * fold) * drift, size, .17 * drift, { release: 1, open: 1 });
      faded(p, label, () => {
        const center = p.getTransform().inverse().transformPoint(new DOMPoint(617 * devicePixelRatio, 114 * devicePixelRatio));
        const leader = `M${center.x} ${center.y}L${dx + size * .52 * cos(a) - 2} ${dy + size * .52 * sin(a) - 7}`;
        line(p, leader, wash(C.paper, .88), 2);
        line(p, leader, C.ink, .67);
      });
    });
  }, x, screen, zoom);
  say(c, tr("不会粘", "Doesn’t stick"), 617, 91, { size: 28, weight: 650, alpha: label });
}
