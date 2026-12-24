import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { dna, dnaThread, letter } from "../molecules";
import { blue, catPaw, source } from "./paw-bud";

// The Hw substitution as published, in the orientation of Lettice et al.
// (2008). Only this one column changes in the magnified view.
export function letters(c: Pen, t: number, x: number, y: number, pitch: number, change: number) {
  const k = change < .5 ? "A" : "G";
  const width = pitch * 6.5;
  c.fillStyle = C.paper;
  c.fillRect(x - width, y - 1.2 * pitch, 2 * width, 2.4 * pitch);
  dna(c, [[x - width, y], [x + width, y]], {
    seq: "AGACAC" + k + "GAAATG", t,
    mark: i => i === 6 ? { highlight: 1, missing: Math.sin(Math.PI * change) ** 6 }
      : { missing: .29 },
  });
  ring(c, x, y, pitch * .73, pitch * 1.57, 1);
}

function moments(m: Moments) {
  const f = (zh: string, en: string) => m("faraway", zh, en);
  return {
    begin: m("faraway"), gene: f("它不在造信号的那个基因上", "It isn't in the gene"),
    control: f("它在这个基因的开关上", "It's in the gene's switch"),
    apart: f("而开关", "And the switch"), distance: f("一百万个字母", "million letters"),
    rod: f("DNA 不是一根直棍", "DNA isn't a straight rod"), bend: f("它会弯", "It bends"),
    contact: f("两头就碰到了一起", "the two ends touch"),
    walk: f("沿着线走", "If you walked along the thread"),
    close: f("可弯过来一碰", "Bend it over"), there: f("就到了", "and you're there"),
    change: f("换了一个字母", "With that one letter changed"),
    thumb: f("拇指这边的细胞", "cells on the thumb side"),
    press: f("也按得动这个开关了", "could press the switch too"),
  };
}

// As in paw-switch.ts, rotate equal-length segments, progressively more
// towards each end, then level out again under the switch and gene.
// The route is unchanged in length even when the two marks touch.
function loop(k: number, t: number) {
  const points = [[0, 0]];
  let x = 0, y = 0;
  for (let i = 0; i < 144; i++) {
    const u = (i + .5) / 144;
    const a = k * 2.82 * Math.min(u / .79, (1 - u) / .21) +
      (1 - k) * .14 * Math.sin(2 * Math.PI * u) * Math.cos(t * .63);
    x += Math.cos(a) * 2;
    y += Math.sin(a) * 2;
    points.push([x, y]);
  }
  const path = new Path2D();
  for (let i = 0; i <= 288; i++) {
    const [a, b] = points[Math.abs(i - 144)];
    path.lineTo(i < 144 ? -a : a, b - y);
  }
  return { path, x };
}

function locus(c: Pen, gene: boolean, on: number) {
  const tile = (lit: boolean) => cached(gene ? lit ? "on" : "off" : "switch", () => plate(156, 52, q => {
    const d = new Path2D();
    if (gene) d.addPath(new Path2D("M5 5H126L151 26L126 47H5Z"));
    else d.roundRect(5, 5, 123, 42, 9);
    const ink = gene ? lit ? mix(C.reporterA, C.membrane, .29) : C.inkSoft : mix(C.ok, C.membrane, .5);
    fill(q, d, ink);
    q.save(); q.clip(d);
    bloom(q, 39, 40, 70, 34, C.paper, .25, 42);
    bloom(q, 126, 3, 49, 32, lit ? C.card : C.ink, .24, 59);
    for (let x = 15; x < 124; x += 9) line(q, `M${x} 10V42`, wash(C.card, .53), 2.4);
    grain(q, d, .77);
    q.restore();
    line(q, d, C.ink, 1.65);
  }));
  c.drawImage(tile(false), 0, 0, 156, 52);
  if (gene) faded(c, on, () => c.drawImage(tile(true), 0, 0, 156, 52));
}

