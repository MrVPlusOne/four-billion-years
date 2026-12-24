// The bluebird from the morning's copying lesson, now on the last headland.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, ease, faded, ground, mix, wash } from "../kit";
import { bird, dial } from "./bird-art";

export const gold = mix(C.energy, C.paper, .45), straw = mix(C.energy, C.card, .79);
const slate = mix(C.machine, C.ink, .44), frost = mix(C.machine, C.water, .44);
const copper = mix(C.proton, C.energy, .36), rust = mix(C.selfish, C.proton, .46);
const teal = mix(C.reporterA, C.ink, .36);

export function night(c: Pen) {
  c.drawImage(cached("dark", () => plate(W, H, q => {
    q.drawImage(ground("night"), 0, 0, W, H);
    q.globalCompositeOperation = "multiply";
    q.fillStyle = mix(C.machine, C.water, .39);
    q.fillRect(0, 0, W, H);
    q.globalCompositeOperation = "source-over";
    // Several broad passes of the same ink. Leave the far end almost bare.
    const rand = brushRandom(172);
    for (let j = 0; j < 30; j++) {
      const u = 540 * rand() - 160;
      bloom(q, u, 345 - u * .28 + 135 * rand(), 280 + rand() * 245, 77 + j * 3,
        j % 4 === 0 ? C.reporterA : C.membrane, .012, j + 71);
    }
    bloom(q, 59, 416, 331, 125, C.reporterA, .11, 23);
    bloom(q, 25, 515, 368, 60, C.machine, .19, 82);
    const field = new Path2D();
    field.rect(0, 0, W, H);
    q.save();
    q.scale(4.7, 4.7);
    grain(q, field, .031);
    q.restore();
  })), 0, 0, W, H);
}

// Red light on the edge of a bare world. The horizon goes with the star.
export function dwarf(c: Pen, heat: number, set: number) {
  faded(c, heat, () => {
    c.drawImage(cached("sunset", () => plate(W, H, q => {
      bloom(q, 603, 314, 485, 236, C.selfish, .18, 721);
      bloom(q, 609, 333, 463, 90, C.selfish, .31, 745);
      bloom(q, 611, 337, 245, 30, C.proton, .52, 74);
      const rim = "M-8 437Q481 270 973 372";
      fill(q, rim + "V545H-8Z", C.ink);
      line(q, rim, wash(copper, .63), 2.6);
      q.save();
      q.clip(new Path2D(rim + "V545H-8Z"));
      bloom(q, 364, 405, 290, 88, C.selfish, .18, 93);
      bloom(q, 671, 364, 220, 42, rust, .24, 99);
      line(q, rim, wash(gold, .48), 4);
      const rand = brushRandom(82);
      for (let j = 0; j < 235; j++) {
        const x = 960 * rand(), y = 338 + (x - 580) ** 2 * .00033 + 81 * rand() ** 2;
        line(q, `M${x} ${y}l${6 + 48 * rand()} ${(x - 550) / 120}`, wash(rust, .05 + .23 * rand()), .5 + rand() * 1.6);
      }
      q.restore();
    })), 0, 0, W, H);
  });
  const r = 74 * heat;
  if (r < .1) return;
  c.save();
  c.clip(new Path2D("M-8 437Q481 270 973 372V-1H-8Z"));
  c.drawImage(cached("red star", () => plate(420, 420, q => {
    q.translate(210, 210);
    for (const radius of [143, 98, 72]) bloom(q, 0, 0, radius, radius, rust, .24, radius);
    const star = new Path2D();
    star.arc(0, 0, 60, 0, 7);
    fill(q, star, C.selfish);
    q.clip(star);
    bloom(q, 9, -28, 67, 59, C.proton, .45, 67);
    bloom(q, -18, -13, 43, 45, copper, .33, 88);
    bloom(q, 24, 42, 76, 44, C.selfish, .67, 7);
    const rand = brushRandom(7);
    for (let i = 0; i < 450; i++) {
      const x = rand() * 120 - 60, y = rand() * 120 - 60;
      bloom(q, x, y, 1 + rand() * 10, 1 + rand() * 3, i % 3 ? gold : C.selfish, .09, i + 29);
    }
    bloom(q, 0, 0, 88, 78, C.selfish, .31, 7);
    grain(q, star, .4);
    line(q, star, wash(gold, .64), 2);
  })), 610 - 3.5 * r, 211 + 42 * set - 3.5 * r, 7 * r, 7 * r);
  c.restore();
}

