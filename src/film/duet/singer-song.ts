// In the archive the same bit of light changes scale, from a lost syllable
// to one window among thousands. Only the incoming note is blue.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { earth } from "../replicators/doubling-art";
import { note } from "./bird-art";
import { gold, straw } from "./singer-art";

const rose = mix(C.selfish, C.paper, .55), amber = mix(C.proton, C.energy, .63);
const sky = mix(C.reporterA, C.water, .55);
const call = [0, 1, -1, 0];
const reply = [0, 1, 0, -1, 0];

export function sung(c: Pen, x: number, y: number, r: number, ink = straw) {
  note(c, x, y, r, ink);
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  fill(c, "M.78 -2.94Q2.32 -2.04 1.73 -1.02Q1.75 -1.81 .84 -1.94Z", ink);
  c.restore();
}

export function firstHalf(c: Pen, t: number, k: number, home: number) {
  const path = new Path2D();
  path.moveTo(486, 191);
  for (let i = 0; i <= k * 440; i++) {
    const s = i / 440;
    path.lineTo(486 + 411 * s, 191 - 52 * Math.sin(4.1 * s) + 8 * Math.sin(s * 13 + t * 1.4));
  }
  // Turn from the Indian Ocean toward Asia at the same word in both cuts.
  faded(c, home, () => earth(c, 728, 337, 117, 67 + t * 1.6, 21));
  line(c, path, wash(gold, .63), 2);
  call.forEach((pitch, i) => {
    const s = .13 + .22 * i;
    const y = 191 - 52 * Math.sin(4.1 * s) - 18 * pitch;
    faded(c, ease(k, s - .08, .16), () => sung(c, 486 + s * 411, y + Math.sin(t * 1.4 + i) * 3, 13));
  });
}

// A pair of light traces. The first four pitches agree. Both voices
// dissolve into shorter and shorter bursts after the missing word.
export function recording(c: Pen, t: number, women: number, laugh: number, lost: number) {
  for (let j = 0; j < 2; j++) {
    const ink = j ? rose : gold;
    const trace = new Path2D();
    const extent = 250 * women + 329 * laugh;
    const base = (x: number) => 224 + 82 * j - 17 * Math.sin(.022 * x - .8 + .3 * j);
    for (let x = 0; x < extent; x += .92) {
      const gap = ease(x, 204, 55) * (1 - ease(x, 315, 45));
      const bursts = x < 306 ? 1 : Math.pow(.5 + .5 * Math.sin(.085 * x + 2 * j), 2) * 3.7;
      const height = (6 + 4 * Math.sin(x / 10 + j)) * bursts * (1 - gap);
      const y = base(x) + height * Math.sin(.63 * x + j + .98 * t);
      if (gap * lost > .32) trace.moveTo(304 + x, y);
      else trace.lineTo(304 + x, y);
    }
    line(c, trace, wash(ink, .18), 6);
    line(c, trace, ink, 1.6);
    call.forEach((pitch, i) => {
      const x = 29 + i * 52;
      faded(c, ease(women, x / 250 - .06, .18), () => sung(c, 304 + x, base(x) - 7 * pitch - 28, 9, ink));
    });
    // The voices leave the score in little, uneven arcs.
    for (let i = 0; i < 4; i++) {
      const x = 641 + i * 65 + 15 * j;
      const k = ease(laugh, .18 + .18 * i, .22);
      const y = base(x - 304) + (j ? 1 : -1) * (78 + 18 * Math.sin(i * 2.1 + j) + 4 * Math.sin(3 * t + i));
      faded(c, k, () => {
        c.save();
        c.translate(x, lerp(base(x - 304), y, k));
        c.rotate(.49 * Math.sin(i * 2 + j * 3));
        sung(c, 0, 0, 11 - i, ink);
        line(c, "M-10 -20l-7 -6M-6 -25l-4 -9M-14 -14l-8 -1", ink, 1.6);
        c.restore();
      });
    }
  }
}

