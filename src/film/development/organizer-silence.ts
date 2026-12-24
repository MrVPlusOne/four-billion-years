// Magnified cut face. The inward side of the ectoderm faces the organizer.
// Receptors, the five cells in range and the longer neural cells follow sims/organizer.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { edge, rim, stain, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { amber, brain, cream, larva, lipCell } from "./organizer-art";

function timing(m: Moments) {
  const s = (zh: string, en: string) => m("silence", zh, en);
  return {
    spread: s("到处都漂着", "there's a signal"),
    say: s("在说", "saying, become skin"),
    skin: s("长成皮肤", "become skin"),
    release: s("组织者放出来的", "What the organizer gives off"),
    protein: s("另一种蛋白质", "another protein"),
    catch: s("专门抓住", "grabs hold"),
    ripple: s("它周围", "And around it"),
    quiet: s("一下子安静了", "everything goes quiet"),
    unheard: s("听不见那句话的细胞", "The cells that can't hear"),
    nerve: s("就长成了神经组织", "turn into nerve tissue"),
    future: s("有的后来", "and some of it"),
    brain: s("脑子", "the brain"),
    trick: s("所以，这一招", "So this trick"),
    stop: s("是把别人的命令", "It was stopping"),
    end: m.end("silence"),
  };
}
type Timing = ReturnType<typeof timing>;

/** The same green signal can come back between the digits. r is its outer radius. */
export function messenger(c: Pen, x: number, y: number, r: number) {
  const pair = cached("green messenger", () => plate(60, 60, p => {
    const body = new Path2D("M6 36Q0 31 5 21Q6 10 17 11C22 1 36 3 40 10Q55 10 54 26C62 35 53 48 46 48Q41 59 30 54Q15 56 13 45Q5 45 6 36Z");
    fill(p, body, mix(C.ok, C.paper, .08));
    p.save();
    p.clip(body);
    bloom(p, 16, 18, 16, 12, C.paper, .41, 11);
    bloom(p, 37, 48, 24, 11, C.ink, .29, 6);
    grain(p, body, .73);
    p.restore();
    line(p, body, edge(C.ok), 3);
    line(p, "M12 25Q18 15 25 21M36 42Q49 42 48 30", mix(C.paper, C.ok, .31), 2.6);
  }));
  c.drawImage(pair, x - r, y - r, 2 * r, 2 * r);
}

// A recess in the fixed arch and two hinged lobes close around the signal.
// The opening always faces in the direction of travel.
function clasp(c: Pen, x: number, y: number, r: number, angle: number, shut: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r / 16, r / 16);
  const root = "M-21 -10Q-29 -22 -17 -27Q-12 -37 -3 -33Q5 -41 14 -31Q29 -29 23 -14L17 -7Q4 -23 -13 -10Z";
  fill(c, root, C.machine);
  c.save();
  c.clip(new Path2D(root));
  c.translate(0, -21);
  stain(c, 30, 21);
  c.restore();
  line(c, root, C.ink, 1.75);
  line(c, "M-14 -24Q-3 -31 7 -26", C.water, 1.8);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(18, -12);
    c.rotate(lerp(-.68, .02, shut));
    const wing = "M-3 -4Q7 -10 11 2Q18 7 10 16Q11 27 -7 34C-15 37 -18 27 -11 25Q1 18 -3 6Q-7 1 -3 -4Z";
    fill(c, wing, mix(C.machine, C.water, .25));
    c.save();
    c.clip(new Path2D(wing));
    c.translate(0, 13);
    stain(c, 18, 27);
    c.restore();
    line(c, wing, C.ink, 1.8);
    line(c, "M1 -1Q9 1 6 8M2 20Q1 24 -5 26", C.water, 1.6);
    c.restore();
  }
  c.restore();
}

const pitch = 90, middle = (i: number) => 480 + pitch * i;
const basal = (i: number) => 414 + i * i * 2.2 + 6 * Math.sin(i * 2.2);

