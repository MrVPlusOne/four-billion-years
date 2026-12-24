// What could be seen in 1961, then a model of what the two marks might mean.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { carrierPlate } from "../../sims/ribosome-art";
import { bacterium, bacteriophage, petriDish } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";

const rust = mix(C.selfish, C.ink, .14), green = mix(C.ok, C.ink, .32);
const blue = mix(C.membrane, C.ink, .32);
const { sin, cos } = Math;

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("signs", zh, en);
  const virus = at("盯上了一种病毒", "turned to a virus");
  const land = at("它专门感染细菌", "that infects bacteria");
  const then = at("那时候", "Back then"), read = at("还没有人", "nobody could read");
  const test = at("可一个基因", "But they could tell");
  const works = at("管不管用", "whether a gene worked");
  const first = at("写错一处", "Make one mistake"), broken = at("坏了", "and it's broken");
  const second = at("在旁边再写错", "a second mistake"), fix = at("又好了", "would fix it");
  const suppose = at("好像一处", "As if in one place");
  const extra = at("多写了一个字母", "an extra letter"), missing = at("漏掉了一个", "a letter was missing");
  const plus = at("一多", "One too many"), minus = at("一少", "one too few");
  const back = at("后面就又对上了", "and the rest lines up again");
  const cloud = ease(t, read, 1.32), rise = ease(t, test, .89), dish = ease(t, test + .42, .61);
  const idea = ease(t, suppose, .85);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, 1 - dish, () => landing(c, t, virus, land, then, cloud));
  faded(c, dish * (1 - idea), () => c.drawImage(ground(), 0, 0, 960, 540));

  // Save each result on the bench while the next one is being read.
  faded(c, ease(cloud, .19, .79) * (1 - idea), () => {
    const two = ease(t, first, 1.02), three = ease(t, second, 1.13);
    const span = 398 - 64 * two - 64 * three;
    const centers = [480 - 211 * two - 90 * three, 691 - 211 * three, 781];
    const reveals = [1, ease(t, first + .5, .52), ease(t, second + .6, .53)];
    const result = [ease(t, works, .78), ease(t, broken, .49), ease(t, fix, .72)];
    const y = lerp(248, 76, rise) + 19 * three;
    const width = lerp(849, span - 39 * three, rise);
    for (let i = 0; i < 3; i++) {
      const cx = centers[i];
      faded(c, reveals[i], () => {
        unreadable(c, t, cx, y, width, i, 1 - ease(t, test, .45));
        faded(c, dish, () => {
          sample(c, t, cx, 280, span, i, i === 1 ? 0 : result[i]);
          say(c, i === 1 ? tr("坏了", "Broken") : tr("管用", "Works"), cx, 455,
            { size: 30, color: i === 1 ? rust : green, weight: 650, alpha: result[i] });
        });
      });
    }
  });
  faded(c, ease(t, suppose + .28, .64), () => reading(c, t, extra, missing, plus, minus, back));
}

function landing(c: Pen, t: number, virus: number, land: number, then: number, cloud: number) {
  const drift = ease(t, virus - .58, 1.58), dock = ease(t, land, 1.12);
  const cut = ease(t, then, .66);
  const x = lerp(605, 516, drift) + 6 * sin(t) * (1 - dock), y = 250 - 74 * drift + 40 * dock;
  const swell = 4 * sin(t * .69);
  // The top of the cell is tangent to the plane of the six tail fibres.
  faded(c, 1 - cloud, () => {
    c.save();
    c.translate(x, y + swell);
    c.rotate(-.12 * drift);
    // Follow the cell's gentle bend so the tips stay planted once it lands.
    const surface = 589 - 247 * drift - 41 * dock + 3.77 * sin(t * .69);
    bacterium(c, 0, surface, 1320, { t: t * .69, width: 335, cut: .92 });
    bacteriophage(c, 0, 0, 444 - 151 * drift,
      { t, angle: lerp(.21 + .04 * sin(t), -.042, dock), cut });
    c.restore();
    say(c, "1961", 232, 175, { size: 52, weight: 650, alpha: 1 - drift });
  });
}

