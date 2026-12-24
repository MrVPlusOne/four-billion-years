import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { black, potted, shine } from "./tobacco-plant";

const cold = mix(C.membrane, C.water, .49);
const rim = mix(cold, C.paper, .5);
const iron = mix(black, C.machine, .26);
const copper = mix(C.selfish, C.energy, .4);

function wall(c: Pen) {
  c.drawImage(ground("night"), 0, 0, W, H);
  c.fillStyle = wash(black, .68);
  c.fillRect(0, 0, W, H);
  // A single pool of blue light on the plaster and the back edge of the bench.
  bloom(c, 508, 240, 492, 284, cold, .16, 117);
  bloom(c, 403, 338, 282, 200, cold, .22, 892);
  bloom(c, 159, 203, 201, 118, C.water, .09, 52);
  bloom(c, 756, 119, 248, 222, C.ok, .12, 91);
  const wall = new Path2D();
  wall.rect(0, 0, W, H);
  grain(c, wall, .11);
  const bench = new Path2D("M0 405L960 399V540H0Z");
  fill(c, bench, mix(iron, black, .68));
  c.save();
  c.clip(bench);
  bloom(c, 459, 425, 399, 57, cold, .28, 76);
  bloom(c, 675, 481, 211, 31, black, .9, 45);
  const rand = brushRandom(499);
  for (let i = 0; i < 86; i++) {
    const x = 280 + 740 * rand(), y = 403 + 149 * rand();
    line(c, `M${x} ${y}l${-77 - 260 * rand()} 4`, wash(rand() > .5 ? black : cold, .1), rand() * 2);
  }
  grain(c, bench, .21);
  c.restore();
  line(c, "M0 405L960 399", wash(cold, .26));
}

function pot(c: Pen) {
  const clay = mix(C.selfish, C.ink, .68);
  const body = new Path2D("M567 389L755 389L731 481Q730 497 661 498Q597 498 590 483Z");
  fill(c, body, mix(clay, black, .69));
  c.save();
  c.clip(body);
  bloom(c, 600, 456, 52, 85, copper, .59, 120);
  bloom(c, 639, 448, 34, 98, clay, .51, 22);
  bloom(c, 665, 412, 112, 21, black, .85, 27);
  grain(c, body, .44);
  c.restore();
  const lip = new Path2D("M560 387Q560 375 662 375Q762 375 762 387L759 414Q755 427 658 427Q565 425 563 414Z");
  fill(c, lip, mix(clay, black, .4));
  c.save();
  c.clip(lip);
  bloom(c, 604, 408, 57, 48, copper, .57, 90);
  grain(c, lip, .45);
  c.restore();
  const soil = new Path2D();
  soil.ellipse(661, 387, 97, 10, 0, 0, 7);
  fill(c, soil, black);
  line(c, soil, mix(copper, C.machine, .64), 2);
  line(c, "M564 387Q563 397 634 397M590 422L602 472", wash(rim, .51), 1.4);
  potted(c);
  const r = brushRandom(72);
  for (let i = 0; i < 140; i++) {
    const x = 578 + 164 * r(), y = 388 + 8 * r() - ((661 - x) / 31) ** 2;
    dot(c, x, y, r() * 2.9, mix(clay, black, .28 + r() * .66));
  }
  fill(c, "M632 393Q656 386 683 391L689 396H632Z", mix(black, clay, .23));
}

// A 35 mm film body with prism housing, rewind knob, hot shoe, focus ring and cable release.
function apparatus(c: Pen) {
  const silver = mix(C.machine, C.water, .21);
  const metal = mix(black, C.machine, .5);
  for (const [x, y] of [[185, 610], [20, 570], [345, 569]]) {
    const leg = `M168 324L${x} ${y}`;
    line(c, leg, black, 34);
    line(c, leg, metal, 21);
    line(c, leg, iron, 17);
    line(c, leg, black, 11);
  }
  fill(c, "M123 316H218V340L203 354H130Z", black);
  line(c, "M144 349H193L207 339V328M123 322H218", metal, 3);
  line(c, "M142 327L66 380 49 384", black, 12);
  line(c, "M142 322L66 374", metal, 2);
  dot(c, 204, 333, 11, iron);
  line(c, "M93 154Q83 135 54 149Q-8 186 21 340Q26 392 -12 430", black, 5);
  line(c, "M93 152Q78 136 54 149Q-8 186 21 340", metal);
  fill(c, "M73 168V145H110V166M135 138V115H173V138M201 159V143H247V160", black);
  line(c, "M73 145L109 142M136 115L172 113M201 143L246 141", silver, 2);
  for (let i = 0; i < 10; i++) line(c, `M${206 + 4 * i} 146v10`, metal);
  const body = new Path2D("M49 311L45 169Q45 163 53 161L116 157L131 124L177 122L207 157L248 155Q261 156 261 166V301Q259 312 244 312L180 319L55 320Z");
  fill(c, body, black);
  fill(c, "M50 193V165L123 161L133 126L170 127L180 159L180 189Z", iron);
  fill(c, "M180 160L205 157H254L248 179L180 189Z", metal);
  fill(c, "M166 124L176 123L206 157L182 159Z", metal);
  line(c, "M49 170Q49 163 55 163L117 158L131 124L177 122L207 157L247 155L257 159", silver, 2.5);
  line(c, "M47 193L179 189V312L52 314M49 300H177M103 158L117 133L125 133", metal, 2);
  fill(c, "M48 194L73 193V298L51 298Z", iron);
  grain(c, body, .21);
  line(c, "M180 315L255 308M182 311V193M55 194V293", metal, 1.5);
  const viewfinder = new Path2D("M35 171L64 167L65 196L35 200Z");
  fill(c, viewfinder, black);
  line(c, viewfinder, metal, 2.5);
  dot(c, 154, 214, 10, metal);
  dot(c, 154, 214, 7, black);
  line(c, "M72 211C22 336 85 444 77 558M78 215C33 354 94 439 87 558", black, 11);
  line(c, "M82 215C40 345 95 434 91 556", metal, 1.5);
  line(c, "M63 211L84 209", silver, 4);

  const lens = new Path2D("M219 187L281 182L291 175L345 172L350 166L376 164V304L350 306L344 300L290 303L281 297L219 299Q181 248 219 187Z");
  fill(c, lens, black);
  line(c, "M210 199Q214 188 220 187L281 182L291 175L345 172L350 166L376 164", silver, 2);
  line(c, "M228 193L282 189M296 181L344 178M213 200L277 197", metal, 4);
  for (let i = 0; i < 32; i++) {
    const x = 225 + 4.6 * i, y = x < 285 ? 190 : x < 348 ? 180 : 169;
    line(c, `M${x} ${y}c-23 19 -21 ${453 - 2 * y} 0 ${475 - 2 * y}`, i % 4 ? iron : metal, i % 4 ? 1.4 : 2.4);
  }
  for (const [r, ink] of [[70, silver], [67, black], [62, metal], [57, black], [48, mix(iron, C.membrane, .36)], [41, black]] as const) {
    const glass = new Path2D();
    glass.ellipse(377, 234, r * .34, r, 0, 0, 7);
    fill(c, glass, ink);
  }
  line(c, "M365 229Q366 192 378 192Q385 192 389 215", cold, 3);
  line(c, "M361 202Q368 169 380 175", rim, 2);
}

