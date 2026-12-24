import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blue, book, loop } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane, proton, pump, pumpGap, pumpSize, PUMP_PROTON } from "../membrane";

const step = 524, thick = 96, stations = [-2, -1, 0, 1, 2].map(i => i * step);

function plans(c: Pen, x: number, y: number, width: number) {
  const tile = cached("genome", () => plate(324, 234, p => {
    p.translate(162, 99);
    p.scale(3, 3);
    book(p, 0);
    // Extend the two page blocks downwards, keeping the same blue binding.
    for (const s of [-1, 1]) {
      p.save();
      p.scale(s, 1);
      const cover = "M0 32Q19 23 51 29V39Q23 33 0 44Z";
      fill(p, cover, blue);
      line(p, cover, C.ink, .74);
      const pages = new Path2D("M0 24Q22 15 46 21L49 36Q22 31 0 41Z");
      fill(p, pages, mix(C.line, C.paper, .56));
      p.clip(pages);
      bloom(p, 0, 28, 19, 19, blue, .4, 61);
      for (let i = 0; i < 13; i++) {
        const v = i * 1.31;
        line(p, `M0 ${24 + v}Q22 ${15 + v} 50 ${21 + v}`, wash(C.ink, .5), .39);
      }
      grain(p, pages, .26);
      p.restore();
    }
    line(p, "M0-22V42", C.ink, .71);
  }));
  c.drawImage(tile, x - width / 2, y - width * .31, width, width * 234 / 324);
}

// The failed gates stick open. Stain just the pump, leaving the protons in colour.
function wornPump() {
  return plate(200, 210, c => {
    c.translate(100, 100);
    pump(c, 0, 0, pumpSize(thick), { inner: 1, outer: 1, broken: true });
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = wash(C.dead, .54);
    c.fillRect(-100, -100, 200, 210);
  });
}

function machinery(c: Pen, t: number, fail: number, mend: number) {
  const size = pumpSize(thick), open = Math.sin(t * 4);
  // Cross each gate when it is fully open, halfway through its half-cycle.
  const u = (t * 2 / Math.PI) % 1;
  const lift = () => proton(c, 0, size * (.55 - 1.1 * u), size * PUMP_PROTON);
  const moving = ease(u, 0, .13) * (1 - ease(u, .87, .13));
  const leave = ease(mend, 0, .61);
  faded(c, 1 - ease(mend, .29, .32), () => {
    c.translate(-222 * leave, 119 * leave ** 2);
    c.scale(1 - .42 * leave, 1 - .42 * leave);
    c.rotate(-.34 * fail - leave);
    faded(c, 1 - ease(fail, .55, .45), () => {
      pump(c, 0, 0, size, { inner: lerp(clamp(open), 1, fail), outer: lerp(clamp(-open), 1, fail),
        broken: true });
      faded(c, moving * (1 - fail), lift);
    });
    faded(c, fail, () => c.drawImage(cached("worn pump", wornPump), -100, -100, 200, 210));
    // The outside is above us. Protons now run back down the gradient.
    faded(c, ease(fail, .54, .46) * (1 - ease(mend, 0, .16)), () => {
      for (let i = 0; i < 4; i++) {
        const u = (t * .75 + i / 4) % 1;
        faded(c, ease(u, 0, .12) * (1 - ease(u, .84, .16)), () =>
          proton(c, 0, lerp(-124, 127, u), size * PUMP_PROTON));
      }
    });
  });

  // A fresh part rises from just above the open book into the vacated slot.
  const fresh = ease(mend, .34, .58);
  faded(c, ease(mend, .23, .23), () => pump(c, (1 - fresh) * 59, (1 - fresh) * 95, size * (.35 + .65 * fresh), {
    inner: fresh * clamp(open), outer: fresh * clamp(-open),
  }));
  faded(c, moving * ease(mend, .9, .1), lift);
}

function patch(c: Pen, t: number, light: number) {
  faded(c, light, () => {
    for (let i = 1; i <= 10; i++) line(c, "M-213 0H213", wash(C.energy, .052), i * 17);
    for (let i = 0; i < 14; i++) {
      const u = (t * .46 + i * .47) % 1;
      dot(c, 190 * Math.sin(i * 19.44), 53 + 84 * u, 5.2, wash(C.energy, Math.sin(Math.PI * u) * .87));
    }
  });
}

