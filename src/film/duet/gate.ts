// A traveller and the last few notes still in his head.
import "./questions.css";
import { tr } from "../../i18n";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { chamber, figure, night, oval, seated, seats, straw, table, traveller } from "./gate-art";

function moments(m: Moments) {
  const at = (zh: string, en: string) => m("transporter", zh, en);
  const survey = at("二〇二〇年", "In twenty twenty");
  const panel = at("去问了一大批哲学家", "a large number of philosophers");
  const ask = at("走出来的，还是你吗", "Is the one who steps out");
  return {
    start: m("transporter"), machine: at("有一台机器", "There's a machine"),
    scan: at("把你从头到脚", "scans you"), other: at("在火星上", "and builds"),
    mars: at("在火星上", "on Mars"), matter: at("用新的材料", "out of new material"),
    memory: at("他记得", "That one remembers"), thought: at("连你刚才", "right down to"),
    here: at("这一头的你", "And at the same moment"), gone: at("同时就消失了", "the you at this end"),
    step: at("你愿意走进去吗", "Would you step in"), survey, panel,
    // The year has to clear the space the cards are about to occupy.
    cards: Math.max(survey + 3, lerp(panel, ask, .48)),
  };
}
type When = ReturnType<typeof moments>;

function light(c: Pen, k: number) {
  const hoop = new Path2D();
  hoop.arc(0, 236, 186, .95, Math.PI - .95, true);
  line(c, hoop, wash(C.energy, .33 * k), 14);
  line(c, hoop, mix(C.machine, straw, k), 7);
  line(c, hoop, wash(C.paper, k), 3.7);
  line(c, oval(0, 409, 153, 23), wash(straw, k), 2.6);
}

// Material comes from all around the receiving chamber. No grains cross
// between worlds. Each settles at a fixed point inside the traced outline.
const grains = (() => {
  const p = document.createElement("canvas").getContext("2d")!, rand = brushRandom(121);
  const points = [];
  for (let y = 0; y < 306; y += 2.8) for (let x = -45; x < 46; x += 2.8) {
    const u = x + rand() * 2.8, v = y + rand() * 2.8;
    if (p.isPointInPath(figure, u, v)) points.push({ x: u, y: v, dx: 234 * rand() - 117, dy: 124 * rand() - 70, r: 1.35 + rand() * 1.14, delay: rand() });
  }
  return points;
})();

function passenger(c: Pen, k: number, arriving: boolean) {
  if (k === 0) return;
  c.save();
  c.translate(0, 109);
  fill(c, oval(0, 304, 44, 5), wash(C.ink, .78 * Math.min(1, k * 3)));
  const edge = 307 * (arriving ? 1 - k : k);
  c.save();
  if (k < 1) {
    const end = arriving ? 315 : -4;
    const fringe = new Path2D(`M-55 ${end}`);
    for (let x = -55; x <= 55; x += 2) fringe.lineTo(x, edge + 2.8 * Math.sin(x * 1.8) + 3 * Math.sin(x * .4));
    fringe.lineTo(55, end);
    c.clip(fringe);
    line(c, `M-49 ${edge}h98`, straw, 8);
  }
  c.drawImage(traveller(), -55, -2, 110, 310);
  c.restore();
  if (k < 1) for (const g of grains) {
    const flight = arriving ? (edge - g.y - g.delay * 25) / 94 : (g.y - edge - g.delay * 25) / 94;
    if (flight < -.48 || flight > 1) continue;
    const u = clamp(flight);
    const a = clamp(1 + 2.1 * flight) * clamp(arriving ? 12 * k : 5 * (1 - k));
    const ink = g.r > 2.05 ? night : g.dy > 0 ? straw : C.paper;
    dot(c, g.x + g.dx * u ** 1.5, g.y + g.dy * u ** 2, g.r * .86 * (1 - u ** 1.6) * a, ink);
  }
  c.restore();
}

