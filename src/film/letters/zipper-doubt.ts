// Lose the letter names as the question changes from which bases fit to
// where the two old strands have gone. The teeth themselves stay the same.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dna, dnaThread } from "../molecules";

const old = C.inkSoft, fresh = mix(C.membrane, C.water, .45);
const top = 162, bottom = 335, step = 32;

function strand(seq: string, side: number, ink: string) {
  return cached(`teeth-${side}-${ink}`, () => plate(640, 240, p => {
    const strands = side < 0 ? ["old", null] as const : [null, "old"] as const;
    dna(p, [[16, 120], [624, 120]], { seq, strands });
    p.globalCompositeOperation = "source-in";
    p.fillStyle = ink;
    p.fillRect(0, 0, 640, 240);
    p.globalCompositeOperation = "source-atop";
    bloom(p, 178, 38, 242, 126, C.paper, .18, 16);
    bloom(p, 592, 193, 258, 107, C.ink, .17, 23);
    const all = new Path2D();
    all.rect(0, 0, 640, 240);
    grain(p, all, .52);
    if (ink === fresh) {
      const cuts = new Path2D();
      for (let i = -220; i < 660; i += 14) {
        cuts.moveTo(i, 240);
        cuts.lineTo(i + 162, 0);
      }
      line(p, cuts, wash(C.paper, .5), 3);
    }
    p.globalCompositeOperation = "source-over";
    dna(p, [[16, 120], [624, 120]], { seq: "--------", strands: side < 0 ? [ink, null] : [null, ink] });
  }));
}

function pair(c: Pen, seq: string, x: number, y: number, a: string, b: string, p = step) {
  const k = p / 76;
  for (const side of [-1, 1]) {
    c.drawImage(strand(seq, side, side < 0 ? a : b), x - 320 * k, y - 120 * k, 640 * k, 240 * k);
  }
}

// Allow for the rounded rail caps at the ends of the molecule.
function windowOn(c: Pen, x: number, width: number, i: number, n: number) {
  const pad = i === 0 ? 9 : 0;
  c.beginPath();
  c.rect(x - pad, -80, width + pad + (i === n - 1 ? 9 : 0), 620);
  c.clip();
}

export function compare(c: Pen, t: number, m: Moments, seq: string, pitch: number) {
  const d = (zh: string, en: string) => m("doubt", zh, en);
  const start = m("doubt"), question = d("可它真是", "But is that");
  const shut = d("旧拉链一直扣着", "the old zipper stays shut");
  const build = d("在旁边另造", "builds a brand-new one");
  const chop = d("旧的剪成了小段", "the old one gets chopped up");
  const divide = d("抄好的两条里", "the pieces are shared out");
  const scale = d("DNA 比头发丝", "DNA is tens");
  const watch = d("没法盯着看", "You can't just watch");
  const away = ease(t, Math.max(scale, divide + 2.66), .66);
  if (away < 1) {
    const tone = ease(t, start + .15, .85);
    const shrink = ease(t, question, Math.min(2, shut - question));
    const third = ease(t, chop - 1.55, 1.55);
    const small = lerp(46, step, third);
    const p = lerp(pitch, small, shrink), x = lerp(480, lerp(251, 177, third), shrink);
    const middle = lerp(709, 480, third);
    for (const side of [-1, 1]) {
      const y = lerp(262 + side * (1.65 * pitch + 10), side < 0 ? top : bottom, shrink);
      const a = side < 0 ? old : fresh, b = side > 0 ? old : fresh;
      if (tone < 1) dna(c, [[x - 4 * p, y], [x + 4 * p, y]], { seq, strands: [a, b] });
      faded(c, tone, () => pair(c, seq, x, y, a, b, p));
    }
    const caption = (name: string, x: number, alpha: number) => say(c, name, x, 443, { alpha, size: 29, weight: 650 });
    caption(tr("拉开", "Unzip"), x, ease(shrink, .75, .25));
    faded(c, ease(shrink, .5, .5), () => {
      for (const [x, ink, name] of [[371, old, tr("旧", "Old")], [511, fresh, tr("新", "New")]] as const) {
        line(c, `M${x} 56h40`, ink, 15);
        say(c, name, x + 57, 57, { size: 28, weight: 650, align: "left" });
      }
    });

    // The closed parent slides up intact. A whole new pair grows beside it.
    faded(c, ease(t, shut), () => {
      pair(c, seq, middle, lerp(254, top, ease(t, shut + .4, 1)), old, old, small);
      caption(tr("一直扣着", "Stay shut"), middle, 1);
    });
    for (let i = 0; i < seq.length; i++) {
      const seat = ease(t, build + i * .14, .62);
      faded(c, seat, () => {
        windowOn(c, middle + (i - 4) * small, small, i, seq.length);
        pair(c, seq, middle, bottom + (1 - seat) * 52, fresh, fresh, small);
      });
    }

    // Keep the pieces in register. In each copy exactly half the material is old.
    faded(c, ease(t, chop - .18), () => {
      const cut = through(t, [chop, 0], [divide - .16, 1], [divide + .4, 1], [divide + 1.16, 0]);
      const apart = ease(t, divide - .3, .9);
      for (let j = 0; j < 4; j++) {
        const dx = (j - 1.5) * (step * 2 + 10 * cut);
        const y = lerp(254, j % 2 ? bottom : top, apart);
        c.save();
        c.translate(783 + dx, y);
        c.rotate((j % 2 ? -.08 : .08) * cut);
        windowOn(c, -step, 2 * step, j, 4);
        pair(c, seq, (1.5 - j) * step * 2, 0, old, old);
        c.restore();
        faded(c, ease(t, divide + .45, .7), () => {
          windowOn(c, 783 + (j - 2) * 2 * step, 2 * step, j, 4);
          pair(c, seq, 783, j % 2 ? top : bottom, fresh, fresh);
        });
      }
      caption(tr("剪成小段", "Cut up"), 783, 1);
    });
  }
  faded(c, away, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    hair(c, t, scale, watch);
  });
}

