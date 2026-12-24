// Start at the speed of the change. After the substitutions, replay the
// encounter slowly, with the same place for the spike in all three runs.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { spike, virus } from "../cells";
import { edge, oval, pale, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, say, through, wash } from "../kit";
import { bead } from "../membrane-art";
import { contact, earlyKey, exchange, key, lateKey, names, nameTip } from "./spike-art";

function plan(m: Moments) {
  const f = (zh: string, en: string) => m("spike", zh, en);
  const s = (zh: string, en: string) => m("spear", zh, en);
  return {
    start: m("spike"), enter: f("病毒钻进", "At the moment"),
    change: f("猛地变形", "suddenly changes"), different: f("换一副样子", "looks completely different"),
    learn: f("要让身体", "If you want"), before: f("最好认", "it's best"),
    loose: f("可那张脸", "But that shape"), wobble: f("老是要变", "It tends"),
    recipe: f("科学家", "So scientists"), swap: f("换掉", "They swapped"),
    pins: f("像插上", "like slipping"), fixed: f("把它固定住", "and it held"),
    old: f("这一招", "They had practiced"), ago: f("几年以前", "years earlier"),
    kin: f("一个亲戚", "one of its relatives"), so: f("所以", "That's why"),
    days: f("两天", "two days"), ask: m("spear"),
    slow: s("看慢一点", "Let's slow"), first: s("这根刺", "First, the spike"),
    grip: s("抓住细胞", "grabs the cell"), then: s("然后", "Then a part"),
    hidden: s("藏在里面", "hidden inside"), spring: s("猛地弹出来", "springs out"),
    spear: s("像一根长矛", "like a long spear"), stab: s("扎进", "stabs into"),
    pull: s("把病毒和细胞", "and pulls"), together: s("拉到一起", "together"),
    early: s("要是你的抗体", "If your antibodies"), know: s("认得的是尖端", "know the tip"),
    bind: s("早早扣上去", "they can clamp"), block: s("它就抓不住了", "it can't get"),
    late: s("要是只认得", "But what if"), reveal: s("等长矛露出来", "By the time"),
    foot: s("病毒的一只脚", "the virus already"), in: s("已经进门了", "a foot in the door"),
    left: s("留给它们的时间", "there's hardly"),
  };
}
type Plan = ReturnType<typeof plan>;

const { PI, sin, cos } = Math;
const green = edge(C.ok);

function firstLook(c: Pen, t: number, p: Plan) {
  const step = clamp((t - p.start - .35) / Math.max(1.65, p.change - p.start - .72));
  const close = .5 - .5 * cos(PI * step);
  const zoom = lerp(.216, 1, close);
  const approach = ease(t, p.enter, p.change - p.enter);
  const duration = Math.min(1.24, (p.learn - p.change) * .54);
  const k = (t - p.change) / duration;
  camera(c, lerp(-52, 480, close), lerp(248, 270, close), zoom, () => {
    const { left } = contact(c, t, { zoom, approach, open: ease(k, 0, .45), stab: ease(k, .38, .22), pull: ease(k, .6, .4) });
    faded(c, ease(zoom, .53, .21) * (1 - ease(t, p.change - .38, .38)), () => {
      c.translate(left + 167, 147);
      c.scale(1 / zoom, 1 / zoom);
      line(c, "M0 0V-36", C.inkSoft, 1.7);
      say(c, tr("刺突蛋白", "Spike protein"), 0, -60, { size: 26, weight: 650, color: green });
    });
  });
}

