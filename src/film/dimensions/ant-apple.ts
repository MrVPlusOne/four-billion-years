// A giant wētā, Deinacrida heteracantha. Outline after Matt H,
// inaturalist.org/photos/450987664, with the colouring of Jason Leduc's
// inaturalist.org/photos/465751865 (both CC0).
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";

const umber = mix(C.ink, C.proton, .33), ochre = mix(C.proton, C.energy, .53);
const straw = mix(C.paper, C.energy, .45);

function specimen() {
  return cached("weta", () => plate(620, 466, c => {
    c.translate(310, 193);
    c.scale(1.48, 1.48);
    c.rotate(.14);
    c.translate(-286, -209);
    const ink = C.ink;
    const limb = (d: string, width: number) => {
      line(c, d, ink, width);
      line(c, d, umber, width * .72);
      line(c, d, ochre, width * .27);
    };
    limb("M278 201L267 126L222 144Q216 130 207 132L200 128M311 183Q322 152 353 118L365 131L392 116", 7);
    limb("M286 205Q244 175 199 170L149 196L125 203", 9);
    limb("M122 203Q117 207 106 205M199 126Q195 131 187 126M392 116Q396 113 394 109", 2.4);
    const back = "M287 200Q260 168 199 165Q190 168 197 176Q240 181 268 207Z";
    fill(c, back, umber);
    line(c, back, ink, 1.5);
    line(c, "M200 169Q251 172 275 195", ochre, 3.2);
    for (let i = 0; i < 7; ++i) line(c, `M${197 - 7 * i} ${169 + 3.9 * i}l-11 -5`, ink, 1.6);
    const abdomen = new Path2D("M207 238Q218 236 221 218C238 205 266 194 282 184Q306 175 322 203Q326 228 280 234Q249 252 224 243L209 244L222 237Z");
    fill(c, abdomen, umber);
    c.save();
    c.clip(abdomen);
    bloom(c, 253, 211, 45, 17, C.energy, .81, 7);
    bloom(c, 273, 221, 49, 16, C.paper, .61, 16);
    bloom(c, 269, 249, 48, 23, ink, .87, 51);
    for (let i = 0; i < 9; i++) {
      c.save();
      c.translate(219 + i * 9.1, 224 - i * 4.7);
      const arc = "M-6-4Q13 5 13 44";
      line(c, arc, wash(ink, .82), 3.2);
      c.translate(2.5, 0);
      line(c, arc, wash(straw, .8), 1.55);
      dot(c, 10, 27, 1.15, ink);
      c.restore();
    }
    grain(c, abdomen, .82);
    c.restore();
    line(c, abdomen, ink, 1.5);
    const hood = new Path2D("M272 187C288 175 314 173 332 169Q360 159 365 178Q371 195 341 212L311 224Q294 193 272 187Z");
    fill(c, hood, umber);
    c.save();
    c.clip(hood);
    bloom(c, 328, 179, 38, 14, ochre, .59, 16);
    bloom(c, 346, 160, 34, 19, C.ink, .8, 6);
    bloom(c, 305, 187, 29, 6, straw, .44, 2);
    const rand = brushRandom(616);
    for (let j = 0; j < 140; j++) dot(c, 301 + 67 * rand(), 168 + rand() * 44, rand() * .86, wash(ink, .48));
    grain(c, hood, .72);
    c.restore();
    line(c, hood, ink, 1.7);
    const seams = "M284 181Q300 179 313 224M293 179Q316 182 324 218M311 172Q327 176 335 214M337 169Q348 193 342 209";
    line(c, seams, ink, 3);
    line(c, seams, ochre, .73);
    fill(c, "M350 203L359 205L369 194L365 195L367 187L361 189Z", ink);
    dot(c, 351, 190, 6, ink);
    line(c, "M346 188Q348 183 354 185M362 176L365 181", straw, 1.2);
    limb("M304 212Q309 229 326 233L360 246L351 301L355 309M330 205Q333 216 340 221Q384 194 391 196Q396 220 400 224L415 226", 7.4);
    limb("M322 233L356 244", 11);
    limb("M354 308Q369 334 355 332M415 226Q429 229 422 236M354 204L373 207L385 201", 3);
    for (const [x, y] of [[267, 126], [199, 170], [353, 118], [360, 246], [391, 196]]) {
      dot(c, x, y, 4.1, ink);
      dot(c, x - .64, y - .64, 2.88, umber);
      dot(c, x - .5, y - 1.6, 1.1, straw);
    }
    for (let j = 0; j < 12; j++) {
      line(c, `M${202 + j * 4.9} ${172 + j * 1.24}l-3 5M${316 + j * 3} ${189 - j * 1.27}l8 13`, wash(ink, .65), .7);
    }
    const femur = new Path2D("M296 207Q304 203 306 216Q307 228 290 245Q280 251 269 240Q272 229 296 207Z");
    fill(c, femur, umber);
    c.save();
    c.clip(femur);
    bloom(c, 287, 237, 12, 9, ochre, .46, 18);
    for (let i = 0; i < 12; i++) {
      line(c, `M${269 + i * 2.9} 215l16 27`, wash(C.paper, .31), .71);
    }
    c.restore();
    line(c, femur, ink, 1.6);
    line(c, "M295 211Q277 226 275 235M292 238L300 223", ochre, 2.5);
    limb("M299 213L191 291L153 318", 5.2);
    limb("M154 317Q139 329 133 319", 2.8);
    for (let i = 0; i < 9; i++) {
      const x = 268 - 11 * i, y = 235 + i * 8;
      fill(c, `M${x} ${y}l-17 2 11 5Z M${x} ${y}l-5 13 -2 -8Z`, ink);
    }
    for (let j = 0; j < 7; j++) line(c, `M${356 - j} ${254 + j * 8}l-5 6M${357 - j} ${257 + j * 8}l4 8`, ink, 1);
  }));
}