// A grease-pencil label on the tape. Only the very last word is lost.
export function tape(c: Pen, t: number, lost: number) {
  const body = new Path2D();
  body.roundRect(357, 66, 544, 229, 23);
  fill(c, body, mix(C.machine, C.ink, .49)); line(c, body, straw, 3);
  const slip = new Path2D("M372 81L882 78L885 166L371 170Z");
  fill(c, slip, mix(C.paper, gold, .29)); grain(c, slip, .35);
  line(c, "M387 151L869 148", wash(C.proton, .46), 1.5);
  c.save(); c.translate(425, 118); c.transform(1, -.012, -.11, 1, 0, 0);
  const text = tr("我给月亮牵小", "I bring the moon a bowl of");
  const width = say(c, text, 0, 0, { size: lang() === "zh" ? 41 : 31, weight: 580, serif: true, halo: false, align: "left" });
  const x = width + 35;
  const rand = brushRandom(45);
  for (let i = 0; i < 39; i++) {
    const u = x + rand() * 39 - 21, v = rand() * 9 - 4;
    line(c, `M${u} ${v + 13}l${rand() * 6} -28`, wash(C.ink, .21 + rand() * .5), 3.5);
  }
  faded(c, lost, () => line(c, `M${x - 30} 24q24 -5 61 0`, C.selfish, 4));
  c.restore();
  for (const x of [402, 857]) dot(c, x, 257, 5, straw);
  for (const x of [497, 751]) {
    dot(c, x, 230, 46, C.ink); dot(c, x, 230, 34, gold);
    c.save(); c.translate(x, 230); c.rotate(t * .72);
    for (let j = 0; j < 6; j++) {
      dot(c, 21, 0, 6, C.ink);
      c.rotate(Math.PI / 3);
    }
    dot(c, 0, 0, 9, C.ink); c.restore();
  }
  line(c, "M493 272H753", C.ink, 5);
  line(c, "M569 228H675", C.ink, 26);
  line(c, "M574 222H670", amber, 2.3);
}

const towers = [[404, 3], [517, 5], [629, 6], [741, 4], [854, 5]];
const quay = 406;
const words = () => [tr("狗", "stew"), tr("手", "blue"), tr("酒", "dew"), tr("舟", "clue"), tr("牛", "glue")];

export function variants(c: Pen, spread: number) {
  towers.forEach(([x], i) => {
    const k = ease(spread, i * .079, .65);
    faded(c, k, () => say(c, words()[i], lerp(629, x, k), 312 - 85 * Math.sin(k * Math.PI),
      { size: 37, weight: 660, color: straw, halo: false, serif: true }));
  });
}

function spires(c: Pen) {
  const rand = brushRandom(312);
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 36; i++) {
      const x = 303 + 17 * i + 10 * rand();
      const h = (60 + 194 * Math.sin(i * .086) * rand()) * (1 - .19 * row);
      const y = quay - h;
      const d = `M${x} ${quay}v${-h}h5v-11l7 -10l7 10v11h6V${quay}Z`;
      fill(c, d, mix(C.ink, amber, .18 - row * .12));
      line(c, d, wash(gold, .29), .89);
      if (i % 2) line(c, `M${x + 12} ${y - 20}v${-rand() * 50}`, amber, .8);
      for (let k = 0; k < h / 12; k++) {
        for (let w = 0; w < 3; w++) {
          if (rand() < .3) continue;
          line(c, `M${x + 5 + w * 6} ${y + 12 * k}v4`, wash(gold, .16 + rand() * .49), 2);
        }
      }
    }
  }
  bloom(c, 612, 380, 246, 27, amber, .21, 58);
  // Reflections break up beneath the quay.
  for (let i = 0; i < 290; i++) {
    const x = 339 + rand() * 546, y = 411 + rand() ** 2 * 46;
    const opacity = (.05 + .27 * rand()) * (1 - (y - 411) / 46);
    line(c, `M${x} ${y}h${4 + rand() * 16}`, wash(i % 3 ? gold : rose, opacity), .7 + rand() * 1.73);
  }
}

function tower(c: Pen, i: number, height: number, picked: number) {
  const [x, n] = towers[i], y = quay - height;
  const house = new Path2D(`M${x - 50} ${quay}V${y}h14v-10h72v10h14V${quay}Z`);
  fill(c, house, mix(C.ink, amber, .08 + picked * .28));
  line(c, house, mix(amber, gold, .35 + .65 * picked), 2.7);
  line(c, `M${x - 38} ${y - 10}h76M${x - 49} ${y}h98`, gold, 1.9);
  for (let j = 0; j < n - 2; j++) {
    const v = quay - 36 * (j + 1);
    faded(c, ease(v - y, 32, 32), () => {
      for (const dx of [-30, 0, 30]) line(c, `M${x + dx} ${v + 4}v14`, gold, 7);
    });
  }
  faded(c, ease(height, 20, 40), () => {
    say(c, words()[i], x, y + 29, { size: 32, weight: 660, color: straw, halo: false, serif: true });
  });
}

