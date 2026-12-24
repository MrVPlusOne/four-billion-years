// A sentence with a picture. When its words come apart, the illustration
// goes out of register too. The ink stays attached to its piece of paper.
import { lang } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, mix, wash } from "../kit";

const green = mix(C.ok, C.ink, .23), black = mix(C.ink, C.machine, .13);
const ochre = mix(C.proton, C.energy, .4), sepia = mix(C.ink, ochre, .29);

function coat(c: Pen, outline: string, color: string, paint: () => void) {
  const body = new Path2D(outline);
  fill(c, body, color);
  c.save();
  c.clip(body);
  paint();
  grain(c, body, .52);
  c.restore();
  line(c, body, black, 2.5);
}

// Hand tracings in the coordinates of the 480-wide photographs.
// PxHere 751331, public domain. The nearer arm crosses the other below the muzzle.
function panda(c: Pen) {
  coat(c, `M139 169Q108 199 84 211Q53 226 70 277Q39 322 80 340L96 366H399
    C398 304 418 218 371 158L308 66L276 47L143 135Z`, black, () => {
    bloom(c, 350, 215, 70, 100, C.machine, .38, 8);
    bloom(c, 130, 329, 82, 44, C.machine, .34, 4);
    bloom(c, 183, 245, 142, 46, C.ink, .8, 1);
    line(c, "M75 294C126 242 215 290 252 246L332 193", C.ink, 6);
    for (let i = 0; i < 11; i++) line(c, `M${72 + i * 6} ${267 - i * 6}q-5 -20 18 -36`, wash(C.machine, .56), 1.4);
  });
  fill(c, "M161 64C142 42 163 11 182 25L201 44Z", black);
  coat(c, `M144 167C112 156 128 90 166 51Q206 11 276 39L303 62Q343 109 381 173
    Q347 154 316 176L264 200Q228 225 199 203Q146 237 141 187Z`, C.paper, () => {
    bloom(c, 256, 165, 112, 85, C.dead, .73, 12);
    bloom(c, 276, 61, 45, 126, ochre, .2, 7);
    bloom(c, 215, 178, 49, 44, C.machine, .23, 6);
    fill(c, "M140 184Q153 193 177 191L209 171Q181 228 149 212Z", wash(C.machine, .24));
    for (let i = 0; i < 10; i++) line(c, `M${239 + i * 6} ${205 - i * 3}l7 -14`, wash(sepia, .45), 1.2);
  });
  for (const d of [
    "M270 58C273 20 302 3 317 26C328 54 320 83 286 71Z",
    "M139 145Q144 123 159 110Q168 123 150 153Z",
    "M198 143C198 123 211 119 222 132C234 151 234 172 218 172Q201 166 198 143Z",
  ]) coat(c, d, black, () => bloom(c, 298, 27, 26, 26, C.machine, .39, 2));
  dot(c, 210, 142, 6, sepia);
  dot(c, 209, 141, 3.5, C.ink);
  dot(c, 208, 140, 1.7, C.card);
  fill(c, "M144 185Q152 193 176 191C190 193 166 211 154 201Q146 198 144 185", black);
  line(c, "M161 203L162 208Q178 216 202 198", black, 3);
  dot(c, 155, 133, 2.4, C.dead);
  line(c, "M149 188L159 189M170 194L176 193", C.dead, 1.5);
  for (let i = 0; i < 14; i++) line(c, `M${72 + i * 7} ${308 - i * 2}q18 -18 31 -14`, wash(C.machine, .4), 1.5);
}

function bamboo(c: Pen) {
  line(c, "M143 222Q194 186 309 189", green, 4);
  for (const [x, y, dx, dy] of [[147, 218, 13, 52], [167, 209, 14, 40], [197, 201, 9, 80], [199, 201, 28, 70], [201, 202, 46, 63], [229, 197, 71, -20], [237, 195, 80, 4], [168, 209, -80, 24]]) leaf(c, x, y, dx, dy);
}