// Show the run of letters, but veil the type. The sharp cuts are the only
// marks that can be located on the gene.
function unreadable(c: Pen, t: number, x: number, y: number, w: number, mistakes: number, close: number) {
  const mist = cached("mist", () => plate(500, 180, p => {
    const rng = brushRandom(41);
    for (let i = 0; i < 32; i++) {
      bloom(p, 78 + 346 * rng(), 77 + 27 * rng(), 43 + 17 * rng(), 25 + 23 * rng(),
        i % 4 ? C.water : C.machine, .24 + rng() * .38, 13 + i);
    }
    grain(p, oval(250, 90, 196, 36), .35);
  }));
  const pitch = w / 15, height = Math.max(32, pitch * 1.47);
  c.save();
  c.translate(x, y);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const bend = 120 * s + sin(t) * 18;
    dnaThread(c, `M${w / 2 - 6} 0C525 0 486 ${bend} 361 ${bend}Q175 ${bend} 82 ${bend * 2.5}`, 15,
      { t, alpha: close });
    c.restore();
  }
  line(c, `M${-w / 2} 0h${w}`, C.inkSoft, 3.1);
  for (let i = 0; i < 15; i++) {
    const px = (i - 7) * pitch;
    c.drawImage(carrierPlate, px - .48 * pitch, -height / 2, .96 * pitch, height);
    say(c, text[i], px, 0, { size: Math.max(pitch * .77, 19), alpha: .25 * close, halo: false });
  }
  const h = height + 96;
  for (const s of [-1, 1]) {
    faded(c, .36 + .23 * close, () => c.drawImage(mist, -.631 * w + s * sin(.9 * t) * 9,
      -h / 2 + s * cos(t) * 8, w * 1.262, h));
  }
  for (let i = 0; i < mistakes; i++) {
    const px = (i ? 1 : -4) * pitch;
    const d = `M${px - 4} -32l9 20 -10 14 11 10 -9 21`;
    line(c, d, C.paper, 11);
    line(c, d, rust, 6);
  }
  say(c, tr("基因", "Gene"), 0, -122, { size: 34, weight: 650, alpha: close });
  say(c, "?", 0, 132, { size: 70, weight: 650, alpha: close });
  c.restore();
}

const holes = [
  [-59, -98, 18], [40, -103, 12], [5, -60, 24], [90, -55, 18], [-103, -40, 14],
  [-53, -18, 21], [47, 0, 20], [112, 18, 14], [-106, 36, 21], [-17, 49, 25],
  [70, 82, 17], [-53, 104, 15], [11, 114, 13],
];

function sample(c: Pen, t: number, x: number, y: number, size: number, index: number, clear: number) {
  const tilt = .47 - .32 * ease(398 - size, 0, 128);
  const lawn = cached("lawn", () => plate(330, 330, p => {
    const face = new Path2D("M0 0H330V330H0Z");
    fill(p, face, mix(C.ok, C.paper, .14));
    bloom(p, 26, 57, 188, 154, C.water, .38, 23);
    bloom(p, 232, 277, 146, 104, C.ink, .36, 72);
    bloom(p, 190, 120, 82, 113, C.energy, .15, 93);
    const rng = brushRandom(73);
    for (let i = 0; i < 3200; i++) {
      dot(p, 330 * rng(), 330 * rng(), .25 + rng() * 1.3, wash(i % 2 ? C.ink : C.paper, rng() * .32));
    }
    grain(p, face, .45);
  }));
  petriDish(c, x, y, size, { colour: C.ok, tilt, t, inside: () => {
    c.translate(x, y);
    c.scale(size / 330, size / 330 * (1 - .68 * tilt));
    c.rotate(index * 1.27);
    c.drawImage(lawn, -165, -165, 330, 330);
    if (!clear) return;
    for (const [i, [u, v, radius]] of holes.entries()) {
      const k = ease(clear, .03 * (i % 7), .82);
      const r = radius * k;
      if (r < .1) continue;
      const spot = oval(u, v, r, .97 * r, i);
      line(c, spot, wash(C.paper, .27), r * .37);
      fill(c, spot, mix(C.paper, C.energy, .2));
      line(c, spot, wash(green, .83), 1.3);
    }
  } });
}