function scanner(c: Pen, t: number, w: When) {
  const u = clamp((t - w.scan) / (w.other - w.scan));
  const y = lerp(92, 427, u * .74 + ease(u, 0, 1) * .26);
  faded(c, during(u, 0, 1, .13), () => {
    c.save();
    c.translate(0, y);
    line(c, oval(0, -3.4, 80, 9), wash(straw, .87), 2);
    line(c, "M-81 0H81", wash(C.energy, .58), 8);
    line(c, "M-81 0H81", C.paper, 3.5);
    c.restore();
    for (const g of grains) {
      const d = y - g.y - 109;
      if (d >= 0 && d < 45) dot(c, g.x, g.y + 109, g.r * (1 - d / 45), straw);
    }
  });
}

// A trace of the duet. The same little catch in the line on either side.
function tune(c: Pen, t: number, at: number, until: number) {
  faded(c, during(t, at, until, .52), () => {
    c.save();
    c.translate(19, 145 + 2 * Math.sin((t - at) * 2));
    const path = "M0 0C33 -6 18 -38 47 -33S80 -9 98 -29";
    const k = ease(t, at, .97);
    drawn(c, path, 126, k, straw, 5);
    drawn(c, path, 126, k, C.ink, 1.6);
    for (const [x, y, delay] of [[29, -25, .25], [53, -31, .46], [86, -22, .7]]) {
      faded(c, ease(t, at + delay, .35), () => {
        line(c, `M${x + 4} ${y}v-17`, C.ink, 2.6);
        fill(c, oval(x, y, 6, 4.4), C.ink);
      });
    }
    c.restore();
  });
}

function delegate(c: Pen, i: number, raised: number, t: number) {
  const hair = [1, 3, 0, 2, 0, 1, 3, 2, 1, 0, 3][i];
  const coat = mix(night, C.machine, .1 + .13 * (i * 7 % 4));
  c.save();
  c.scale(1, 1 + .06 * Math.cos(i * 3.79));
  // The elbow swings out first. The cuff follows it up to eye level.
  const ex = 45 + 8 * Math.sin(raised * Math.PI) + 2 * Math.cos(i * 2);
  const ey = lerp(31, -9 + 5 * Math.sin(i * 4.1), raised);
  const wx = 41 - 5 * raised + 5 * Math.cos(raised * 2 + 3 * i), wy = ey - 39;
  const sleeve = `M19 20Q29 22 ${ex} ${ey}L${wx} ${wy}`;
  line(c, sleeve, C.ink, 18);
  line(c, sleeve, coat, 15);
  line(c, `M${ex - 6} ${ey + 1}L${ex + 3} ${ey - 3}M${ex} ${ey + 2}l5 -2`, wash(C.ink, .62), 1.1);
  line(c, `M${ex - 6} ${ey - 3}L${wx - 6} ${wy + 1}`, wash(straw, .45), 1.5);
  c.save();
  c.translate(wx, wy);
  const angle = Math.atan2(wx - ex, ey - wy);
  c.rotate(angle);
  line(c, "M-7 3H7", wash(C.water, .59), 2.6);
  c.translate(0, -3);
  c.rotate((raised * .62 - 1) * angle + .14 * Math.sin(3.8 * i) + .023 * Math.sin(t * 2 + i));
  const card = new Path2D("M-14 1V-36H14V1Z");
  fill(c, card, C.paper);
  line(c, card, C.ink, 1.4);
  line(c, "M-11 -33H11V-2H-11Z", mix(C.energy, C.machine, .63), .95);
  fill(c, "M-6 3L-6 -6Q-2 -9 -2 -5L-2 -3L3 -4L6 -2L5 4Z", C.ink);
  c.restore();
  c.drawImage(seated(i, coat), -40, -12, 80, 152);
  c.save();
  c.translate(0, -18);
  c.rotate(.13 * Math.sin(i * 43) + .033 * Math.sin(t + i));
  fill(c, oval(0, 0, 13.5, 18.5), C.ink);
  if (hair === 1) fill(c, oval(-5, -16, 10, 9), C.ink);
  if (hair === 2) fill(c, "M-13 -7Q-14 20-19 29Q-8 36 17 26L13 -7Z", C.ink);
  if (hair === 3) for (let j = 0; j < 11; j++) dot(c, 12 * Math.cos(j * .55), 12 * Math.sin(j * .55) - 6, 5, C.ink);
  line(c, "M-13 -6Q-10 -21 4 -18", wash(straw, .75), 1.6);
  if (i === 4 || i === 9) fill(c, "M-13 -1C-18 -25 16 -26 13 0L9 11Q0 7 -8 11Z", mix(C.paper, C.machine, .61));
  c.restore();
  c.restore();
}

