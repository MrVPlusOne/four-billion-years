import { tr } from "../../i18n";
import { brushRandom, dot, type Pen } from "../../sims/illustration";
import { petriDish } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, ease, faded, ground, lerp, say, through, wash } from "../kit";
import { worm } from "./ice-worm";
import { cabinet, gears, manual, specimen } from "./drawers-art";
import { workshop } from "./drawers-workshop";

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("drawers", zh, en);
  return {
    start: m("drawers"), pair: d("给你两个抽屉", "Here are two drawers"),
    first: d("第一个抽屉里", "In the first"), apart: d("拆散了的虫", "taken apart"),
    atoms: d("每一个原子", "every single atom"), second: d("第二个抽屉里", "In the second"),
    sheet: d("只有一张纸", "there's just a sheet"), letters: d("写着它全部的", "with all of its DNA"),
    exact: d("一个字母也没错", "every letter correct"), age: d("四万六千年以后", "Forty-six thousand years"),
    open: d("拉开", "you open them"), again: d("第一个，是", "The first is"),
    gears: d("一堆拆散的齿轮", "a pile of loose gears"),
    unread: d("第二个，是", "The second is"), close: d("没有人读的说明书", "a manual that nobody"), missing: m("handover"),
    workshop: m("handover", "是一间随时", "A workshop"),
  };
}

function cabinetView(c: Pen, t: number, p: ReturnType<typeof plan>, split: number) {
  const age = ease(t, p.age, 1.6);
  const left = ease(t, p.first, 1), right = ease(t, p.second, 1);
  const shut = ease(t, p.age - .41, .94), reopen = ease(t, p.open, 1.34);
  const pull = 1 - shut + reopen;
  const focus = through(t, [p.first, 0], [p.apart, -1], [p.second - .33, -1], [p.sheet + .6, 1],
    [p.age - .83, 1], [p.age + .67, 0], [p.again, 0], [p.again + 1.5, -.55],
    [p.unread, -.55], [p.unread + 1.89, .55], [p.missing - .74, .55], [p.workshop, 0]);
  const visit = ease(t, p.pair - 1.42, 1.92);
  const inTray = ease(t, p.first, 1.5) * (1 - ease(t, p.age - .9, 1.57));
  const y = lerp(-101, -15, visit) + 180 * inTray + 197 * reopen;
  const zoom = 1.02 + 1.42 * (1 - visit) + .37 * inTray + .12 * Math.abs(focus) * reopen
    - through(t, [p.second - .66, 0], [p.second + .76, .32], [p.sheet + .94, 0]);
  camera(c, focus * lerp(191, 49, reopen), y, zoom, () => {
    const exchange = ease(t, p.gears, .72);
    cabinet(c, age, split, left * pull, right * pull, side => {
      if (side < 0) {
        const apart = t < p.atoms ? (t - p.apart) / (p.atoms - p.apart) : 1 + (t - p.atoms);
        faded(c, 1 - exchange, () => specimen(c, t - p.apart, apart));
        faded(c, exchange, () => c.drawImage(cached("gears", gears), -172, 10, 344, 250));
      } else manual(c, ease(t, p.letters, Math.min(1.04, (p.exact - p.letters) * .68)), ease(t, p.close, 1.25));
      faded(c, -.44 * side * focus * reopen, () => {
        c.fillStyle = C.ink;
        c.fillRect(-174, 8, 348, 255);
      });
    });
    faded(c, 1 - ease(t, p.first - .31, .62), () => {
      petriDish(c, 0, -100, 270, { tilt: .58, colour: C.membrane, t,
        inside: () => worm(c, 0, -100, 246, 1 + .3 * (t - p.start), -.07) });
    });
    faded(c, ease(t, p.age + .12, .41) * (1 - ease(t, p.open, .48)), () =>
      say(c, tr("46,000 年后", "46,000 years later"), 0, -105, { size: 50, weight: 720, halo: false }));
  });
  const rng = brushRandom(73);
  for (let i = 0; i < 92; i++) {
    const x = rng() * 960, y = (rng() * 540 + (t - p.start) * (5 + 7 * rng())) % 540;
    const edge = ease(Math.abs(x - 480), 246, 121);
    dot(c, x + 7 * Math.cos(i + .7 * t), y, .52 + 1.7 * rng() ** 4,
      wash(i % 3 ? C.paper : C.ink, (.1 + age * .29 * edge) * (1 - split)));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), split = ease(t, p.workshop, 1.74);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  if (split < 1) {
    faded(c, 1 - ease(t, p.age, 1.9), () => c.drawImage(ground("earth"), 0, 0, 960, 540));
    cabinetView(c, t, p, split);
  }
  say(c, tr("举个例子", "An example"), 46, 31, {
    size: 23, weight: 620, align: "left", alpha: ease(t, p.start, .49) * (1 - ease(t, p.missing, .46)),
  });
  faded(c, ease(split, .14, .75), () => workshop(c, t, m, split));
}