// Illustrative type, like the strip at the start of the next shot.
// The upper row and both sets of reading windows are fixed to the page.
const text = "GCTTACGGACTCGAT";
const slot = (i: number) => 76 + 54 * i;
const added = 3, removed = 8;

function reading(c: Pen, t: number, extra: number, missing: number, plus: number, minus: number, back: number) {
  const appear = ease(t, extra, .44), open = ease(t, extra + .22, .63);
  const insert = ease(t, extra + .42, .61);
  const pull = ease(t, missing, .6), shut = ease(t, missing + .34, .63);
  const shift = open - shut, good = ease(t, back, .56);
  const upper = 128, lower = 330;
  for (let i = 0; i < 5; i++) {
    const x = slot(3 * i + 1), wrong = i > 0 ? (i < 3 ? open : shift) : 0;
    const tint = mix(mix(blue, green, good), rust, wrong);
    for (const y of [upper, lower]) {
      const d = new Path2D(), ink = y === upper ? blue : tint;
      d.roundRect(x - 77, y - 45, 154, 90, 12);
      fill(c, d, wash(ink, .07 + (y === lower ? .22 * wrong : 0)));
      line(c, d, ink, y === lower ? 2.4 + 2 * wrong : 2.4);
    }
    if (i < 4) {
      c.save();
      c.setLineDash([4, 7]);
      line(c, `M${x + 81} 177V281`, wash(blue, .55), 1.5);
      c.restore();
    }
    // The last two words travel together. Their baselines show exactly
    // how far out of step they have got, even if the letters are too small.
    if (i >= 3) {
      line(c, `M${x - 61} 65h122`, blue, 5);
      line(c, `M${x - 61 + 54 * shift} 395h122`, mix(blue, green, good), 5);
    }
  }
  const tile = (ch: string, x: number, y: number, marked = 0) => {
    c.drawImage(carrierPlate, x - 19, y - 29, 38, 58);
    faded(c, marked, () => {
      const d = new Path2D();
      d.roundRect(x - 19, y - 29, 38, 58, 7);
      fill(c, d, rust);
    });
    say(c, ch, x, y, { size: 36, weight: 700, color: mix(C.ink, C.paper, marked), halo: false });
  };
  [...text].forEach((ch, i) => {
    tile(ch, slot(i), upper);
    const j = i < added ? i : i + open - (i > removed ? shut : 0);
    if (i !== removed) tile(ch, slot(j), lower);
  });
  // Show the actual extra letter arriving and the other one leaving.
  // The signs stay with those two letters for the last spoken comparison.
  const a = slot(added), b = slot(removed + open - .5 * shut);
  faded(c, appear, () => {
    tile("C", a, lerp(235, lower, insert), 1);
    say(c, "+", a, 222, { size: 48, weight: 700, color: rust, alpha: insert });
    drawn(c, `M${a} 246v27`, 28, insert, rust, 3.4);
    drawn(c, oval(a, 222, 23), 145, ease(t, plus, .43), rust, 2.5);
  });
  tile(text[removed], b, lerp(lower, 441, pull), pull);
  faded(c, pull, () => {
    say(c, "−", b - 54, 441, { size: 48, weight: 700, color: rust });
    drawn(c, oval(b - 54, 441, 23), 145, ease(t, minus, .43), rust, 2.5);
  });
}
