// A listening receiver waits for the final note. Only its faster
// neighbour, which starts over the unfinished line, leaves descendants.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { pond as water } from "../switches/nucleus-pond";
import { bird, low, note } from "./bird-art";
import { tune } from "./bird-practice";
import { cabinet } from "./drawers-art";
import { gold, honey, navy, pine } from "./islands-art";
import { tick } from "./birds-art";
import { profile } from "./islands-circle";

const { PI, sin, cos } = Math;
const brass = mix(C.energy, C.ink, .35), steel = mix(C.machine, C.water, .48);
const jade = mix(C.ok, C.reporterA, .4);

function pad(c: Pen) {
  const leaf = new Path2D("M-160 10C-169-16-89-39-3-36C113-43 193-7 148 18Q127 27 76 33L4-1L39 36C-50 42-153 28-160 10Z");
  fill(c, leaf, jade);
  c.save(); c.clip(leaf);
  bloom(c, -76, -8, 106, 47, pine, .76, 13);
  bloom(c, 71, 22, 124, 39, C.energy, .58, 7);
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16;
    line(c, `M0 0Q${67 * cos(a)} ${24 * sin(a)} ${159 * cos(a)} ${41 * sin(a)}`, wash(honey, .44), .96);
  }
  grain(c, leaf, .72);
  c.restore();
  line(c, leaf, pine, 1.75);
}

export function pond(c: Pen, t: number, m: Moments) {
  const start = m("pick", "还记得那些鸟吗", "Remember the birds");
  const test = m("pick", "考什么", "You only keep");
  const answer = m("pick", "才留得住什么", "what you test for");
  const k = ease(t, test, Math.max(.81, answer - test));
  const talk = ease(t, start + .54) * (1 - ease(t, test));
  const reply = ease(t, answer) * (1 - ease(t, answer + .69));
  water(c, t);
  for (const side of [1, -1]) {
    c.save(); c.translate(480 - 228 * side, 380 + 3.5 * sin(t + side)); c.scale(side, 1);
    for (let i = 0; i < 4; i++) {
      const u = (t * .28 + .25 * i) % 1;
      line(c, oval(0, 0, 145 + 140 * u, 31 + u * 59), wash(C.water, .72 * sin(PI * u)), 1.7);
    }
    c.drawImage(cached("lily", () => plate(340, 90, q => {
      q.translate(170, 45);
      pad(q);
    })), -170, -45, 340, 90);
    bird(c, 0, -113, 322, { t, pitch: side > 0 || k > .65 ? -1 : 0, sing: side > 0 ? talk : reply,
      listen: side < 0 ? k : 0 });
    c.restore();
  }
  faded(c, ease(t, start + .58), () => {
    const x = 406 + 132 * k, y = 181 - 79 * sin(PI * k);
    note(c, x, y, 16, low);
    faded(c, ease(t, answer), () => {
      note(c, 480, 152, 14, navy);
      note(c, 428, 170, 14, navy);
    });
  });
}

const rim = (x: number, y: number, w: number, h: number, r: number) => {
  const path = new Path2D();
  path.roundRect(x, y, w, h, r);
  return path;
};

export function stopwatch(c: Pen, x: number, y: number, run: number) {
  c.save(); c.translate(x, y);
  c.drawImage(cached("stopwatch", () => plate(144, 164, q => {
    q.translate(72, 91);
    watchCase(q);
  })), -72, -91, 144, 164);
  c.rotate(run * 4.71);
  line(c, "M0 12V-43", low, 3.7);
  dot(c, 0, 0, 6, navy);
  c.restore();
}

function watchCase(c: Pen) {
  for (const angle of [0, .71]) {
    c.save(); c.rotate(angle);
    fill(c, "M-7-55V-79H7V-55Z", navy);
    fill(c, rim(-13, -85, 26, 11, 3), brass);
    line(c, rim(-13, -85, 26, 11, 3), C.ink, 1.7);
    c.restore();
  }
  dot(c, 0, 0, 67, navy); dot(c, 0, 0, 65, gold); dot(c, 0, 0, 61, honey);
  const casework = oval(0, 0, 65);
  c.save(); c.clip(casework);
  bloom(c, -57, -37, 47, 62, C.paper, .85, 88);
  bloom(c, 32, 48, 56, 44, brass, .88, 83);
  grain(c, casework, .46); c.restore();
  dot(c, 0, 0, 58, navy); dot(c, 0, 0, 55, C.paper);
  grain(c, oval(0, 0, 55), .14);
  c.save();
  for (let i = 0; i < 60; i++) {
    line(c, i % 5 ? "M0-50V-47" : "M0-51V-40", navy, i % 5 ? .93 : 2.6);
    c.rotate(PI / 30);
  }
  c.restore();
}

