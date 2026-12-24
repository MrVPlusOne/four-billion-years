// One excised length of DNA, then one family of cells wearing the same key.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { testTube } from "../cells";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { rhine, rack } from "./basel-art";
import { family } from "./basel-clone";
import { antibody, bCell } from "./binding";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("basel", zh, en);
  return {
    start: m("basel"), doubt: at("听着太离谱了", "It sounds outrageous"),
    year: at("一九七六年", "In nineteen seventy-six"), place: at("在瑞士", "in Switzerland"),
    compare: at("真去比了", "went and looked"),
    embryo: at("一边，是小鼠", "On one side"), second: at("另一边", "On the other"),
    key: at("钥匙已经拼好了", "already put their key together"),
    find: at("拿这把钥匙", "Take two passages"), far: at("离得老远", "they're far apart"),
    cell: at("到了造抗体的细胞里", "In the antibody-making cell"),
    near: at("两段靠到了近处", "they've moved close together"),
    loop: at("中间那一大截", "and a long stretch"), gone: at("不见了", "is gone"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), next = ease(t, m("clone"), .72);
  if (next < 1) {
    const night = ease(t, p.year, .68);
    if (night < 1) question(c, t, p);
    faded(c, night, () => compare(c, t, p));
  }
  faded(c, next, () => family(c, t, m));
}

function question(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const s = t - p.start, zoom = ease(t, p.doubt, p.year - p.doubt);
  camera(c, 480 + 30 * zoom, 270 + 12 * zoom, 1 + zoom * .14, () => {
    bCell(c, 177, 238, 329, { t: s * .49 });
    c.drawImage(cached("lens", () => plate(W, H, q => {
      for (let i = 0; i < 7; i++) bloom(q, 669, 296, 404, 247, C.water, .53, 30 + i);
    })), 0, 0, W, H);
    dna(c, u => [339 + 840 * u, 256 + 80 * Math.sin(5.8 * u + s * .26)],
      { seq: "ACTTATCGAGCTAGATCT", twist: 1, t: s * .64, strands: [C.inkSoft, C.membrane] });
  });
}

function compare(c: Pen, t: number, p: Plan) {
  const bench = ease(t, p.compare, p.embryo - p.compare + .72);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - bench, () => {
    rhine(c, t);
    say(c, "1976", 74, 94, { size: 62, weight: 680, halo: false, color: C.paper, align: "left" });
    say(c, tr("瑞士 · 巴塞尔", "Basel, Switzerland"), 78, 151, {
      size: 25, weight: 560, halo: false, color: C.paper, align: "left", alpha: ease(t, p.place),
    });
  });
  for (let i = 0; i < 2; i++) {
    const y = i ? 393 : 139;
    const x = lerp(694 + 130 * i, 92, bench) + (i ? 18 : -18) * Math.sin(Math.PI * bench);
    testTube(c, x, lerp(278, y, bench), lerp(316, 160, bench), { t, level: .47 });
    const show = ease(t, i ? p.second : p.embryo, .9);
    faded(c, show, () => {
      say(c, i ? tr("造抗体的细胞", "Antibody-making cell") : tr("小鼠胚胎", "Mouse embryo"),
        i ? 177 : 169, y - (i ? 88 : 72), { size: 24, weight: 620, align: "left" });
      const unfold = ease(t, (i ? p.second : p.embryo) + .52, 1.35);
      c.save();
      c.beginPath();
      c.rect(124, 0, 790 * unfold, H);
      c.clip();
      sample(c, y, !!i, t, p);
      c.restore();
    });
  }
  const label = { size: 25, weight: 660 };
  say(c, tr("比出来的结果", "What they found"), 726, 63,
    { ...label, size: 29, alpha: ease(t, p.find) });
  say(c, tr("离得远", "Far apart"), 548, 227, { ...label, alpha: ease(t, p.far) });
  say(c, tr("靠得近", "Close together"), 763, 303,
    { ...label, alpha: ease(t, p.near) * (1 - ease(t, p.gone, .4)) });
  say(c, tr("中间一截不见了", "Stretch missing"), 763, 303, { ...label, alpha: ease(t, p.gone + .24, .44) });
  faded(c, 1 - ease(t, p.compare, .68), () => rack(c));
  const key = ease(t, p.key, .65);
  antibody(c, 126, 293 - 13 * key, 70, { alpha: key, angle: -.33, t });
}

