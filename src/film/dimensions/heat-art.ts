// The little field guide, traced in four CC0 prints from pxhere.com/en/photo/…
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";

const sepia = mix(C.proton, C.ink, .72), earth = mix(C.proton, C.energy, .41);
const fawn = mix(earth, C.dead, .54), rose = mix(C.selfish, C.paper, .54);
const wool = mix(C.paper, C.energy, .14), darkMuzzle = mix(C.ink, sepia, .52);

function coat(c: Pen, d: Path2D, hair: string, lights: number[][], shadow: string) {
  fill(c, d, hair);
  c.save(); c.clip(d);
  lights.forEach(([x, y, a, b, k], i) => bloom(c, x, y, a, b, k < 0 ? sepia : wool, Math.abs(k), 26 + i));
  fill(c, shadow, wash(sepia, .53));
  grain(c, d, .92);
  c.restore();
  line(c, d, sepia, 2.4);
}

function eye(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 2, sepia);
  dot(c, x, y, r, C.ink);
  dot(c, x - .35 * r, y - .44 * r, .22 * r, C.paper);
}

// Short cuts turn along the cheek and then down the flank.
function fur(c: Pen, d: Path2D, x0: number, y0: number, height: number) {
  const r = brushRandom(514);
  c.save(); c.clip(d);
  for (let i = 0; i < 2350; i++) {
    const x = r() * 262, y = r() * height, side = x0 > 200 ? 1 : -1;
    const a = .88 * Math.cos(x * .023 + 1.1) + .66 * y / height + .28 * r();
    const u = side * (7 + 10 * r()) * Math.cos(a), v = 15 * Math.sin(a);
    line(c, `M${x + x0} ${y + y0}q${u * .55} ${v * .42 - 1.5} ${u} ${v}`, wash(i % 2 ? C.paper : sepia, .08 + .36 * r()), .9);
  }
  c.restore();
}

function whiskers(c: Pen, x: number, y: number, dir: number) {
  for (let i = 0; i < 9; i++) {
    const h = i * 8 - 31 + Math.sin(i * 5) * 12;
    line(c, `M${x} ${y + i * 2}q${55 * dir} ${h * .8 - 12} ${dir * (80 + 26 * Math.sin(i * 2.4))} ${h}`, wash(sepia, .64), 1);
  }
}

// 937876, 480 wide. A kernel caught between the forepaws.
function rat(c: Pen) {
  const far = "M251 78Q269 59 287 42Q300 83 277 105Z";
  fill(c, far, rose); line(c, far, sepia, 2);
  const feet = "M93 251L120 282Q116 289 92 289L86 285Q72 296 60 288Q65 277 88 275L75 246 M218 259L231 276Q284 287 312 277Q308 262 268 265L247 247Z";
  fill(c, feet, rose); line(c, feet, sepia, 1.9);
  line(c, "M74 292L79 283M85 292L87 283M108 290L105 280M296 280L291 271M305 279L299 270", sepia, 1.7);
  const d = new Path2D(`M55 219Q31 152 82 83Q119 22 167 32L198 58Q254 40 293 139
    Q312 205 292 234Q274 238 256 251Q236 267 183 262Q137 257 103 271Q65 259 55 219Z`);
  coat(c, d, mix(C.dead, C.paper, .36), [[126, 85, 59, 85, -.59], [205, 213, 114, 54, .87],
    [219, 75, 31, 53, -.74], [124, 249, 55, 26, -.55], [251, 154, 45, 84, .66]],
    "M60 157Q89 185 117 159L105 223Q83 202 60 157M160 105Q181 123 206 113L164 74M164 210Q202 195 242 221L255 247Q193 235 164 210");
  fur(c, d, 45, 28, 243);
  fill(c, "M187 60Q214 56 234 67L257 125L232 98L222 104Q213 75 187 60", wash(sepia, .49));
  const near = "M169 109Q143 74 162 38Q178 40 194 82Q194 101 169 109";
  fill(c, near, fawn); line(c, near, sepia, 2.1);
  fill(c, "M169 97Q152 68 164 51Q175 64 186 81Q165 74 184 91Z", mix(rose, sepia, .43));
  fill(c, "M220 139Q223 124 236 133L247 155Q218 156 220 139", C.ink);
  eye(c, 231, 143, 9); eye(c, 291, 145, 5.5);
  line(c, "M175 90Q190 77 184 92L171 99M256 211Q262 223 270 228", wash(sepia, .86), 2.6);
  fill(c, "M264 229Q279 222 293 226L283 239Q268 241 264 229", rose);
  fill(c, "M246 237L271 234Q292 237 258 252L242 245Z", C.energy);
  const paws = "M208 229Q231 244 246 235Q248 239 236 244Q239 249 256 249Q269 251 257 260Q229 265 207 242M280 236L295 229Q302 244 288 252L269 253L272 247L283 242L272 244Z";
  fill(c, paws, rose); line(c, paws, sepia, 2);
  line(c, "M208 138Q222 112 243 134M259 227Q249 213 245 209M258 257L232 253M279 249L295 247", sepia, 1.6);
  line(c, "M218 245L231 250M242 247L251 248M280 246L279 254M289 243L298 242", wash(sepia, .58), 1.4);
  line(c, "M137 215Q153 234 212 245M89 250Q114 252 120 229", wash(wool, .71), 6);
  whiskers(c, 247, 207, -1); whiskers(c, 294, 189, 1);
}