export function thread(c: Pen, t: number, m: Moments) {
  const p = moments(m);
  const far = ease(t, p.gene, 1.46);
  const focus = ease(t, p.control, .84);
  const wide = ease(t, p.apart, 1.55);
  const bend = ease(t, p.bend, p.contact - p.bend + .09);
  const back = ease(t, p.change, 1.89);
  const press = ease(t, p.press, .64);
  const light = ease(t, p.contact, .48) * (1 - back) + ease(press, .84, .16);
  // Follow the stretched thread between the two landmarks. The paper
  // scale stays put while the bases pass under it.
  const near = during(t, p.distance, p.bend, 1.02);
  const travel = clamp((t - p.distance - .64) / (p.rod - p.distance + .3));
  const scroll = .5 - .5 * Math.cos(Math.PI * travel);
  const { path, x } = loop(bend - .19 * back * (1 - press), t);
  const cx = 480 + 233 * back, cy = 253 + 111 * bend - 31 * back;
  const zoom = 1 + .46 * (1 - wide) + .42 * bend - .4 * back;
  const shift = 166 * (1 - wide);
  // At contact the last two links dive behind the coloured marks.
  const left = -x - 30 + shift - near * scroll * 1944;
  const right = x + 41 - shift + near * (1 - scroll) * 1944;
  const sw = cx + zoom * left, gene = cx + zoom * right;
  faded(c, far, () => {
    c.translate(cx, cy);
    c.scale(zoom, zoom);
    const tails = new Path2D(`M-930 38 Q-530 -32 ${-x - 130} 0 H${-x}M${x} 0h130Q530 -35 930 50`);
    faded(c, 1 - near, () => {
      dnaThread(c, tails, 14, { t });
      dnaThread(c, path, 14, { t });
    });
    faded(c, near, () => {
      dna(c, [[left - 468, 0], [right + 468, 0]], {
        seq: "AGGTCAACAGTCTCTGACTGCAAATCGT".repeat(4), t, twist: .58,
      });
    });
    const walk = clamp((t - p.walk) / (p.close - p.walk - .25));
    faded(c, during(t, p.walk, p.close + .39), () => {
      drawn(c, path, 576, walk, C.energy, 9);
    });
    const meet = during(t, p.contact, p.walk, .55) + during(t, p.close, p.change, .48)
      + ease(press, .88, .12);
    faded(c, meet, () => bloom(c, 0, 0, 77, 46, C.energy, .55, 35));
    faded(c, focus, () => {
      c.translate(left - 66, -26);
      locus(c, false, 0);
      letter(c, 67, 25, 34, { base: "G", highlight: 1 });
    });
    c.save();
    c.translate(right - 78, -26);
    locus(c, true, light);
    c.restore();
    faded(c, meet, () => {
      line(c, "M0 -21V21", C.card, 7);
      line(c, "M0 -21V21", C.energy, 4);
      dot(c, 0, 0, 6.25, C.energy);
    });
    // Trace the much shorter contact across the junction on the repeat.
    const across = ease(t, p.close, p.there - p.close);
    faded(c, during(t, p.close, p.change), () => {
      dot(c, lerp(left, right, across), 0, 7.6, C.ink);
      dot(c, lerp(left, right, across), 0, 6.4, C.energy);
    });
  });
  // Keep the changed base in view as the whole patch resolves into a switch.
  faded(c, 1 - focus, () => {
    const x = lerp(480, sw, far), pitch = 55 - 25 * far - 3 * focus;
    letters(c, t, x, cy, pitch, 1);
  });
  const lineY = cy + 58 * zoom + near * 36;
  const style = { size: 30 - back * 4, weight: 650, halo: false };
  say(c, tr("基因", "Gene"), gene, lineY, { ...style, alpha: far * (1 - ease(near * (1 - scroll), 0, .03)), color: mix(C.ink, blue, light) });
  say(c, tr("开关", "Switch"), sw, lineY, { ...style, alpha: focus * (1 - ease(near * scroll, 0, .03)), color: blue });
  faded(c, during(t, p.distance, p.bend, .51), () => {
    line(c, "M162 183V157H809V183", C.inkSoft, 2);
    say(c, tr("100 万个字母", "1,000,000 letters"), 480, 110, { size: 46, weight: 700, halo: false });
  });
  faded(c, back, () => {
    // Return to the same two patches. Keep the close-up of the DNA on
    // clear paper beside the paddle, out of the tissue.
    const fade = c.createLinearGradient(467, 0, 535, 0);
    fade.addColorStop(0, C.paper); fade.addColorStop(1, wash(C.paper, 0));
    c.fillStyle = fade; c.fillRect(0, 0, 535, 540);
    c.translate(-75, 182);
    c.scale(.66, .66);
    catPaw(c, t);
    source(c, t, 1, 1, t - p.begin);
    source(c, t, -1, ease(t, p.press, .55), t - p.press);
  });
  faded(c, ease(t, p.thumb, .54), () => {
    line(c, "M66 384V290L117 193", blue, 1.7);
    say(c, tr("拇指侧", "Thumb side"), 122, 165, { size: 25, weight: 620, color: blue });
  });
}