function cliff(c: Pen) {
  c.translate(320, -90);
  const ridge = new Path2D(`M-325 157L-263 135L-248 136L-217 118L-160 114L-143 119
    L-108 109L-60 114L-34 109L72 108L97 117L127 113L150 123L139 137L154 142
    L123 157L117 185L89 197L92 206L14 254L-40 305L-328 305Z`);
  fill(c, ridge, C.ink);
  c.save();
  c.clip(ridge);
  bloom(c, -156, 135, 183, 63, slate, .68, 54);
  bloom(c, 39, 186, 97, 81, teal, .37, 39);
  bloom(c, 97, 144, 106, 79, C.machine, .39, 49);
  fill(c, "M-330 192L-218 134L-254 163L-138 122L-189 128L-87 91L173 89L154 125L82 124L45 142L15 133L-87 151L-134 147Z", slate);
  fill(c, "M-248 142L-94 86L166 98L143 121L87 118L54 128L-41 128L-75 120L-170 140L-134 124Z", wash(frost, .53));
  fill(c, "M149 121L97 124L16 211L63 184L74 173L67 191L144 162L126 199L163 154L112 155Z", slate);
  fill(c, "M-319 253L-180 162L-224 220L-121 149L-82 147L-139 211L7 140L-47 210L22 176L-22 226L-76 240L-120 314H-320Z", wash(C.ink, .84));
  line(c, "M-156 225L-66 156L-61 141L-8 119M-86 218L39 141L53 127L95 116M-28 259L21 210L53 195L97 139L127 128", C.ink, 2.1);
  const rand = brushRandom(71);
  for (let i = 0; i < 310; i++) {
    const x = -315 + rand() * 524, y = 105 + rand() ** 2 * 164, n = 3 + rand() ** 2 * 44;
    const d = y < 125 ? .067 : .43 + rand() * .64;
    line(c, `M${x} ${y}l${-n} ${n * d}`, wash(i % 3 ? C.ink : frost, .04 + rand() * .34), .4 + rand() ** 4 * 3.7);
  }
  bloom(c, 83, 121, 60, 14, copper, .46, 133);
  grain(c, ridge, .7);
  c.restore();
  line(c, ridge, wash(frost, .46), 1.1);
  line(c, "M-141 119L-108 109L-60 114M-25 109L70 108L90 115M97 117L127 113L150 123", frost, 1.2);
}

function joint(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 1, C.ink);
  dot(c, x, y, r, gold);
  dot(c, x, y, .6 * r, slate);
  line(c, `M${x - .32 * r} ${y + .22 * r}l${.64 * r} ${-.44 * r}`, straw, .78);
}

// The two bars double back over the nape. The hinge rises first, the
// reflector then flowers around its feed and finally turns outwards.
function aerial(c: Pen, open: number, light: number) {
  const arm = .17 + ease(open, 0, .6) * 1.1, fan = ease(open, .36, .56);
  const x = 48 - 51 * Math.cos(arm), y = -80 - 51 * Math.sin(arm);
  const a = -3.02 + 1.96 * ease(open, .11, .56) + .68 * ease(open, .61, .39);
  const u = x + 37 * Math.cos(a), v = y + 37 * Math.sin(a);
  const bar = `M48 -80L${x} ${y}L${u} ${v}`;
  line(c, bar, C.ink, 7.5);
  line(c, bar, gold, 5.2);
  line(c, bar, slate, 2.7);
  joint(c, 48, -80, 6);
  joint(c, x, y, 5);
  c.save();
  c.translate(u, v);
  c.rotate(a);
  c.scale(.73 + .31 * fan, .32 + .81 * fan);
  const shell = "M18 -36Q-34 0 18 36Q31 3 18 -36Z";
  fill(c, shell, C.machine);
  fill(c, "M18 -36Q-29 0 18 0Q-24 0 18 36Q-31 0 18 -36", teal);
  line(c, shell, C.ink, 2.4);
  line(c, "M18 -36Q-34 0 18 36M18 -36Q-16 0 18 36", gold, 1.6);
  fill(c, "M18 -36Q-2 0 18 36Q34 0 18 -36", slate);
  line(c, "M18 -36Q-2 0 18 36Q34 0 18 -36", mix(frost, gold, light), 2.2);
  line(c, "M17 -34Q32 0 17 34M11 -18Q13 0 11 18", wash(frost, .54), .81);
  line(c, "M14 -26L41 0L14 26M8 0H41", frost, 1.35);
  line(c, "M-5 0Q0 -12 11 -16M-5 0Q0 12 11 17M-5 0H8", gold, .99);
  c.translate(41, 0);
  c.scale(1, 2 - fan);
  joint(c, 0, 0, 4.6);
  c.restore();
  joint(c, u, v, 4.4);
  faded(c, light, () => {
    line(c, bar, straw, 3);
    joint(c, u, v, 5.2);
    joint(c, x, y, 5.2);
  });
}

