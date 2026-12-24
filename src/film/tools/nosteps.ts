// It matters how far the next step is, and whether there's any ground to step on.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { LAST } from "../../sims/megaplate-contours";
import { bacterium, testTube } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dissolve } from "../traitors/ending-tools";
import { lock } from "./locks";
import { blue, paintDish } from "./nosteps-art";
import { hiv } from "./nosteps-hiv";
import { inheritance } from "./plate";

function plan(m: Moments) {
  const n = (zh: string, en: string) => m("nosteps", zh, en);
  const b = (zh: string, en: string) => m("blocked", zh, en);
  return {
    start: m("nosteps"), dish: n("同样的盘子", "The same dish"),
    zero: n("两头什么药也没有", "with no drug"), cliff: n("一下子就是最浓的", "all at once"),
    fill: n("细菌长满了两头", "The bacteria fill"), line: n("到了那条线", "and at that line"),
    stop: n("就再也过不去了", "they stop for good"), jump: n("因为要一步跳到", "To stand"),
    high: n("三千倍的药", "three thousand times"), change: n("碰巧改对那么多地方", "so much would have to change"),
    steps: n("有了台阶", "With steps"),
    first: n("每一次", "you only ever"), odd: m("blocked"),
    front: b("跑在最前面的", "The ones out in front"), pick: b("把落在后面的挑出来", "Pick out"),
    test: b("量一量", "and test them"), tough: b("有些", "and a few"),
    why: b("它们怎么没冲过去", "So why didn't they"), because: b("因为前面的", "Because the ones"),
    blocked: b("已经把路占满了", "already in the way"), lost: b("没有空地", "With no open ground"),
    hold: b("也长不出来", "You can't grow"), so: b("所以", "So who gets"),
    where: b("还看站在哪里", "It's also about where"), next: m("threedrugs"),
    prevent: m("threedrugs", "别让它一步一步来", "Don't let it go"),
    hiv: m("threedrugs", "艾滋病毒", "HIV"),
  };
}
type Beats = ReturnType<typeof plan>;

const red = mix(C.selfish, C.ink, .21);
const label = { weight: 650, size: 25, halo: false };
const right = 711, half = 422, top = 228;

// The stair is a profile of the bands, not a linear concentration scale.
function profile(c: Pen, x: number, y: number, w: number, h: number, steps: boolean) {
  if (h < .2) return;
  const a = x - w / 2, b = w / 9, edge = new Path2D();
  edge.moveTo(a, y);
  for (let i = 0; i < 9; i++) {
    const j = 4 - Math.abs(i - 4), z = y - (steps ? j / 4 : Number(j > 0)) * h;
    edge.lineTo(a + b * i, z);
    edge.lineTo(a + b * (i + 1), z);
  }
  c.save();
  c.clip(edge);
  const colour = cached("profile", () => plate(720, 142, p => {
    const field = new Path2D("M0 0H720V142H0Z");
    fill(p, field, mix(C.selfish, C.paper, .69));
    bloom(p, 286, 114, 331, 118, C.paper, .58, 23);
    bloom(p, 585, 16, 228, 88, C.selfish, .22, 91);
    for (let i = 0; i < 800; i += 6) line(p, `M${i} 0l-82 142`, wash(red, .16), .8);
    grain(p, field, .17);
  }));
  c.drawImage(colour, a, y - h, w, h);
  c.restore();
  line(c, edge, red, 3.1);
}

function magnifier(c: Pen, t: number, p: Beats, x: number, y: number, w: number) {
  // The magnified cell belongs to the populated edge of the plate.
  const reveal = ease(t, p.jump + .93, .51) * (1 - ease(t, p.steps - 1.43, .35));
  faded(c, reveal, () => {
    const u = x - w * 7 / 18 - 14, v = y + .24 * w;
    const ray = `M366 258L${u} ${v}`;
    line(c, ray, C.paper, 7);
    line(c, ray, blue, 3);
    dot(c, u, v, 10, C.paper);
    dot(c, u, v, 6, blue);
    c.translate(207, 250);
    const glass = oval(0, 0, 177);
    fill(c, glass, mix(C.water, C.card, .52));
    line(c, glass, blue, 3);
    line(c, oval(0, 0, 183), wash(blue, .53), 1.6);
    const change = ease(t, p.change, .52);
    c.translate(0, -32);
    inheritance(c, t, change, 0, 294);
    faded(c, change, () => {
      for (let i = 0; i < 4; i++)
        lock(c, (i - 1.5) * 66, 120, .71, C.energy, i ? 0 : ease(t, p.change + .39, .54));
    });
  });
}

