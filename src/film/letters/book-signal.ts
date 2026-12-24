// Pull back from the glowing fragment until we can see neighbouring genes.
// On the return trip the two ends of the fragment stay on the same strand.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread, polymerase, slip } from "../molecules";
import { paint as tobacco } from "./tobacco";
import { light, shine } from "./tobacco-plant";

const leaf = mix(C.ok, C.ink, .28), deep = mix(C.ink, C.membrane, .45);
const gold = mix(C.energy, C.paper, .38);
const start = 338, width = 462, track = 320;
const bold = { weight: 650, halo: false };

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("signal", zh, en);
  return {
    drop: at("那把萤火虫", "can you just drop"),
    ask: at("烟草就会读了吗", "and the plant"),
    no: at("还差一点", "Not quite"),
    cell: at("烟草的细胞里", "A plant cell"),
    many: at("几万个基因", "tens of thousands"),
    some: at("只抄其中一部分", "it copies only some"),
    before: at("动笔之前", "Before it can start"),
    where: at("从哪里抄起", "where to start"),
    front: at("所以", "So in front"),
    add: at("接上了一小段记号", "added a short signal"),
    known: at("是烟草认得的", "that the plant knows"),
    here: at("从这里开始抄", "start copying here"),
    book: at("字典管的", "The dictionary says"),
    mark: at("这段记号管的", "The signal says"),
    whether: at("是读不读", "whether to read"),
    begin: at("从哪里读起", "where to begin"),
    lever: at("它就像", "It works like"),
    click: at("一个开关", "a switch"),
  };
}
type Plan = ReturnType<typeof plan>;

const water = () => cached("sap", () => plate(W, H, p => {
  p.drawImage(ground("water"), 0, 0, W, H);
  const rng = brushRandom(491);
  for (let i = 0; i < 34; i++) {
    const x = rng() * W, y = rng() * H;
    bloom(p, x, y, 97 + rng() * 104, 121 + rng() * 56, i % 3 ? C.ok : deep, .059, i + 18);
  }
  bloom(p, 485, 276, 395, 287, C.paper, .72, 42);
  // Finer, further lengths of the same thread behind the near loops.
  for (let j = 0; j < 11; j++) {
    const y = rng() * 710 - 84, bend = rng() * 440 - 220;
    const arc = new Path2D(`M-70 ${y}C316 ${y + bend} 575 ${y - bend * 2} 1030 ${y + bend}`);
    dnaThread(p, arc, 2 + 4 * rng(), { alpha: .045 });
    p.setLineDash([18 + 30 * rng(), 18, 52, 26, 21, 17]);
    line(p, arc, wash(deep, .05), 7 + 6 * rng());
    p.setLineDash([]);
  }
}));

// At this magnification a zipper has tally marks, as in the darkroom.
// The few green pairs of the signal are also DNA.
function piece(c: Pen, x: number, y: number, w: number, n: number, ink: string) {
  const pitch = w / n, h = 49;
  for (const s of [-1, 1]) {
    const rail = `M${x} ${y + h * s}h${w}`;
    line(c, rail, C.ink, 14);
    line(c, rail, ink, 8);
    for (let i = 0; i < n; i++) {
      const a = x + pitch * (i + .5), tooth = new Path2D();
      tooth.roundRect(a - pitch * .41, y + (s < 0 ? -45 : 2), pitch * .82, 43, 5);
      fill(c, tooth, s < 0 ? ink : mix(ink, C.paper, .65));
      line(c, tooth, C.ink, 2.8);
      line(c, `M${a} ${y + s * 34}v${-s * (11 + i % 4 * 4)}`, s < 0 && ink === C.ok ? C.paper : leaf, 4);
    }
  }
}

// The loops run out of frame as we approach. Both ends of the close-up
// are part of the same path, even halfway through the camera move.
function strand(c: Pen, t: number, left: number) {
  dnaThread(c, `M${left - 60} 320H130C-344 320 -525 -22 -106 -22H1090C1546 -22 1450 -470 806 -381
    M860 320H886C1364 320 1542 657 1101 657H-71C-569 657 -466 1040 93 1040`, 24, { t });
  for (const s of [-1, 1]) {
    line(c, `M${left - 60} ${track + s * 6}c25 0 26 ${s * 43} 60 ${s * 43}`, C.inkSoft, 8);
    line(c, `M800 ${track + s * 49}c33 0 33 ${-s * 43} 60 ${-s * 43}`, C.inkSoft, 8);
  }
}

