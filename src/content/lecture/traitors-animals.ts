// Field portraits. Keep facial markings, noses and the opossum's bare tail
// recognisable when an animal reappears small beside a second specimen.
import { C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, type Pen } from "../../sims/illustration";
import { ellipse, washShape } from "./plate";

const soot = mix(C.ink, C.machine, .24);
const brown = mix(C.proton, C.ink, .66);
const pink = mix(C.selfish, C.paper, .48);

function fur(c: Pen, contour: string, ink: string) {
  const shape = new Path2D(contour);
  fill(c, shape, ink);
  c.save();
  c.clip(shape);
  bloom(c, 168, 28, 168, 76, C.paper, .22, 27);
  bloom(c, 203, 159, 214, 81, C.ink, .39, 42);
  const rand = brushRandom(39);
  for (const shade of [wash(C.ink, .52), wash(C.paper, .39)]) {
    const strokes = new Path2D();
    for (let k = 0; k < 1350; k++) {
      const x = 410 * rand(), y = 175 * rand();
      const dx = (x > 281 ? -1 : 1) * (4 + 9 * rand());
      const dy = 3 + 7 * rand();
      strokes.moveTo(x, y);
      strokes.quadraticCurveTo(x - dx * .62, y + dy * .3, x - dx, y + dy);
    }
    hatch(c, shape, strokes, shade);
  }
  grain(c, shape, .9);
  c.restore();
  line(c, shape, C.ink, 1.6);
}

function eye(c: Pen, x: number, y: number, size: number) {
  line(c, `M${x - size * 1.5} ${y - 3}q${size} ${-size * 1.4} ${size * 2.8} 0`, C.ink, 2);
  dot(c, x, y, size + 1, mix(C.energy, brown, .36));
  dot(c, x + .5, y, size, C.ink);
  dot(c, x + 2, y - 2, size * .32, C.card);
}

function foot(c: Pen, x: number, y: number) {
  for (let i = 0; i < 4; i++) {
    const u = x + i * 5;
    line(c, `M${u} ${y - 5}q4 1 5 6l4 1`, C.ink, 1);
  }
}

export function devil(c: Pen, sick: boolean) {
  bloom(c, 201, 194, 161, 10, C.ink, .17, 24);
  const paws = "M149 100L188 102L175 154Q164 173 187 181L187 188H149L137 158Z M262 116L295 103L304 176L320 180L323 188H278Z";
  fill(c, paws, C.ink);
  fur(c, "M104 91C54 88 49 165 0 160Q54 178 104 131C87 144 98 161 101 184L103 194H144Q146 184 124 180L128 157Q159 146 160 133C190 154 216 155 239 145L248 189L252 195H289Q289 185 267 180L273 144Q301 136 314 111L337 114Q369 124 383 89L359 78Q355 61 332 46L309 36L293 40C262 23 231 38 203 28C167 17 108 41 104 91Z", soot);
  fur(c, "M275 64C278 45 313 25 340 51Q359 62 360 76L388 87Q389 98 371 106L347 113L328 107L316 115Q289 108 281 92", soot);
  const bib = "M275 84Q291 113 312 112L297 134Q277 130 253 93L264 100Z";
  fill(c, bib, C.paper);
  line(c, "M127 157Q161 141 160 119M232 105Q224 128 239 145M327 94Q348 107 375 99M99 132Q112 111 124 99", C.ink, 2);
  for (const ear of ["M328 43Q335 14 349 21Q362 31 347 55Z", "M289 61Q257 30 279 12Q302 0 309 50Z"]) {
    washShape(c, new Path2D(ear), C.selfish, ear.includes("289") ? 289 : 343, 36, 21, 28);
  }
  line(c, "M287 50Q269 17 287 22Q299 26 299 47M337 41Q351 19 348 36", brown);
  fill(c, "M372 82Q399 81 387 96L379 99Q375 91 372 82", C.ink);
  eye(c, 338, 66, 5);
  for (let i = 0; i < 5; i++) line(c, `M357 ${88 + i * 2}q22 ${-6 + i * 1.5} 43 ${-5 + i * 5}`, wash(C.ink, .6), .75);
  foot(c, 108, 193);
  foot(c, 253, 194);
  if (sick) {
    const patch = new Path2D("M333 101Q336 89 347 97Q356 89 365 105Q374 125 355 128Q340 134 339 121Q324 118 333 101Z");
    washShape(c, patch, C.selfish, 348, 111, 20, 17);
    line(c, "M339 105Q342 96 353 103M349 119Q359 122 361 109", brown);
  }
}

