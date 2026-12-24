// From a screenful of type to the little gold slip the viewer knows.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { ribosome, slip } from "../molecules";
import { growingChain, message } from "./borrow-art";
import { room, volunteer } from "./online-art";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("online", zh, en);
  const b = (zh: string, en: string) => m("twodays", zh, en);
  return {
    letters: a("一种新病毒", "all the letters"),
    post: a("放到了网上", "were put online"), count: a("一共三万个", "Thirty thousand"),
    night: a("那时候", "At that point"), people: a("大多数人", "most people"),
    take: m("design"), prepare: m("design", "马上动手", "and set out"),
    design: m("design", "设计一种疫苗", "design a vaccine"),
    ask: m("design", "定稿，用了多久", "how long did it take"),
    two: m("twodays"), more: b("又过了六十三天", "Sixty-three days"),
    person: b("第一位志愿者", "the first shot"), jab: b("打上了第一针", "went into"),
    proof: b("要证明", "Proving"), year: b("还得再等", "took most"),
    how: b("可一种疫苗", "But how"), again: b("两天就设计好", "in two days"),
    why: b("因为它", "Because"), string: b("就是一段字母", "just a string"),
    use: b("照着字母干活的", "And your own"),
    end: m("borrow"),
  };
}
type Plan = ReturnType<typeof plan>;

const red = mix(C.selfish, C.ink, .17), blue = mix(C.membrane, C.ink, .27);
const amber = mix(C.energy, C.paper, .39);
const plain = { halo: false, weight: 660 };

// Illustrative letters only. The same small run of type will come off the page.
const random = brushRandom(1522);
const base = () => "ACGU"[Math.floor(random() * 4)];
const rows = Array.from({ length: 13 }, (_, j) => {
  const seq = Array.from({ length: 40 }, base);
  if (j === 6) seq.splice(11, message.length, ...message);
  return seq.join("");
});

// The wall is seen at the scale of a printer's proof. Each of its 12 × 5
// blocks holds 500 marks. A readable enlargement stays on the monitor.
function wall(c: Pen) {
  const rand = brushRandom(76893);
  c.font = `600 3px ${FONT}`;
  c.fillStyle = mix(C.water, C.reporterA, .33);
  for (let j = 0; j < 125; j++) {
    const y = 4 + 108 * Math.floor(j / 25) + j % 25 * 4.12;
    for (let i = 0; i < 240; i++) {
      const x = 2 + 80 * Math.floor(i / 20) + i % 20 * 3.76;
      c.globalAlpha = .17 + .26 * rand();
      c.fillText("ACGU"[Math.floor(rand() * 4)], x, y);
    }
  }
  // The large type continues through the window and out of frame.
  rows.forEach((s, j) => {
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = .44 + .36 * Math.cos((i - j) * .24);
      say(c, s[i], 12 + 24 * i, 270 + (j - 6) * 40, { ...plain, size: 23, color: C.water });
    }
  });
}

function night(c: Pen, t: number, p: Plan) {
  room(c, t, p.people + 1.72);
  const pour = ease(t, p.letters, .74), full = ease(t, p.count, .62);
  const spill = ease(t, p.post, .88) * (1 - ease(t, p.night, 1.95));
  faded(c, spill, () => {
    c.save();
    const mask = new Path2D("M0 0H960V540H0ZM71 52H689V404H71Z");
    c.clip(mask, "evenodd");
    faded(c, .89, () => c.drawImage(ground("night"), 0, 0, W, H));
    const letters = cached("wall", () => plate(W, H, wall));
    const roll = clamp((t - p.post) / (p.count - p.post + .62));
    for (let j = 0; j < 13; j++) {
      const w = W * ease(roll, .024 * Math.abs(6 - j), .85);
      if (w <= 0) continue;
      const y = j * 40, h = j === 12 ? 60 : 40;
      c.drawImage(letters, 0, y * letters.height / H, letters.width * w / W, h * letters.height / H, 0, y, w, h);
    }
    c.restore();
  });
  say(c, tr("2020 年 1 月 11 日", "January 11, 2020"), 380, 217 - 110 * pour, {
    ...plain, size: 45 - 15 * pour, alpha: 1 - ease(t, p.count, .31), color: blue,
  });
  const ink = clamp((t - p.letters - .54) / (p.count - p.letters - .54));
  const toPaper = ease(t, p.take, .43);
  const n = Math.floor(24 * 7 * ink);
  for (let j = 0; j < 7; j++) {
    const y = 152 + 32 * j + (j - 3) * 12 * full - 26 * full;
    const alpha = j >= 2 && j <= 4 ? 1 - ease(t, p.count, .34) : 1 - .51 * full;
    for (let i = 0; i < 24 && j * 24 + i < n; i++) {
      say(c, rows[j + 3][i + 8], 127 + 22 * i, y, { ...plain, alpha: alpha * (1 - toPaper), size: 23 });
    }
  }
  if (n < 168 && pour > .88) {
    const x = 117 + 22 * (n % 24), y = 152 + 32 * Math.floor(n / 24);
    line(c, `M${x} ${y + 12}h17`, wash(blue, .65 + .3 * Math.sin(5 * t)), 3);
  }
}

