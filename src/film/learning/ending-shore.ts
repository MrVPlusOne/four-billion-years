// Back at the shore from the opening. Three moments in one walk.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, drawn, ease, faded, lerp, mix, wash } from "../kit";
import { coast } from "./machines-shore";

const { sin, cos } = Math;
const indigo = mix(C.ink, C.membrane, .24);
const clay = mix(C.proton, C.machine, .57);
const sand = mix(C.energy, C.paper, .56);
const honey = mix(C.energy, C.paper, .47);
const mint = mix(C.ok, C.reporterA, .38);
const jade = mix(mint, C.paper, .66);

// Back views after three CC0 photographs from PxHere. Coordinates refer
// to crops of the 1200-wide prints, enlarged to trace the hems and soles.
const ages = [
  {
    // 612946, leftmost child, (293,525) at 3x.
    scale: .51, centre: 141, sole: 447, headX: 145, headY: 68,
    outline: `M123 94Q112 75 120 59Q125 39 145 41Q167 40 169 64Q175 74 165 95
      Q192 105 195 113Q206 133 211 178L216 248L211 253Q215 275 203 282Q195 283 197 263
      L179 261L173 312L170 362H156L144 401Q146 419 162 422Q166 425 157 429L154 441Q128 450 122 447
      Q117 439 122 406L115 377L109 380L102 318L97 257L82 253L94 189L79 235L74 239
      L75 269Q72 286 62 271Q56 264 60 242L57 238Q67 174 84 129Q87 98 123 94Z`,
    folds: "M97 257L135 265L182 256M146 276Q124 320 136 363L145 405L149 416L163 423L146 421M89 145Q107 168 93 212M189 144L195 242M118 378L141 375",
  },
  {
    // 223, the traveller from the opening, (477,314) at 2x.
    scale: .59, centre: 134, sole: 633, headX: 142, headY: 75,
    outline: `M112 88Q104 50 127 51Q136 40 156 47Q182 52 167 94
      Q178 87 170 106Q164 117 160 110Q149 131 160 141L190 153Q210 160 212 178
      L220 218Q223 226 216 250L220 269L219 282L214 283Q208 314 201 325L201 338
      L194 347L198 380L196 407Q199 430 193 459L194 494L198 509L199 590L204 605
      Q220 612 210 628Q191 634 167 633Q162 624 162 604L169 592Q153 548 158 500L146 446L138 389
      Q129 389 125 416L113 497L108 585L116 602Q118 617 106 632Q88 636 60 632Q51 618 71 607
      L66 584L71 509L77 484Q68 453 75 411L73 381Q81 360 81 336L74 336L75 325
      L57 286L47 280L50 256Q50 182 65 165Q72 155 101 147Q113 140 118 131L115 106C106 110 99 86 112 88Z
      M79 257Q79 282 86 294L87 279Z M185 274L188 292L190 277Z`,
    folds: "M65 173L80 256M199 186L185 274M78 328Q138 337 201 326M107 359Q157 384 177 361M76 487L107 495M167 480L192 481",
  },
  {
    // 892660, the man on the right, (569,888) at 2x.
    scale: .52, centre: 119, sole: 625, headX: 144, headY: 60,
    outline: `M116 88Q105 77 114 57Q123 32 144 29Q169 29 173 53L177 70Q188 72 171 91
      L159 103L149 110Q188 114 207 139L232 220Q244 249 225 291L216 302L215 327
      Q210 337 204 340L198 338Q191 334 190 324L189 356L176 413L165 505Q159 517 163 551Q162 571 151 583
      Q143 593 126 587L121 608Q120 632 84 624L86 609L73 592L58 490Q46 391 50 330Q51 285 67 262
      Q45 269 54 231Q16 262 7 226Q4 205 28 183L49 142Q58 124 96 119L106 102Z
      M184 209L189 254L184 261L190 320Q191 277 199 243Z M113 564L124 451L121 502L123 577Z`,
    folds: "M67 262Q137 272 187 262M115 315Q135 384 123 451M78 573L112 568M131 466L159 389M65 153L54 231M201 161L184 209M205 293L221 246",
  },
];

const sandbar = () => cached("sandbar", () => plate(W, H, c => {
  const random = brushRandom(651);
  const edge = "M-8 383C202 346 244 407 499 385S800 361 971 378";
  const beach = new Path2D(edge + "V550H-8Z");
  fill(c, beach, clay);
  c.save();
  c.clip(beach);
  for (let i = 0; i < 66; i++) {
    const x = random() * W, y = 376 + random() * 175;
    const lit = 1 - Math.abs(x - 321) / 420;
    bloom(c, x, y, random() * 240 + 70, 11 + 28 * random(), y > 474 ? indigo : sand,
      .13 + .12 * Math.max(0, lit), i + 23);
  }
  for (let i = 0; i < 950; i++) {
    const x = random() * W, y = 357 + random() * 190;
    line(c, `M${x} ${y}l${1 + 12 * random()} -.6`, wash(i % 3 ? C.ink : sand, random() * .35), .47 + random());
  }
  grain(c, beach, .6);
  c.restore();
  line(c, edge, wash(sand, .73), 2.8);
  for (let i = 0; i < 270; i++) {
    const x = random() * W;
    const y = 377 - 10 * cos((x - 116) * .009) + (random() - .38) * 13;
    line(c, `M${x} ${y}q5 2 ${random() * 23} -.23`, wash(i % 4 ? sand : indigo, random() * .6), .41 + random());
  }

  // A single track in the wet sand, with a longer stride after childhood.
  for (let i = 0; i < 27; i++) {
    const x = i < 16 ? i * 29 : 464 + (i - 16) * 46;
    const y = 449 - x * .022 + 5 * sin(x / 92) + 6 * (i % 2 ? 1 : -1);
    const r = 5 + 3.1 * ease(x, 209, 239);
    fill(c, oval(x, y, r, 2.4, -.08), wash(indigo, .55));
    line(c, `M${x - r} ${y}q${r} 4 ${2 * r} 0`, wash(sand, .51), .86);
  }
}));