function philosophers(c: Pen, t: number, w: When) {
  const enter = ease(t, w.panel, 1.45);
  if (!enter) return;
  c.save();
  c.translate(0, (1 - enter) * 196);
  c.drawImage(table(), 0, 380, 960, 180);
  seats.forEach(({ x, y }, i) => {
    c.save();
    c.translate(x, y + 6 * Math.sin(i * 4));
    const lift = ease(t, w.cards + .084 * (i * 7 % 11), .84);
    delegate(c, i, lift, t);
    c.restore();
  });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  c.canvas.classList.add("duet-question");
  const w = moments(m);
  const split = ease(t, w.other - .56, 1.78), hall = ease(t, w.survey - .4, 1.72);
  const edge = 960 - 480 * (split + hall);
  const lit = .87 + .13 * Math.sin(t * 2);
  c.fillStyle = night; c.fillRect(0, 0, 960, 540);
  const transfer = ease(t, w.here, Math.max(1.18, w.step - w.here - .22));
  if (edge < 960) {
    c.save();
    const x = 480 + edge / 2, scale = 1 - .27 * hall;
    c.translate(x, 0);
    c.scale(scale, scale);
    c.drawImage(chamber(true), -660, 0, 1320, 740);
    light(c, lit);
    // The scan projects the remembered outline first. Material appears
    // only as the matching line on Earth disappears.
    faded(c, ease(t, w.matter, 1.14) * (1 - transfer), () => {
      c.translate(0, 109);
      line(c, figure, wash(straw, .92), 3);
      c.clip(figure);
      for (let y = 2; y < 306; y += 10) line(c, `M-50 ${y}h100`, wash(straw, .63), 2);
    });
    passenger(c, transfer, true);
    tune(c, t, w.memory + .22, w.here + .6);
    c.restore();
    say(c, tr("火星", "Mars"), x, scale * 462,
      { size: 26, weight: 600, halo: false, color: C.paper, alpha: during(t, w.mars, w.survey + .4) });
    const year = during(t, w.survey + .2, w.panel + .22, .32);
    say(c, "2020", 480, 358, { size: 35, weight: 600, halo: false, color: C.paper, alpha: year });
  }
  if (edge > 0) {
    c.save();
    c.beginPath(); c.rect(0, 0, edge, 540); c.clip();
    c.translate(480 - 240 * split - 456 * hall, 0);
    const close = 1 - ease(t, w.start + .16, w.scan - w.start);
    c.translate(0, -23 * close);
    c.scale(1 + .108 * close, 1 + .108 * close);
    c.drawImage(chamber(false), -660, 0, 1320, 540);
    for (let i = 0; i < 18; i++) {
      const x = 55 * Math.sin(i * 7.4) + 5 * Math.sin(t * .74 + i);
      const y = 302 + i * 2.8;
      const width = 8 + 6 * Math.sin(t * 1.7 + i * 2.3);
      line(c, `M${x} ${y}h${width}`, wash(C.water, .53), 1.3);
    }
    light(c, lit * ease(t, w.machine, .77) * (1 - .55 * ease(t, w.gone, 1.24)));
    passenger(c, 1 - transfer, false);
    scanner(c, t, w);
    tune(c, t, w.start + .06, w.machine + .43);
    tune(c, t, w.thought, w.here + .6);
    say(c, tr("地球", "Earth"), 0, 462, { size: 26, weight: 600, halo: false, color: C.paper, alpha: during(t, w.mars, w.survey + .4) });
    c.restore();
  }
  if (edge > 0 && edge < 960) {
    line(c, `M${edge} 0V540`, C.ink, 9);
    line(c, `M${edge - 3} 0V540`, wash(C.water, .42), 1);
  }
  philosophers(c, t, w);
  faded(c, ease(t, w.panel + .18, .48), () => {
    fill(c, "M270 11H690V55H270Z", wash(night, .88));
    say(c, tr("哲学家问卷，2020", "Survey of philosophers, 2020"), 480, 33,
      { size: 25, weight: 610, halo: false, color: C.paper });
  });
}