function leaf(c: Pen, x: number, y: number, dx: number, dy: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(dy, dx));
  c.scale(Math.hypot(dx, dy) / 80, 1);
  fill(c, "M0 0Q23 -18 80 3Q37 4 0 0", mix(green, C.energy, .19));
  fill(c, "M0 0Q21 -4 80 3Q29 12 0 0", green);
  line(c, "M0 0Q30 -4 68 2", wash(C.paper, .55), .9);
  c.restore();
}

// PxHere 1374224. Tabby perched on a post, seen in profile.
function cat(c: Pen) {
  fill(c, "M121 542H318V615H121Z", sepia);
  coat(c, `M135 605Q122 537 175 537Q207 556 233 544Q267 586 285 560
    Q335 583 313 522C319 461 376 367 400 320Q441 217 373 149Q345 106 305 95
    Q278 64 255 58Q249 65 252 93L205 67Q210 82 228 118Q182 149 199 194
    L192 216Q201 232 205 233C140 264 106 328 71 400Q57 425 75 505L77 605Z`,
    mix(C.dead, ochre, .21), () => {
      bloom(c, 181, 396, 130, 150, sepia, .64, 8);
      bloom(c, 311, 172, 90, 130, ochre, .53, 5);
      bloom(c, 351, 388, 73, 105, C.paper, .66, 2);
      fill(c, "M188 214Q228 203 262 230Q358 317 407 213Q404 310 333 318Q242 303 188 214", wash(C.paper, .68));
      fill(c, "M255 57Q303 85 300 132Q270 118 255 57", mix(C.selfish, C.paper, .65));
      fill(c, "M207 69L229 120L250 106L251 92Z", black);
      for (const d of [
        "M216 172C240 155 266 191 308 176Q282 199 244 182Z",
        "M210 201L244 182Q267 205 309 185Q289 221 241 194Z",
        "M230 238Q272 286 345 268Q406 259 405 216Q421 300 296 284Q251 278 230 238",
        "M248 267Q321 327 406 265Q365 347 248 267",
        "M195 248C110 371 211 414 210 479Q80 344 195 248",
        "M216 253Q182 338 251 409Q205 398 195 342Q188 290 216 253",
      ]) fill(c, d, black);
      for (let i = 0; i < 5; i++) {
        fill(c, `M${99 - i * 11} ${320 + i * 29}q25 86 108 120q-84 -5 -108 -120`, black);
        fill(c, `M207 ${387 + i * 29}q14 17 68 14q-46 22 -68 -14`, black);
        line(c, `M${316 - i * 7} ${443 + i * 18}l13 7`, sepia, 8);
      }
    });
  line(c, "M206 235Q215 255 243 241M247 233Q279 272 316 276M270 382L279 520Q293 546 281 565M211 466Q221 522 236 542M249 535L249 560M266 541L267 565M303 535L303 558", sepia, 3);
  fill(c, "M191 215L204 213L199 223Z", sepia);
  coat(c, "M224 166Q238 161 246 170Q221 203 224 166", C.energy, () => dot(c, 225, 175, 8, black));
  line(c, "M208 208L224 170L213 158M225 76L236 115M250 107Q246 83 256 60M305 100Q315 138 299 144", black, 5);
  dot(c, 226, 173, 2.7, C.card);
  line(c, "M201 220Q209 229 225 229M238 241Q260 258 268 261", sepia, 2);
  for (let i = 0; i < 18; i++) line(c, `M${228 + i * 6} ${276 + i * 2}l16 16`, wash(sepia, .58), 1.4);
  for (let j = 0; j < 5; j++) line(c, `M218 ${223 + j * 3}q-29 -1 -71 ${12 + j * 9}M245 ${212 + j * 4}q36 11 57 ${22 + j * 8}`, C.paper, 1.25);
}

