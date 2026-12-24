// Low water. Shells after four CC0 photographs at https://pxhere.com/en/photo/
// A clam in profile (175923), the growth rings on a second valve (506829),
// cockles (658700) and a bed of mussels (944366).
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { person } from "../shuffle/dice-art";
import { dog, patch, rogue } from "./dog-art";

const { sin, cos, PI } = Math;
const slate = mix(C.machine, C.ink, .47),
  sand = mix(C.paper, C.energy, .28);
const umber = mix(C.ink, C.proton, .46),
  auburn = mix(C.proton, C.energy, .39);
const shadow = mix(C.ink, umber, .55);
const aqua = mix(C.membrane, C.ok, .29);

// Each curved ridge runs from the hinge toward the scalloped lip.
function cockle(c: Pen, x: number, y: number, size: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(size / 320, size / 320);
  c.translate(-160, -154);
  const shell = new Path2D(`M292 263Q259 272 216 298C140 341 45 306 16 233
    C-21 132 50 19 129 7C232-4 281 78 306 151Q333 222 292 263Z`);
  fill(c, shell, sand);
  c.clip(shell);
  bloom(c, 122, 146, 162, 140, C.proton, .34, 51);
  bloom(c, 76, 117, 100, 96, C.paper, .66, 581);
  bloom(c, 245, 193, 93, 132, umber, .4, 93);
  for (let i = 0; i < 20; i++) {
    const a = 1.74 + (3.99 * i) / 19,
      u = 151 + 163 * cos(a),
      v = 161 + 162 * sin(a);
    const d = new Path2D("M295 263");
    d.quadraticCurveTo(lerp(294, u, .58) + 17, lerp(263, v, .58) - 27, u, v);
    line(c, d, wash(umber, .72), 16);
    line(c, d, mix(sand, auburn, .43), 12);
    line(c, d, wash(C.paper, .68), 7);
  }
  for (let j = 0; j < 32; j++) {
    const r = 10 + 10 * j;
    line(c, oval(291, 257, r, r * .81, .83), wash(j % 4 ? umber : C.paper, .32), j % 4 ? 1.5 : 5);
  }
  line(c, shell, umber, 5);
  grain(c, shell, .94);
  c.restore();
}