const cases = [jade, gold, C.machine];
function cabinetRadio(index: number) {
  const ink = cases[index];
  return plate(190, 150, c => {
    c.translate(95, 143);
    for (const side of [-1, 1]) fill(c, rim(side * 57 - 12, -14, 24, 17, 5), navy);
    const body = rim(-87, -121, 174, 114, 16);
    fill(c, body, mix(ink, C.paper, .49));
    c.save(); c.clip(body);
    bloom(c, -15, -60, 109, 71, ink, .75, 86);
    bloom(c, 53, -3, 95, 57, navy, .54, 35);
    bloom(c, -65, -118, 121, 25, C.paper, .63, 37);
    grain(c, body, .72);
    c.restore(); line(c, body, C.ink, 2.35);
    fill(c, rim(-74, -109, 148, 64, 9), C.paper);
    line(c, rim(-74, -109, 148, 64, 9), navy, 2.3);
    for (let j = -1; j <= 1; j++) line(c, `M-67 ${-69 + j * 11}h134`, wash(navy, .43), 1);
    for (let j = -6; j <= 6; j++) line(c, `M${j * 6 - 1} -34l-3 14`, navy, 2);
    for (const sign of [-1, 1]) {
      dot(c, sign * 60, -27, 10, navy);
      dot(c, sign * 60, -27, 8, steel);
      line(c, `M${sign * 60} -28l${3 * sign} -6`, navy, 1.5);
    }
  });
}

function radio(c: Pen, t: number, x: number, y: number, scale: number, index: number, listen: number, played: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.save(); c.translate(0, -115);
  c.rotate(-1.21 * listen);
  line(c, "M0 0V-42", navy, 12);
  line(c, "M0 0V-42", brass, 7);
  const lamp = "M-22-35Q-21-70 0-70Q21-70 22-35Z";
  fill(c, lamp, cases[index]); line(c, lamp, navy, 2);
  fill(c, oval(0, -64, 19, 12), honey);
  line(c, oval(0, -64, 19, 12), navy, 2.1);
  fill(c, oval(0, -66, 13, 8), C.card);
  const on = listen || (played > 0 && played < 1 ? .6 + .34 * sin(t * 12) : 0);
  faded(c, on, () => line(c, "M-15-83l-7-10M0-87v-13M15-83l7-10", brass, 3.6));
  c.restore();
  c.drawImage(cached("receiver" + index, () => cabinetRadio(index)), -95, -143, 190, 150);
  tune.forEach((pitch, i) => faded(c, ease(played, .19 * i, .24), () =>
    note(c, (i - 2) * 26 - 2, -69 - (i ? pitch : -1) * 11, 7.6, i ? navy : low)));
  c.restore();
}

function desk(c: Pen) {
  c.drawImage(cached("maple", () => plate(960, 540, q => {
    q.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(181);
    bloom(q, 0, 450, 411, 289, C.energy, .22, 53);
    bloom(q, 922, 335, 351, 287, C.machine, .2, 313);
    bloom(q, 555, 24, 351, 173, C.energy, .11, 6);
    for (let i = 0; i < 580; i++) {
      const width = 16 + 281 * rand();
      line(q, `M${rand() * 1130 - 170} ${rand() * 541}q${width * .68} ${rand() * 9} ${width} 0`, wash(brass, rand() * .13), .6);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .26);
  })), 0, 0, 960, 540);
}