function tissue(c: Pen, t: number, w: Timing, i: number, later: number) {
  const x = middle(i), d = Math.abs(i);
  const drift = Math.sin(t * 1.4 + i * 1.3);
  // Only the flanks hear the skin signal. Over the middle five cells
  // the free signals in shoal() are intercepted above the receptors.
  const dock = d <= 2 ? 0 : ease(t, w.say + (i + 5) * .116 + .17 * Math.cos(i * 4), 1.03);
  const skin = ease(dock, .63, .37);
  const nerve = d <= 2 ? ease(t, w.nerve + d * .14, 1.02) : 0;
  const h = 125 - 33 * skin + (104 - 13 * d - later * 43) * nerve + 4 * drift + 9 * Math.cos(i * 2.42);
  const y = basal(i) - h, lean = 7 * Math.sin(2.6 * i - 1) - 2.3 * i;
  const pigment = mix(mix(C.machine, C.ok, skin), C.membrane, nerve);
  c.save();
  c.translate(x, y + h / 2);
  const b = h / 2, curl = 4 + 2.8 * Math.sin(i * 7);
  c.transform(1, 0, -lean / h, 1, lean / 2, 0);
  const body = new Path2D(`M-46 ${-b+28}
    Q-46 ${-b+3} -17 ${-b} Q26 ${-b-6} 39 ${-b+11}
    C${46+curl} ${-b+21} 42 -4 46 16 Q52 ${b+5} 9 ${b}
    Q-46 ${b+8} -44 ${b-18} Q${-46+curl} 0 -46 ${-b+28}Z`);
  surface(c, body, 55, b + 10, mix(pigment, C.paper, .56 - .21 * nerve - .18 * skin));
  rim(c, body, pigment, 2.05);
  for (let j = 0; j < 5; j++) {
    line(c, `M${37 - j*3.9} ${-b + 14 + j*4}q3 ${b-12} 1 ${h - 32 - j*8}`, wash(edge(pigment), .33), .72);
  }
  c.translate(8 * Math.cos(7 * i), h * (.035 + .107 * Math.cos(i * 3)));
  c.rotate(nerve * Math.sin(i + .6) * .17 + .12 * Math.sin(i*7));
  c.scale(1 - nerve * .17, 1 - skin * .32 + nerve * .54);
  nucleus(c, 0, 0, 41 + 4 * Math.cos(i * 1.87), { t: t + i });
  c.restore();

  const point = y - 15, receptor = x + lean;
  faded(c, 1 - nerve, () => {
    const cup = `M${receptor-15} ${point-1}c0 22 30 22 30 0`;
    line(c, cup, C.ink, 5.4);
    line(c, cup, mix(C.machine, C.water, .52), 2.4);
  });
  if (d <= 2) return;
  const sx = receptor + (1 - dock) * 19 * drift;
  const sy = lerp(158 + 27 * Math.sin(i * 9 + t) + 17 * Math.sin(7*i), point, dock);
  const a = ease(t, w.spread + .16 * Math.cos(2 * i), .87);
  faded(c, a, () => messenger(c, sx, sy, 14.2));
}

function capture(c: Pen, t: number, x: number, y: number, r: number, alpha: number, w: Timing, at?: number) {
  if (at === undefined) return faded(c, alpha, () => messenger(c, x, y, r));
  const hero = at === w.catch, start = hero ? w.protein : at - .8;
  const shut = ease(t, at, hero ? .7 : .46);
  const pass = ease(t, start, at - start + .16);
  const sx = 480 + (x - 480) * .34, sy = 79;
  const gone = ease(t, Math.max(at + .56, w.ripple - .31), .53);
  faded(c, alpha * (1 - gone), () => {
    messenger(c, x, y, r);
    faded(c, ease(t, start, .39), () => {
      const angle = Math.atan2(sx - x, y - sy);
      clasp(c, lerp(sx, x, pass), lerp(sy, y, pass), r * (.45 + .55 * pass), angle, shut);
    });
  });
}

function shoal(c: Pen, t: number, w: Timing) {
  const rng = brushRandom(3198);
  const label = during(t, w.release, w.protein + 1.21);
  for (let j = 0; j < 5; j++) for (let i = -6; i <= 6; i++) {
    const d = Math.abs(i);
    const x0 = middle(i) + 48 * (rng() - .5);
    const y0 = 9 + j * 54 + 32 * (rng() - .5);
    const p = rng() * 16, r = 5 + 7 * rng(), phase = p + t * .78;
    if (!d || (d === 1 && j !== 2) || (d === 2 && j % 2 === 0)) continue;
    const x = x0 + 18 * Math.cos(phase) + 7 * Math.sin(2 * phase);
    const y = y0 + 15 * Math.sin(phase + 2 * p) + 10 * Math.cos(t + 2 * i);
    const a = (.23 + .77 * ease(r, 4, 9)) * ease(t, w.spread + .36 * Math.cos(p), .93);
    const at = d <= 2 ? lerp(w.ripple, w.quiet, .34 * d + .08 * j) - .24 : undefined;
    const behind = ease(x, 561, 42) * (1 - ease(y, 79, 31));
    capture(c, t, x, y, r, a * (1 - label * behind), w, at);
  }
  // Isolate the first encounter long enough to see what closes on what.
  const enter = ease(t, w.spread + .47, w.protein - w.spread - .47);
  capture(c, t, 480 + 8 * Math.sin(t), 35 + 142 * enter + Math.sin(t * 1.3) * 6,
    11 + 12 * enter, ease(t, w.spread + .45, .84), w, w.catch);
}

function organizer(c: Pen, t: number, w: Timing) {
  // The upper sheet turns back on itself at the right, like the
  // preceding cross-section. Only the cells on the bend are gold.
  const emerge = ease(t, w.release, .84);
  const lip = cached("folded tissue", () => plate(640, 133, q => {
    const curve = "M0 75C148 61 294 77 425 103C516 121 601 108 603 55Q604 24 563 -4H0Z";
    fill(q, curve, cream);
    q.clip(new Path2D(curve));
    bloom(q, 449, 68, 242, 77, C.energy, .48, 42);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) {
      const x = 31 + i * 54 - j * 23, y = 45 + .00019 * (x - 121) ** 2 - 54 * j;
      q.drawImage(lipCell(!j && i >= 7), x - 32, y - 32, 64, 64);
    }
    q.drawImage(lipCell(true), 535, 26, 62, 62);
    q.drawImage(lipCell(true), 510, -29, 64, 64);
    line(q, curve, amber, 4);
    grain(q, new Path2D(curve), .25);
  }));
  c.drawImage(lip, 0, -121 + 104 * emerge, 640, 133);
  faded(c, during(t, w.release + .51, w.protein + .92), () => {
    line(c, "M624 55L585 44", amber, 1.6);
    say(c, tr("组织者", "Organizer"), 630, 53, { align: "left", weight: 600, size: 24 });
  });
}