function paperType(c: Pen, t: number, p: Plan) {
  const grid = cached("type", () => plate(W, H, q => {
    rows.forEach((s, j) => {
      for (let i = 0; i < s.length; i++) {
        say(q, s[i], 12 + i * 24, 270 + (j - 6) * 40, { ...plain, size: 23, color: blue });
      }
    });
  }));
  const back = ease(t, p.how + .81, .73), out = ease(t, p.string, .97);
  const w = ease(t, p.prepare, .86), gone = ease(t, p.more, .73);
  c.drawImage(ground(), 0, 0, W, H);
  const printed = ease(t, p.take + .33, .69) * (1 - gone) * (.47 - .3 * w);
  faded(c, lerp(printed, .27 * (1 - out), back), () => c.drawImage(grid, 0, 0, W, H));
}

function leaves(c: Pen) {
  const leaf = new Path2D("M12 32H367V299L355 309H13Z");
  for (let k = 8; k >= 0; k--) {
    c.save(); c.translate(k * .7, 1.57 * k);
    fill(c, leaf, k ? mix(C.paper, C.dead, .37) : C.card);
    line(c, leaf, k ? mix(C.machine, C.ink, .26) : C.ink, k ? .78 : 2);
    c.restore();
  }
  c.save(); c.clip(leaf);
  bloom(c, 91, 268, 186, 81, C.energy, .11, 6);
  bloom(c, 296, 174, 187, 192, C.dead, .16, 14);
  fill(c, "M6 30H371V97L308 96L301 100L285 95L224 98L200 96L144 98L128 97L119 101L110 96L55 98L7 97Z", red);
  bloom(c, 198, 55, 194, 32, C.proton, .43, 112);
  line(c, "M11 92Q190 90 370 93", wash(amber, .69), 2.1);
  for (let i = 0; i < 48; i++) line(c, `M${18 + i * 7.2} 109h3.5`, wash(C.ink, .44), .86);
  grain(c, leaf, .115);
  c.restore();
  for (const x of [54, 323]) {
    dot(c, x, 61, 11, red);
    dot(c, x, 61, 8, C.ink);
    const wire = `M${x - 16} 31c-4 -32 18 -38 17 -5v34`;
    line(c, wire, C.ink, 11);
    line(c, wire, C.machine, 7.5);
    line(c, wire, C.water, 3.2);
  }
}