export function ember(c: Pen, x: number, y: number, r: number, t: number) {
  const coal = cached("coal", () => plate(120, 120, q => {
    q.translate(60, 60);
    bloom(q, 0, 0, 40, 37, C.proton, .18, 39);
    bloom(q, 0, 0, 27, 30, C.proton, .31, 47);
    dot(q, 0, 0, 17, rust);
    const rand = brushRandom(831);
    for (let j = 0; j < 84; j++) {
      const a = 6.28 * rand(), d = 16 * rand();
      bloom(q, d * Math.cos(a), d * Math.sin(a), rand() * 6, rand() * 5, d < 10 ? straw : gold, .52, 11 + j);
    }
    fill(q, "M-7 -3L-2 -11Q-1 -4 6 -6L9 1L3 4L1 10L-5 6Z", C.card);
    line(q, "M-13 -8Q-9 -17 1 -16M6 15L11 11", straw, 1);
  }));
  const d = r * (3.43 + .098 * Math.sin(t * 3) + .054 * Math.sin(t * 5));
  c.drawImage(coal, x - d, y - d, d * 2, d * 2);
}

export interface Pose {
  t: number;
  sing: number;
  open: number;
  focus: number;
  reserve: number;
  remaining: number;
  dim: number;
}

// The far listener has a short bill, a round copper case and a raised
// fan of tail feathers. Its receiver works like the first singer's.
function listener(c: Pen, t: number) {
  c.drawImage(cached("listener", () => plate(308, 244, q => {
    q.translate(159, 119);
    q.lineCap = q.lineJoin = "round";
    const dark = mix(rust, C.ink, .67);
    const enamel = (d: string, ink: string, x: number, y: number, w: number) => {
      const shape = new Path2D(d);
      fill(q, shape, ink);
      q.save(); q.clip(shape);
      bloom(q, x - w * .28, y - w * .46, w, w * .68, gold, .56, 71);
      bloom(q, x + w * .12, y + w * .44, w, w * .69, dark, .86, 51);
      grain(q, shape, .72); q.restore();
      line(q, shape, dark, 2);
      line(q, shape, wash(straw, .62), .93);
    };
    // Same articulated feet and brass stand as the blue singer.
    q.save(); q.beginPath();
    q.rect(-22, 61, 88, 35); q.rect(-50, 93, 144, 25); q.clip();
    bird(q, 0, 0, 320, { antenna: false });
    q.restore();
    for (let i = 0; i < 3; i++) {
      q.save(); q.translate(-52, 22); q.rotate(.23 + i * .29);
      enamel("M8 -12Q-46 -4 -89 -17Q-113 -16 -101 2Q-90 19 9 12Z", i === 1 ? copper : rust, -63, 0, 40);
      line(q, "M-95 -8Q-50 5 -9 2", wash(straw, .69), 1.4);
      q.restore();
    }
    enamel("M-81 11C-75 -36 -8 -30 9 -66C35 -130 119 -94 101 -36C134 31 69 79 15 72Q-71 65 -81 11Z", rust, 29, -5, 131);
    enamel("M98 -67Q108 -66 136 -48L99 -46Z", gold, 111, -58, 38);
    line(q, "M103 -56L133 -49M19 -63Q37 -101 82 -82", straw, 2.1);
    line(q, "M15 -48Q43 -25 98 -37M48 -31Q85 -24 99 -33", gold, 2.4);
    enamel("M21 -19Q-39 -61 -83 17Q-101 41 -36 38Q21 33 21 -19Z", copper, -37, -2, 79);
    for (let j = 0; j < 4; j++) line(q, `M${-79 + j * 14} 26Q-31 8 0 -16`, wash(gold, .7), 1.45);
    joint(q, 0, -8, 13);
    dot(q, 76, -63, 14, dark); dot(q, 76, -63, 12, gold);
    dot(q, 76, -63, 9, C.ink); dot(q, 80, -67, 3, C.paper);
    dot(q, 58, 14, 34, dark); dot(q, 58, 14, 31, gold); dot(q, 58, 14, 26, C.ink);
  })), -159, -119, 308, 244);
  aerial(c, 1, .92);
  ember(c, 58, 14, 17, t);
}

