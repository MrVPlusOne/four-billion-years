// From a whole brain to a few contacts and back to a whole animal.
import "./questions.css";
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { neuron } from "../cells";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { sugarRing } from "../molecules-art";
import { memory, scent } from "./flybrain-art";
import { connectome } from "./flybrain-map";

const light = mix(C.energy, C.paper, .56), cool = mix(C.reporterA, C.water, .49);
const amber = mix(C.proton, C.energy, .54), deep = mix(C.membrane, C.ink, .39);

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("flybrain", zh, en);
  const r = (zh: string, en: string) => m("rewired", zh, en);
  return {
    start: m("flybrain"), draw: f("画成一张图", "draw that as a map"), human: f("人脑的", "Not a human one"),
    fly: f("果蝇的脑子", "But we do have"), name: f("果蝇的脑子", "a fruit fly"),
    cells: f("哪个细胞", "showing which cell"), contacts: f("中间有多少个接头", "at how many points"),
    year: f("二〇二四年", "In twenty twenty-four"), computer: f("有人把这张图", "scientists put"),
    many: f("接头多的", "Many contacts"), strong: f("就算强", "a strong connection"),
    few: f("接头少的", "and few"), weak: f("就算弱", "a weak one"),
    taste: f("嘴巴尝到糖", "The mouth tastes sugar"), run: f("信号一路", "a signal travels"),
    motor: f("管伸嘴", "and the cell"), fire: f("就响了", "fires."), now: f("现在", "Now change"),
    fixed: f("谁跟谁连着", "Leave all the connections"), strength: f("每一处有多强", "But shuffle"),
    shuffle: f("打乱了", "shuffle which ones"), tries: f("试一百回", "Out of a hundred tries"),
    ask: f("它还能响几回", "how often does it still fire"), answer: m("rewired"),
    pair: r("不光要知道", "to know who connects"), need: r("还得知道", "You also need"),
    weight: r("每一处有多强", "how strong each"), test: r("可这一回", "And this was only"),
    reach: r("伸嘴", "and reaching out"), yesterday: r("昨天，", "Yesterday,"),
    smell: r("哪种气味", "a certain smell"), today: r("今天", "So today"),
    flight: r("该往哪里飞", "which way"), read: r("还没有人能", "Nobody can read"),
    person: r("一个人的昨天", "And where a person"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  c.canvas.classList.add("duet-question");
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (t < p.fly + 1) memory(c, t - p.start, ease(t, p.draw, 2), ease(t, p.human, 1.6));
  if (t >= p.fly && t < p.answer + .48) intoComputer(c, t, p);
  const twin = Math.max(p.answer + 2.45, p.pair);
  faded(c, during(t, p.answer, twin + .48, .46), () => hundred(c, t, p));
  faded(c, during(t, twin, p.test + 1, .65), () => comparison(c, t, p));
  faded(c, during(t, p.test + .32, p.person + .74, .74), () => scent(c, t, p));
  faded(c, ease(t, p.person, .8), () => memory(c, t - p.person, 0, 0));
}

// Pull the dark ground back into the screen. The three marked contacts
// are the same three dots that will merge into a broad connection.
function intoComputer(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.fly, .48), screen = ease(t, p.computer, Math.max(1.55, p.many - p.computer - .49));
  const vanish = ease(t, p.answer, .48);
  faded(c, enter * (1 - vanish), () => {
    faded(c, ease(t, p.computer, .7), () => c.drawImage(laptop(), 0, 0, 960, 540));
    const glass = new Path2D();
    glass.roundRect(100 * screen, 45 * screen, 960 - 200 * screen, 540 - 160 * screen, screen * 5);
    c.clip(glass);
    c.drawImage(ground("night"), 0, 0, 960, 540);
    const near = ease(t, p.cells, Math.max(1.4, p.contacts - p.cells + .32));
    if (near < 1) {
      c.save();
      c.translate(480, 230);
      const zoom = 1 + 3.5 * near;
      c.scale(zoom, zoom);
      c.translate(70 * Math.sin(Math.PI * near), 0);
      faded(c, 1 - ease(near, .12, .84), () =>
        connectome(c, -.71 + 1.31 * ease(t, p.fly, p.cells - p.fly)));
      const follow = ease(t, p.cells - .42, Math.max(1.4, p.contacts - p.cells + .12));
      const track = "M-155 -15 C-80 -84 -70 65 0 0 Q27 -16 68 0";
      faded(c, 1 - ease(near, .62, .38), () => {
        drawn(c, track, 277, follow, C.ink, 10);
        drawn(c, track, 277, follow, amber, 7);
        drawn(c, track, 277, follow, light, 2.7);
      });
      c.restore();
      say(c, tr("果蝇的脑", "Fruit fly brain"), 480, 459, { size: 30, color: C.paper, halo: false,
        alpha: ease(t, Math.max(p.fly + .52, p.name), .44) * (1 - near) });
    }
    faded(c, ease(near, .59, .41) * (1 - screen), () => closeUp(c, t, p));
    const circuitIn = ease(t, p.taste, .59);
    faded(c, screen * (1 - circuitIn), () => contacts(c, t, p));
    say(c, "2024", 480, 439, { size: 39, weight: 650, halo: false, color: C.paper,
      alpha: ease(t, p.year, .44) * (1 - ease(t, p.computer + .3, .42)) });
    const testing = ease(t, p.tries, .58);
    faded(c, circuitIn, () => {
      c.translate(480, 235);
      const scale = 1 - .36 * testing;
      c.scale(scale, scale);
      c.translate(-480, -235);
      model(c, t, p);
    });
    const estimate = tr("强弱按接头数估算", "Strength estimated from the number of contacts");
    say(c, estimate, 480, 392, {
      size: 24, color: C.paper, halo: false, alpha: during(t, p.many, p.shuffle, .48),
    });
    say(c, tr("100 回", "100 tries"), 480, 98, {
      size: 36, color: light, weight: 650, halo: false, alpha: testing,
    });
  });
}