// Look through the cap at the bend in the chain. The enlarged pair is
// replaced bead for bead. The pins are only a comparison.
function hinge(c: Pen, t: number, p: Plan, x: number, y: number) {
  const see = ease(t, p.recipe, .87);
  const glass = oval(0, 0, 177), cx = 671, cy = 252;
  const still = ease(t, p.pins - .32, .44) * (1 - ease(t, p.ago, .7));
  const label = during(t, p.swap, p.ago);
  faded(c, see, () => {
    faded(c, 1 - ease(t, p.old, .73), () => {
      // The two tangents travel with the hinge as the lens opens.
      const rim = oval(x, y, 36);
      const angle = Math.atan2(cy - y, cx - x), spread = Math.acos((36 - 183) / Math.hypot(cx - x, cy - y));
      for (const a of [angle - spread, angle + spread]) {
        const u = cos(a), v = sin(a);
        line(c, `M${x + 36 * u} ${y + 36 * v}L${cx + 183 * u} ${cy + 183 * v}`, wash(C.inkSoft, .68), 1.6);
      }
      line(c, rim, C.paper, 5);
      line(c, rim, C.ink, 2.3);
    });
    faded(c, still, () => { for (const s of [-1, 1]) bead(c, x + s * 13, y, 13, C.energy); });
    c.translate(cx, cy);
    c.save();
    c.clip(glass);
    fill(c, glass, C.water);
    c.drawImage(cached("hinge-wash", () => plate(360, 360, b => {
      bloom(b, 134, 30, 191, 155, C.ok, .25, 47);
      bloom(b, 261, 214, 146, 96, C.ok, .22, 72);
      grain(b, oval(180, 180, 180), .33);
    })), -180, -180, 360, 360);
    const joint = "M-47-185C-67-119-70-72-56-16Q-52 58 0 58Q52 58 56-16C70-72 67-119 47-185";
    line(c, joint, green, 22);
    line(c, joint, pale(C.ok, .39), 12);
    for (const s of [-1, 1]) {
      for (const [a, b] of [[56, -18], [63, -83], [55, -148]]) bead(c, a * s, b, 28, pale(C.ok, .4));
      const k = clamp((t - p.swap) / Math.max(1.65, p.pins - p.swap));
      exchange(c, 33 * s, 47, 31, s, k);
    }
    c.restore();
    line(c, glass, C.ink, 2.4);
    line(c, oval(0, 0, 183), wash(C.inkSoft, .6), 1);
    say(c, tr("换掉两颗珠子", "Two beads replaced"), 0, 207, { size: 26, weight: 650, alpha: label });
  });
}

function faces(c: Pen, t: number, p: Plan) {
  const alone = ease(t, p.loose, 1.56), off = ease(t, p.loose, .63);
  const see = ease(t, p.recipe, 1.3), unsteady = during(t, p.loose, p.pins, .62);
  const bind = ease(t, p.before, Math.min(1.06, (p.loose - p.before) * .56));
  const x = 257 + 205 * alone - 205 * see, y = 86 - 43 * alone, size = lerp(375, 597, alone);
  const spring = ease(t, p.wobble, .55) * (1 - ease(t, p.recipe, .69));
  const strain = (.5 + .5 * sin(7 * (t - p.wobble))) ** 2 * unsteady;
  const sway = (.021 * sin(1.53 * t) + .1 * strain * cos(3.14 * t)) * (1 - see);
  faded(c, 1 - off, () => {
    say(c, tr("动手以前", "Before it strikes"), 257, 51, { size: 30, weight: 650 });
    say(c, tr("动手以后", "After"), 700, 51, { size: 30, weight: 650 });
    spike(c, 700, 86, 375, { angle: PI, open: 1, alpha: 1 - .44 * bind });
  });
  c.save();
  c.translate(x, y);
  c.rotate(sway);
  spike(c, 0, 0, lerp(size, 429, spring), { angle: PI, open: spring + .12 * strain, alpha: 1 - ease(t, p.ago, .7) });
  faded(c, bind * (1 - off), () => key(c, 80 * (1 - bind), .61 * size + 110 * (1 - bind), 210, t, 0));
  c.restore();
  faded(c, 1 - ease(t, p.so, .6), () => hinge(c, t, p, x, y + .52 * size));
}

function calendar(c: Pen, x: number, year: string) {
  const page = cached("page", () => plate(336, 382, p => {
    p.translate(168, 166);
    for (let i = 4; i >= 0; i--) {
      p.save();
      p.translate(-i, i * 3);
      const leaf = new Path2D("M-150-122H150V165Q149 179 128 179Q-62 174-150 183Z");
      fill(p, leaf, i ? pale(C.dead) : C.card);
      line(p, leaf, C.inkSoft, 1.8);
      if (!i) {
        p.save();
        p.clip(leaf);
        bloom(p, 81, 159, 149, 114, C.oil, .11, 44);
        fill(p, "M-150-122H150V-68H-150Z", edge(C.selfish));
        grain(p, leaf, .16);
        p.restore();
      }
      p.restore();
    }
    for (const a of [-102, 102]) {
      dot(p, a, -101, 8, C.ink);
      const loop = `M${a - 14} -125c0-37 19-35 14 24`;
      line(p, loop, C.ink, 9);
      line(p, loop, C.dead, 5);
      line(p, loop, C.paper, 1.2);
    }
  }));
  c.drawImage(page, x - 168, 62, 336, 382);
  say(c, year, x, 134, { size: 43, weight: 720, halo: false, color: C.paper });
}