function silhouette(i: number) {
  return cached("age" + i, () => plate(300, 660, c => {
    const a = ages[i], shape = new Path2D(a.outline);
    fill(c, shape, C.ink);
    c.save();
    c.clip(shape);
    bloom(c, 107, 421, 159, 241, indigo, .91, 33);
    bloom(c, i ? 56 : 185, 189, 86, 230, clay, .54, 31);
    if (i === 0) {
      fill(c, "M146 276Q124 320 136 363L145 405L149 416L163 423L176 259Z", wash(C.ink, .74));
      line(c, "M121 404Q134 407 145 402M154 362L140 362", wash(sand, .37), 2);
    }
    const collar = [96, 142, 112][i], hem = [259, 334, 267][i];
    fill(c, `M0 ${collar}H269V${hem}H0Z`, wash(C.membrane, .45));
    const scarf = mix(C.selfish, C.proton, .29);
    line(c, `M${a.headX - 43} ${collar}q43 22 86 0m-72 5l-10 59`, scarf, 15);
    line(c, `M${a.headX - 43} ${collar - 4}q43 22 86 0`, wash(sand, .63), 3);
    line(c, a.folds, wash(sand, .24), 2.5);
    if (i === 2) {
      fill(c, "M109 82Q123 66 138 73L149 78L151 73L156 82L167 79L169 90L181 85V24H106Z", mix(C.machine, C.paper, .5));
      fill(c, "M116 57C130 37 160 46 174 60Q165 27 146 28Q126 27 116 57Z", wash(sand, .8));
      fill(c, "M120 359Q140 457 126 587L149 586L189 356L175 280Z", wash(C.ink, .46));
      line(c, "M94 597Q108 603 123 594M126 573Q150 580 162 565M190 295Q201 305 216 302", wash(sand, .46), 2);
      line(c, "M111 69Q147 36 173 69M116 54Q136 26 166 46", wash(C.ink, .54), 2);
    }
    line(c, shape, wash(sand, .34), 5);
    grain(c, shape, .48);
    c.restore();
    if (i === 2) {
      line(c, "M207 335L233 607M230 605H236", C.ink, 7.4);
      line(c, "M200 340Q178 459 201 371L205 335", C.ink, 3);
    }
  }));
}

// The same gold and green as the two systems in the opening, simplified
// to the few branches, nodes and folds visible at this distance.
function lights(c: Pen, i: number, t: number) {
  const a = ages[i];
  const u = ease(t, .22, 1.04);
  c.translate(a.centre, a.headY);
  const dx = a.headX - a.centre;
  const pulse = .5 + .5 * sin(2.7 * t);
  faded(c, ease(t, 0, .55), () => {
    bloom(c, dx, 0, 38, 41, C.energy, .33 + pulse * .24, 17);
    c.translate(dx, 0);
    c.rotate(.08);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fill(c, "M0 6Q15 -2 15 8Q16 18 4 18L0 15", C.energy);
      fill(c, "M0 8V-12Q2-20 10-16Q16-16 17-9Q23-3 19 4Q18 12 10 11Q5 15 0 8Z", honey);
      line(c, "M0-13V9M7-16Q11-9 4-6M17-9Q14-2 8-2Q2 0 5 5M18 3Q12 2 10 8M2 13L12 12", C.proton, 1.6);
      c.restore();
    }
  });
  drawn(c, `M${dx} 11Q0 37 0 72V182`, 188, u, honey, 5.2);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    drawn(c, "M0 83Q46 95 62 128L68 162", 122, u, honey, 3.8);
    faded(c, ease(t, .57, .67), () => {
      for (let j = 0; j < 5; j++)
        line(c, `M0 ${97 + j * 13}q24 1 34 ${18 - j * 1.9}`, wash(honey, .75), 1.76);
      line(c, "M15 51Q18 91 34 110Q56 129 27 178", mint, 4);
      bloom(c, 42, 121, 26, 32, mint, .56 + pulse * .32, 21);
      for (const [x, y] of [[16, 59], [20, 77], [38, 114], [49, 125], [38, 135]]) {
        fill(c, oval(x, y, 5, 7, -.32), jade);
        dot(c, x - 1, y - 2, 2.5, C.paper);
      }
    });
    c.restore();
  }
}

export function lifetime(c: Pen, t: number, way: number, life: number) {
  coast(c, t, .8, 0);
  c.drawImage(sandbar(), 0, 0, W, H);
  ages.forEach((a, i) => {
    const since = t - way;
    const adult = ease(t, lerp(way, life, .29), 1.65);
    const old = ease(t, life, 1.7);
    faded(c, [1 - adult, adult * (1 - old), old][i], () => {
      c.translate(493, 440);
      c.scale(a.scale, a.scale);
      c.translate(-a.centre, -a.sole);
      const shape = new Path2D(a.outline);
      c.save();
      c.translate(0, a.sole - 2);
      c.transform(1, 0, (.18 - .15 * i), -.48, 0, 0);
      c.translate(0, -a.sole);
      fill(c, shape, wash(indigo, .48));
      if (i === 2) {
        c.translate(-2, 55);
        line(c, "M207 335L233 607", wash(indigo, .51), 7);
      }
      c.restore();
      c.drawImage(silhouette(i), 0, 0, 300, 660);
      c.clip(shape);
      lights(c, i, since - .27);
    });
  });
}
