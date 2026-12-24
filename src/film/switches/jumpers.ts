// Stay with one red stretch of DNA, even when its old spools go to two cells.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { oval, stain } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread, polymerase, roadblock } from "../molecules";
import { PIECE, RISE, TURN, stretch, type Place } from "../replicators/genes-art";
import { skin } from "./memory-skin";

const blue = mix(C.ink, C.membrane, .56);
const mark = mix(C.selfish, C.proton, .32);
const sides = [-1, 1] as const;
const glide = (t: number, a: number, b: number) => .5 - .5 * Math.cos(Math.PI * clamp((t - a) / (b - a)));

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("jumpers", zh, en);
  return {
    start: m("jumpers"), gene: at("跳来跳去的基因", "the jumping genes"), dna: at("你的 DNA", "your DNA"),
    quiet: at("细胞让它们安静下来", "This is often how"), here: at("那几段", "Those stretches"),
    wind: at("卷得紧紧的", "rolled up tight"), blocked: at("很难抄得出来", "so they hardly"),
    divide: at("细胞每分裂一次", "Every time the cell divides"), old: at("就照着旧记号", "it follows the old marks"),
    again: at("再给它们卷紧一次", "and rolls them up tight again"), guards: at("守着它们的蛋白质", "The proteins that guard"),
    change: at("换了一批又一批", "are replaced"), shut: at("可那几页", "and the pages stay shut"),
  };
}
type Plan = ReturnType<typeof plan>;

function inside(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  c.save();
  c.translate(480, 270);
  stain(c, 570, 360);
  // Loops farther back in the nucleus, behind the thread we follow.
  for (const side of sides) {
    c.save();
    c.scale(side, side);
    c.translate(0, 8 * Math.sin(.42 * t + side));
    dnaThread(c, "M-536 -116C-299 -107 -428 -338 -180 -295S338 -38 541 -215", 8, { t, ink: blue, alpha: .11 });
    dnaThread(c, "M-460 -302C-523 -126 -173 -104 -225 -291S-109 -136 89 -269", 5, { t, ink: blue, alpha: .14 });
    c.restore();
  }
  c.restore();
}

// The two turns of brick-red helix from the first film. As we draw back,
// the two rails resolve into the single, thinner thread of the packing shot.
function closeUp(c: Pen, t: number, p: Plan, widen: number) {
  const red = ease(t, p.gene, .61), flat = glide(widen, 0, .55);
  const w = lerp(224, 376, flat), y = lerp(243, 314, flat);
  const size = 2 * w / (PIECE * RISE);
  const curve = (u: number) => (1 - flat) * (44 * Math.sin(u * 2.1 + .3 * Math.sin(.74 * t)) - 9 * u);
  c.save();
  c.translate(480, y);
  c.scale(size, lerp(3.18, .5, widen));
  const place: Place = i => {
    const x = (i - PIECE / 2) * RISE;
    const u = x * size / w;
    return [x, curve(u) / 3.18, (curve(u + .01) - curve(u - .01)) / (PIECE * RISE * .0318)];
  };
  const turn = (i: number) => TURN * i + .62 * t;
  stretch(c, -17, 0, place, turn);
  stretch(c, PIECE, PIECE + 17, place, turn);
  stretch(c, 0, PIECE, place, turn);
  faded(c, red, () => stretch(c, 0, PIECE, place, turn, C.selfish));
  c.restore();
  const dark = mix(C.selfish, C.ink, .24);
  faded(c, during(t, p.gene, p.quiet + .23), () => {
    drawn(c, "M256 360Q256 376 272 376H688Q704 376 704 360", 490, red, dark, 3);
    say(c, tr("跳跃基因", "Jumping gene"), 480, 416, { color: dark, size: 35, weight: 670 });
    say(c, "DNA", 140, 126, { size: 28, weight: 650, alpha: ease(t, p.dna, .5) });
  });
}

// The slate cylinders in memory-skin, here with removable tails and thread.
function spool() {
  return cached("histone", () => plate(128, 150, c => {
    c.translate(64, 75);
    const body = new Path2D("M-55 -45C-55 -18 55 -18 55 -45V46C55 75 -55 75 -55 46Z");
    fill(c, body, mix(C.machine, C.paper, .41));
    c.save(); c.clip(body);
    bloom(c, 32, 22, 51, 63, C.machine, .9, 28);
    bloom(c, -31, -27, 26, 71, C.paper, .67, 5);
    bloom(c, 54, 67, 35, 84, C.ink, .44, 3);
    for (let i = 0; i < 10; i++) line(c, `M${53 - 3 * i} -48v123`, wash(C.inkSoft, .45), .92);
    grain(c, body, .78);
    c.restore();
    line(c, body, C.ink, 2.6);
    const top = oval(0, -45, 55, 20);
    fill(c, top, mix(C.machine, C.paper, .68));
    grain(c, top, .41);
    line(c, top, C.ink, 2.4);
    for (const s of sides) {
      line(c, `M${s * 45} -37Q${s * 34} -52 ${s * 8} -46L0 -31`, C.machine, 2);
      line(c, `M${s * 26} -45Q${s * 20} -55 ${s * 28} -61`, C.machine, 1.5);
    }
  }));
}