/** A hair's shingled cuticle. A narrow lip of light follows each exposed edge. */
function shaft() {
  return cached("hair", () => plate(1060, 370, c => {
    const brown = mix(C.selfish, C.energy, .55);
    const umber = mix(C.ink, brown, .46), rim = mix(C.ink, brown, .09);
    const body = new Path2D("M-4 144Q474 -42 1064 63V282Q484 176 -4 363Z");
    fill(c, body, umber);
    c.save();
    c.clip(body);
    const rng = brushRandom(72);
    for (let i = 0; i < 18; i++) {
      const x = 1140 * rng(), y = 125 * (x / 1060 - .66) ** 2 + 114;
      bloom(c, x, y + (i % 2 ? 95 : -23), 110 + rng() * 140, 65, i % 2 ? rim : C.energy, .14, i + 37);
    }
    const fibres = new Path2D();
    for (let i = 0; i < 95; i++) {
      const y = 132 + rng() * 244;
      fibres.moveTo(0, y);
      fibres.quadraticCurveTo(474, y - 186, 1060, y - 81);
    }
    hatch(c, body, fibres, wash(C.paper, .16));
    for (let j = -1; j < 26; j++) {
      const lip = new Path2D();
      let x = j * 46;
      lip.moveTo(x, -4);
      for (let y = 0; y < 370; y += 32) {
        const next = j * 46 + 27 * rng() + 24 * Math.sin(y / 73 + .45 * j);
        lip.bezierCurveTo(x + 22 * rng(), y + 17, next + 7, y + 31 * rng(), next, y + 32);
        x = next;
      }
      line(c, lip, wash(rim, .34), 4);
      c.translate(-2, 0);
      line(c, lip, wash(C.paper, .18 + .31 * rng()), 1.25);
      c.translate(2, 0);
    }
    bloom(c, 466, 145, 120, 52, rim, .49, 61);
    grain(c, body, .67);
    c.restore();
    line(c, body, rim, 2.1);
  }));
}

function hair(c: Pen, t: number, scale: number, watch: number) {
  const k = ease(t, scale + .5, Math.max(1.7, watch - scale));
  const name = ease(k, .24, .43);
  c.save();
  c.translate(0, 3 + 2 * Math.sin(t));
  c.drawImage(shaft(), -50, 0, 1060, 370);
  say(c, tr("头发丝", "A hair"), 414, 145, { color: C.paper, halo: false, weight: 650, size: 37 });
  drawn(c, "M500 32V242M491 48L500 32L509 48M491 226L500 242L509 226", 288, name, C.paper, 2.5);
  c.restore();
  const p = lerp(35, 10, k);
  const strand = "ACGTTAGCTCAGGATACGAATCCTGTAAGT".repeat(4);
  const fine = ease(p, 15, 13);
  const n = Math.ceil(520 / p);
  faded(c, fine, () => dna(c, [[480 - p * n, 393], [480 + p * n, 393]], {
    seq: strand.slice(60 - n, 60 + n), twist: 1, t: t - scale,
  }));
  // At the scale of a 55 µm hair, a 2 nm helix is only .008 pixels across.
  const width = 20 * (1 - k) + .008;
  if (width > 2) faded(c, 1 - fine, () => dnaThread(c, "M-4 393H964", width, { t }));
  else line(c, "M-4 393H964", C.inkSoft, width);
  const pointer = ease(k, .53, .25);
  say(c, "DNA", 414, 445, { size: 30, weight: 650, alpha: pointer });
  faded(c, pointer, () => {
    const gap = 6 + 80 * (1 - k);
    const mark = new Path2D();
    for (const side of [-1, 1]) {
      const y = 393 + side * gap;
      mark.moveTo(500, 393 + 62 * side);
      mark.lineTo(500, y);
      mark.moveTo(493, y + side * 11);
      mark.lineTo(500, y);
      mark.lineTo(507, y + side * 11);
    }
    line(c, mark, C.ink, 2.5);
  });
}
