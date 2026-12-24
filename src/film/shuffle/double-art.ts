// New Mexico whiptail. Outline, markings and shadows traced from Brian
// Dickerson's photograph (iNaturalist 415463346, CC0). The origin in the
// 2048 × 1360 photograph is (720, 300). The snout is at (94, 136).
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, lerp, mix, wash } from "../kit";

const ochre = mix(C.energy, C.proton, .58), sand = mix(C.paper, ochre, .28);
const umber = mix(ochre, C.ink, .67), bark = mix(C.ink, umber, .55);
const cream = mix(C.paper, C.energy, .32), sage = mix(C.inkSoft, C.energy, .33);
const jaw = mix(C.water, C.inkSoft, .23), slate = mix(C.machine, C.ink, .4);

export function sandstone() {
  return cached("sandstone", () => plate(960, 540, c => {
    const rng = brushRandom(208);
    c.fillStyle = mix(sand, C.paper, .19);
    c.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 47; i++) {
      const x = rng() * 960, y = rng() * 540;
      bloom(c, x, y, 28 + rng() * 240, 18 + rng() * 138, i % 3 ? C.paper : ochre, .13 + .18 * rng(), i + 2);
    }
    const cracks = new Path2D("M-5 458L63 451L131 429L122 420L175 405L190 414L231 395L264 396L232 400L193 420L173 411L147 421L154 430L67 457Z M957 180L870 197L827 193L788 215L745 229L763 215L790 208L823 189L864 191Z");
    fill(c, cracks, wash(umber, .39));
    line(c, "M-3 453L60 448L122 428M228 397L366 353L388 352M731 232L789 206M872 202L962 183", wash(C.paper, .76), 2);
    for (let i = 0; i < 1350; i++) {
      const x = rng() * 960, y = rng() * 540, r = .36 + 3.6 * rng() ** 4;
      const stone = oval(x, y, 1.48 * r, r, rng() - .7);
      fill(c, stone, wash(i % 4 ? umber : C.card, .05 + .18 * rng()));
      if (r > 2.6) fill(c, oval(x - r * .3, y - .4 * r, r, r * .73), wash(C.paper, .54));
    }
    for (const [x, y, size] of [[14, 321, 1.4], [78, 312, .54], [841, 232, .95], [886, 206, .67], [820, 248, .31], [122, 508, 1.76], [40, 540, 2.58]]) {
      c.save(); c.translate(x, y); c.rotate(.16 * Math.sin(x)); c.scale(size, size);
      fill(c, "M-33 8L-11 -7L34 -4L41 5L20 11L-6 10Z", wash(umber, .25));
      const rock = new Path2D("M-30 4L-21 -8L2 -15L18 -10L26 0L24 5L-6 8Z");
      fill(c, rock, mix(sand, umber, .44));
      fill(c, "M-29 3L-21 -8L2 -15L18 -10L4 -5L-6 1Z", mix(sand, C.paper, .4));
      c.clip(rock);
      bloom(c, 18, 0, 14, 8, umber, .53, 37);
      bloom(c, -15, -5, 13, 6, ochre, .34, 28);
      grain(c, rock, .6);
      line(c, "M-30 4L-6 8L24 5L26 0M-7 7L-6 1L9 -7", wash(umber, .72), .85);
      line(c, "M-4 6L-1 0M1 7L3 3M8 6L13 -4M12 6L15 0M16 5L21 -4M21 6L23 1", wash(umber, .7), .46);
      c.restore();
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .4);
  }));
}

// A dry seed stalk, just beyond the ledge.
export function grass(c: Pen, t: number) {
  c.save();
  c.translate(978, -18);
  c.rotate(.032 * Math.sin(t * 1.26));
  for (const [x, y, u, v] of [[-184, 57, -64, -25], [-121, 111, -44, 4], [-51, 156, -22, 9], [-261, 29, -111, 38]]) {
    fill(c, `M0 0Q${u - 20} ${v - 12} ${x} ${y}Q${u} ${v} 0 29`, wash(sage, .48));
    line(c, `M0 11Q${u - 8} ${v - 5} ${x} ${y}`, wash(umber, .63), 1.3);
  }
  c.restore();
}