function pin(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 2, C.paper);
  dot(c, x, y, r, C.ink);
  dot(c, x, y, .8 * r, mark);
  dot(c, x - .25 * r, y - .25 * r, .22 * r, C.paper);
}

// The grey-blue wings outside the marked stretch remain loose.
function flank(c: Pen, t: number, side: number, x: number, y: number, short: number) {
  c.save();
  c.scale(side, side);
  const end = lerp(697, 400, short);
  const path = new Path2D();
  path.moveTo(x, y);
  path.bezierCurveTo(x + 39, y + 37, end - lerp(109, 36, short), -80 + 12 * Math.sin(.8 * t), end, -23);
  dnaThread(c, path, 15, { t, ink: blue });
  c.restore();
}

interface Packing {
  wrap: number;
  tight: number;
  split: number;
  daughter: number;
}

function fibre(c: Pen, t: number, p: Plan, { wrap, tight, split, daughter }: Packing) {
  const step = lerp(185, 119, tight);
  const x = (i: number) => (i - 1.5) * step;
  const h = (i: number) => (i % 2 ? 1 : -1) * 12 * tight;
  const back = new Path2D(), front = new Path2D();
  const copy = daughter < 0 ? 1 : ease(split, 0, .12), short = glide(split, 0, .5);
  faded(c, copy, () => {
    flank(c, t, -1, -x(0) + 55, -h(0) + 36 * wrap, short);
    flank(c, t, 1, x(3) + 55, h(3) + 35 * wrap, short);
  });
  for (let i = 0; i < 4; i++) {
    const left = x(i) - 55, right = x(i) + 55, y = h(i);
    back.moveTo(right, y - 12 * wrap);
    back.bezierCurveTo(right, y - 43 * wrap, left, y - 24 * wrap, left, y + 11 * wrap);
    if (i < 3) {
      const mid = x(i) + step / 2;
      back.moveTo(right, y + 35 * wrap);
      back.bezierCurveTo(mid, y + 35 * wrap, mid, h(i + 1) - 36 * wrap, x(i + 1) - 55, h(i + 1) - 36 * wrap);
    }
    for (const z of [-36, 11]) {
      front.moveTo(left, y + z * wrap);
      front.bezierCurveTo(left, y + (z + 33) * wrap, right, y + (z + 57) * wrap, right, y + (z + 24) * wrap);
    }
  }
  dnaThread(c, back, 16, { t, ink: C.selfish, alpha: copy });
  for (let i = 0; i < 4; i++) {
    // Alternate spools go to opposite daughters. Only old spools carry a
    // mark at first. New neighbours receive their own copies.
    const dir = i % 2 ? -1 : 1;
    const old = !split || dir === -daughter;
    const newCore = ease(split, .4, .57);
    const show = ease(t, p.quiet + .85 + .13 * i, .77) * (old ? 1 : newCore);
    faded(c, show, () => {
      const at = x(i), y = h(i) + 56 * (1 - show);
      c.drawImage(spool(), at - 64, y - 75, 128, 150);
      const dx = 32 * dir, tip = y - 95 - h(i) * .73;
      const present = ease(t, p.quiet + 1.28 + .12 * i, .72);
      line(c, `M${at} ${y - 45}Q${at} ${y - 71} ${at + dx} ${tip}`, C.inkSoft, 4);
      const copied = glide(t, lerp(p.old, p.again, .27) + .07 * i, p.again + .08);
      const r = 14 + 5 * split;
      faded(c, present * (old ? 1 : ease(copied, .83, .17)), () => pin(c, at + dx, tip, r));
      if (!old) return;
      faded(c, during(t, p.old, p.again, .29), () => {
        line(c, oval(at + dx, tip, r + 8), C.ink, 2.7);
        const dest = at + dir * (step - 32);
        const u = lerp(at + dx, dest, copied);
        const v = lerp(tip, h(i + dir) * .27 - 95, copied) - 39 * Math.sin(Math.PI * copied);
        faded(c, ease(copied, 0, .18), () => pin(c, u, v, r * .83));
      });
    });
  }
  dnaThread(c, front, 16, { t, ink: C.selfish });
}