// 1416368, 720 wide.
function rabbit(c: Pen) {
  const d = new Path2D(`M377 119L364 48Q366 20 381 56Q401 76 405 110L420 114
    Q418 74 461 78C482 78 477 129 462 135L445 145L448 157Q533 145 556 211Q572 257 539 331
    L461 338L413 355L384 342Q342 290 354 239Q310 223 336 190Q354 132 377 119`);
  coat(c, d, mix(C.machine, fawn, .57), [[401, 129, 98, 84, -.6], [478, 242, 84, 99, -.72],
    [372, 225, 82, 31, .83], [373, 289, 24, 70, .85], [543, 184, 58, 62, .49]],
    "M435 139L443 206L385 187L441 198M344 223Q426 235 450 196Q433 245 400 246L383 344L375 248Z M473 332Q450 245 487 225L485 261Q490 301 526 325Z");
  fur(c, d, 319, 95, 258);
  fill(c, "M382 110L367 42Q385 70 399 106ZM433 143C415 103 436 79 460 81C487 119 447 132 433 143Z", rose);
  line(c, "M421 104L434 148L447 137M379 115L364 42M344 215L345 225Q359 221 374 230M445 180Q465 205 433 221M501 223Q452 217 481 304", sepia, 3.3);
  fill(c, "M373 199Q392 125 421 159Q393 149 383 194L408 195L359 205Z", wash(wool, .82));
  fill(c, "M429 123Q423 86 465 80Q445 86 436 105L434 127M387 115L373 71L400 113Z", wash(sepia, .48));
  line(c, "M425 118Q423 75 463 80M371 53L389 102M333 212Q341 219 349 216", wash(wool, .82), 3);
  line(c, "M386 177Q401 143 409 179L390 178", C.ink, 5);
  fill(c, "M330 201Q340 188 353 199L345 216Q335 214 330 201", mix(rose, sepia, .45));
  eye(c, 400, 172, 10.7); whiskers(c, 337, 205, -1);
}

// 500545, first sheep from the left. Origin (55,200) in a 1280 wide print.
function sheep(c: Pen) {
  const d = new Path2D(`M45 223L50 170Q7 154 47 147Q49 126 62 119L65 112L82 111L90 102L113 110Q135 111 142 147Q171 156 156 165
    C228 157 257 182 249 260Q244 286 247 316Q244 362 228 383L224 439H205L201 387L188 356
    L174 367L165 444H149L143 389L140 453H124L118 376L106 366L97 443H81L73 365
    Q37 354 35 266L40 253Z`);
  coat(c, d, fawn, [[124, 145, 132, 85, .94], [84, 293, 70, 112, -.8], [217, 293, 77, 82, -.66]],
    "M46 160L96 135L149 163L138 239Q118 253 103 316L79 244Q50 219 46 160M60 342Q98 378 115 325L141 301L183 334L251 280L245 463H64Z");
  const r = brushRandom(857);
  c.save(); c.clip(d);
  for (let i = 0; i < 670; i++) {
    const x = r() * 250, y = r() * 270 + 99;
    line(c, `M${x} ${y}q-9 -12 9 -10`, wash(i % 2 ? wool : sepia, .14 + .23 * r()), 1 + 2 * r());
  }
  c.restore();
  fill(c, "M33 156L63 148L55 166ZM126 157Q137 142 155 158L139 166ZM55 160Q103 126 133 164L106 222H81Z", sepia);
  const muzzle = "M73 185Q86 151 108 171L117 188L104 221Q70 228 73 185";
  fill(c, muzzle, wool); line(c, muzzle, sepia, 2);
  fill(c, "M79 192L105 193Q102 208 92 204Q79 202 79 192", C.ink);
  line(c, "M92 202V212M82 211Q93 216 103 211", sepia, 2);
  line(c, "M63 152Q85 128 118 147M71 146L92 136L111 141", wash(wool, .45), 6);
  eye(c, 66, 165, 5); eye(c, 118, 165, 5);
}

