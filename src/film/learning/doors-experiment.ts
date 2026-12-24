// The opening rabbit, then the perforant path and the dentate gyrus.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { clock } from "../soup/diffusion-art";
import { rabbit } from "./rabbit-art";
import { laboratory } from "./rabbit-lab";

const umber = mix(C.ink, C.proton, .32), rust = mix(C.proton, C.selfish, .4);
const straw = mix(C.energy, umber, .38);

function hutch(c: Pen) {
  const rand = brushRandom(595);
  for (const x of [0, 895]) {
    const post = new Path2D(`M${x} 0h65V492h-65Z`);
    fill(c, post, mix(umber, straw, .47));
    bloom(c, x + 48, 354, 16, 233, umber, .44, 48);
    grain(c, post, .69);
    line(c, post, umber, 3.5);
    for (let i = 0; i < 34; i++) {
      const y = rand() * 456;
      line(c, `M${x + 3 + 59 * rand()} ${y}q5 -63 0 -135`, wash(i % 3 ? umber : C.paper, .22), .6 + rand());
    }
  }
  for (const x of [126, 201, 759, 834]) {
    line(c, `M${x} 0V411`, wash(umber, .44), 4.3);
    line(c, `M${x - 1} 0V409`, wash(C.paper, .61), 1);
  }
  for (let i = 0; i < 520; i++) {
    const x = rand() * 1076 - 71, y = 432 + 81 * rand(), length = rand() * 113 + 32;
    const d = `M${x} ${y}q${length * .64} ${-4 - rand() * 18} ${length} ${(rand() - .5) * 85}`;
    line(c, d, wash([straw, umber, C.energy, C.paper][i % 4], .54), 1.1 + rand() * 3);
  }
  const board = new Path2D("M0 501H960V540H0Z");
  fill(c, board, umber);
  line(c, "M0 504H960M0 518Q190 515 318 518T913 519", straw, 1.5);
  grain(c, board, .64);
  bloom(c, 462, 465, 230, 27, C.ink, .42, 54);
}

function animal(c: Pen, t: number, look: number) {
  laboratory(c, t, 0, 1, 0, 1, 0);
  c.drawImage(cached("hutch", () => plate(960, 540, hutch)), 0, 0, 960, 540);
  // The return is a portrait, cropped at the shoulder. The rabbit lifts
  // its forequarters, the whiskers move and the nearer ear swivels.
  c.save();
  c.translate(414, 312);
  c.rotate(-.119 * look);
  c.translate(-414, -312);
  rabbit(c, 466, 479, 436, t);
  c.restore();
}

function timing(m: Moments) {
  const r = (zh: string, en: string) => m("rabbitbrain", zh, en);
  return {
    year: r("一九七三年", "In nineteen seventy-three"),
    inside: r("在兔子脑子里", "in a rabbit"),
    memory: r("管记忆的那块", "in a part of the brain"),
    faint: r("先送一个", "They sent a very faint"),
    measure: r("记下那一头", "and noted how strongly"),
    burst: r("密密地响上一阵", "a rapid burst"),
    repeat: r("再送一次", "Then the same faint"),
    stronger: r("应得比原来", "answered much more"),
    later: r("过了好几个小时", "and hours later"),
    stayed: r("也没有退回去", "it still did"),
    back: r("又是兔子", "Rabbits again"),
  };
}
type Times = ReturnType<typeof timing>;

export function experiment(c: Pen, t: number, m: Moments) {
  const w = timing(m);
  const close = ease(t, w.inside, 2.18);
  const page = ease(t, w.memory, 1.16);
  // Leave the third peak beside the others through the short final clause.
  const portrait = Math.max(w.back, w.stayed + 1.58);
  const back = ease(t, portrait, .59);
  if (page < 1 || back > 0) {
    if (back > 0) {
      camera(c, 495, 196, 1.44, () => animal(c, t - portrait + .16, ease(t, portrait + .22, .76)));
    } else {
      camera(c, 480 + 68 * close, 270 - 80 * close, 1 + 1.8 * close, () => {
        animal(c, t - w.inside + .37, 0);
        faded(c, during(t, w.inside, w.memory + .85, .36), () =>
          ring(c, 548, 190, 21, 14, ease(t, w.inside, .68)));
      });
    }
    say(c, "1973", 679, 100, { alpha: during(t, w.year, w.inside + .39), weight: 660, size: 55 });
  }
  faded(c, page * (1 - back), () => study(c, t, w));
}