function refusal(c: Pen, t: number, p: Plan) {
  const meet = lerp(p.blocked, p.divide, .37);
  const up = glide(t, meet, p.divide);
  const approach = glide(t, p.blocked - .35, meet);
  const x = 392 + 84 * approach + 227 * up, y = 61 + 90 * approach - 131 * up + 2 * Math.sin(t * 3.5);
  say(c, tr("抄写的机器", "Copying machine"), 208, 107,
    { size: 25, weight: 650, alpha: during(t, p.blocked - .35, p.divide, .29) });
  faded(c, during(t, p.blocked - .36, p.divide, .35), () => {
    c.translate(x, y);
    c.rotate(.33 * (up - 1 + approach));
    polymerase(c, 0, 0, 171, { t, seq: "", bound: 0 });
  });
  faded(c, during(t, meet - .13, meet + .45, .17), () => {
    const stop = "M451 254l-13 -13M465 257l-6 -17M487 256l7 -17M501 253l13 -14";
    line(c, stop, C.paper, 7);
    line(c, stop, C.ink, 3.6);
  });
}

// The guards clasp neighbouring marked tails. Their feet lift off before
// each replacement arrives. Nothing underneath comes unrolled.
function sentries(c: Pen, t: number, p: Plan) {
  for (const s of sides) {
    const start = s < 0 ? p.change : lerp(p.change, p.shut, .48);
    const stop = s < 0 ? lerp(p.change, p.shut, .55) : p.shut;
    const leave = glide(t, start, lerp(start, stop, .63));
    const next = glide(t, lerp(start, stop, .36), stop);
    const come = glide(t, p.guards, p.change);
    const show = (x: number, h: number, angle: number, a: number, open: number) => faded(c, a, () => {
      c.translate(119 * s + x, h);
      c.rotate(angle);
      roadblock(c, 0, 0, 126, { t, ink: mix(C.machine, C.ok, .75), open: open * .47 });
    });
    const loose = 1 - come + leave;
    show(s * (66 * (1 - come) + 154 * leave), -101 - 44 * loose, s * .35 * loose,
      ease(come, 0, .38) * (1 - ease(leave, .28, .72)), loose);
    show(-s * 36 * (1 - next), -101 - 43 * (1 - next), -.21 * s * (1 - next), ease(next, .05, .52), 1 - next);
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = glide(t, p.start, p.gene + .35), widen = glide(t, p.quiet, p.here);
  inside(c, t);
  faded(c, 1 - enter, () => {
    const zoom = 1 + 5 * enter;
    const pan = 1 - (1 - enter) / zoom;
    camera(c, 480 + 222 * pan, 270 - 20 * pan, zoom, () => skin(c, t, 1));
  });
  const thread = glide(widen, .36, .91);
  faded(c, enter * (1 - thread), () => closeUp(c, t, p, widen));
  if (!thread) return;
  // Let the old spools go before the two copies part, then wind each
  // thread onto a mixture of old and fresh spools in its daughter.
  const apart = lerp(p.divide, p.old, .21);
  const split = glide(t, apart, p.old);
  const follow = glide(t, p.again + .46, p.guards + .5);
  const wind = glide(t, p.wind, p.blocked);
  const restore = glide(t, p.again, p.guards - .35);
  const wrap = wind * (1 - glide(t, p.divide, apart) + glide(split, .42, 1));
  const tight = glide(t, p.wind + .28, p.blocked + .21) * (1 - glide(t, p.divide, lerp(p.divide, p.old, .66)) + restore);
  camera(c, 480, 270 - 163 * follow, 1 + .83 * follow, () => {
    faded(c, glide(split, .1, .54) * (1 - follow), () => {
      c.translate(480, 270);
      c.scale(3.14, 1);
      c.rotate(Math.PI / 2);
      const divide = glide(split, .28, .95);
      animalCell(c, 0, 0, 340 + 296 * (1 - glide(split, 0, .73)), { cut: 0, divide, t });
    });
    const k = lerp(1.13, .74, split);
    for (const daughter of sides) {
      if (daughter > 0 && !split) continue;
      faded(c, thread, () => {
        c.translate(480, 314 - split * 38 + daughter * 132 * split);
        c.scale(k, k);
        fibre(c, t, p, { wrap, tight, split, daughter });
        if (daughter < 0) sentries(c, t, p);
      });
    }
  });
  refusal(c, t, p);
  faded(c, during(t, p.old, p.again + .15, .31), () => {
    line(c, "M189 49L228 49L274 70", C.paper, 5);
    line(c, "M189 49L228 49L274 70", C.ink, 1.8);
    say(c, tr("旧记号", "Old marks"), 179, 49, { size: 24, weight: 650, align: "right" });
  });
}