function dishes(c: Pen, t: number, p: Beats) {
  const strong = tr("3,000 倍", "3,000×");
  const start = ease(t, p.dish, 1.7), cliff = ease(t, p.cliff, .86);
  const high = ease(t, p.jump, 1.22), compare = ease(t, p.steps - 1.13, 1.67);
  const w = lerp(837 - start * 115 - high * 214, half, compare);
  const y = lerp(53 + 69 * start + 64 * high, top, compare);
  const cx = lerp(480 + high * 196, 960 - right, compare), h = lerp(67 + 26 * high, 126, compare);
  const growth = .25 * ease(t, p.zero, 1.05) + .75 * ease(t, p.fill, Math.min(1.06, p.line - p.fill));
  const ink = ease(t, Math.max(p.high, p.jump + 1.25), .45), zero = ease(t, p.zero);
  const bands = 1 - ease(t, p.start + .29, 1.37);
  c.save();
  c.translate(cx - w / 2, y);
  c.scale(w / 600, w / 600);
  paintDish(c, growth, 0, bands);
  c.restore();
  profile(c, cx, y - 13, w, cliff * h, false);
  for (const s of [-1, 1]) {
    const x = cx + s * w * 4 / 9;
    say(c, "0", x, y - 38, { ...label, size: 30, alpha: zero });
    const stop = during(t, p.line, p.stop + 1.32, .56);
    line(c, `M${cx + s * w * 7 / 18} ${y}v${w / 2}`, wash(C.energy, stop), 4);
  }
  say(c, tr("最浓", "Strongest dose"), cx, y - 13 - h / 2, { ...label, size: 30, color: red, alpha: cliff * (1 - ink) });
  say(c, strong, cx, Math.max(51, y - h - 40), { ...label, size: 35, color: red, alpha: ink });
  magnifier(c, t, p, cx, y, w);

  const open = ease(t, p.steps, .65);
  if (!open) return;
  const progress = clamp((t - p.first) / Math.max(.5, p.odd - p.first - 1.56));
  const k = .65 * progress + .35 * ease(progress, 0, 1);
  if (t < p.odd) {
    c.save();
    c.translate(right - half / 2, top);
    c.scale(half / 600, half / 600);
    paintDish(c, 1 + clamp(k * 6), LAST * k, 1);
    c.restore();
  }
  profile(c, right, top - 13, half, h * open, true);
  say(c, strong, right, top - h - 40, { ...label, size: 35, color: red, alpha: open });
  for (const s of [-1, 1]) say(c, "0", right + s * half * 4 / 9, top - 38, { ...label, size: 30, alpha: open });
  if (open < 1) faded(c, 1 - open, () => {
    c.beginPath(); c.rect(487, 0, 473, 540); c.clip();
    c.drawImage(ground(), 0, 0, 960, 540);
  });
}

function assay(c: Pen, t: number, p: Beats, x: number, y: number, behind: boolean) {
  const to = behind ? 645 : 829;
  const take = ease(t, p.pick + (behind ? 0 : .23), .41);
  const lift = ease(t, p.pick + (behind ? .24 : .47), p.test - p.pick - .42);
  const drop = ease(t, p.test + (behind ? 0 : .12), .52);
  const grows = behind ? ease(t, p.tough + .08, .74) : 0;
  const ink = behind ? blue : C.machine;
  const title = behind ? tr("后方", "Behind") : tr("前沿", "Front");
  testTube(c, to, 256, 330, { t, colour: mix(C.water, C.membrane, .25 + .65 * grows), level: .65 });
  say(c, title, to, 453, { ...label, size: 26, color: behind ? blue : C.ink });
  if (take > 0) {
    // The second droplet has to clear the lip of the first tube.
    const px = lerp(x, to, behind ? lift : lift ** 1.36);
    const py = y * (1 - lift) ** 2 + 61 * lift ** 2 + drop * 157;
    dot(c, px, py, take * 14 * (1 - drop), C.paper);
    dot(c, px, py, take * 12 * (1 - drop), C.ink);
    dot(c, px, py, take * 10 * (1 - drop), behind ? blue : C.paper);
  }
  const rand = brushRandom(965);
  for (let i = 0; i < 40; i++) {
    const x = to + (rand() - .5) * 53 + 3 * Math.sin(t + i);
    const y = 237 + rand() * 139 + 4 * Math.cos(t * .8 + i);
    const alpha = i ? clamp(2.6 * grows - rand() * 1.6) : drop;
    bacterium(c, x, i ? y : lerp(218, y, ease(t, p.test + .45, 1.2)), 15 + rand() * 4,
      { colour: ink, cut: 0, angle: rand() * 6 + .2 * Math.sin(t + i), alpha, t });
  }
}