export function whiptail(c: Pen, x: number, y: number, scale: number, angle: number, t: number, blink: number) {
  const animal = cached("whiptail", () => plate(1030, 650, p => {
    p.scale(2, 2);
    p.translate(-76, -80);
    const shadow = new Path2D("M241 244Q193 237 159 251L135 258L170 286Q198 303 222 312Q259 326 277 283L291 276Q347 372 401 395L469 399L398 315L271 229Z");
    fill(p, shadow, wash(umber, .23));
    p.save(); p.clip(shadow);
    bloom(p, 236, 267, 77, 16, bark, .27, 21);
    bloom(p, 235, 309, 39, 14, bark, .39, 27);
    bloom(p, 324, 335, 43, 43, umber, .48, 17);
    grain(p, shadow, .52);
    p.restore();
    fill(p, "M182 293Q215 308 243 286L259 253L285 262L266 274Q247 305 225 302L208 301Z", wash(bark, .48));
    line(p, "M167 287L187 295L144 298M132 276L157 278L184 290", wash(umber, .24), 1.35);
    // The far shoulder breaks the long upper contour just once.
    fill(p, "M340 175Q380 175 405 230L354 218Z", mix(jaw, slate, .59));
    line(p, "M342 176Q384 180 402 229", sage, 1.1);
    for (let i = 0; i < 6; i++) {
      const x = 351 + i * 5, y = 179 + i * 1.5 + i * i * .48;
      line(p, `M${x} ${y}q-4 3 -1 6m2-4l-1 7`, wash(cream, .6), 1.04);
    }
    const body = new Path2D("M94 136Q93 127 107 120Q132 111 148 100Q166 90 183 96L205 99C244 105 289 146 344 176C394 208 451 273 503 339L591 415L590 445C529 441 451 422 406 391C352 362 350 350 324 306Q302 275 264 251L244 227L244 216Q236 219 238 207L224 193C200 184 183 173 164 167L112 151Q95 146 94 136Z");
    fill(p, body, bark);
    p.save();
    p.clip(body);
    bloom(p, 169, 114, 109, 53, sage, .86, 12);
    bloom(p, 231, 191, 125, 79, slate, .51, 15);
    bloom(p, 352, 272, 123, 69, ochre, .34, 87);
    bloom(p, 406, 189, 90, 80, C.ink, .54, 39);
    belly(p);
    stripes(p);
    head(p);
    scales(p);
    throat(p);
    grain(p, body, .84);
    p.restore();
    line(p, body, C.ink, .98);
    line(p, "M99 127Q118 117 134 110M148 100Q167 90 184 96", sage, 1.6);
    foreleg(p);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  // Breathing moves the throat, with the near foot planted.
  c.translate(-94, -293);
  c.scale(1, 1 + .006 * Math.sin(t * 3.1));
  c.translate(0, 293 - 136);
  c.drawImage(animal, 76, 80, 515, 325);
  eye(c, blink);
  c.restore();
}

function belly(c: Pen) {
  const belly = new Path2D("M95 132L176 139L219 150Q226 159 242 171L263 197Q291 208 312 235C363 269 358 310 447 367L534 448H85Z");
  fill(c, belly, jaw);
  bloom(c, 248, 222, 69, 57, slate, .71, 33);
  bloom(c, 270, 206, 45, 38, C.ink, .34, 37);
  bloom(c, 370, 345, 58, 45, sage, .45, 19);
  fill(c, "M221 157L235 186L241 165L251 186L245 216L266 197L276 207L261 233L303 250L335 282L275 242L246 237L197 191Z", wash(slate, .72));
  line(c, "M223 155Q234 182 227 195M241 171Q245 183 236 201M252 177Q255 187 239 210M264 188L246 216M282 207Q270 218 269 236M300 213L282 240", wash(C.ink, .68), 1.3);
  line(c, "M223 168L223 190M237 168Q240 186 232 193M259 187L241 209M274 200L257 220", wash(C.paper, .61), 1.4);
  fill(c, "M258 240L274 237Q277 243 292 250Q313 265 329 287Q318 276 315 283Q296 259 267 261Z", wash(C.ink, .48));
  const ribs = new Path2D();
  for (let i = 0; i < 27; i++) {
    const u = i / 26, x = 279 + u * 135, y = 242 + 124 * u - 9 * Math.sin(2.1 * Math.PI * u);
    ribs.moveTo(x, y);
    ribs.quadraticCurveTo(x - 11, y + 6, x - 10, y + 33);
  }
  c.save(); c.translate(1.2, 0);
  line(c, ribs, wash(C.paper, .48), 1.23);
  c.restore();
  hatch(c, belly, ribs, wash(C.ink, .67));
}

function stripes(c: Pen) {
  // Six pale stripes taper into the mottling behind the head.
  const tracks = [
    "M209 101C241 107 291 152 341 179C401 220 472 311 505 348",
    "M210 106C283 126 295 166 354 198S446 299 501 355",
    "M190 110Q219 112 239 121C273 137 300 178 352 212C404 248 421 295 502 362",
    "M174 116L221 121C266 147 285 188 340 228S399 302 489 362",
    "M187 133Q204 128 216 136L233 151L248 155C283 188 293 209 334 246C381 282 392 329 461 373",
    "M224 150L258 188Q290 204 322 242C353 278 374 331 425 365",
  ];
  tracks.forEach((path, i) => {
    const w = [2.1, 3.4, 4.5, 5.3, 5.1, 4.1][i];
    line(c, path, wash(sand, .41), w + 2.6);
    line(c, path, cream, w);
    line(c, path, wash(C.paper, .6), w * .39);
  });
  const rng = brushRandom(778);
  for (let i = 0; i < 69; i++) {
    const u = rng(), x = 271 + u * 159, y = 180 + u * 170 + 16 * rng();
    fill(c, oval(x, y, 1 + 2 * rng(), 1 + rng(), .86), wash(cream, rng() * .61));
  }
}

function scales(c: Pen) {
  const rng = brushRandom(233), dark = new Path2D(), light = new Path2D();
  for (let i = 0; i < 109; i++) {
    for (let j = -25; j <= 25; j++) {
      const x = 184 + i * 2.88 - j * 1.43 + .54 * rng(), y = 103 + i * 2.45 + j * 2.64 + rng();
      if (x < 239 || y > x - 46 || rng() < .17) continue;
      const cut = rng() < .56 ? dark : light;
      cut.moveTo(x, y);
      cut.quadraticCurveTo(x + 1, y + 2.3, x + 2.88, y + 1.1);
    }
  }
  line(c, dark, wash(C.ink, .52), .55);
  line(c, light, wash(C.paper, .52), .66);
}

function head(c: Pen) {
  fill(c, "M92 140Q129 116 151 126L164 134L189 124L208 132L214 149L195 159L103 146Z", mix(sage, C.water, .64));
  fill(c, "M100 127L126 121L135 114L148 114L159 101L181 96L156 92L124 104Z", wash(C.paper, .52));
  fill(c, "M97 141L148 146L175 147L200 142L215 150L195 171L156 166L112 151Z", wash(slate, .56));
  bloom(c, 156, 115, 56, 36, jaw, .51, 34);
  bloom(c, 198, 136, 40, 28, sage, .36, 59);
  line(c, "M96 141C113 139 135 145 154 148C170 151 189 149 203 150", C.inkSoft, .87);
  line(c, "M99 142C131 143 153 155 182 150M175 153L206 155", wash(C.paper, .69), 1.32);
  line(c, "M174 129L188 125L208 127M119 126L140 124L148 128", wash(C.ink, .53), 2.7);
  const facets = new Path2D("M96 132L101 133L109 124L105 120M110 140L113 134L119 132L118 123L126 117L136 117L145 110L151 101M113 134L109 130M126 142L127 134L119 132M127 134L139 133L143 141L141 145M139 133L134 126L136 117M145 110L160 111L167 100L166 94M160 111L153 117L144 114L141 123M167 100L185 102L193 98M185 102L180 112L168 114L160 111M172 116L184 120L181 128L190 134L185 144L165 149L161 142L143 141M180 112L194 114L201 107L200 98M194 114L192 124L181 128M191 134L201 133L209 139L204 148M156 149L161 142M107 145L112 150M122 146L125 154M137 149L139 159M151 152L153 162M166 152L170 162");
  line(c, facets, wash(C.ink, .47), .61);
  line(c, "M119 132L127 133L137 132M144 140L158 141M148 110L159 109M163 110L168 102L181 103M188 143L191 135L201 134", wash(C.card, .55), .84);
  fill(c, oval(105,132,3.4,2,-.58), C.ink);
  line(c, "M101 131Q102 128 108 129", cream, .94);
  fill(c, "M215 141Q207 142 209 152Q211 161 219 156Q227 147 215 141Z", C.ink);
  line(c, "M220 144Q226 149 218 157Q214 161 210 157", sage, 2);
  line(c, "M207 151Q206 142 214 140M214 161L202 171M205 158L193 165", wash(C.paper, .71), .93);
  bloom(c, 176, 165, 32, 11, jaw, .54, 22);
  line(c, "M151 124Q154 115 166 115L175 119Q166 130 151 124", bark, 2);
  line(c, "M148 124C155 110 173 112 178 122M148 127Q158 142 177 128", wash(cream, .68), 2.1);
  line(c, "M148 127Q158 144 181 127", wash(C.ink, .62), .72);
  const rng = brushRandom(16);
  for (let i = 0; i < 142; i++) {
    const x = 121 + rng() * 110, y = 94 + rng() * 57;
    if (Math.hypot(x - 164, y - 124) < 13 || Math.hypot(x - 216, y - 150) < 9) continue;
    fill(c, oval(x, y, .43 + rng() * 1.25, .35 + rng() * .6, -.45), wash(i % 2 ? C.card : C.ink, .16 + rng() * .4));
  }
}

function eye(c: Pen, blink: number) {
  const eye = new Path2D("M153 126C156 116 170 116 173 122Q166 139 153 126Z");
  c.save();
  fill(c, eye, C.ink);
  c.clip(eye);
  dot(c, 163, 125, 7.8, mix(bark, C.energy, .48));
  dot(c, 162.5, 125, 6.4, C.ink);
  dot(c, 159.5, 121.8, 1.45, C.paper);
  // Lower eyelid slides up. The iris underneath it stays round.
  const lid = `M151 ${lerp(129, 125, blink)}Q163 ${lerp(141, 112, blink)} 176 ${lerp(127, 121, blink)}`;
  fill(c, lid + "V137H151Z", mix(jaw, sage, .36));
  line(c, lid, C.inkSoft, .68);
  c.restore();
  line(c, "M152 126Q160 115 174 122", C.ink, 1.12);
}

function throat(c: Pen) {
  fill(c, "M209 162Q230 160 237 140Q244 169 263 181L273 192L265 232Q248 219 222 195L204 184Z", wash(umber, .29));
  line(c, "M218 160Q229 183 224 191M243 176Q240 194 234 201M254 174Q255 197 241 211M258 194Q257 198 244 210M262 193Q267 201 247 213L246 221M286 211Q275 223 277 236", wash(C.ink, .68), 1.65);
  line(c, "M218 157Q223 167 203 174M238 163Q243 173 231 196M249 178Q253 186 238 207M257 190L254 201M265 198Q268 201 250 215M288 210L280 231", wash(cream, .55), 2.06);
  const rng = brushRandom(308);
  for (let i = 0; i < 136; i++) {
    const x = 196 + rng() * 91, y = x * .9 - 23 + rng() * 34;
    line(c, `M${x} ${y}l-1.5 2`, wash(i % 3 ? C.paper : C.ink, .2 + .37 * rng()), .46 + .58 * rng());
  }
}

function foreleg(c: Pen) {
  // The outermost toes turn down onto the rock, casting narrow shadows.
  const arm = new Path2D("M264 209Q252 210 245 221Q240 235 229 246L221 257Q213 260 207 266L205 262Q201 259 200 265L199 274Q193 273 191 268L186 258Q184 253 180 251Q177 250 178 255Q183 262 184 269L186 273Q181 275 176 268L167 255Q164 249 159 251L160 255Q166 260 168 266L176 278Q170 278 164 273L151 260Q145 256 142 260Q142 263 149 265L156 273L160 278Q156 278 151 280Q148 284 153 284Q158 283 169 289Q181 296 194 297C209 299 227 290 237 280Q246 270 249 263L260 245Q267 227 264 209");
  fill(c, arm, mix(sage, jaw, .48));
  c.save(); c.clip(arm);
  bloom(c, 178, 272, 35, 23, jaw, .86, 19);
  bloom(c, 237, 262, 43, 27, bark, .81, 13);
  bloom(c, 251, 239, 26, 25, sage, .42, 27);
  bloom(c, 265, 232, 14, 31, C.ink, .66, 72);
  bloom(c, 238, 243, 10, 35, cream, .48, 73);
  bloom(c, 181, 286, 25, 7, C.ink, .43, 32);
  fill(c, "M149 280L164 282L186 290L198 290Q212 276 216 277L224 270L235 261L259 232L258 251Q225 287 197 297L169 291Z", wash(bark, .56));
  line(c, "M203 283Q219 272 226 261M207 293Q222 286 237 273", wash(bark, .83), 2.75);
  line(c, "M218 265L232 253M203 288L224 276Q239 266 238 257", wash(cream, .59), 2.1);
  line(c, "M144 259Q151 261 157 269L176 282M161 251L168 260L174 269L182 274M181 251L189 269M157 281L168 285L181 288M202 264L202 269", wash(C.paper, .8), 1.76);
  line(c, "M151 265L154 262M157 270L160 267M162 275L166 273M167 265L171 261M173 272L177 269M181 261L185 258M184 268L189 265M161 285L163 281M169 288L171 284", wash(bark, .67), .59);
  const rng = brushRandom(539);
  for (let i = 0; i < 145; i++) {
    const x = 176 + 89 * rng(), y = 218 + 79 * rng();
    line(c, `M${x} ${y}q1 1 2 0`, wash(i % 3 ? C.ink : C.paper, .18 + .3 * rng()), .6);
  }
  for (let i = 0; i < 14; i++) {
    const x = 228 + 2.13 * i + .9 * rng(), y = 266 - 3.38 * i;
    line(c, `M${x} ${y}q2 2.5 5 3m2 1l2 1m-13-6l-2-2`, wash(jaw, .35 + .37 * rng()), .46 + .28 * rng());
    line(c, `M${x + 1} ${y + .9}l2 1`, wash(C.paper, .47 + .48 * rng()), .87);
  }
  grain(c, arm, .88);
  c.restore();
  line(c, arm, wash(C.ink, .64), .68);
  line(c, "M251 216Q258 209 264 211L265 219M262 216L261 224", wash(sage, .64), 3);
  line(c, "M250 220L258 215M251 223L257 220M245 226L253 221M260 217L259 224", wash(cream, .49), .77);
  fill(c, "M144 258Q131 259 133 276Q133 262 144 261Z M160 251Q155 250 151 258Q156 253 161 253Z M178 252Q174 252 171 258Q174 254 179 254Z M152 280Q141 283 143 297Q143 286 152 283Z", bark);
  line(c, "M134 266Q135 261 142 260M144 290L150 282", wash(sand, .82), .62);
}