function neighbourhood(c: Pen, t: number, p: Plan) {
  const active = ease(t, p.some, .67);
  for (const [i, y] of [-22, 657].entries()) {
    for (let j = 0; j < 5; j++) {
      const x = -73 + j * 243, copy = i ? j === 3 : j === 0;
      const ink = mix(C.membrane, C.ok, .23 + .13 * (j % 3));
      const d = `M${x} ${y}h${[161, 105, 148, 179, 114][(j + i * 2) % 5]}`;
      dnaThread(c, d, 46, { ink, t });
      if (!copy) continue;
      const progress = clamp((t - p.some) / (p.where - p.some));
      const u = x + 147 * progress;
      polymerase(c, u, y, 177, { seq: "", t, alpha: active });
      faded(c, active, () => {
        dnaThread(c, d, 35, { t, ink });
        const reach = 157 * progress;
        const slip = `M${u} ${y}q${-.7 * reach} ${-reach} ${-1.4 * reach} ${-.61 * reach}`;
        line(c, slip, C.ink, 19);
        line(c, slip, gold, 14);
      });
    }
  }
}

function transcription(c: Pen, t: number, p: Plan, close: number, compare: number) {
  const off = ease(t, p.whether, .59), on = ease(t, p.click + .53, .42);
  const space = ease(t, p.front, p.add - p.front);
  const enter = ease(t, p.add, .51), lock = ease(t, p.add + .42, Math.min(.89, p.known - p.add));
  const approach = ease(t, p.known, .71 * (p.here - p.known));
  const sit = ease(t, lerp(p.known, p.here, .38), .62 * (p.here - p.known));
  const bound = ease(t, p.here - .34, .51);
  const progress = clamp((t - p.here) / (p.book - p.here + 1.48));
  const run = .8 * (.61 * progress + .39 * ease(progress, 0, 1));
  const pass = ease(t, p.some, p.front - p.some + .55);
  const arrive = ease(t, p.some, .58) * (1 - ease(pass, .7, .28));
  const left = start - 148 * space;
  faded(c, 1 - ease(compare, 0, .34), () => strand(c, t, left));
  faded(c, 1 - ease(close, .38, .59), () => neighbourhood(c, t, p));
  // The open jaws clear both strands on the first pass. On the return,
  // line up with the signal before descending onto the strand.
  faded(c, arrive, () => {
    const u = lerp(259, 1189, pass), v = track - 182 + 6 * Math.sin(pass * Math.PI * 1.54);
    c.translate(u, v);
    c.rotate(.15 * Math.cos(pass * 7));
    polymerase(c, 0, 0, 170, { seq: "", t, bound: 0 });
  });
  const x = start + width * run, y = track - (1 - sit) * 170;
  const leave = ease(t, p.mark, .89);
  faded(c, ease(t, p.known, .67) * (1 - leave), () => {
    polymerase(c, x + 241 * (1 - approach), y - 200 * leave, 170 + 100 * sit, { seq: "", t, bound });
  });
  c.save();
  c.translate(569, track);
  c.scale(1, .43);
  shine(c, 0, 0, 371, light, .46 * (1 - off) + .75 * on);
  c.restore();
  piece(c, start, track, width, 10, mix(light, C.dead, off - on));
  faded(c, enter, () => {
    const height = 198 * (1 - lock);
    piece(c, 190, track - height, 148, 7, C.ok);
    faded(c, Math.sin(lock * Math.PI), () => line(c, "M180 249v132M347 249v132", leaf, 2));
  });
  faded(c, bound * (1 - leave), () => {
    // Feed one end through a fixed opening. The leading AUG comes out first.
    const text = "AUGGAAGACG", length = run * width;
    c.translate(x, track - 16 - 196 * leave);
    c.rotate(.61);
    c.beginPath();
    c.rect(-550, -90, 552, 180);
    c.clip();
    slip(c, u => {
      const d = length - u * width;
      return [-d, 9 * Math.sin(d / 56 + t * 1.6) * clamp(d / 96)];
    }, { seq: text, mark: i => ({ missing: 1 - clamp(run * text.length - i) }) });
  });
  faded(c, ease(t, p.here, .46) * (1 - compare), () => {
    line(c, "M184 433L216 389l-15 5m15-5l1 16", leaf, 3.4);
    say(c, tr("从这里开始抄", "start here"), 170, 464, { size: 33, weight: 650, color: leaf });
  });
  faded(c, during(t, p.where, p.add + .24), () => {
    say(c, "?", 264, 164, { ...bold, size: 90, color: deep });
  });
  faded(c, compare, () => {
    const k = ease(t, p.mark, .81);
    drawn(c, "M190 399V425H338V399", 204, k, leaf, 6);
    faded(c, during(t, p.mark + .64, p.lever + .21), () => {
      const h = ease(t, p.begin, .6);
      say(c, tr("从这里开始抄", "start here"), 489, -12, { ...bold, size: 53, color: leaf });
      drawn(c, "M486 43Q260 43 260 226l-20-23m20 23l20-23", 431, h, leaf, 5);
    });
  });
}