function neighbours(c: Pen, t: number, p: Beats) {
  const zoom = ease(t, p.odd, 1.84), replay = ease(t, p.why, 1.6);
  const retreat = ease(t, p.so, Math.min(p.where - p.so, 3.5));
  const test = during(t, p.pick - 1.57, p.why + 1.6, 1.55);
  const distance = lerp(half / 600, 3, zoom) - .56 * test + .27 * replay - 1.12 * retreat;
  const x = lerp(right - half / 2, -120, zoom) - 67 * test - 15 * replay + 119 * retreat;
  const y = lerp(top, -184, zoom) + 84 * test + 16 * replay + 125 * retreat;
  // Replay the moment when the advancing front wraps around the blue patch.
  const lastPoint = Math.max(p.blocked + .55, p.lost - .76);
  const restart = ease(t, p.why + .48, .54);
  const page = through(t, [p.because, 2],
    [p.blocked - .21, 3], [lastPoint, 4], [lastPoint + 1.58, 4], [p.hold + .43, 5], [p.where, LAST]);
  const tint = ease(t, p.front + .52), trace = during(t, p.because, p.hold);
  const cut = lerp(960, 532, test);
  c.save();
  c.beginPath(); c.rect(0, 0, cut, 540); c.clip();
  c.translate(x, y);
  c.scale(distance, distance);
  if (restart < 1) paintDish(c, 2, LAST, 1, tint);
  dissolve(c, restart, q => paintDish(q, 2, page, 1, tint, trace));
  c.restore();

  const word = (name: string, u: number, v: number, color: string, alpha: number) => {
    say(c, name, x + u * distance, y + v * distance, { ...label, size: 27, color, alpha, halo: true });
  };
  const front = tr("前沿", "Front"), rear = tr("后方", "Behind");
  word(front, 251, 149, C.ink, during(t, p.front, p.pick));
  word(rear, 142, 113, blue, during(t, p.front + .77, p.pick));
  faded(c, during(t, p.pick - .66, p.why + .55, .5), () => {
    say(c, tr("同样浓的药", "Same dose"), 737, 48, { ...label, size: 28, alpha: ease(t, p.test + .14, .48) });
    assay(c, t, p, x + 142 * distance, y + 113 * distance, true);
    assay(c, t, p, x + 251 * distance, y + 149 * distance, false);
  });
  say(c, tr("回放", "Replay"), 114, 61, {
    ...label, color: C.ink, halo: true, alpha: during(t, p.why + .48, p.where),
  });
  const free = during(t, p.because + .32, p.so, .56);
  say(c, tr("空地", "Open ground"), 807, 117, { ...label, color: C.paper, alpha: free });
  const recap = during(t, p.so, p.next + .5, .66);
  word(rear, 142, 113, blue, recap);
  word(front, 250 + 21 * retreat, 147, C.ink, recap);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, 960, 540);
  c.lineCap = c.lineJoin = "round";
  if (t < p.odd + 1.11) faded(c, 1 - ease(t, p.odd + .39, .72), () => dishes(c, t, p));
  const reset = ease(t, p.prevent, .58), virus = ease(t, p.hiv, .52);
  if (t >= p.odd && reset < 1) neighbours(c, t, p);
  if (virus < 1) faded(c, reset, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    profile(c, 480, 166, 624, 120, false);
    c.translate(168, 179); c.scale(1.04, 1.04);
    paintDish(c, 1, 0, 0);
  });
  faded(c, virus, () => hiv(c, t, m));
}