// Redrawn after S. Ramón y Cajal, Histologie du système nerveux (1911), public domain.
// https://commons.wikimedia.org/wiki/File:CajalHippocampus.jpeg
// Rotated to put the entorhinal cortex at the left. Retain the double curve
// of the granule and pyramidal cell layers and pick out just one incoming fibre.
const path = "M302 220C315 140 382 73 461 99S539 136 582 97Q623 67 683 59L735 45";
const dendrite = "M778 93L783 77L773 67Q759 67 742 48M772 67L766 49L770 28M778 80Q801 73 805 44L817 23M800 60L820 47L828 32M766 56L753 41L756 24M783 72L785 36L777 21M806 44L798 24";
const tree = "M307 212L303 185L293 151L279 140M303 187L274 221L262 268M298 223L315 254L311 284M291 231L277 257L281 307M294 185L273 169M322 168L349 167L392 146L405 118M348 167L369 174M334 151L312 126L309 107M366 120L362 95";
function section(c: Pen) {
  const ink = mix(C.machine, C.ink, .3), rand = brushRandom(270);
  const outline = new Path2D("M-4 149C161 95 327 56 466 50Q550 42 551 111C606 -2 821 -9 896 54Q1001 47 1087 98C1158 122 1201 20 1254 10Q1238 58 1221 151C1178 251 1278 582 825 641C609 661 405 619 262 542L-4 536Z");
  fill(c, outline, mix(C.paper, C.machine, .066));
  c.save();
  c.clip(outline);
  bloom(c, 822, 395, 402, 291, C.membrane, .125, 33);
  bloom(c, 760, 147, 202, 247, C.energy, .34, 61);
  bloom(c, 281, 219, 212, 265, C.ok, .19, 81);
  bloom(c, 68, 507, 351, 136, blue, .18, 55);
  line(c, outline, wash(ink, .2), 38);
  grain(c, outline, .52);
  c.restore();
  line(c, outline, wash(blue, .64), 3);
  // The long axon bundles follow the fold and meet again under the dentate gyrus.
  c.save();
  c.clip(outline);
  for (let i = 0; i < 8; i++) {
    const y = i * 6.7 + rand() * 3;
    line(c, `M-6 ${173 + 2 * y}C162 ${55 + y} 510 ${-36 + y} 538 ${109 + y}S718 ${518 - y} 953 ${402 - y}Q1041 ${326 - y} 1102 ${169 - y}`, wash(ink, .6), 1 + rand());
    line(c, `M-4 ${462 + y}C303 ${280 + y} 334 ${552 + y} 549 ${592 + y}S1104 685 1162 ${345 + y}Q1174 ${112 + y} 1290 ${51 + y}`, wash(ink, .68), 1.8);
  }
  // Cajal's branchlets are spare and uneven. Each branch starts on
  // the last segment, tapers toward its tips and bends at the forks.
  function branch(x: number, y: number, a: number, l: number, rank: number) {
    const b = a + .5 * (rand() - .5);
    const u = x + l * Math.sin(b), v = y - l * Math.cos(b);
    line(c, `M${x} ${y}q${(u - x) * .49 + rand() * 8 - 4} ${(v - y) * .6} ${u - x} ${v - y}`, ink, 1.1 + rank * .76);
    if (!rank) return;
    branch(u, v, b, l * (.73 + .4 * rand()), rank - 1);
    branch(u, v, b + (rand() - .5 > 0 ? .85 : -.85), l * .71, Math.max(0, rank - 2));
  }
  function layer(x: number, y: number, angle: number, length: number, index: number) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let i = 0; i < 2; i++) {
      const cell = oval(rand() * 7, i * 13 + rand() * 6, 4.3 + rand() * 2, 7 + rand() * 3, rand() - .5);
      fill(c, cell, wash(C.paper, .68));
      line(c, cell, wash(ink, .74), 1.6);
    }
    if (index % 9 === 1) {
      fill(c, "M-10 8Q-4 1 0 -15Q4 -5 12 6L2 7L-2 12Z", ink);
      branch(0, 0, 3.45, 20, 2);
      branch(0, 0, 2.64, 23, 1);
      branch(0, 0, -.05, length / 5, 5);
      branch(0, 0, .2, length / 6, 3);
    }
    c.restore();
  }
  for (let i = 0; i < 89; i++) {
    const a = 2.35 - .033 * i;
    layer(778 + 313 * Math.cos(a), 318 + 239 * Math.sin(a), a - Math.PI / 2, 152, i);
  }
  for (let i = 0; i < 47; i++) {
    const a = 1.09 + .093 * i;
    layer(753 + 130 * Math.cos(a), 176 + 109 * Math.sin(a), a + Math.PI / 2, 69, i);
  }
  for (let i = 0; i < 5; i++) layer(49 + i * 83, 378 - i * 39, .29, 165, 1);
  c.restore();
  for (let i = 0; i < 4; i++) {
    line(c, `M${313 + i * 18} 411C370 ${183 + i * 36} 505 ${44 + i * 44} 608 ${145 + i * 11}Q715 ${182 + i * 18} 942 ${174 - i * 6}`, wash(blue, .45), 2.6);
  }
}