function calendar(c: Pen, t: number, p: Plan) {
  const inView = ease(t, p.prepare, .89);
  const aside = ease(t, p.more + .19, .81), back = ease(t, p.how + .84, .73);
  const lift = ease(t, p.why - .25, .53);
  const alpha = inView * (1 - ease(t, p.person, .55) + back) * (1 - lift);
  faded(c, alpha, () => {
    const x = 480 - 250 * aside * (1 - back) * (1 - ease(t, p.proof));
    const y = 339 - 43 * inView - 38 * aside - 84 * lift;
    const s = .96 - .22 * aside * (1 - back) + .08 * ease(t, p.again, .72);
    c.translate(x, y); c.scale(s, s);
    c.drawImage(cached("days", () => plate(385, 330, leaves)), -190, -165, 385, 330);
    say(c, tr("疫苗设计", "Vaccine design"), 0, -101, {
      ...plain, size: 32, color: C.card, alpha: ease(t, p.design, .47),
    });
    const curl = 32 + 10 * Math.cos(t * 1.27);
    const corner = `M177 ${144 - curl}Q167 141 ${167 - curl} 144Q${169 - curl} 129 ${177 - curl} ${144 - curl}Z`;
    fill(c, corner, mix(C.paper, C.dead, .18));
    line(c, corner, C.inkSoft, 1.1);
    const answer = ease(t, p.two + .19, .4);
    say(c, "?", 0, 30, { ...plain, size: 118, weight: 660, color: blue, alpha: 1 - answer });
    say(c, tr("2 天", "2 days"), 0, 14, { ...plain, size: 64, weight: 780, color: red, alpha: answer });
    for (const i of [0, 1]) {
      const x = -52 + i * 61;
      const tick = ease(t, p.two + i * .41, .4);
      const d = `M${x} 65h38v38h-38Z`;
      faded(c, tick, () => { fill(c, d, mix(C.energy, C.paper, .79)); line(c, d, red, 1.7); });
      drawn(c, `M${x + 8} 83l12 12q13 -25 26 -36`, 63, tick, red, 5.2);
    }
  });
}

function interval(c: Pen, t: number, p: Plan) {
  faded(c, during(t, p.more + .47, p.proof + .36, .44), () => {
    say(c, tr("又过了 63 天", "63 days later"), 678, 266, { ...plain, size: 45, color: blue });
    say(c, tr("第一针", "First shot"), 678, 332, { ...plain, size: 32, alpha: ease(t, p.jab, .47) });
  });
  const roll = clamp((t - p.more - .66) / Math.max(.64, p.person - p.more - .56));
  faded(c, 1 - ease(t, p.person, .4), () => {
    for (let j = 0; j < 63; j++) {
      const h = j % 7 ? 24 : 48;
      const k = ease(roll, j / 71, .12);
      if (k) line(c, `M${461 + 7 * j} 362v-${h * k}`, j % 7 ? C.machine : blue, 3.5);
    }
  });
}

function trials(c: Pen, t: number, p: Plan) {
  const press = ease(t, p.jab + .49, .76);
  const show = ease(t, p.person, .67);
  const proof = ease(t, p.proof, .73);
  faded(c, show, () => {
    c.save(); c.translate(0, -50 * proof);
    volunteer(c, t, ease(t, p.jab, .59), press);
    c.restore();
  });
  interval(c, t, p);
  // Day zero is the design on January 13. From March 16 the longer
  // marks fall a month apart, up to November 16.
  faded(c, proof, () => {
    const paper = cached("margin", () => plate(W, H, q => {
      q.drawImage(ground(), 0, 0, W, H);
      q.globalCompositeOperation = "destination-out";
      q.fillStyle = C.paper; q.fillRect(0, 0, W, 210);
      for (let i = 0; i < 12; i++) bloom(q, i * 90, 212, 138, 81, C.paper, 1, 20 + i);
    }));
    c.drawImage(paper, 0, 0, W, H);
    const start = 94, d = 2.5, shot = start + d * 63, y = 397;
    const months = [0, 31, 61, 92, 122, 153, 184, 214, 245];
    const h = clamp((t - p.proof - .46) / Math.max(.71, p.how - p.proof - 1.25));
    line(c, `M${start} ${y}H${shot}`, C.ink, 2);
    say(c, tr("63 天", "63 days"), (start + shot) / 2, y + 42, { ...plain, size: 30, color: blue });
    say(c, tr("第一针", "First shot"), shot, y - 51, { ...plain, size: 24 });
    line(c, `M${shot} ${y}h${245 * d * h}`, blue, 4);
    for (let i = 0; i <= 63 + h * 245; i++) {
      const long = i === 0 || months.includes(i - 63);
      if (!long && i % 7) continue;
      const half = long ? 22 : 8;
      line(c, `M${start + d * i} ${y - half}v${half * 2}`, i === 0 ? red : blue, long ? 3 : 1);
    }
    dot(c, shot, y, 7, C.ink);
    dot(c, shot + 245 * d * h, y, 6.4, blue);
    say(c, tr("临床试验", "Clinical trials"), 577, y - 51, { ...plain, size: 31, alpha: ease(t, p.proof + .23, .44) });
    say(c, tr("大半年", "Most of the year"), 577, y + 42, { ...plain, size: 30, color: blue, alpha: ease(t, p.year) });
  });
}