function weta(c: Pen, t: number) {
  c.save();
  c.translate(18, 64);
  c.drawImage(specimen(), -50, 0, 620, 466);
  c.translate(260, 193);
  c.scale(1.48, 1.48);
  c.rotate(.14);
  c.translate(-286, -209);
  for (const i of [0, 1]) {
    c.save();
    c.translate(361, 176 + i * 6);
    c.rotate(Math.sin(t * 2.15 + i) * .055);
    const d = i ? "M0 0Q72-73 112-66" : "M0 0Q-9-88 -83-110";
    line(c, d, umber, 1.14);
    c.setLineDash([2, 3]);
    line(c, d, C.ink, 1.65);
    c.restore();
  }
  c.restore();
}

function apple() {
  return cached("apple", () => plate(322, 355, c => {
    const p = new Path2D("M154 106C104 85 53 77 27 140C-10 221 64 338 103 342C123 346 137 331 162 337C198 350 225 341 249 317C303 252 339 131 252 97C213 81 179 104 154 106Z");
    fill(c, p, C.selfish);
    c.save();
    c.clip(p);
    bloom(c, 92, 165, 114, 91, C.energy, .64, 6);
    bloom(c, 75, 172, 63, 62, C.paper, .49, 49);
    bloom(c, 185, 258, 128, 96, C.proton, .69, 39);
    bloom(c, 249, 246, 94, 113, umber, .61, 23);
    bloom(c, 179, 316, 88, 38, C.selfish, .85, 17);
    bloom(c, 188, 104, 71, 41, C.energy, .78, 12);
    const rand = brushRandom(836);
    const cuts = new Path2D();
    for (let j = 0; j < 380; j++) {
      const x = 17 + rand() * 272, y = 76 + rand() * 259;
      dot(c, x, y, .32 + rand(), wash(straw, rand() * .67));
      const dx = ((x - 153) / 95) * (196 - y) * .34;
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x + dx, y + 15, x + dx * 1.26, y + 23 + rand() * 37);
    }
    hatch(c, p, cuts, wash(umber, .25));
    bloom(c, 221, 206, 76, 73, C.selfish, .49, 39);
    bloom(c, 99, 163, 25, 33, C.paper, .47, 33);
    grain(c, p, .37);
    c.restore();
    line(c, p, umber, 1.9);
    line(c, "M83 107Q138 123 185 106", wash(straw, .62), 2.6);
    fill(c, "M90 114Q146 125 185 108L168 123Q152 138 90 114Z", wash(umber, .71));
    fill(c, "M145 125C138 63 119 47 97 30L109 22Q150 46 153 124Z", umber);
    line(c, "M104 30Q136 51 145 102", ochre, 2.4);
    const leaf = new Path2D("M140 73C176-9 243 34 286 13Q238 83 140 73Z");
    fill(c, leaf, C.ok);
    c.save();
    c.clip(leaf);
    bloom(c, 235, 55, 68, 22, C.ink, .51, 3);
    bloom(c, 184, 33, 47, 24, C.energy, .66, 7);
    line(c, "M133 77Q215 43 263 28", straw, 1.8);
    for (let i = 0; i < 10; i++) line(c, `M${172 + i * 9} ${60 - 3.3 * i}q24 2 32 13m-33-13l17 -27`, wash(straw, .47), .91);
    grain(c, leaf, .44);
    c.restore();
    line(c, leaf, mix(C.ok, C.ink, .53), 1.5);
  }));
}

export function comparison(c: Pen, t: number, fruit: number, distant: number) {
  const meet = ease(t, fruit - .54, 1.02);
  const x = lerp(480 - 205 * meet, 132, distant), y = lerp(258 + 4 * meet, 457, distant);
  c.save();
  c.translate(x, y);
  // The head and abdomen span about 257 units. The elephant stands 462 high.
  const scale = lerp(lerp(1.067, .96, meet), 462 / (30 * 257), distant);
  c.scale(scale, scale);
  c.translate(-277, -263);
  weta(c, t);
  c.restore();
  say(c, tr("巨沙螽", "Giant weta"), x - 33, 452,
    { size: 25, weight: 630, alpha: 1 - ease(distant, .04, .4) });
  faded(c, ease(distant, .63, .37), () => {
    line(c, "M131 443L107 366H86", C.paper, 5);
    line(c, "M131 443L107 366H86", C.ink, 1.9);
    say(c, tr("巨沙螽", "Giant weta"), 112, 341, { size: 24, weight: 650 });
  });
  const show = ease(t, fruit, .64) * (1 - ease(distant, 0, .56));
  faded(c, show, () => {
    c.drawImage(apple(), 588, 76, 322, 355);
    say(c, "≈", 554, 253, { size: 62, weight: 600 });
  });
}