function closeUp(c: Pen, t: number, p: Plan) {
  neuron(c, 214, 245, 98, { t, length: 260 });
  neuron(c, 693, 245, 94, { t, length: 870 });
  // Catch each of the three terminal buttons with a twig from the right cell.
  const branch = "M654 240Q589 207 513 244L495 245M575 226Q557 183 489 186M568 226Q530 301 489 304";
  line(c, branch, blue, 9);
  line(c, branch, C.water, 5);
  for (let i = -1; i <= 1; i++) {
    const x = 484 - 6 * Math.abs(i), y = 245 + i * 58.8;
    const lightUp = ease(t, p.contacts + (i + 1) * .23, .46);
    faded(c, lightUp, () => {
      ring(c, x, y, 23, 23, lightUp, light);
      dot(c, x, y, 6, C.energy);
    });
  }
}

function contacts(c: Pen, t: number, p: Plan) {
  for (const many of [true, false]) {
    const y = many ? 149 : 290, k = ease(t, many ? p.many : p.few, .44);
    const strong = ease(t, many ? p.strong : p.weak, .46);
    faded(c, many ? 1 : k, () => {
      for (const i of (many ? [-1, 0, 1] : [0])) {
        const off = 36 * i;
        line(c, `M206 ${y}Q308 ${y} 371 ${y + off}H422M448 ${y + off}H500Q557 ${y} 646 ${y}`,
          cool, 7 + (many ? 11 : -3) * strong);
        dot(c, 421, y + off, 13, amber);
        dot(c, 449, y + off, 13, light);
      }
      for (const x of [205, 635]) {
        dot(c, x, y, 42, cool);
        dot(c, x, y, 30, deep);
        dot(c, x, y, 16, cool);
      }
      say(c, many ? tr("强", "Strong") : tr("弱", "Weak"), 753, y, {
        size: 37, weight: 660, halo: false, color: light, alpha: strong,
      });
    });
  }
}

function laptop() {
  return cached("computer", () => plate(960, 540, c => {
    const frame = new Path2D();
    frame.roundRect(82, 21, 796, 425, 16);
    fill(c, frame, mix(C.machine, C.ink, .66));
    c.save(); c.clip(frame);
    bloom(c, 103, 63, 249, 200, C.machine, .83, 4);
    grain(c, frame, .34);
    c.restore();
    line(c, frame, C.ink, 2);
    dot(c, 480, 33, 3.6, C.ink);
    dot(c, 479, 32, 1.5, C.machine);
    const base = "M82 444H878L930 463Q928 480 876 480H84Q32 479 30 463Z";
    fill(c, base, mix(C.machine, C.paper, .46));
    fill(c, "M31 463H929Q928 480 876 480H84Q32 479 31 463", mix(C.ink, C.machine, .65));
    fill(c, "M78 457L99 448H861L882 457Z", C.inkSoft);
    line(c, base, C.ink, 1.8);
    line(c, "M36 463H924", C.paper, 1.2);
    line(c, "M421 464Q424 470 432 470H528Q536 470 539 464", C.ink, 3.7);
  }));
}

const left = 210, step = 180, top = 161, bottom = 308;