// 552443, Highland cattle in long grass. Keep the straw over the feet.
export const ox = new Path2D(`M169 141Q186 130 224 131Q241 127 247 114Q268 82 320 95
 Q354 88 389 112C437 135 491 110 508 172Q513 205 498 250L501 349L464 349L458 319L452 283
 Q447 279 442 287L432 339L412 343L405 287Q388 290 387 307L376 351L346 348L341 313
 Q318 317 297 307L283 349L258 345L249 304
 L226 253Q194 268 181 250L163 207Q139 205 131 183Q142 166 167 165Z`);

const nearHorn = "M237 136Q266 138 291 144Q268 94 297 71Q281 95 306 140Q317 170 284 162L242 157";

function highland(c: Pen) {
  coat(c, ox, mix(C.proton, sepia, .53), [[211, 146, 71, 46, .75], [283, 257, 82, 93, -.84],
    [387, 151, 141, 35, .47], [463, 267, 76, 71, -.88], [423, 198, 31, 61, .33]],
    "M138 176L174 166L181 237L212 239L232 175L234 221Q289 150 313 111L278 245L328 210L289 306L313 289L326 350L177 304Z M372 128Q415 163 408 259L463 189L438 292L379 341L389 206Z");
  const r = brushRandom(55);
  c.save(); c.clip(ox);
  bloom(c, 239, 211, 67, 107, sepia, .96, 13);
  bloom(c, 416, 270, 122, 48, sepia, .81, 82);
  fill(c, "M265 109Q292 150 301 195L322 121L309 174Q330 146 321 93M400 282L446 244L440 286L413 342ZM231 210L258 273Q273 263 295 185L273 208L270 131", wash(C.ink, .57));
  c.restore();
  c.save(); c.clip(ox);
  for (let i = 0; i < 1900; i++) {
    const x = 128 + 388 * r(), y = 82 + r() * 251, l = 14 + 68 * r();
    const bend = x < 248 ? -9 : 18 * Math.cos(.057 * x) + (y < 200 ? 18 : -6);
    line(c, `M${x} ${y}q${bend + 9 * r()} ${l * .45} ${bend} ${l}`, wash([sepia, wool, C.ink, earth][i % 4], .08 + .27 * r()), r() * 1.5 + .4);
  }
  c.restore();
  for (const horn of ["M168 146Q119 164 113 151C97 134 99 90 78 88Q86 94 89 132Q95 185 138 169L164 165", nearHorn]) {
    const d = new Path2D(horn);
    coat(c, d, C.dead, [[193, 127, 115, 26, .85], [165, 174, 109, 22, -.7], [287, 83, 33, 37, -.67]], "M238 148L302 155L293 174H233");
  }
  line(c, "M242 139L290 146Q298 149 297 155M166 147L125 156M286 102Q283 117 299 144", wash(wool, .68), 2.4);
  line(c, "M305 148Q310 168 277 161L245 158M159 159Q119 181 104 162", wash(C.ink, .75), 4);
  // Locks along the poll, the lower fringe and the ears break the contour.
  for (let i = 0; i < 258; i++) {
    const x = 250 + r() * 242;
    const y = x < 390 ? 290 + 12 * Math.sin(x * .049) : 245 + r() * 28;
    const dx = 16 * r() - 12, dy = 13 + 33 * r();
    line(c, `M${x} ${y}q${dx - 2} 15 ${dx} ${dy}`, wash(i % 4 ? sepia : earth, .26 + .52 * r()), .5 + r());
  }
  for (let i = 0; i < 112; i++) {
    const x = 249 + r() * 120, y = 91 + 20 * ((x - 310) / 61) ** 2;
    line(c, `M${x} ${y + 12}q-10 -6 ${16 * r() - 6} ${-r() * 22}`, wash(sepia, r() * .58), .84);
    line(c, `M${136 + 36 * r()} 179q-1 15 ${r() * 7} ${12 + 25 * r()}`, wash(sepia, r() * .8), .83);
  }
  // The fringe falls over the sockets and hides both eyes.
  for (let i = 0; i < 170; i++) {
    const x = 165 + r() * 81, y = 147 - 14 * Math.sin(Math.PI * (x - 162) / 82);
    const h = 32 + r() * 58, dx = (x - 199) * .24 + 14 * r() - 8;
    const bend = 24 * r() - 14;
    fill(c, `M${x} ${y}q${dx + bend} ${h * .3} ${dx * .65} ${h}Q${x + dx + bend + 4} ${y + h * .3} ${x} ${y}`,
      wash([wool, C.ink, earth, sepia][i % 4], .16 + r() * .55));
  }
  fill(c, "M178 225Q196 235 216 219Q233 251 204 258Q176 259 178 225", darkMuzzle);
  const nose = new Path2D("M180 228Q190 231 207 225Q211 241 194 247Q180 246 180 228");
  coat(c, nose, fawn, [[186, 239, 10, 6, .86], [198, 240, 13, 7, -.56]], "M182 238L186 230L206 228Q198 243 182 238");
  fill(c, "M182 229Q191 232 192 235L186 235ZM199 235Q203 227 208 228L205 232Z", C.ink);
  line(c, "M187 248Q196 251 213 246", wash(wool, .84), 1.8);
  line(c, "M246 218Q254 251 275 271M210 255Q217 260 232 251M177 235L175 220", sepia, 2.4);
  line(c, "M162 168Q159 197 181 231M187 149Q168 181 185 212M212 133Q241 159 227 207M244 147L254 197M377 123Q411 163 425 254", wash(wool, .53), 1.8);
}