export function city(c: Pen, grow: number, first: number, second: number, guess: number) {
  const skyline = cached("spires", () => plate(650, 418, q => {
    q.translate(-287, -50);
    spires(q);
    const all = new Path2D();
    all.rect(287, 50, 650, 418);
    q.globalCompositeOperation = "source-atop";
    grain(q, all, .29);
  }));
  faded(c, grow, () => {
    c.drawImage(skyline, 287, quay - 356 * grow, 650, 418 * grow);
    line(c, "M302 406Q603 416 928 406", gold, 1.55);
  });
  const left = 1, right = 4;
  towers.forEach(([x, n], i) => {
    const rise = ease(grow, Math.abs(x - 629) * .0015, .54);
    if (!rise) return;
    const selected = i === left ? first * (1 - .68 * second) : i === right ? second : 0;
    tower(c, i, n * 36 * rise, selected);
  });
  // Leave each prediction in its place when the next is tried.
  for (const i of [left, right]) {
    const [x, n] = towers[i], y = quay - n * 36 - 63;
    const picked = i === left ? first : second;
    const k = i === left ? ease(guess, 0, .24) : ease(guess, .42, .28);
    faded(c, picked, () => {
      line(c, `M${x} ${y + 22}V${y + 46}`, gold, 2);
      faded(c, 1 - k, () => sung(c, x, y, 18, wash(straw, .44)));
      faded(c, ease(k, 0, .17), () => {
        const trace = new Path2D();
        const height = (s: number) => lerp(244, y, s) - 76 * Math.sin(s * Math.PI);
        for (let j = 0; j <= 60; j++) {
          const s = j / 60;
          trace.lineTo(lerp(338, x, s), height(s));
        }
        line(c, trace, wash(amber, .49), 12);
        line(c, trace, gold, 2.6);
        sung(c, lerp(338, x, k), height(k), 18, i === left ? mix(straw, gold, second) : straw);
      });
    });
  }
}

export function stranger(c: Pen, from: number, arrival: number) {
  const x = 900 - 420 * arrival, y = 87 + 87 * arrival ** 2;
  faded(c, from, () => {
    const trail = `M958 77Q${x} 77 ${x} ${y}`;
    line(c, trail, wash(sky, .46), 1.5);
    dot(c, x, y, 4 + 2 * arrival, C.water);
    faded(c, arrival, () => {
      // Two flags distinguish the stranger even without its colour.
      note(c, x, y, 24, sky);
      c.save();
      c.translate(x, y);
      for (let j = 0; j < 2; j++) {
        fill(c, "M20 -71Q57 -53 47 -27Q44 -43 20 -49Z", sky);
        c.translate(0, 25);
      }
      c.restore();
    });
  });
}

// Only the sung ending draws notes, then the entire line departs together.
export function continuation(c: Pen, x: number, y: number, play: number, flight: number) {
  const start = lerp(x + 126, 757, flight), gap = lerp(64, 14, flight);
  const level = lerp(y, 128, flight), r = lerp(14, 3, flight);
  const trace = new Path2D();
  trace.moveTo(lerp(x, 705, flight), level);
  trace.quadraticCurveTo(start - gap * .9, level - .41 * gap, start, level);
  const score = reply.map((pitch, i) => {
    const u = start + gap * i, w = level - 29 * pitch * (1 - flight);
    if (i) {
      const last = level - 29 * reply[i - 1] * (1 - flight);
      trace.bezierCurveTo(u - .62 * gap, last, u - .38 * gap, w, u, w);
    }
    return { u, w };
  });
  drawn(c, trace, 426, ease(play, 0, .87), wash(gold, .72), 2.1 - flight);
  score.forEach(({ u, w }, i) => {
    const k = ease(play, i * .18, .19);
    faded(c, k, () => sung(c, u, w, r, mix(gold, straw, k)));
  });
}