// The course figure's two routes, turned on their side. One strong link
// per interval. Permuting strengths leaves all twelve edges in place.
function circuit(c: Pen, broad: number, thin: number, swapped: number, signal?: { progress: number; fired: number; fade: number }) {
  const { progress, fired, fade } = signal ?? { progress: -1, fired: 0, fade: 0 };
  // Only the two cells on either side of the change are needed in the close-up.
  const first = signal ? 0 : 1, last = signal ? 3 : 2;
  // Cycle through the eight possible deals one interval at a time,
  // so even at full speed the whole circuit never flashes at once.
  const deals = [0, 2, 3, 1, 5, 7, 6, 4];
  const flip = Math.floor(swapped);
  for (let i = first; i < last; i++) {
    const x = left + step * i;
    const on = (n: number) => (deals[n % deals.length] >> i) & 1;
    const change = lerp(on(flip), on(flip + 1), ease(swapped % 1, 0, 1));
    for (const y of [top, bottom]) {
      const other = y === top ? bottom : top;
      line(c, `M${x} ${y}L${x + step} ${other}`, wash(C.water, .44), 2.25);
    }
    for (const y of [top, bottom]) {
      const weight = y === top ? lerp(broad, thin, change) : lerp(thin, broad, change);
      const course = `M${x} ${y}q90 -26 180 0`;
      line(c, course, cool, weight);
      if (y === top && progress > i) {
        const k = clamp(progress - i);
        drawn(c, course, 183, k, wash(amber, 1 - fade), weight + 2);
        drawn(c, course, 183, k, wash(light, 1 - fade), 5);
        if (k < 1) dot(c, x + k * step, y - 52 * k * (1 - k), 10, light);
      }
    }
  }
  for (let i = first; i <= last; i++) for (const y of [top, bottom]) {
    const x = left + step * i, lit = y === bottom ? 0 : i === 3 ? fired : clamp((progress - i + .08) * 6) * (1 - fade);
    dot(c, x, y, 26, mix(cool, light, lit));
    dot(c, x, y, 22, mix(deep, amber, lit));
    dot(c, x, y, 12, mix(cool, light, lit));
  }
  faded(c, fired, () => line(c, oval(750, top, 35), light, 3.5));
}

function model(c: Pen, t: number, p: Plan) {
  // Slow first exchange, then a succession of new deals. Only line
  // weights change. The published result below is an aggregate.
  const swapped = ease(t, p.shuffle, .86) + 99 * clamp((t - p.tries) / (p.answer - p.tries));
  const reset = Math.max(p.now + .44, p.fire + 2.08);
  const back = ease(t, reset, .65);
  const fired = ease(t, p.fire, .43);
  const arrival = Math.min(.82, .58 * (p.run - p.taste));
  const pulse = through(t, [p.taste + arrival, -.08], [p.run, .09], [lerp(p.run, p.motor, .5), 1],
    [p.motor, 2], [p.fire, 3]);
  circuit(c, 20, 3.2, swapped, { progress: pulse, fired: fired * (1 - back), fade: back });
  const type = { color: C.paper, size: 31, weight: 640, halo: false };
  const taste = ease(t, p.taste, arrival);
  faded(c, taste * (1 - back), () => sugarRing(c, 124 + 35 * taste, top, 53, false));
  say(c, tr("尝糖", "Taste sugar"), left, 91, { ...type, alpha: taste * (1 - back) });
  say(c, tr("伸嘴", "Reach out"), 750, 91, { ...type, alpha: ease(t, p.motor) * (1 - back) });
  const wave = "M786 161h13l8 -35 8 55 7 -20h18";
  drawn(c, wave, 155, ease(t, p.fire, .54), wash(light, 1 - back), 4);
  const pin = during(t, Math.max(p.fixed, reset + .32), p.strength + .25, .55);
  faded(c, pin, () => {
    for (let i = 0; i < 4; i++) for (const y of [top, bottom]) line(c, oval(left + step * i, y, 34), C.paper, 2);
  });
  faded(c, during(t, p.strength, p.tries + .3, .47), () => {
    const k = clamp(swapped);
    for (const y of [top, bottom]) {
      const bold = y === top ? 1 - k : k;
      say(c, tr("强", "Strong"), 480, y === top ? 91 : 342, { ...type, alpha: ease(bold, .46, .54) });
      say(c, tr("弱", "Weak"), 480, y === top ? 91 : 342, { ...type, alpha: ease(1 - bold, .46, .54) });
    }
  });
}

// The published aggregate (Shiu et al., 2024, Supplementary Table 1d). No trial order is implied.
function hundred(c: Pen, t: number, p: Plan) {
  const show = ease(t, p.answer, .47);
  for (let i = 0; i < 100; i++) {
    const x = 296 + i % 10 * 36, y = 71 + Math.floor(i / 10) * 36;
    const lit = i === 45 ? show : 0;
    dot(c, x, y, 12, mix(C.paper, i === 45 ? C.energy : C.inkSoft, show));
    line(c, oval(x, y, 12), mix(C.machine, C.ink, show), 2.1);
    if (lit) {
      dot(c, x, y, 7 * lit, light);
      ring(c, x, y, 18, 18, lit, C.proton);
    }
  }
  say(c, "1 / 100", 458, 450, { size: 42, weight: 720, alpha: show });
}

function comparison(c: Pen, t: number, p: Plan) {
  const weight = ease(t, p.need, .74);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  // Keep just the changed interval from each run, at full size.
  for (const side of [-1, 1]) {
    const x = 480 + 219 * side;
    c.save();
    c.translate(x, 236);
    c.scale(1.37, 1.37);
    c.translate(-480, -235);
    circuit(c, 6 + 15 * weight, 6, side < 0 ? 0 : 1);
    c.restore();
    say(c, side < 0 ? tr("原来", "Original") : tr("打乱强弱", "Strengths shuffled"), x, 417,
      { size: 32, weight: 640, color: C.paper, halo: false });
  }
}