export function elephant(c: Pen) {
  bloom(c, 189, 208, 175, 12, C.ink, .14, 9);
  const grey = mix(C.machine, C.paper, .12);
  const rear = "M122 116L168 122L149 190L154 202H112ZM227 106L263 120L261 200H222L229 192Z";
  fill(c, rear, mix(C.machine, C.ink, .24));
  line(c, rear, C.inkSoft);
  const body = new Path2D("M44 98C32 49 67 10 133 17C182 19 189 40 242 24Q297 4 316 42Q337 55 336 94C336 122 332 173 357 174Q373 174 374 154L386 153Q392 190 355 194Q313 192 307 118L289 105L279 141L285 207H242L239 141Q176 163 112 140L99 195L107 207H60L62 165Q42 123 44 98Z");
  washShape(c, body, grey, 207, 109, 180, 104);
  const folds = new Path2D();
  for (let i = 0; i < 12; i++) {
    const y = 80 + 6 * i;
    folds.moveTo(301 + i, y);
    folds.quadraticCurveTo(314 + i, y + 4, 337 + i * .2, y - 3);
    folds.moveTo(63, 145 + i * 4);
    folds.lineTo(88 + 8 * Math.sin(i), 146 + i * 4);
    folds.moveTo(243, 148 + i * 4);
    folds.lineTo(267 + 7 * Math.sin(i), 151 + i * 4);
  }
  hatch(c, body, folds, wash(C.ink, .64));
  line(c, "M55 47Q34 68 23 149L15 163L25 157L28 147 M111 143Q125 100 91 77M240 142Q237 115 248 107M320 43Q312 33 296 45", C.inkSoft, 2);
  const ear = new Path2D("M283 44C269 5 222 0 205 28Q184 50 209 70L218 104Q244 145 263 118Q289 86 283 44Z");
  washShape(c, ear, C.machine, 243, 64, 46, 56);
  line(c, "M269 40Q252 13 220 29M273 61Q230 73 225 42M276 76L252 103M247 111L224 87", wash(soot, .64));
  eye(c, 305, 60, 4);
  const tusk = "M292 95Q313 126 361 98Q331 140 289 106Z";
  fill(c, tusk, C.card);
  line(c, tusk, C.ink);
  for (const x of [62, 244]) for (let k = 0; k < 3; k++) line(c, `M${x + k * 11} 206q5 -15 11 0`, C.inkSoft);
}

export function dog(c: Pen) {
  bloom(c, 203, 193, 177, 10, C.inkSoft, .16, 5);
  const far = "M103 101Q98 134 109 149L114 188H145L125 179L123 150L145 100ZM199 112L191 148L198 183L230 187L213 176L207 148L224 115Z";
  fill(c, far, brown);
  line(c, far, C.ink, 1.4);
  fur(c,"M77 73Q30 74 12 13Q14 81 68 95Q48 125 64 137L39 180Q34 192 49 192H74Q75 180 59 180L85 146Q103 133 128 108C171 99 182 129 216 125L231 187Q236 195 266 191Q270 180 249 177L251 121Q282 111 294 71Q310 65 331 72Q354 74 360 43L322 37Q314 22 291 22L273 1L268 32Q243 53 232 56C169 74 122 41 77 73Z", mix(brown, C.energy, .29));
  line(c, "M70 96Q105 63 128 108M238 66Q238 97 251 121M288 44L280 15M325 56L349 54", brown, 2);
  fill(c, "M253 52L278 74L264 99Q246 91 253 52", C.paper);
  dot(c, 356, 44, 6, C.ink);
  eye(c, 308, 35, 4);
  foot(c, 47, 190);
  foot(c, 236, 189);
}

export function opossum(c: Pen, pouch: boolean) {
  bloom(c, 227, 180, 162, 11, C.ink, .17, 2);
  const tail = new Path2D("M136 116C63 148 25 149 11 105Q3 63 36 65Q61 70 41 89Q57 73 35 69Q11 67 18 104Q33 134 126 94Z");
  washShape(c, tail, pink, 69, 101, 59, 38);
  for (let i = 0; i < 16; i++) {
    const x = 38 + i * 4;
    line(c, `M${x} ${119 - Math.cos(i / 2) * 2 - Math.max(0, i - 7)}l5 10`, wash(brown, .6), .8);
  }
  fill(c, "M132 124L147 167L178 171L163 158L170 120ZM260 120L285 162L313 166L304 156L289 120Z", soot);
  fur(c,"M97 110C90 69 161 10 231 37Q263 43 290 77L323 83L342 131L303 138L285 157L293 174L271 174L249 130Q210 142 165 136L133 157L145 171L120 176L102 151L117 131Z", mix(C.machine, brown, .36));
  const face = new Path2D("M274 73Q300 48 329 80L373 111Q352 130 309 131L281 121Q299 93 274 73Z");
  washShape(c, face, C.paper, 319, 96, 45, 40);
  fill(c, "M281 83Q259 46 274 38Q303 32 303 74Z M313 65Q299 32 315 35Q332 38 325 76Z", soot);
  line(c, "M279 56Q279 39 293 59M313 49L318 62", pink, 2.5);
  line(c, "M125 156Q175 131 141 92M252 130Q236 116 251 95M328 116L366 115", soot);
  eye(c, 326, 91, 6);
  dot(c, 372, 110, 6, pink);
  line(c, ellipse(372, 110, 6), brown);
  foot(c, 124, 173);
  foot(c, 277, 174);
  line(c, "M265 56Q255 107 288 132", C.card, 10);
  line(c, "M265 56Q255 107 288 132", C.ink, 6);
  fill(c, "M271 121l11 -7 12 13 -11 7Z", C.energy);
  if (pouch) {
    const sack = new Path2D("M162 118Q213 139 244 116Q237 169 197 153Q177 149 162 118Z");
    washShape(c, sack, brown, 205, 138, 44, 20);
    for (const x of [186, 211, 230]) {
      dot(c, x - 7, 111, 5, soot);
      dot(c, x + 7, 112, 5, soot);
      washShape(c, ellipse(x, 121, 11, 12), C.paper, x, 121, 11, 12);
      dot(c, x + 4, 120, 2.5, soot);
      dot(c, x + 8, 127, 2.6, pink);
    }
  }
}