const guide = [
  { paint: rat, x: 177, y: 292, w: 268, h: 274 },
  { paint: rabbit, x: 437, y: 352, w: 247, h: 323 },
  { paint: sheep, x: 141, y: 445, w: 227, h: 350 },
  { paint: highland, x: 295, y: 345, w: 440, h: 290 },
];

/** A cutaway stays registered to the breathing animal. Keep grass and horn in front. */
export function animal(c: Pen, t: number, i: number, x: number, y: number, width: number, inside?: () => void) {
  const a = guide[i], k = width / a.w, w = a.w + 214, h = a.h + 60;
  const p = cached("pasture-" + i, () => plate(w, h, q => {
    q.translate(w / 2 - a.x, a.h - a.y + 12);
    a.paint(q);
  }));
  c.save();
  c.translate(x, y); c.scale(k, k * (1 + .006 * Math.sin(2.8 * t + i)));
  c.drawImage(p, -w / 2, -a.h - 12, w, h);
  if (inside) {
    c.save(); c.translate(-a.x, -a.y); c.clip(ox);
    const cut = new Path2D(nearHorn);
    cut.rect(0, 0, 520, 370); c.clip(cut, "evenodd");
    inside();
    c.restore();
  }
  c.drawImage(cached("grass-" + i, () => plate(w, 153, q => {
    q.translate(w / 2, 111);
    const r = brushRandom(45 + i), grass = mix(C.ok, C.energy, .49);
    bloom(q, 0, 0, a.w * .53, 19, grass, .41, i + 1);
    bloom(q, 0, -9, a.w * .45, 16, C.energy, .27, i + 4);
    for (let j = 0; j < (i === 3 ? 1860 : 520); j++) {
      const f = r() - .5, x = a.w * 1.35 * f, y = r() * 24 - 6;
      const l = (11 + r() * [20, 62, 59, 67][i]) * (1 - 3 * f * f), bend = r() * 17 - 6;
      const color = [wool, grass, fawn, C.ok][j % 4];
      fill(q, `M${x} ${y}q-1 ${-.49 * l} ${bend} ${-l}Q${x + 2} ${y - l * .5} ${x + 3} ${y}`,
        wash(color, .31 + .54 * r()));
    }
  })), -w / 2, -111, w, 153);
  c.restore();
}