function field(c: Pen, t: number, many: number, end: number) {
  c.drawImage(ground(), 0, 0, W, H);
  const multiply = clamp((t - many) / Math.max(.92, end - many));
  // Books in the distance are shoulder to shoulder, like the close ones.
  for (let i = 0; i < 13; i++) {
    const width = 27 + .77 * i * i, y = 18 * i + .18 * i ** 3;
    const count = Math.ceil(520 / width);
    for (let j = -count; j <= count; j++) {
      const x = 480 + (j + .5 * (i % 2)) * width;
      const distance = Math.hypot((x - 480) / 261, (y - 244) / 187);
      const show = ease(multiply, .3 * Math.max(0, distance - .7), .29);
      faded(c, show * (.4 + .045 * i), () => plans(c, x, y, width * .99));
    }
  }
  c.drawImage(cached("paper", () => plate(W, H, p => {
    for (let i = 0; i < 4; i++) bloom(p, 480, 245, 279, 182, C.paper, .87, 17 + 3 * i);
  })), 0, 0, W, H);
  say(c, tr("几十万本", "Hundreds of thousands"), 480, 121,
    { size: 32, weight: 670, alpha: ease(t, many, .54) });
}

export function repair(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("skin", zh, en);
  const fail = s("零件坏得快", "wear out fast"), read = s("图纸就得", "so the plans");
  const fix = s("随时照着换", "have to be kept close by"), grow = s("膜铺得越大", "The more membrane");
  const copy = s("图纸就得多抄", "the more copies"), whole = s("整本书", "The entire book");
  const many = s("抄上几十万遍", "copied hundreds"), end = s("太费了", "That's expensive");
  const broken = ease(t, fail, .58), mend = clamp((t - fix) / 1.21);
  const open = ease(t, read, .64), wider = ease(t, grow, Math.min(1.94, whole - grow));
  const library = ease(t, whole + .18, .87);
  const z = lerp(1.09, .355, wider), height = lerp(145, 193, wider);
  c.drawImage(ground("water"), 0, 0, W, H);
  if (library < 1) {
    c.drawImage(cached("skin", () => plate(W, H, p => {
      p.drawImage(ground(), 0, 0, W, H);
      bloom(p, 314, 57, 606, 143, C.energy, .22, 45);
      bloom(p, 874, 370, 271, 316, C.machine, .17, 38);
      bloom(p, 89, 470, 276, 242, C.membrane, .13, 78);
      const all = new Path2D();
      all.rect(0, 0, W, H);
      grain(p, all, .14);
    })), 0, height, W, H);
    c.save();
    c.translate(480, height);
    c.scale(z, z);
    for (const x of stations) {
      if (Math.abs(x) * z > 811) continue;
      c.save();
      c.translate(x, 0);
      patch(c, t + x * .04, x ? 1 : 1 - broken + ease(mend, .61, .39));
      c.restore();
    }
    membrane(c, { x0: -1420, x1: 1420, thick, t, gaps: stations.map(x => pumpGap(x, thick)) });
    // The lipids close up between the departing and arriving machines.
    faded(c, ease(mend, .06, .18) * (1 - ease(mend, .66, .19)), () => {
      const [, half] = pumpGap(0, thick);
      membrane(c, { x0: -half - 9, x1: half + 9, thick, t });
    });
    for (const x of stations) {
      if (Math.abs(x) * z > 658) continue;
      c.save();
      c.translate(x, 0);
      machinery(c, t + x * .04, x ? 0 : broken, x ? 0 : mend);
      c.restore();
      if (x === 0) continue;
      const show = ease(t, copy + .23 * (Math.abs(x / step) - 1), .47);
      faded(c, show, () => plans(c, x, 223 + 23 * (1 - show), 345));
    }
    faded(c, 1 - open, () => {
      c.translate(0, 199);
      c.scale(4, 4);
      loop(c, 0, 0, 33, 17, t * .56);
    });
    c.restore();
    say(c, tr("一种猜想", "One hypothesis"), 56, 54,
      { color: blue, size: 24, align: "left", weight: 600, halo: false, alpha: 1 - library });
  }
  faded(c, library, () => field(c, t, many, end));
  faded(c, open, () => {
    const y = lerp(height + z * (206 + 17 * wider), 270, library);
    plans(c, 480, y, lerp((244 + 101 * wider) * z, 363, library));
    const scan = ease(t, read + .46, .55);
    faded(c, scan * (1 - ease(mend, .28, .42)), () => {
      c.translate(480, y);
      c.scale(z, z);
      line(c, "M12-23Q49-37 91-30", wash(C.energy, .5), 15);
    });
  });
}
