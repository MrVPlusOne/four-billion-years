// The same place in the sky holds each danger in turn. Keep them in
// the same order when both return, each beside its learning machine.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { track } from "../battery/scale-body";
import { neuron, tCell, virus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { endCard } from "../replicators/finale";
import { bank, lake, lean, profile, seated } from "./ending-art";

const { sin, cos } = Math;
const slate = mix(C.machine, C.ink, .49), ochre = mix(C.proton, C.energy, .56);
const blue = mix(C.membrane, C.ink, .4);
const inwards = track("M443 269Q391 303 343 280C307 252 240 245 206 278C184 304 184 329 182 360");

function timing(m: Moments) {
  const f = (zh: string, en: string) => m("finale", zh, en);
  const stone = f("一块石头", "A stone");
  const unseen = f("一种谁也没见过", "And a virus");
  const enter = f("钻进了", "getting inside");
  const arrived = enter + .81;
  const recognize = f("你得认出", "You have to recognize"), remember = f("还得记住", "And you have to remember");
  const both = Math.max(recognize, arrived + .61);
  const next = f("下一集", "Next time") + .38, end = m("end");
  return { stone, unseen, enter, arrived, both, remember, next, end };
}
type Timing = ReturnType<typeof timing>;

export function dangers(c: Pen, t: number, m: Moments) {
  const p = timing(m);
  const pair = ease(t, p.both, .61);
  if (pair < 1) {
    const tiny = ease(t, p.unseen, .44);
    if (tiny < 1) incoming(c, t, p);
    faded(c, tiny, () => {
      c.drawImage(ground(), 0, 0, W, H);
      breathe(c, t, p);
    });
  }
  if (!pair) return;
  const card = ease(t, p.end, .85);
  if (card) endCard(c, t, p.end, m.end("end"), tr("两台学习机", "Two Learning Machines"));
  faded(c, pair * (1 - card), () => {
    c.drawImage(ground(), 0, 0, W, H);
    faded(c, 1 - ease(t, p.next, 1.1), () => {
      stone(c, 286, 103, 119, -.32);
      virus(c, 689, 104 + 3 * sin(t), 94, { t, angle: .14 * t });
    });
    machines(c, t, p);
  });
}

function incoming(c: Pen, t: number, p: Timing) {
  const u = clamp((t - p.stone) / (p.unseen - p.stone));
  const duck = ease(u, .17, .32) - .72 * ease(u, .76, .33);
  lake(c, t);
  camera(c, 516, 438, .84, () => {
    bank(c);
    seated(c, t, duck);
  });
  const x = lerp(-52, W + 64, u), y = 100 - 164 * u * (1 - u);
  stone(c, x, y, lerp(58, 101, u), -1.54 + 4.8 * u);
}

function stone(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(cached("schist", () => plate(504, 410, mineral)), -size * .504, -size * .41, size * 1.008, size * .82);
  c.restore();
}

function mineral(c: Pen) {
  const p = new Path2D(`M22 144L65 89L88 80L96 64L208 22L262 25L290 17L358 23L396 60
    Q444 82 459 157L476 184L471 195L490 241L478 282L404 339L363 349L328 371
    L238 383L163 377L133 361L87 356L50 322L19 248L14 178Z`);
  const rand = brushRandom(7352);
  fill(c, p, mix(C.machine, C.dead, .52));
  c.save(); c.clip(p);
  bloom(c, 83, 130, 158, 135, C.paper, .75, 91);
  bloom(c, 168, 160, 102, 89, ochre, .41, 77);
  bloom(c, 359, 242, 155, 150, slate, .96, 19);
  bloom(c, 244, 334, 213, 114, C.ink, .88, 9);
  fill(c, "M18 158L98 85L262 25L211 104L175 140L124 156L81 152L22 219Z", wash(C.paper, .47));
  fill(c, "M19 248L86 243L98 215L175 140L210 99L282 116L403 62L360 165L273 225L144 272L53 312Z", wash(slate, .44));
  fill(c, "M276 226L364 161L422 89L506 242L362 335L378 296L367 234Z", wash(C.ink, .48));
  fill(c, "M160 386L362 310L490 245L505 304L278 401Z", wash(slate, .71));
  const seam = "M-10 263L89 237L96 226L148 217L186 192L192 195L233 175L284 132L335 116L404 73L454 84";
  line(c, seam, wash(slate, .45), 11);
  line(c, seam, wash(C.paper, .79), 5.5);
  line(c, "M182 196L190 187L241 149L256 146L302 103L388 41M174 215L257 169L294 136L312 130M0 278L76 249L92 239", C.paper, 1.6);
  const cuts = new Path2D();
  for (let i = 0; i < 55; i++) {
    const s = i * 3.5;
    cuts.moveTo(42 + s, 357 + .4 * s);
    cuts.lineTo(164 + s, 270 + .27 * s);
    cuts.moveTo(381 + s, 133 + s * .6);
    cuts.lineTo(319 + s * .81, 215 + s * .35);
  }
  hatch(c, p, cuts, wash(C.ink, .51));
  for (let i = 0; i < 3460; i++) {
    const x = 503 * rand(), y = 391 * rand(), r = .35 + 2.7 * rand() ** 6;
    line(c, `M${x} ${y}l${r * 1.7} ${-r * .84}`, wash(i % 4 ? C.ink : C.paper, .13 + rand() * .43), r);
  }
  grain(c, p, 1);
  c.restore();
  line(c, p, C.ink, 3.4);
  line(c, "M26 156L86 98L139 77M64 319L145 272L218 252M403 65L371 119L364 161L301 213M19 249L77 240M480 256L382 308L345 329", wash(C.ink, .77), 1.7);
}

function breathe(c: Pen, t: number, p: Timing) {
  const approach = ease(t, p.unseen + .24, Math.max(.55, p.enter - p.unseen - .48));
  const age = clamp((t - p.arrived + 1.05) / 1.05);
  const progress = age - .61 * sin(2 * Math.PI * age) / (2 * Math.PI);
  camera(c, 522, 255, 3.61, () => {
    seated(c, t);
    lean(c, t);
    profile(c);
    faded(c, ease(t, p.enter - .34, .62), () => c.drawImage(cached("nose", airwayPlate), 0, 0, 384, H));
    for (let i = 0; i < 4; i++) {
      const u = ((t - p.unseen) * .97 + i * .25) % 1;
      const y = 220 + 52 * (i % 3);
      line(c, `M${578 - 163 * u} ${lerp(y, 281, u)}Q417 ${305 + 19 * (i % 2)} 361 282`,
        wash(blue, .51 * sin(Math.PI * u) * (1 - age)), 2.3);
    }
    const [u, v] = inwards(progress);
    const d = lerp(lerp(122, 64, approach), 21, ease(age, 0, .41));
    virus(c, u + 119 * (1 - approach), v - 25 * (1 - approach), d, { t, angle: .39 * (t - p.unseen) });
  });
}

function airwayPlate() {
  return plate(384, H, c => {
    const cavity = new Path2D(`M348 279Q345 259 315 244Q280 223 232 230C206 234 185 253 178 280
      Q159 322 161 361Q157 452 75 546H121Q202 440 202 361Q201 322 215 294
      C227 270 278 278 310 271Q328 269 339 282Z`);
    line(c, cavity, mix(C.selfish, C.ink, .44), 9);
    line(c, cavity, mix(C.selfish, C.paper, .52), 5.6);
    fill(c, cavity, mix(C.membrane, C.water, .73));
    c.save(); c.clip(cavity);
    bloom(c, 276, 271, 89, 23, C.paper, .92, 43);
    bloom(c, 203, 349, 19, 63, C.membrane, .34, 12);
    grain(c, cavity, .39);
    c.restore();
    line(c, cavity, blue, 1.8);
    for (const d of ["M304 249Q271 227 232 244", "M281 258Q244 249 218 265"]) {
      line(c, d, blue, 7);
      line(c, d, mix(C.selfish, C.paper, .64), 4.6);
    }
    for (let y = 405; y < 540; y += 14) {
      const x = 181 - .0024 * (y - 361) ** 2;
      line(c, `M${x - 17} ${y - 8}q13 15 33 14`, wash(slate, .65), 2.8);
    }
  });
}

function machines(c: Pen, t: number, p: Timing) {
  const signal = ((t - p.both) * .58 + .72) % 1;
  const recall = ease(t, p.remember, .62);
  const centre = ease(t, p.next, Math.min(p.end - p.next, 2));
  const y = 332 - 62 * centre;
  c.save();
  c.translate(243, y);
  neuron(c, 0, 0, 67, { t, length: 214, myelin: .83, signal: signal < .82 ? signal / .82 : undefined });
  if (signal < .82) {
    const u = signal / .82;
    const x = lerp(29, 214, u), y = -.67 * (12 * sin(2 * Math.PI * u) + 4 * sin(4 * Math.PI * u));
    faded(c, Math.min(1, u * 9, (1 - u) * 9), () => {
      dot(c, x, y, 7.4, C.proton);
      dot(c, x, y, 4.6, C.paper);
    });
  }
  c.restore();
  c.save();
  c.translate(689, y + 3 * sin(t * 1.3));
  // Keep the lymphocyte's nucleus and round outline. Omit the enlarged
  // receptor symbols, which read like a second virus at this scale.
  const rim = oval(0, 0, 94, 91);
  c.save(); c.clip(rim);
  tCell(c, 0, 0, 202, { t });
  c.restore();
  line(c, rim, slate, 4);
  // A pool of warm pigment spreads from the receptor facing the virus.
  faded(c, recall * (.72 + .17 * cos(3 * t)), () => {
    c.clip(oval(0, 0, 83));
    c.drawImage(cached("lit", () => plate(200, 200, p => {
      bloom(p, 96, 50, 81, 83, C.energy, .9, 13);
      bloom(p, 135, 116, 71, 69, C.proton, .52, 87);
    })), -100, -179 + recall * 79, 200, 200);
  });
  c.restore();
}