// A greatly enlarged version of the contact in the film about gene switches.
// The blade has a fixed pivot. Light returns only when the brass touches.
function switchBlade(c: Pen, t: number, p: Plan) {
  const turn = ease(t, p.click + .17, .52), on = ease(t, p.click + .53, .42);
  const brass = mix(C.energy, C.ink, .33);
  c.save();
  c.translate(702, 191);
  c.drawImage(cached("porcelain", () => plate(310, 310, p => {
    const body = new Path2D();
    body.arc(155, 155, 135, 0, 7);
    fill(p, body, mix(C.dead, C.paper, .56));
    p.save();
    p.clip(body);
    bloom(p, 90, 53, 112, 91, C.paper, .9, 8);
    bloom(p, 230, 240, 155, 120, deep, .25, 62);
    grain(p, body, .52);
    p.restore();
    line(p, body, C.ink, 3);
    p.translate(155, 155);
    for (const r of [123, 118]) {
      const cut = new Path2D();
      cut.arc(0, 0, r, 0, 7);
      line(p, cut, wash(C.ink, .57), 1.5);
    }
  })), -155, -155, 310, 310);
  shine(c, 0, 0, 160, C.energy, .77 * on);
  for (const s of [-1, 1]) {
    dot(c, s * 66, s * -30, 23, C.ink);
    dot(c, s * 66, s * -30, 20, brass);
    dot(c, s * 66, s * -30, 15, gold);
  }
  faded(c, Math.sin(Math.PI * on), () => {
    line(c, "M59 -63l-4 -15M84 -59l9 -14M100 -40l15 -4", brass, 3.8);
  });
  const a = Math.atan2(-60, 132) + (1 - turn) * .88;
  c.translate(-66, 30);
  c.rotate(a);
  line(c, "M0 0H146", C.ink, 26);
  line(c, "M0 0H146", C.energy, 21);
  line(c, "M6 -6H137", gold, 3.6);
  dot(c, 0, 0, 10, C.ink);
  dot(c, 0, 0, 7.6, C.machine);
  line(c, "M-4 2L4 -2", C.ink, 2.4);
  dot(c, 146, 0, 18, C.ink);
  dot(c, 146, 0, 14, mix(leaf, C.ok, .57));
  line(c, "M136 -2Q138 -9 146 -10", mix(C.ok, C.paper, .57), 2.2);
  c.restore();
}

export function signal(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = ease(t, p.no, .88);
  if (enter < 1) {
    // Replay the exact piece entering the same tobacco cell.
    const from = m("dark", "萤火虫的 DNA", "DNA from a firefly");
    const k = clamp((t - p.drop - .24) / (p.ask - p.drop));
    tobacco(c, lerp(from, m("firefly") - .11, k), m);
  }
  faded(c, enter, () => {
    const compare = ease(t, p.book, 1.58);
    faded(c, 1 - compare, () => c.drawImage(water(), 0, 0, W, H));
    c.save();
    const pull = ease(t, p.cell, p.many - p.cell + 1.15);
    const close = ease(t, p.before, p.where - p.before + .81);
    const zoom = lerp(.435, .51, pull) + .49 * close - .45 * compare;
    c.translate(lerp(650, 480, pull) + 89 * close + 173 * compare, lerp(247, 271, pull) + 18 * close + 109 * compare);
    c.scale(zoom, zoom);
    c.translate(-569, -track);
    transcription(c, t, p, close, compare);
    c.restore();
    say(c, tr("几万个基因", "tens of thousands of genes"), 480, 44,
      { size: 27, color: deep, weight: 650, alpha: during(t, p.many, p.before) });
    faded(c, ease(t, p.lever, .58), () => switchBlade(c, t, p));
  });
}