function future(c: Pen, t: number, w: Timing) {
  c.save();
  c.translate(468, 132 + 2.5 * Math.sin(t));
  c.rotate(-.048);
  c.scale(1.48, 1.48);
  larva(c);
  brain(c, ease(t, w.future, Math.max(.9, w.brain - w.future + .1)));
  c.restore();
  faded(c, ease(t, w.brain, .46), () => {
    line(c, "M228 115L167 56H138", C.ink, 1.6);
    say(c, tr("脑", "Brain"), 130, 55, { align: "right", size: 26, weight: 600 });
  });
}

export function surfaceScene(c: Pen, t: number, m: Moments) {
  const w = timing(m);
  const close = during(t, w.release, w.ripple + .84, 1.78);
  camera(c, 480, 270 - 68 * close, 1 + .4 * close, () => field(c, t, w, close));
}

function field(c: Pen, t: number, w: Timing, close: number) {
  const later = during(t, w.future, Math.max(w.trick + 1.47, w.brain + 2.65), .7);
  // Pigment lifts out from the middle, leaving an expanse of bare paper.
  const room = ease(t, w.ripple - .31, w.unheard - w.ripple + .06);
  const pool = cached("signal ground", () => plate(960, 540, p => {
    bloom(p, 513, 154, 570, 310, C.ok, .34, 16);
    bloom(p, 113, 96, 282, 102, C.ok, .23, 98);
    bloom(p, 802, 272, 254, 158, C.membrane, .15, 51);
    grain(p, new Path2D("M0 0H960V540H0Z"), .23);
  }));
  faded(c, ease(t, w.spread, 1.4), () => c.drawImage(pool, 0, 0, 960, 540));
  faded(c, room, () => {
    const clear = cached("hush", () => plate(660, 620, p => {
      bloom(p, 314, 310, 236, 250, C.paper, .78, 515);
      bloom(p, 330, 292, 185, 243, C.water, .75, 10);
    }));
    const r = 74 + room * 256;
    c.drawImage(clear, 480 - r, 222 - 1.1*r, 2 * r, 2.2 * r);
  });

  const background = cached("deep tissue", () => plate(960, 162, p => {
    const cell = cellStamp(mix(C.machine, cream, .56));
    const rng = brushRandom(72);
    p.clip(new Path2D("M0 62Q480 -40 960 62V162H0Z"));
    p.fillStyle = mix(C.machine, C.water, .81);
    p.fillRect(0, 0, 960, 162);
    p.globalAlpha = .47;
    for (let j = 0; j < 4; j++) for (let i = -10; i <= 10; i++) {
      const s = 56 + rng() * 12;
      p.save();
      p.translate(480 + 54 * i + (j%2)*28, j * 43 + rng()*14);
      p.rotate(rng() * 6.28);
      p.drawImage(cell, -s/2, -s/2, s, s);
      p.restore();
    }
    p.globalAlpha = 1;
    bloom(p, 626, 66, 480, 115, C.paper, .57, 326);
    for (const x of [174, 480]) bloom(p, x, 66, 98, 29, C.paper, .72, 82);
  }));
  c.drawImage(background, 0, 378, 960, 162);
  for (let i = -5; i <= 5; i++) tissue(c, t, w, i, later);
  const labels = 1 - ease(close, 0, .13);
  faded(c, labels, () => {
    say(c, tr("皮肤", "Skin"), 174, 450 - 148 * close, { weight: 600, size: 25, alpha: ease(t, w.skin, .64) });
    say(c, tr("神经组织", "Nerve tissue"), 480, 445, { weight: 600, size: 27, alpha: ease(t, w.nerve + .43, .65) });
  });
  faded(c, 1 - later, () => {
    shoal(c, t, w);
    organizer(c, t, w);
    // One last interception at the edge of the quiet field.
    if (t > w.trick) {
      const start = lerp(w.trick, w.stop, .4);
      const k = ease(t, start, w.stop - start + .62);
      const u = ease(t, w.stop - .16, .85);
      const x = lerp(235, 382, k), y = lerp(88, 131, k);
      faded(c, ease(t, start, .59), () => {
        messenger(c, x, y, 13 + 8 * k);
        faded(c, ease(t, w.stop - .16, .4), () => clasp(c, lerp(440, x, u), lerp(44, y, u), 21, .39,
          ease(t, w.stop + .31, clamp(w.end - w.stop - 1.1, .47, .7))));
      });
    }
  });
  faded(c, later, () => future(c, t, w));
}