export function studio(c: Pen) {
  c.drawImage(cached("studio", () => plate(W, H, p => {
    wall(p);
    pot(p);
    apparatus(p);
    p.fillStyle = wash(black, .18);
    p.fillRect(0, 0, W, H);
  })), 0, 0, W, H);
}

/** A narrow glass spout seen over the lip of the pot. The gold grains return in the leaf. */
export function watering(c: Pen, t: number, water: number, stop: number) {
  const start = water - .77;
  const inPlace = ease(t, start, .77) * (1 - ease(t, stop, .88));
  if (!inPlace) return;
  c.save();
  c.translate(514, lerp(-45, 290, inPlace));
  const spout = new Path2D("M-143 -503L-34 -83Q-27 -54 -6 -34L11 -6L-5 4L-28 -25Q-50 -49 -57 -76L-174 -499Z");
  fill(c, spout, wash(cold, .44));
  line(c, spout, rim, 1.7);
  line(c, "M-151 -497L-45 -77Q-40 -49 -20 -33L-1 -3", wash(C.water, .65), 4);
  c.restore();
  const pour = clamp((t - water) / .32), tail = clamp((t - stop + .32) / .32);
  if (pour <= tail) return;
  const stream = new Path2D();
  for (let i = 0; i <= 28; i++) {
    const u = lerp(tail, pour, i / 28);
    stream.lineTo(514 + 94 * u, 290 + 32 * u + 66 * u * u);
  }
  line(c, stream, wash(cold, .8), 10);
  line(c, stream, C.water, 2.1);
  for (let i = 0; i < 4; i++) {
    const u = ((t - water) * 1.15 + .25 * i) % 1;
    if (u >= tail && u <= pour) dot(c, 514 + 94 * u, 290 + 32 * u + 66 * u * u, 6.6, C.energy);
  }
}

/** A last, red reflection in the shutter blades before they clear the film. */
export function shutter(c: Pen, t: number, off: number, opens: number) {
  const open = ease(t, opens, .43), fade = ease(t, opens + .36, .68);
  faded(c, ease(t, off, .54), () => {
    c.fillStyle = black;
    c.fillRect(0, 0, W, H);
    const red = mix(C.selfish, C.proton, .52);
    c.save();
    c.translate(475, 267);
    const dim = mix(black, red, (1 - fade) * .55);
    for (const r of [179, 182, 195, 206]) {
      const rim = new Path2D();
      rim.arc(0, 0, r, 0, 7);
      line(c, rim, dim, r === 182 ? 3 : .93);
    }
    for (let i = 0; i < 124; i++) {
      c.rotate(Math.PI / 62);
      line(c, "M198 0l6 -1", dim, 1.2);
    }
    const aperture = new Path2D();
    aperture.arc(0, 0, 178, 0, 7);
    c.clip(aperture);
    c.rotate(-.34 * open);
    const r = 197 * open, pitch = Math.PI * 2 / 7;
    // Each curved join starts at a corner of the widening heptagon.
    for (let i = 0; i <= 7; i++) {
      const x = r * Math.cos(pitch * i), y = r * Math.sin(pitch * i);
      if (!i) aperture.moveTo(x, y);
      else aperture.lineTo(x, y);
    }
    c.fillStyle = mix(black, C.selfish, .21);
    c.fill(aperture, "evenodd");
    c.clip(aperture, "evenodd");
    line(c, aperture, dim, 3);
    for (let i = 0; i < 7; i++) {
      c.rotate(pitch);
      line(c, `M${r} 0Q${r + 140} -28 135 -179`, dim, 2);
    }
    c.restore();
    const lamp = 308;
    shine(c, lamp, 110, 54, red, .31);
    dot(c, lamp, 110, 6, red);
    dot(c, lamp - 1, 109, 2.5, mix(C.paper, red, .53));
  });
}