export function singer(stage: Pen, p: Pose, distant: boolean) {
  faded(stage, 1 - .23 * p.dim, () => {
    stage.translate(0, 111);
    stage.scale(1, 1.43);
    stage.drawImage(cached("headland", () => plate(490, 220, cliff)), -320, -21, 490, 220);
  });
  if (distant) return listener(stage, p.t);
  // Work in silhouette so the night tint never darkens a square of sky.
  const image = cached("automaton", () => plate(340, 350, q => q.translate(170, 230)));
  const c = image.getContext("2d")!;
  c.clearRect(-170, -230, 340, 350);
  c.save();
  bird(c, 0, 0, 320, { t: p.t * .46, antenna: false, sing: p.sing });
  c.save();
  c.translate(dial.x, dial.y);
  dot(c, 0, 0, 31.5, C.ink);
  for (const x of [-14.6, 14.6]) {
    dot(c, x, 0, 13.9, slate);
    dot(c, x, 0, 12.9, C.ink);
    line(c, `M${x - 11} 7q11 13 22 0`, copper, .85);
  }
  for (let i = 0; i < 22; i++) {
    c.rotate(Math.PI / 11);
    line(c, "M0 34V35", C.ink, .87);
  }
  c.restore();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = wash(C.ink, .64 * p.dim);
  c.fillRect(-170, -230, 340, 350);
  faded(c, .48 + .52 * p.remaining, () => {
    c.drawImage(cached("reflections", () => plate(320, 220, q => {
      q.translate(160, 100);
      // Warm the throat, leaving a cold edge on the flight feathers.
      bloom(q, 22, -84, 121, 66, C.water, .43, 60);
      bloom(q, 49, 24, 60, 44, C.proton, .39, 67);
      bloom(q, 79, 30, 26, 33, C.energy, .29, 36);
      bloom(q, 18, -52, 63, 43, C.reporterA, .23, 71);
      line(q, "M97 8Q90 47 57 59M38 -30Q91 -19 105 -44", wash(gold, .7), 1.38);
      line(q, "M36 -19Q19 -4 29 21M83 32Q103 13 87 -11", gold, 1.4);
      line(q, "M-112 43Q-91 51 -42 34M-71 -3Q-15 -44 14 -31", wash(frost, .6), 1);
      for (let j = 0; j < 13; j++) {
        const x = -46 + 3.45 * j, y = -15 - 13 * Math.sin(.13 * j);
        line(q, `M${x} ${y}q-2 5 -7 8`, wash(frost, .43), .55);
      }
      // Keep the interior of the two sockets black behind the glass.
      q.globalCompositeOperation = "destination-out";
      dot(q, dial.x, dial.y, 31.5, C.ink);
    })), -160, -100, 320, 220);
  });
  c.restore();
  aerial(c, p.open, .51 + .49 * p.focus);
  faded(c, p.remaining, () => ember(c, dial.x - 14.6, dial.y, 11.8, p.t));
  faded(c, p.reserve, () => ember(c, dial.x + 14.6, dial.y, 11.8, p.t + 1));
  stage.drawImage(image, -170, -230, 340, 350);
}