export function race(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("pick", zh, en);
  const start = at("下一代的机器", "the next machines"), clock = at("只看谁", "just by who");
  const copy = at("几代以后", "then a few generations");
  const family = ease(t, copy, 1.12);
  const elapsed = clamp((t - clock) / Math.max(.45, copy - clock));
  const interrupt = ease(elapsed, 0, .25);
  const phrase = .49 * ease(t, start, clock - start) + .51 * ease(elapsed, .61, .17);
  desk(c);
  profile(c, 43, 463, 286);
  const speech = new Path2D("M107 202Q136 186 146 153C78 87 154 36 305 36H413C584 36 595 179 426 180H222Q166 209 107 202Z");
  faded(c, 1 - family, () => {
    fill(c, speech, C.paper); line(c, speech, navy, 3);
    for (let j = 0; j < 2; j++) {
      const y = 88 + 41 * j;
      const script = `M178 ${y}q14-28 27 0t28 0q23-35 38-2t31-3q17-25 41 4t34-3q26-30 39 3t46 0`;
      drawn(c, script, 397, ease(phrase, j * .5, .5), navy, 4.5);
    }
    faded(c, ease(t, clock, .34), () => stopwatch(c, 842, 116, Math.min(1, elapsed / .38)));
    radio(c, t, 321, 427, 1.17, 0, 1 - ease(elapsed, .72, .26), ease(elapsed, .78, .22));
    say(c, tr("等你说完", "Waits"), 321, 459, { size: 28, weight: 650, color: pine, alpha: ease(t, start, .39) });
  });
  const x = lerp(654, 542, family);
  radio(c, t, x, 427 - 201 * family, 1.17 - .29 * family, 1, 0, interrupt);
  faded(c, interrupt * (1 - family), () => {
    const answer = new Path2D("M566 173C320 175 268 47 482 42C645 25 723 99 631 150L670 217Z");
    fill(c, answer, honey); line(c, answer, brass, 3);
    for (const [i, n] of tune.entries()) note(c, 434 + 43 * i, 115 - n * 12, 12, navy);
  });
  tick(c, x + 128, 285 - 143 * family, ease(elapsed, .21, .14));
  faded(c, ease(family, .47, .53), () => {
    for (const [i, u] of [310, 542, 774].entries()) {
      const bridge = `M542 234Q542 261 ${u} 266V281`;
      drawn(c, bridge, 280, family, brass, 3);
      radio(c, t, u, 466, 1, 1, 0, ease(t, copy + .67 + .08 * i, .49));
    }
  });
}

function stationery() {
  return plate(540, 108, c => {
    // The first half of the song still lies between the two drawers.
    c.translate(217, 57); c.rotate(-.041);
    for (let i = 0; i < 3; i++) {
      c.rotate(.039);
      const page = new Path2D("M-163-77L144-78L157 45L-171 47Z");
      fill(c, page, mix(C.paper, honey, .17 * (2 - i))); line(c, page, brass, 1.32);
      c.translate(6, -4);
    }
    for (const y of [-12, 0, 12]) line(c, `M-143 ${y}l259 1`, wash(navy, .54), 1.2);
    for (const [i, pitch] of tune.entries()) note(c, -120 + 37 * i, -11 * pitch, 7.2, navy);
    c.translate(183, 19); c.rotate(-.48);
    fill(c, "M-28 0L2-9H115Q127-7 127 0Q127 7 115 9H2Z", navy);
    fill(c, "M-28 0L2-9V9Z", honey);
    line(c, "M-28 0H-12M5-9V9M92-9V9M116-4H80", gold, 2.7);
    dot(c, -12, 0, 2, brass);
    line(c, "M17-5H70", steel, 1.4);
  });
}

export function trays(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("pick", zh, en);
  const start = at("还有时间", "There's still time");
  const hand = at("可以交出去", "What can we hand");
  const keep = at("得自己留着", "And what do we want");
  desk(c);
  c.save(); c.translate(480, 119);
  const left = ease(t, start, 1.1), right = ease(t, start + .23, 1.1);
  cabinet(c, 0, 0, left, right, side => {
    const label = ease(t, side < 0 ? hand : keep, .47);
    faded(c, label, () => {
      c.translate(0, 14 * (1 - label));
      const slip = "M-147 97L149 94L148 170L-146 172Z";
      fill(c, slip, C.paper); line(c, slip, brass, 1.3);
      say(c, side < 0 ? tr("交出去", "Hand over") : tr("自己留着", "Keep for ourselves"), 0, 136,
        { size: 30, weight: 670, halo: false });
    });
  });
  c.drawImage(cached("stationery", stationery), -270, -119, 540, 108);
  c.restore();
}