// PxHere 655507. Retraced in the red coat called for by the sentence.
function dog(c: Pen) {
  const russet = mix(C.selfish, ochre, .36);
  coat(c, `M-8 331L2 220C12 188 52 136 64 128C79 55 157 39 221 61Q253 66 293 119
    Q297 126 297 142Q299 152 322 159L380 184Q399 189 386 223Q370 273 290 293
    Q265 303 233 286Q222 284 217 330Z`, russet, () => {
    bloom(c, 240, 112, 115, 87, C.energy, .51, 5);
    bloom(c, 317, 208, 86, 56, C.paper, .74, 8);
    bloom(c, 147, 255, 76, 73, sepia, .77, 1);
    bloom(c, 199, 81, 51, 43, C.paper, .46, 5);
    fill(c, "M392 226Q310 298 258 259Q229 249 228 267Q273 326 392 226", black);
    fill(c, "M247 111Q266 100 287 134L267 157Q230 156 222 165Z", wash(sepia, .39));
    fill(c, "M368 237Q327 280 289 283Q328 261 368 237", C.dead);
    line(c, "M55 326Q5 290 7 222", black, 20);
    line(c, "M55 326Q5 290 7 222", C.membrane, 8);
    const rng = brushRandom(4834);
    for (let i = 0; i < 15; i++) {
      const x = 303 + i % 5 * 9 + rng() * 4, y = 225 + Math.floor(i / 5) * 9 - i % 5 * 4 + rng() * 5;
      dot(c, x, y, 1.4, sepia);
      line(c, `M${x} ${y}l-10 7`, wash(sepia, .46), .96);
    }
    for (let i = 0; i < 12; i++) line(c, `M${42 + 10 * i} ${219 + i * 4}q6 13 28 10`, wash(sepia, .52), 1.3);
  });
  coat(c, "M151 74C176 79 173 133 184 184Q177 249 99 168Q75 135 65 161C51 131 92 66 151 74Z", russet, () => {
    bloom(c, 162, 188, 42, 55, C.energy, .62, 2);
    bloom(c, 79, 156, 55, 47, sepia, .59, 3);
    for (let i = 0; i < 10; i++) line(c, `M${92 + i * 7} ${109 + i * 3}q12 15 18 36`, wash(sepia, .45), 1.6);
  });
  fill(c, "M239 141Q262 110 274 146Q255 147 239 141M352 193C349 180 389 176 392 198L387 222Q362 235 352 193", black);
  fill(c, "M358 189Q370 182 385 193L368 193L364 203Z", C.dead);
  dot(c, 257, 139, 6, sepia);
  dot(c, 259, 136, 2.5, C.paper);
  line(c, "M237 138Q266 117 273 144M386 215Q354 278 273 270", sepia, 3);
}

const storybook = (zh: boolean) => cached("storybook", () => plate(960, 314, c => {
  const rng = brushRandom(127);
  bloom(c, 548, 121, 392, 132, C.membrane, .17, 6);
  bloom(c, 749, 126, 162, 135, C.energy, .2, 2);

  for (let i = 0; i < 3; i++) {
    const ridge = new Path2D();
    ridge.moveTo(0, 260);
    for (let x = 0; x <= 960; x += 8) ridge.lineTo(x, 137 + i * 42 + Math.sin(x / 61 + i * 3) * 28 + Math.cos(x / 26 + i) * 11 + 6 * rng());
    ridge.lineTo(960, 267);
    fill(c, ridge, wash(mix(green, C.membrane, .6), .18 + i * .06));
    grain(c, ridge, .3);
  }
  if (zh) {
    fill(c, "M542 203Q747 216 569 228Q518 236 721 277H330C283 251 660 219 542 203", C.water);
    for (let i = 0; i < 13; i++) line(c, `M${416 + rng() * 175} ${249 + rng() * 20}h${15 + rng() * 36}`, wash(C.membrane, .5), 1.6);
    for (const x of [32, 76, 136, 925, 858]) {
      const d = `M${x} -20q-17 133 19 285`;
      line(c, d, wash(green, .68), 9);
      for (let j = 0; j < 10; j++) {
        const k = (40 + 23 * j) / 285, sign = rng() < .5 ? -1 : 1;
        const ox = x - 34 * k * (1 - k) + 19 * k * k, y = 20 + 23 * j;
        leaf(c, ox, y, sign * (34 + rng() * 58), 51 * rng() - 12);
      }
    }
    c.save(); c.translate(97, 3); c.scale(.77, .77); panda(c); c.restore();
    for (let i = 0; i < 22; i++) leaf(c, 65 + rng() * 314, 270, 113 * rng() - 47, -rng() * 59);
  } else {
    c.save(); c.translate(383, 4); c.scale(-.46, .46); cat(c); c.restore();

  }
  c.globalCompositeOperation = "destination-in";
  const coast = new Path2D();
  coast.moveTo(0, 0); coast.lineTo(960, 0);
  for (let x = 960; x >= 0; x -= 5) coast.lineTo(x, 263 + 10 * Math.sin(x / 82) + 7 * rng());
  fill(c, coast, C.ink);
}));

