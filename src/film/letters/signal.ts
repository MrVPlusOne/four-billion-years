// The glowing fragment among tens of thousands of other genes, and the short
// signal in front of it that says where to start.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread, polymerase, slip } from "../molecules";
import { paint as porters } from "./porters";
import { light, shine } from "./tobacco-plant";

const leaf = mix(C.ok, C.ink, .28), deep = mix(C.ink, C.membrane, .45);
const gold = mix(C.energy, C.paper, .38);
const start = 338, width = 462, track = 320;
const bold = { weight: 650, halo: false };

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("signal", zh, en);
  return {
    cell: at("烟草有", "A plant has"), many: at("几万个基因", "tens of thousands"),
    some: at("它得知道", "and it has to know"), where: at("从哪里抄起", "where to start"),
    front: at("所以", "So in front"), add: at("接上了一小段", "added a short signal"),
    known: at("烟草认得的", "that the plant knows"), here: at("从这里开始抄", "start copying here"),
    end: m("porter") + .9,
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

function transcription(c: Pen, t: number, p: Plan, close: number) {
  const space = ease(t, p.front, p.add - p.front);
  const enter = ease(t, p.add, .51), lock = ease(t, p.add + .42, Math.min(.89, p.known - p.add));
  const approach = ease(t, p.known, .71 * (p.here - p.known));
  const sit = ease(t, lerp(p.known, p.here, .38), .62 * (p.here - p.known));
  const bound = ease(t, p.here - .34, .51);
  const progress = clamp((t - p.here) / (p.end - p.here));
  const run = .8 * (.61 * progress + .39 * ease(progress, 0, 1));
  const pass = ease(t, p.some, p.front - p.some + .55);
  const arrive = ease(t, p.some, .58) * (1 - ease(pass, .7, .28));
  const left = start - 148 * space;
  strand(c, t, left);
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
  faded(c, ease(t, p.known, .67), () => {
    polymerase(c, x + 241 * (1 - approach), y, 170 + 100 * sit, { seq: "", t, bound });
  });
  c.save();
  c.translate(569, track);
  c.scale(1, .43);
  shine(c, 0, 0, 371, light, .46);
  c.restore();
  piece(c, start, track, width, 10, light);
  faded(c, enter, () => {
    const height = 198 * (1 - lock);
    piece(c, 190, track - height, 148, 7, C.ok);
    faded(c, Math.sin(lock * Math.PI), () => line(c, "M180 249v132M347 249v132", leaf, 2));
  });
  faded(c, bound, () => {
    // Feed one end through a fixed opening. The leading AUG comes out first.
    const text = "AUGGAAGACG", length = run * width;
    c.translate(x, track - 16);
    c.rotate(.61);
    c.beginPath();
    c.rect(-550, -90, 552, 180);
    c.clip();
    slip(c, u => {
      const d = length - u * width;
      return [-d, 9 * Math.sin(d / 56 + t * 1.6) * clamp(d / 96)];
    }, { seq: text, mark: i => ({ missing: 1 - clamp(run * text.length - i) }) });
  });
  faded(c, ease(t, p.here, .46), () => {
    line(c, "M184 433L216 389l-15 5m15-5l1 16", leaf, 3.4);
    say(c, tr("从这里开始抄", "start here"), 170, 464, { size: 33, weight: 650, color: leaf });
  });
  faded(c, during(t, p.where, p.add + .24), () => {
    say(c, "?", 264, 164, { ...bold, size: 90, color: deep });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(water(), 0, 0, W, H);
  const pull = ease(t, p.cell, p.many - p.cell + 1.15);
  const close = ease(t, p.where, p.front - p.where + .81);
  const zoom = lerp(.435, .51, pull) + .49 * close;
  c.save();
  c.translate(lerp(650, 480, pull) + 89 * close, lerp(247, 271, pull) + 18 * close);
  c.scale(zoom, zoom);
  c.translate(-569, -track);
  transcription(c, t, p, close);
  c.restore();
  say(c, tr("几万个基因", "tens of thousands of genes"), 480, 168,
    { size: 27, color: deep, weight: 650, alpha: during(t, p.many, p.front) });
  faded(c, ease(t, m("porter") - .46, .75), () => porters(c, t, m));
}