function mussels(c: Pen, single = false) {
  const shell = new Path2D("M127 356C124 270 158 124 215 137Q272 149 318 250Q372 362 284 485Q191 463 127 356Z");
  for (const [x, y, a, k] of single ? [[0, 0, 1.29, .72]] : [
    [188, 389, .88, .49],
    [140, 393, .49, .51],
    [113, 422, -.48, .57],
    [47, 445, -.61, .56],
    [176, 450, .04, .45],
    [125, 467, -.53, .53],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(a);
    c.translate(-245, -424);
    fill(c, shell, slate);
    c.clip(shell);
    bloom(c, 188, 235, 69, 90, C.machine, .95, 36);
    bloom(c, 334, 330, 66, 218, C.ink, .77, 28);
    for (let i = 0; i < 32; i++) {
      const d = `M122 ${256 + i * 7}Q${186 - i * 2} ${24 + i * 12} ${304 - i * 1.4} ${229 + i * 10}`;
      line(c, d, wash(i % 3 ? C.paper : C.ink, .25), i % 5 ? 1.6 : 4);
    }
    line(c, "M150 215Q192 81 295 205Q345 268 319 390", C.ink, 15);
    line(c, "M182 158Q216 111 287 206Q332 274 324 352", wash(auburn, .63), 5);
    line(c, "M167 182Q193 116 259 166", C.paper, 3.5);
    grain(c, shell, .85);
    line(c, shell, C.ink, 5);
    c.restore();
  }
}

function flat() {
  return cached("shallows", () =>
    plate(960, 540, c => {
      c.drawImage(ground("water"), 0, 0, 960, 540);
      const rand = brushRandom(717);
      bloom(c, 165, 72, 287, 171, aqua, .38, 137);
      bloom(c, 809, 52, 307, 165, C.membrane, .31, 65);
      bloom(c, 543, 215, 553, 116, C.paper, .53, 24);
      for (let i = 0; i < 120; i++) {
        const x = 980 * rand() - 20,
          y = 236 * rand(),
          w = 15 + 98 * rand();
        line(c, `M${x} ${y}q${w * .26} -6 ${w * .61} 0t${w * .8} -3`, wash(i % 4 ? C.paper : aqua, .26), 1 + 4 * rand());
      }
      const land = new Path2D("M-30 265Q45 252 194 285T450 292Q607 258 747 283Q866 310 990 245V560H-30Z");
      fill(c, land, sand);
      c.save();
      c.clip(land);
      for (let i = 0; i < 50; i++)
        bloom(
          c,
          960 * rand(),
          266 + rand() * 300,
          55 + 150 * rand(),
          12 + 41 * rand(),
          [aqua, C.machine, C.energy, C.paper][i % 4],
          .21,
          5 + i * 19,
        );
      for (let i = 0; i < 3500; i++) {
        const x = 960 * rand(),
          y = 270 + rand() * 275,
          r = .46 + 2.8 * rand() ** 5;
        fill(c, oval(x, y, r, .55 * r), wash(i % 3 ? C.ink : C.card, .08 + .35 * rand()));
      }
      grain(c, land, .65);
      c.restore();
      mussels(c);
      cockle(c, 910, 301, 129, -.36);
      cockle(c, 824, 345, 113, .67);
      cockle(c, 895, 375, 147, .85);
      cockle(c, 968, 362, 123, .09);
      fill(c, land, wash(aqua, .23));
      line(c, land, wash(C.card, .65), 3);
      for (const [x, y, w] of [[165, 397, 155], [460, 396, 144], [766, 406, 128], [99, 443, 106], [919, 428, 123]]) {
        bloom(c, x, y, w, 27, slate, .44, x);
        const ripple = new Path2D();
        ripple.ellipse(x, y, w, 31, 0, .18, 2.64);
        line(c, ripple, wash(C.paper, .56), 2.3);
      }
      cockle(c, 22, 502, 170, .25);
      cockle(c, 954, 523, 221, -1.66);
      cockle(c, 839, 552, 151, .88);
    }),
  );
}

// The valves pivot at the left. The living animal fills the interval
// between them. The broad bands distinguish a second kind of clam.
function valve(banded: boolean) {
  return cached("valve" + banded, () =>
    plate(334, 144, p => {
      p.translate(-28, -27);
      const d = new Path2D("M43 157C49 99 112 74 170 76Q274 71 346 110Q353 115 344 119Q178 148 43 157Z");
      fill(p, d, banded ? slate : auburn);
      p.clip(d);
      bloom(p, 82, 133, 88, 71, slate, .89, 57);
      bloom(p, 47, 113, 71, 61, C.ink, .67, 15);
      bloom(p, 239, 99, 102, 42, C.paper, .49, 362);
      bloom(p, 314, 123, 56, 25, banded ? C.machine : sand, .55, 11);
      const r = brushRandom(102);
      if (banded)
        for (let i = 0; i < 6; i++) {
          const x = 53 + i * 58;
          fill(p, `M139 76L${x} 160h29Z`, wash(sand, .82));
        }
      for (let j = 0; j < 38; j++) {
        const f = j / 37;
        const mark = new Path2D("M43 157");
        mark.bezierCurveTo(59, lerp(154, 111, f), 79, lerp(153, 74, f), lerp(351, 188, f), lerp(114, 72, f));
        line(p, mark, wash(j % 3 ? C.paper : C.ink, .12 + .4 * r()), j % 6 ? .84 : 1.9);
      }
      grain(p, d, .72);
      line(p, d, umber, 3.6);
      line(p, "M43 153Q175 143 348 113", wash(sand, .83), 4.3);
      line(p, "M43 148Q171 137 348 108", wash(C.ink, .61), 1.8);
    }),
  );
}

function mantle(banded: boolean) {
  return cached("mantle" + banded, () =>
    plate(332, 175, p => {
      p.translate(-30, -62);
      const bottom = new Path2D("M48 177Q145 128 238 139Q337 151 349 184C349 231 171 248 68 202Q44 191 48 177Z");
      fill(p, bottom, banded ? slate : umber);
      p.save();
      p.clip(bottom);
      bloom(p, 163, 224, 111, 17, shadow, .79, 5);
      bloom(p, 318, 217, 50, 19, sand, .68, 91);
      for (let i = 0; i < 8; i++) {
        const y = 178 + 2.3 * i;
        line(p, `M48 ${y}C115 ${y + 49} 304 ${y + 55} 353 ${y + 1}`, wash(i % 2 ? C.ink : sand, .42), 1.6);
      }
      grain(p, bottom, .82);
      p.restore();
      line(p, bottom, C.ink, 2.1);
      const lip = "M48 177Q107 131 235 139Q322 149 349 184C320 220 116 229 48 177Z";
      fill(p, lip, shadow);
      line(p, lip, sand, 4.3);
      const flesh = new Path2D("M52 169L46 148Q146 116 240 111Q273 113 284 138Q316 146 304 166Q271 190 229 188Q143 214 84 185Z");
      fill(p, flesh, sand);
      p.save();
      p.clip(flesh);
      bloom(p, 178, 134, 175, 30, shadow, .82, 61);
      bloom(p, 220, 175, 124, 25, umber, .66, 11);
      bloom(p, 108, 170, 53, 18, C.paper, .85, 78);
      bloom(p, 287, 159, 43, 30, auburn, .53, 35);
      const rand = brushRandom(326);
      for (let i = 0; i < 275; i++) {
        const a = rand() * PI,
          r = rand();
        dot(p, 187 + 134 * r * cos(a), 149 + 38 * r * sin(a), .5 + rand() * 2, wash(i % 4 ? umber : C.card, .4));
      }
      line(p, "M49 175Q160 216 242 182Q275 180 301 153", wash(auburn, .75), 8);
      line(p, "M64 175Q153 199 245 177T270 158", wash(sand, .81), 2.6);
      grain(p, flesh, .81);
      p.restore();
      // Two short siphons reach the water at the open end.
      for (const [x, y, k] of [[307, 138, .73], [313, 156, .92]]) {
        p.save();
        p.translate(x, y);
        p.scale(k, k);
        const end = "M-51 -7C-29 8 -12 -19 0 -12Q15 -4 6 8Q-14 26 -58 19Z";
        fill(p, end, mix(umber, sand, .47));
        line(p, "M-41 9Q-25 13 3 2", wash(umber, .69), 10);
        line(p, "M-43 -3Q-26 1 -4 -9M-53 13Q-27 23 -2 9", wash(sand, .62), 2);
        const opening = oval(0, 0, 6, 10, -.55);
        fill(p, opening, shadow);
        line(p, opening, umber, 2);
        p.restore();
      }
    }),
  );
}

function clam(c: Pen, x: number, y: number, w: number, t: number, banded = false, flip = false) {
  c.save();
  c.translate(x, y);
  c.scale(((flip ? -1 : 1) * w) / 306, (w / 306) * (banded ? 1.22 : 1));
  c.translate(-192, -158);
  const a = .028 * sin(1.64 * t);
  c.drawImage(mantle(banded), 30, 62, 332, 175);
  c.translate(44, 156);
  c.rotate(-a);
  c.translate(-44, -156);
  c.drawImage(valve(banded), 28, 27, 334, 144);
  c.restore();
}

function shallows(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("shellfish", zh, en);
  const blood = a("血癌", "a cancer of the blood"),
    drift = a("癌细胞漂在", "Its cells drift");
  const inside = a("进到那一只", "into another"),
    some = a("有的", "Some have");
  const across = a("还跳到了", "even jumped"),
    species = a("另一种贝类身上", "a different species");
  const age = t - m("shellfish");
  c.drawImage(flat(), 0, 0, 960, 540);
  for (let i = 0; i < 53; i++) {
    const u = (i * 41 + age * 13 + 17 * sin(.91 * age + i)) % 980;
    const v = 29 + ((i * 91) % 273) + 7 * sin(i + age * 1.4);
    dot(c, u, v, 1 + (i % 4) * .54, wash(C.card, .7));
  }
  // A dark margin of wet sand where each valve rests.
  for (const [x, y, w] of [[186, 395, 122], [488, 386, 117], [763, 399, 105]]) {
    fill(c, oval(x, y, w, 10), wash(slate, .32));
    fill(c, oval(x, y, w * .82, 6), wash(C.ink, .37));
  }
  clam(c, 187, 341, 246, age);
  clam(c, 491, 334, 237, age + 1.4, false, true);
  darkShell(c, 671, 374, 1);
  for (let i = 0; i < 7; i++) {
    const x = 144 * i - 38 + sin(age + i) * 18,
      y = 431 + 38 * cos(i * 9) + 2 * sin(age + i);
    line(c, `M${x} ${y}q45 -9 91 0t91 -2`, wash(C.card, .76), 2.5);
  }
  faded(c, ease(t, blood, .48), () => patch(c, 253, 340, 24, age, ease(t, blood, .94)));
  // Drifting cells slow at the lip, then settle into the next host.
  for (let pass = 0; pass < 2; pass++) {
    const start = pass ? some : drift,
      end = pass ? species : Math.min(inside + .26, some - .31);
    const x0 = pass ? 432 : 253,
      x1 = pass ? 656 : 432;
    if (t < start) continue;
    // Single out one cell as it crosses the boundary between species.
    for (let i = 0; i < (pass ? 1 : 3); i++) {
      const u = clamp((t - start - i * .33) / (end - start));
      if (u <= 0 || u >= 1) continue;
      const leave = Math.min(.24, pass ? (across - some) / (end - start) : .18);
      const k = clamp((u - leave) / (.84 - leave)),
        lift = sin(PI * k);
      // Clear the overhanging valves horizontally. Only rise and sink
      // in the water between the lips (x = 311 and 370).
      const exit = pass ? 350 : 330,
        entry = pass ? 624 : 351;
      // Follow one current in succession. Fan out above the valves, then
      // come back to the narrow gap on the downward leg.
      const current = pass ? 10 * lift * sin(3 * PI * u) : -92 * sin(2 * PI * k) * lift ** 2;
      const x =
        lerp(x0, exit, sin(PI * .5 * clamp(u / leave))) +
        (entry - exit) * (.5 - .5 * cos(PI * k)) +
        current +
        (x1 - entry) * (1 - cos(PI * .5 * clamp((u - .84) / .16)));
      const y = lerp(pass ? 334 : 340, pass ? 340 : 334, u) - ((pass ? 154 : 188) + 4 * sin(age)) * lift;
      rogue(c, x, y, (pass ? 28 - 10 * ease(u, .82, .18) : 22) + lift * 15, age + i);
    }
    if (t < end) continue;
    if (pass) rogue(c, x1, 340, 18, age);
    else patch(c, x1, 334, 24, age, ease(t, end, .77));
  }
}

function darkShell(c: Pen, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.drawImage(cached("long mussel", () => plate(310, 205, q => {
    q.translate(46, 159); mussels(q, true);
    const gap = "M-34 23Q-46-44 20-93Q1-39-34 23Z";
    fill(q, gap, shadow);
    line(q, gap, sand, 3);
    line(q, "M-35-7Q-17-28 0-58", auburn, 4);
  })), -46, -159, 310, 205);
  c.restore();
}

function transplant(c: Pen, t: number, m: Moments) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const organ = m("shellfish", "移植来的器官", "a donated organ");
  const hidden = m("shellfish", "藏着癌细胞", "cancer cells hidden");
  const k = ease(t, organ, Math.max(1.3, hidden - organ + .5));
  person(c, 142, 443, 350 + 2 * sin(t), 0);
  person(c, 818, 443, 366 + 2 * cos(t), 4);
  faded(c, ease(t, organ, .46), () => {
    c.translate(322 + 303 * k, 253 - 22 * sin(k * PI));
    const box = new Path2D();
    box.roundRect(-98, -88, 196, 190, 18);
    fill(c, box, mix(C.water, C.membrane, .2));
    line(c, box, slate, 4);
    line(c, "M-87 70H87M-57-88V-111H57V-88", slate, 6);
    const bean = new Path2D("M24-15C64-34 20-83-24-58C-83-22-50 69 9 57Q49 50 25 16Q7 3 24-15Z");
    fill(c, bean, mix(C.selfish, C.paper, .42));
    c.save(); c.clip(bean);
    bloom(c, -30, -24, 37, 50, umber, .67, 21);
    grain(c, bean, .63);
    c.restore();
    line(c, bean, umber, 2.5);
    line(c, "M42 49Q49 21 15 1M16-3L-6-22M16-3L-8 27", C.paper, 6);
    line(c, "M12-5Q41 0 61-22", slate, 6);
    line(c, "M12 0Q43 10 66-11", C.selfish, 5);
    faded(c, ease(t, Math.max(organ + .5, hidden - .35), .39), () => rogue(c, -22, -12, 18, t));
  });
}