// Both drawings have the same scale. Twenty-one pitches go into the circle.
// Leave a short stretch between the variable and constant regions after joining.
function sample(c: Pen, y: number, lower: boolean, t: number, p: Plan) {
  const s = (t - p.start) * .32;
  const step = lower ? clamp((t - p.near) / (p.loop - p.near)) : 0;
  const closing = step * step * (3 - 2 * step);
  const lift = lower ? clamp((t - p.loop) / (p.gone - p.loop + .25)) : 0;
  const angle = closing * Math.PI, r = angle ? 147 / angle : 0;
  const half = angle ? r * Math.sin(angle) : 147;
  const left = 529 - half, right = 529 + half;
  const dip = 7 * Math.sin(s);
  const leftEnd = "ACGTAGTCAAAGTTC", middle = "GCGTCAGATCCAGATCGCTAC", rightEnd = "GAATAGCTTCGAACT";
  const ink = [C.inkSoft, C.machine] as const;
  const alpha = lower ? .67 + .33 * ease(t, p.cell, .86) : 1;
  const helix = { twist: 1, t: s, strands: ink, mark: () => ({ covered: 1 }), alpha };

  // Bend the interval at constant arc length, just as in the course's V(D)J drawing.
  const arc = (u: number): [number, number] => {
    if (!angle) return [382 + u * 294, y];
    const a = (2 * u - 1) * angle;
    return [529 + r * Math.sin(a), y - r * (Math.cos(a) - Math.cos(angle))];
  };
  const tail = (side: number, u: number): [number, number] =>
    [529 + side * (half + 210 * u), y + side * (16 + dip) * Math.sin(u * 5.5) * u];
  // Keep the flanks in phase both before and after losing two full turns.
  const phase = 2 * Math.PI * 18 / (10.5 * .78);
  const tight = lower ? ease(t, p.near, .64) : 0;
  if (tight < 1) dna(c, arc, { ...helix, seq: middle, alpha: alpha * (1 - tight) });
  faded(c, .18 * tight * (1 - ease(t, p.loop + .28, .62)), () => {
    c.translate(265 * lift * lift, -81 * Math.sin(lift * 1.86));
    const bend = new Path2D();
    for (let i = 0; i <= 100; i++) bend.lineTo(...arc(i / 100));
    dnaThread(c, bend, 17, { t: s });
  });
  dna(c, u => tail(-1, 1 - u), { ...helix, t: s - phase, seq: leftEnd });
  dna(c, u => tail(1, u), { ...helix, t: s + phase, seq: rightEnd });

  const look = lower ? lerp(p.cell, p.near, .86) : p.find + .23;
  const a = ease(t, look, .57), b = ease(t, lower ? look : look + .5, .57);
  faded(c, a, () => passage(c, left - 126, y, 126, C.membrane));
  faded(c, b, () => passage(c, right + 42, y, 84, C.energy));
  // The short intervening D is part of the reconstructed example.
  faded(c, b, () => passage(c, right, y, 42, C.ok));
  const k = lower ? ease(t, p.loop, .58) : ease(t, p.far, .71);
  drawn(c, `M${left} ${y + 48}v10H${right + 42}v-10`, 360, k, C.inkSoft, 2.5);
}

// Stained stretches, ruled like the parts in vdj.
function passage(c: Pen, x: number, y: number, w: number, tone: string) {
  c.drawImage(cached("passage" + w, () => plate(w + 8, 86, q => {
    const shape = new Path2D();
    shape.roundRect(4, 4, w, 78, 7);
    fill(q, shape, mix(C.paper, tone, .78));
    q.save();
    q.clip(shape);
    bloom(q, w * .72, 44, w * .59, 40, tone, .74, 11);
    bloom(q, w * .29, 3, w * .5, 25, C.paper, .48, 27);
    bloom(q, w, 67, w * .59, 20, C.inkSoft, .25, 26);
    grain(q, shape, .66);
    for (let i = 14; i < w; i += 14) line(q, `M${4 + i} 4v78`, wash(C.inkSoft, .72), i % 42 ? .85 : 2);
    line(q, `M4 43H${4 + w}`, wash(C.paper, .82), 2);
    q.restore();
    line(q, shape, mix(tone, C.ink, .75), 2.3);
  })), x - 4, y - 43, w + 8, 86);
}
