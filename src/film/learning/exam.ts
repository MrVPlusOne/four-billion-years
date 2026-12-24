import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { animalCell, tCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, drawn, during, ease, faded, ground, lerp, ring, say, through, wash } from "../kit";
import { antibody, antigen, bCell, contact, virus } from "./binding";
import { blue, candidate, portion, rust, tray, wall, water } from "./exam-art";
import { atlas, copying } from "./exam-book";
import { graduation } from "./exam-gate";
import { chest, mystery, organ } from "./exam-organs";

const half = Math.PI / 2;

function beforeWork(c: Pen, t: number, m: Moments) {
  const e = (zh: string, en: string) => m("exam", zh, en);
  const pick = e("碰巧开得了", "happens to open"), self = e("自己家的门", "your own front door");
  const b = e("B 细胞要", "Before a B cell"), help = e("多半还得有", "it usually needs");
  const name = e("叫 T 细胞", "called a T cell"), test = e("T 细胞上岗以前", "And before T cells");
  const pair = ease(t, b, .65), nod = ease(t, help, Math.min(1.42, name - help));
  const reveal = lerp(b, help, .74);
  const display = ease(t, reveal, Math.max(.61, (help - b) * .4));
  // Let the tray and its matching receptor fade at the same point of contact.
  const clear = ease(t, test, .56);
  const young = ease(t, test + .56, 1.5);
  const y = 249 + 3 * Math.sin(.74 * t);
  const bx = 251 + 81 * (1 - nod);
  water(c, t);
  faded(c, 1 - pair, () => {
    const reach = ease(t, pick, 1.3), angle = .84 + .04 * Math.sin(t);
    // Locate the right arm of the shared antibody, including its hinge motion.
    const arm = angle + .73 + .052 * Math.sin(t * 1.4 + 1);
    const size = 326;
    const x = 248 + 46 * reach;
    const u = x + size * (.07 * Math.cos(angle) + .03 * Math.sin(angle) + .51 * Math.sin(arm));
    const v = y + size * (.07 * Math.sin(angle) - .03 * Math.cos(angle) - .51 * Math.cos(arm));
    const gap = 95 * (1 - reach);
    animalCell(c, u + gap + 303, v, 396, { t });
    const stem = `M${u + gap + 79} ${v}h42`;
    line(c, stem, C.inkSoft, 28);
    line(c, stem, C.machine, 23);
    antigen(c, u + gap, v, size * .24, { tip: "step", angle: arm, t });
    antibody(c, x, y, size, { tip: "step", angle, t });
    say(c, tr("自己的细胞", "Your own cell"), 787, 453, { size: 25, weight: 640, alpha: ease(t, self) });
  });

  const label = { size: 27, weight: 650 };
  faded(c, pair * (1 - clear), () => {
    const angle = -Math.PI / 12, pose = .34 * Math.sin(t);
    bCell(c, bx, y, 263, { t: pose, tip: "round", angle });
    say(c, tr("B 细胞", "B cell"), bx, 458, { ...label, color: blue });
    // Follow a gold fragment from the captured particle onto the tray.
    const face = bx + 219;
    const dock = ease(t, b, Math.max(.6, (help - b) * .42));
    const target = contact(263, pose, 3, 1, angle);
    const u = bx + target.x, v = y + target.y;
    const size = 263 * .22, distance = size * .59 + 102 * (1 - dock);
    faded(c, 1 - display, () => {
      virus(c, u + distance * Math.sin(target.arm), v - distance * Math.cos(target.arm),
        size, { angle: target.arm, t });
      say(c, tr("病毒", "Virus"), face + 27, 104, label);
    });
    faded(c, display, () => {
      tray(c, face, y, 3.86, undefined, -half);
      c.translate(lerp(u, face, display), lerp(v, y, display));
      c.rotate(-half);
      const scale = lerp(1, 3.86, display);
      c.scale(scale, scale);
      portion(c, "enemy");
    });
    say(c, tr("病毒的碎片", "Viral fragment"), face + 24, 71,
      { size: 24, weight: 650, alpha: display * (1 - ease(t, name, .52)) });
  });
  const tx = lerp(bx + 219 + 49 * 3.86 + 111 * (1 - nod), 480, young);
  faded(c, ease(t, help, .84), () => {
    for (const [x, h, size] of [[133,349,171],[301,61,123],[827,134,185],[766,426,132]]) {
      tCell(c, x + 6 * Math.sin(t + x), h + 11 * (1 - young), size, { t: t + h, alpha: young * .49 });
    }
    const z = 3.86 + young * 1.65;
    candidate(c, t, tx - 49 * z, y, z, "helper", -half, 1 - clear);
    const grant = ease(t, Math.max(help + 1.47, lerp(help, name, .56)), .48);
    faded(c, 1 - clear, () => {
      const d = `M${bx + 187} ${y - 110}l21 20 45-52`;
      drawn(c, d, 101, grant, C.paper, 14);
      drawn(c, d, 101, grant, C.ok, 9);
    });
    say(c, tr("T 细胞", "T cell"), tx, 458, { ...label, alpha: ease(t, name, .41) });
  });
}