// In the recap the first two openings face one another. The second
// journey starts back out of that same opening, rounds the valve, and
// descends to the slit in the mussel.
function passage(i: number, s: number): [number, number] {
  if (!i) {
    const arc = clamp((s - .32) / .36);
    return [lerp(221, 418, s), 364 - 22 * sin(PI * arc) ** 2];
  }
  if (s < .16) return [418 - 78 * sin(PI * .5 * s / .16), 364];
  if (s > .91) return [665 + 32 * (1 - cos(PI * .5 * (s - .91) / .09)), 364];
  const k = (s - .16) / .75;
  return [340 + 162.5 * (1 - cos(PI * k)), 281 + 83 * (1 - sin(PI * k)) ** 2];
}

function families(c: Pen, t: number, m: Moments) {
  const betray = m("shellfish", "背叛了", "turned on"),
    then = m("shellfish", "后来", "And then");
  const parasite = m("shellfish", "寄生虫", "a parasite"),
    age = t - m("shellfish");
  const pass = clamp((t - then) / (parasite + .42 - then));
  c.drawImage(ground("night"), 0, 0, 960, 540);
  c.save();
  c.translate(57, 17);
  c.scale(.88, .88);
  for (let j = 0; j < 2; j++) {
    const y = j ? 360 : 174;
    for (let i = 0; i < 3; i++) {
      const x = 170 + 303 * i;
      const alpha = i ? .34 + .66 * ease(pass, i * .43 - .28, .34) : 1;
      faded(c, alpha, () => {
        if (j && i === 2) darkShell(c, x - 65, y + 34, .85);
        else if (j) clam(c, x, y, 205, age + i, false, i === 1);
        else dog(c, x, y, 186, i, age);
      });
    }
    const from = 202,
      k = ease(t, betray, 1.16);
    patch(c, j ? 221 : from, j ? 364 : y + 7, j ? 17 : 25, age, k);
    for (let i = 0; i < 2; i++) {
      const u = i ? clamp((pass - .36) / .64) : clamp(pass / .36);
      if (u <= 0) continue;
      const h = .5 - .5 * cos(PI * u);
      if (!j) {
        faded(c, h, () => rogue(c, from + 303 * (i + 1), y + 7, 28, age + i));
        continue;
      }
      const point = (s: number) => passage(i, s);
      const path = new Path2D();
      const at = i ? u : h, tip = i ? .64 : .59;
      for (let l = 0; l <= 60; l++) {
        const s = lerp(.4, tip, l / 60);
        if (s <= at) path.lineTo(...point(s));
      }
      if (at >= tip) {
        const [x, y] = point(tip);
        const [u, v] = point(tip - .01);
        const a = Math.atan2(y - v, x - u);
        for (const side of [-1, 1]) {
          path.moveTo(x, y);
          path.lineTo(x - 14 * cos(a + side * .53), y - 14 * sin(a + side * .53));
        }
      }
      line(c, path, wash(C.paper, .85), 3.8);
      line(c, path, C.selfish, 1.88);
      rogue(c, ...point(at), 17 + 7 * sin(PI * at), age + i);
    }
  }
  c.restore();
  say(c, tr("寄生虫", "Parasite"), 480, 443, { size: 46, weight: 640, color: C.paper, halo: false, alpha: ease(t, parasite, .4) });
}

export function tide(c: Pen, t: number, m: Moments) {
  const arrived = m("shellfish", "另一种贝类身上", "a different species");
  const night = ease(t, Math.max(m("shellfish", "一个细胞", "First, a cell"), arrived + 1.55), .74);
  const people = ease(t, m("shellfish", "人和人之间呢", "What about people"), .63);
  if (people < 1) shallows(c, t, m);
  if (night < 1) faded(c, people, () => transplant(c, t, m));
  faded(c, night, () => families(c, t, m));
  faded(c, ease(t, m("virus") - .44, .48), () => c.drawImage(ground("night"), 0, 0, 960, 540));
}