function earlier(c: Pen, t: number, p: Plan) {
  const since = ease(t, p.so, .96), x = 257;
  calendar(c, x, "2017");
  const u = ease(t, p.kin, .63), sketch = 1 - u;
  spike(c, x, 182, 290, { angle: PI, alpha: sketch });
  faded(c, sketch, () => { for (const s of [-1, 1]) bead(c, x + s * 9, 333, 9, C.energy); });
  faded(c, u, () => {
    c.translate(x, 261 + 2 * sin(t * 2));
    c.rotate(-.06 * sin(.9 * t));
    virus(c, 0, 0, 124, { t });
    const body = oval(0, 0, 60);
    surface(c, body, 61, 61, pale(C.proton, .42));
    line(c, body, edge(C.proton), 2);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4, r = Math.sqrt(i + 1) * 14;
      spike(c, r * sin(a), -r * cos(a), 21, { t: t + i, angle: a });
    }
  });
  say(c, tr("它的一个亲戚", "One of its relatives"), x, 372, { size: 25, weight: 650, halo: false, alpha: u });
  drawn(c, `M${x + 166} 263h112l-14-11m14 11l-14 11`, 151, ease(since, .24, .65), C.inkSoft, 3.4);
  faded(c, ease(since, .51, .49), () => {
    calendar(c, 704, "2020");
    say(c, tr("两天", "2 days"), 704, 281, { size: 65, weight: 740, halo: false, alpha: ease(t, p.days, .45) });
  });
}

function slow(c: Pen, t: number, p: Plan) {
  const approach = ease(t, p.first, Math.max(.72, p.then - p.first - .34));
  const swing = clamp((t - p.spring) / (p.spear - p.spring + .33));
  const open = .25 * ease(t, p.hidden, p.spring - p.hidden) + .375 * (1 - cos(PI * swing));
  const stab = ease(t, p.stab, Math.min(.7, p.pull - p.stab));
  const pull = ease(t, p.pull, Math.min(1.15, p.together - p.pull + .14));
  const wide = ease(t, p.slow - .3, p.first - p.slow + .72);
  camera(c, lerp(278, 480, wide), lerp(249, 270, wide), lerp(2.08, 1, wide), () => {
    const reveal = during(t, p.hidden, p.spear, .37);
    const { left, right } = contact(c, t, { approach, open, stab, pull, reveal });
    names(c, left, right, during(t, p.grip, p.hidden));
    nameTip(c, left + 272, during(t, p.first, p.hidden));
  });
  say(c, tr("长矛", "Spear"), 565, 183, {
    size: 27, color: green, weight: 650, alpha: during(t, p.spear + .12, p.pull + .08),
  });
}

function early(c: Pen, t: number, p: Plan) {
  const bind = ease(t, p.bind, Math.min(.92, p.block - p.bind));
  const stop = p.block + .08;
  const approach = through(t, [p.block - .48, 0], [stop, .28], [stop + .54, 0]);
  const { left, drift } = contact(c, t, { approach, open: 0, stab: 0, pull: 0 });
  earlyKey(c, t, left, drift, bind);
  nameTip(c, left + 272, during(t, p.know, p.block));
  faded(c, during(t, p.early + .65, p.bind + .14), () => {
    line(c, "M517 378l59-24", C.inkSoft, 1.6);
    say(c, tr("抗体", "Antibody"), 593, 347, { size: 26, weight: 650, align: "left" });
  });
}

function late(c: Pen, t: number, p: Plan) {
  const approach = ease(t, p.reveal, .37);
  const open = ease(t, p.reveal + .29, .56);
  const stab = ease(t, p.reveal + .77, .28);
  const leave = p.reveal + 1.91;
  const start = Math.max(p.foot, leave + .53);
  const shut = Math.max(p.in, start + 1.04);
  const pull = ease(t, start, shut - start);
  const move = ease(t, leave, shut - leave + .34);
  camera(c, 480 + 33 * pull, 246 + 18 * pull, 1, () => {
    contact(c, t, { approach, open, stab, pull });
    say(c, tr("长矛", "Spear"), 515, 172, {
      size: 30, weight: 660, color: green, alpha: during(t, p.reveal + .84, leave + .47, .34),
    });
    faded(c, ease(t, leave, .35), () => lateKey(c, t, move, pull));
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  // Fade the ink a little ahead of the next drawing, leaving clear
  // paper under the words that introduce it.
  const compare = Math.max(p.learn + .41, p.different);
  faded(c, 1 - ease(t, compare), () => firstLook(c, t, p));
  faded(c, during(t, compare + .26, p.so + 1.2, .6), () => faces(c, t, p));
  faded(c, during(t, p.ago, p.ask + .91, .66), () => earlier(c, t, p));
  faded(c, during(t, p.ask + .56, p.early + .84, .62), () => slow(c, t, p));
  faded(c, during(t, p.early + .46, p.late + .7, .56), () => early(c, t, p));
  faded(c, ease(t, p.late + .38, .56), () => late(c, t, p));
}