function school(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("exam", zh, en);
  const novice = at("每个新来的", "Every young T cell"), key = at("也有一把", "a key of its own");
  const tryIt = at("拿来跟样本", "and here it's tried"), binds = at("谁抓住自己人", "those that grab");
  const out = at("多半就淘汰掉", "are thrown out"), escape = at("也有漏网的", "A few slip through");
  const illness = at("得一型糖尿病", "In type one diabetes"), attack = at("免疫系统就认错", "has mistaken");
  const turn = Math.min(escape + 1.06, illness);
  const a = ease(t, novice, 1.47), exit = ease(t, escape, turn - escape);
  const tissue = ease(t, illness, .81);
  const contact = attack + .49;
  const left = 301, right = 659;
  water(c, t);
  faded(c, 1 - exit, () => {
    faded(c, ease(a, .52, .47), () => {
      for (const x of [left, right]) {
        wall(c, t, x, 51, 358);
        tray(c, x, 155, 3.94);
      }
    });
    atlas(c, t, m);
    if (!a) return;
    const travel = ease(t, lerp(tryIt, binds, .29), (binds - tryIt) * .55);
    const x = lerp(right, left, travel);
    const first = lerp(tryIt, binds, .21);
    const height = through(t, [novice, 304], [key, 220], [tryIt, 220], [first, 190],
      [lerp(first, binds, .48), 222], [lerp(tryIt, binds, .84), 198], [binds + .23, 155]);
    const fail = ease(t, out, .9);
    faded(c, a * (1 - fail), () => {
      const show = ease(t, key, .58);
      candidate(c, t, x, height + 150 * fail, 3.94 * (1 - .53 * fail), "insulin", 0, show);
      say(c, tr("T 细胞", "T cell"), right - 232, 390,
        { size: 25, weight: 630, alpha: ease(a, .7, .3) * (1 - ease(t, tryIt)) });
      const grip = during(t, binds + .18, out + .55);
      faded(c, grip, () => ring(c, x, 166, 93, 50, grip, rust));
    });
    faded(c, ease(a, .81, .19), () => {
      say(c, tr("胰岛素", "Insulin"), 143, 137, { size: 27, weight: 660, color: rust });
      say(c, tr("眼睛里的蛋白质", "Eye protein"), 829, 137, { size: 24, weight: 660, color: blue });
    });
    faded(c, ease(t, out, .47), () => {
      say(c, tr("淘汰", "Eliminated"), left - 161, 333, { size: 30, weight: 660, color: rust });
    });
  });

  // The second cell carries the same two notches out into the body.
  faded(c, ease(tissue, .29, .71), () => islet(c, t, contact, illness));
  faded(c, ease(t, binds), () => {
    const x = through(t, [escape, 708], [turn, 344], [Math.min(illness + .71, attack), 584], [attack, 584], [contact, 548]);
    candidate(c, t + 3, x, lerp(295, 254, exit), lerp(2.7, 4.2, exit), "insulin", lerp(-.56, -half, exit));
  });
}

function islet(c: Pen, t: number, contact: number, illness: number) {
  organ(c, 127, 112, 181);
  say(c, tr("胰腺", "Pancreas"), 141, 193, { size: 29, weight: 650 });
  line(c, "M174 78L321 87M155 102L192 299", wash(blue, .58), 1.4);
  line(c, oval(167, 90, 14), blue, 2);
  for (const [i, [x, y, r]] of [[318,155,143],[257,256,162],[309,346,139],[352,254,164]].entries()) {
    const dim = ease(t, contact + [.38, .49, .29, .15][i], .57);
    animalCell(c, x, y, r, { t: t + x, alpha: 1 - dim * .87 });
    faded(c, dim, () => {
      line(c, oval(x, y, .48 * r, .43 * r), wash(C.dead, .82), 1.8);
      for (let j = 0; j < 16; j++) {
        const a = j * 2.4, d = (r * .4 + j) * Math.sqrt(dim);
        dot(c, x + d * Math.cos(a), y + d * Math.sin(a), 2 + j % 4, wash(C.dead, .68));
      }
    });
  }
  faded(c, 1 - ease(t, contact + .3, .52), () => tray(c, 548, 254, 4.2, "insulin", -half));
  const grip = during(t, contact, contact + 1.22);
  faded(c, grip, () => ring(c, 558, 254, 54, 94, grip, rust));
  say(c, tr("造胰岛素的细胞", "Insulin-making cells"), 285, 448, { size: 30, weight: 600 });
  say(c, tr("一型糖尿病", "Type 1 diabetes"), 738, 450, { size: 32, weight: 680, color: rust, alpha: ease(t, illness) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const location = m("exam", "胸口有个", "In your chest");
  const name = m("exam", "叫胸腺", "called the thymus");
  const album = Math.max(m("exam", "里面有一本", "It keeps a book"), name + 1.43);
  const back = m("album");
  const cell = m("album", "里面有些细胞", "Some of the cells");
  const count = m("fewpass");
  if (t < location + .61) beforeWork(c, t, m);
  if (t < album + .68) faded(c, ease(t, location), () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    chest(c, t, name, 480, 1.12);
  });
  if (t < back + .73) faded(c, ease(t, album, .68), () => school(c, t, m));
  if (t < cell + .77) faded(c, ease(t, back, .73), () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    mystery(c, t, m("album", "怎么会有眼睛", "How does it come"));
  });
  if (t < count + .67) faded(c, ease(t, cell, .77), () => copying(c, t, m));
  faded(c, ease(t, count, .67), () => graduation(c, t, m));
}