function pathway(c: Pen, t: number, w: Times) {
  const layout = ease(t, w.memory + .56, w.faint - w.memory + .09);
  c.save();
  c.translate(lerp(-19, -47, layout), lerp(76, 100, layout));
  const scale = lerp(.74, .436, layout);
  c.scale(scale, scale);
  c.drawImage(cached("hippocampus", () => plate(1290, 690, section)), 0, 0, 1290, 690);
  line(c, tree, blue, 3);
  line(c, "M778 93Q769 122 781 139C820 148 853 135 892 145L970 151M910 147L942 130M937 148L962 163", umber, 3.7);
  line(c, path, C.paper, 26);
  line(c, path, blue, 16);
  dot(c, 302, 220, 23, C.paper);
  dot(c, 302, 220, 17, blue);
  line(c, dendrite, C.paper, 10);
  line(c, dendrite, umber, 6);
  dot(c, 778, 93, 18, C.paper);
  dot(c, 778, 93, 13, umber);
  function pulse(time: number, duration: number, burst: boolean) {
    const u = (t - time) / Math.max(.42, duration);
    faded(c, during(u, 0, 1.06, .12), () => {
      c.save();
      c.setLineDash([burst ? 72 : 47, 600]);
      c.lineDashOffset = 59 - 563 * u;
      line(c, path, C.energy, burst ? 22 : 14);
      c.restore();
    });
    faded(c, during(u, .93, 1.34, .18), () => {
      line(c, dendrite, rust, 8);
      dot(c, 778, 93, 20, rust);
    });
  }
  pulse(w.faint + .37, w.measure - w.faint - .37, false);
  pulse(w.repeat + .37, w.stronger - w.repeat - .37, false);
  for (let i = 0; i < 6; i++) pulse(w.burst + (w.repeat - w.burst) * .116 * i, (w.repeat - w.burst) * .39, true);
  pulse(w.later + .23, w.stayed - w.later - .23, false);
  c.restore();
  say(c, tr("海马的一片", "A slice of hippocampus"), lerp(480, 253, layout), 56, { size: 28, weight: 640 });
}

// The three test pulses use the same stencil. Draw each answer in its own row
// so that the first, much smaller response remains on the page hours later.
function study(c: Pen, t: number, w: Times) {
  c.drawImage(ground(), 0, 0, 960, 540);
  pathway(c, t, w);
  say(c, tr("送信号", "Signal in"), 608, 56, { size: 30, color: blue, weight: 650, alpha: ease(t, w.faint) });
  say(c, tr("记录", "Recording"), 819, 56, { size: 30, color: umber, weight: 650, alpha: ease(t, w.measure) });
  const record = (x: number, y: number, at: number, wave: string, ink: string) => {
    faded(c, ease(t, at, .3), () => {
      line(c, `M${x} ${y}h148`, wash(C.ink, .29), 1.8);
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.rect(-5, -120, 160 * ease(t, at, .53), 140);
      c.clip();
      fill(c, wave, wash(ink, .13));
      line(c, wave, ink, 4.7);
      c.restore();
    });
  };
  const row = (y: number, start: number, answer: number, height: number) => {
    record(534, y, start, "M0 0H61V-28H70V0H148", blue);
    record(745, y, answer, `M0 0H25C46 0 43 ${-height} 60 ${-height}S69 0 137 0H148`, rust);
  };
  row(156, w.faint, w.measure, 31);
  faded(c, during(t, w.burst, w.repeat, .34), () => {
    for (let i = 0; i < 6; i++) {
      const x = 545 + 23 * i;
      line(c, `M${x - 7} 294h7v-57h8v57h8`, wash(blue, ease(t, w.burst + i * (w.repeat - w.burst) / 9, .27)), 4.2);
    }
  });
  row(294, w.repeat, w.stronger, 87);
  faded(c, ease(t, w.later, .38), () => {
    clock(c, 166, 427, 46, 3 * ease(t, w.later + .16, Math.max(1.86, w.stayed - w.later + .72)));
    say(c, tr("几小时后", "Hours later"), 234, 436, { size: 26, weight: 610, align: "left" });
  });
  row(434, w.later + .1, w.stayed, 87);
}