function panorama(c: Pen, t: number, read: number[]) {
  const zh = lang() === "zh";
  c.drawImage(storybook(zh), 0, 0, 960, 314);
  if (!zh) {
    const seen = ease(t, read[2], .72);
    c.save();
    c.translate(882 - 12 * seen, 271);
    c.rotate(.085 * (1 - seen) + .016 * Math.sin(2 * t));
    c.scale(-.74, .74);
    c.drawImage(cached("retriever", () => plate(403, 333, p => {
      dog(p);
      p.globalCompositeOperation = "destination-in";
      const edge = new Path2D();
      edge.moveTo(0, 0); edge.lineTo(403, 0);
      for (let i = 403; i >= 0; i -= 4) edge.lineTo(i, 317 + Math.sin(i * 21) * 3 + Math.cos(i / 45) * 6);
      fill(p, edge, C.ink);
    })), 0, -323, 403, 333);
    c.restore();
    return;
  }
  // The stem rocks about the panda's mouth as it bites off a leaf.
  c.save();
  c.translate(97 + .77 * 178, 3 + .77 * 208);
  c.rotate((.025 + .085 * ease(t, read[1])) * Math.sin(5 * (t - read[1])));
  c.scale(.77, .77);
  c.translate(-178, -208);
  bamboo(c);
  c.restore();
  faded(c, ease(t, read[2]), () => {
    for (let j = 0; j < 3; j++) {
      const v = ((t - read[2]) / 2 + j / 3) % 1, arc = new Path2D();
      arc.ellipse(516, 254, 2 + v * 52, v * 9, 0, 0, 7);
      line(c, arc, wash(C.membrane, .65 * (1 - v)), 1.6);
    }
  });
  const sun = ease(t, read[3], .64);
  faded(c, sun, () => {
    c.drawImage(cached("sun", () => plate(224, 212, p => {
      bloom(p, 112, 106, 90, 77, C.energy, .28, 6);
      dot(p, 112, 106, 46, mix(C.energy, C.proton, .21));
    })), 598, -34 + 20 * (1 - sun), 224, 212);
  });
}

export function story(c: Pen, t: number, read: number[], split: number, second: number) {
  if (!split) return panorama(c, t, read);
  const pieces = [0, 124, 225, 304, 416, 572, 661, 776, 871, 960];
  for (let i = 0; i < pieces.length - 1; i++) {
    const x = pieces[i], w = pieces[i + 1] - x;
    const y = (i % 2 ? -1 : 1) * (split * (13 + (i * 37) % 18) + second * 7);
    c.save();
    c.translate((i - 4) * (split * 6 + second * 2), y);
    c.beginPath();
    c.rect(x, 0, w, 300);
    c.clip();
    panorama(c, t, read);
    c.restore();
  }
}