function read(c: Pen, t: number, p: Plan) {
  // Keep this row continuous as it goes from type to RNA and meets the two subunits.
  const ink = ease(t, p.why, .54), lift = ease(t, p.string, .83);
  const focus = ease(t, p.use, .55);
  const close = ease(t, p.use + .16, 1.52);
  const dock = ease(t, p.use + .26, 1.03);
  const work = ease(t, p.use + .95, Math.min(.82, (p.end - p.use) * .23));
  const n = 2 * clamp((t - p.use - 1.56) / (p.end - p.use - 1.63));
  faded(c, focus, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    animalCell(c, 437 - 622 * close, 229 - 145 * close, 453 + 1914 * close, { t, cut: .78 - .53 * close });
    faded(c, close, () => {
      bloom(c, 582, 295, 356, 286, C.water, .72, 41);
      bloom(c, 644, 250, 288, 198, C.water, .69, 14);
    });
  });
  const y = 270 + 120 * ease(t, p.use, .8);
  const pitch = 356 * .072, span = lerp(612 + 168 * lift, pitch * 19.8, dock);
  const start = 480 - span / 2 + 22.5 * n;
  const x = start + pitch * (3.18 + 3.36 * n) - 186 * (1 - dock);
  faded(c, ink * (1 - lift), () => {
    const selection = new Path2D();
    selection.roundRect(start - 7, 245, span + 14, 50, 6);
    fill(c, selection, blue);
    for (let i = 0; i < message.length; i++)
      say(c, message[i], start + (i + .5) * span / message.length, 270, { ...plain, size: 31, color: C.card });
  });
  faded(c, ease(dock, 0, .85), () => {
    ribosome(c, x, y, 356, {
      t, seq: "", open: 1 - work,
      inside(c, { tunnel }) {
        growingChain(c, t, tunnel(1), n);
      },
    });
  });
  slip(c, u => [start + u * span, y + 39 * Math.sin(u * 6.3 - t * .8) * lift * (1 - dock)], {
    seq: message, grouped: dock, alpha: lift,
    mark: i => ({ highlight: work * clamp(1 - Math.abs(Math.floor(i / 3) - n)) }),
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  // Only the first question has three short choices in both languages.
  if (t >= p.take && t < p.two + .55)
    document.querySelector("#film > .question")?.querySelectorAll<HTMLElement>("li, b")
      .forEach(el => { el.style.fontSize = "28px"; });
  const paper = ease(t, p.take, .93);
  const push = ease(t, p.post, 1.54) * (1 - ease(t, p.night, 2.12));
  const zoom = 1 + .32 * push;
  if (paper < 1) camera(c, 480 - 100 * push, 270 - 49 * push, zoom, () => night(c, t, p));
  faded(c, paper, () => {
    paperType(c, t, p);
    // Give the calendar a head start so the incoming question never
    // passes over its red title, even in the longer English line.
    const lead = ease(t, p.ask - .48, .61) - ease(t, p.ask, .7);
    c.save(); c.translate(-148 * lead, 0);
    calendar(c, t, p);
    c.restore();
    faded(c, 1 - ease(t, p.how + .77, .51), () => trials(c, t, p));
    if (t >= p.why) read(c, t, p);
  });
  // One number stays on screen across the dissolve into paper.
  const up = ease(t, p.take, 1.61), x = lerp(480 - 100 * (1 - push) * zoom, 480, up), y = lerp(270 - 49 * (1 - push) * zoom, 65, up);
  faded(c, during(t, p.count + .17, p.more + .5, .48), () => {
    faded(c, ease(t, p.take, .57), () => {
      bloom(c, x, y, 253, 82, C.paper, 1, 13);
      bloom(c, x, y, 222, 68, C.paper, 1, 52);
    });
    c.translate(x, y);
    const size = lerp(zoom, 1, up);
    c.scale(size, size);
    say(c, "30,000", -60, 0, { ...plain, size: 58, weight: 770, color: blue });
    say(c, tr("个字母", "letters"), 67, 6, { ...plain, size: 30, align: "left" });
  });
}
