// Two herds, in the last light. Coordinates of the traces refer to cropped
// CC0 photographs from PxHere. The low grass covers the feet in both fields.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { letter } from "../molecules";

const { sin, cos } = Math;
const amber = mix(C.energy, C.proton, .33), rust = mix(C.selfish, C.ink, .45);
const dusk = mix(C.ink, C.selfish, .16), leaf = mix(C.ok, C.energy, .37);
const blue = mix(C.ink, C.membrane, .27), pale = mix(C.energy, C.paper, .77);

// The two cows nearest the lens, PxHere 1226729. At the size of the
// 1200-wide print, with the pale sky above the pollarded trees cropped away.
function grazer(c: Pen, x: number, y: number, scale: number, far: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  c.translate(far ? -870 : -210, far ? -239 : -246);
  const hide = new Path2D(far
    ? `M824 236Q826 218 827 212L827 185Q827 175 833 175L846 176Q865 176 871 178
       Q897 174 901 189L910 215Q919 215 913 218Q917 228 917 237L912 236
       Q902 231 901 219Q893 218 888 214L885 218L889 234L890 237H885L881 221L879 216
       Q864 231 871 237H866L866 233Q868 224 875 210Q857 214 849 209L844 207L840 222
       L844 235L846 237H841L837 223L837 201L833 207L831 223L828 236L829 238H824Z`
    : `M151 243Q154 225 156 221L157 201L157 181Q158 171 169 171Q173 169 183 170
       Q203 169 214 172Q240 171 245 187L253 207L258 214Q267 209 261 217Q265 222 263 240
       L261 243Q255 244 254 241L244 220L230 218L225 232L227 241L222 241L221 232
       L222 219Q209 230 214 242L216 245H209L211 212Q194 218 188 207L176 202L172 224
       L175 242L177 244H171L168 226L167 205L160 219L155 241L156 244Z`);
  fill(c, hide, C.ink);
  c.save(); c.clip(hide);
  bloom(c, far ? 878 : 203, 176, 40, 16, C.machine, .55, 861);
  fill(c, far
    ? `M827 178L836 174L839 179L847 175L855 177L852 182L849 181L846 183L850 186L847 191
      L855 192L859 201Q868 207 883 201L876 211L894 212L893 214L893 244L818 245L828 191L831 196Z
      M876 174L881 183L878 189L887 182L897 182L893 167Z M900 218L907 219L910 215L918 215
      V240L907 235Q901 228 900 218Z`
    : `M165 169Q171 174 171 182L176 190L179 178L186 166ZM157 199L162 194L167 206
      L175 193L181 198L185 198Q193 217 214 210L212 225L225 211L231 220L228 245
      L208 240L172 242L154 235ZM193 170L214 174L220 172L215 166Z`, pale);
  fill(c, far ? "M821 186L849 200Q867 214 884 204L910 225L921 235V250H821Z"
    : "M144 188L206 207L220 204L247 216L249 234L183 220L168 241L144 248Z", wash(dusk, .35));
  c.restore();
  line(c, hide, dusk, .82);
  line(c, far ? "M828 186L825 230M831 176Q854 180 866 178" : "M158 181Q162 196 153 227M163 173Q166 169 175 171M185 171L212 173", wash(pale, .76), .9);
  if (far) {
    fill(c, "M907 224Q907 219 913 221L915 232Q909 229 907 224M911 234L917 232V237H913Z", dusk);
    line(c, "M909 217Q902 212 897 216L902 219M911 217L916 216", dusk, 1.6);
    dot(c, 910, 223, 1, pale);
  } else {
    fill(c, "M254 214Q247 210 243 215Q251 219 254 214M255 240L262 238L262 242L257 243Z", blue);
    line(c, "M246 214Q250 212 254 215M254 219L256 218M255 239L262 238M239 184Q240 197 250 209", wash(pale, .72), .91);
  }
  c.restore();
}

// Ankole cattle in Uganda, PxHere 1209691. One looking up, one feeding.
function ankole(c: Pen, x: number, y: number, scale: number, up: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  c.translate(up ? -524 : -240, -317);
  const shape = new Path2D(up
    ? `M464 151L471 137Q484 133 494 139L501 157Q522 163 554 161L611 153
       Q628 150 631 162Q648 170 647 194L645 217L648 266L644 318H632L634 267L625 239
       L622 302H612L617 264L608 238L597 249L591 251Q591 266 582 263L579 254L558 252L570 294
       L560 296L545 261Q542 290 546 319H532L528 268Q493 259 482 215L470 208Z`
    : `M145 310L143 279L134 270L134 246L156 228L181 193Q185 153 209 151
       Q212 143 249 149Q267 147 325 148Q350 146 366 160Q384 164 385 188
       L387 252L391 305L382 311L376 261L365 231L357 254L339 304L327 304L341 268L336 229
       Q318 241 310 240L304 252Q299 260 295 253L286 237L259 235Q269 258 276 301L268 311
       L250 268L235 313L222 315L231 264L233 234L217 235L204 253Q199 263 193 261Q180 298 166 311Z`);
  fill(c, shape, up ? dusk : mix(rust, C.proton, .46));
  c.save(); c.clip(shape);
  bloom(c, up ? 599 : 294, 178, 117, 79, amber, .38, 77);
  bloom(c, up ? 506 : 353, 214, 26, 69, C.ink, .62, 90);
  fill(c, up
    ? "M428 146L463 168L471 197L479 195L491 141L498 163L518 182Q569 205 614 182L631 157L643 195L652 137H428Z"
    : "M126 239L175 226L190 180L203 158L232 154L222 198L240 182L249 160Q283 177 326 153L344 172L355 156L380 169L350 131L210 130Z", wash(pale, .39));
  fill(c, up ? "M484 203L507 181Q531 194 545 185Q557 199 603 191L640 177L650 204V326H484Z"
    : "M143 309L166 251L197 210L220 227L238 205L247 238L240 278L260 233Q292 194 313 215Q346 229 344 156L353 209L373 232L384 258L417 213L402 351L147 343Z", wash(dusk, .73));
  line(c, up ? "M530 164Q589 161 613 155M614 151Q639 165 634 203M522 214Q532 232 532 256"
    : "M207 153Q220 148 248 151L335 150M223 226Q239 227 243 189M328 215Q343 209 358 232", wash(pale, .57), 3.2);
  c.restore();
  line(c, shape, dusk, 1.82);
  if (up) {
    const head = `M463 156Q452 147 439 154Q448 171 466 167L469 202Q468 214 483 211
      Q493 210 492 196L499 166Q516 169 522 153Q507 148 500 155L495 141Q484 132 468 137Z`;
    fill(c, head, mix(rust, amber, .27)); line(c, head, dusk, 2);
    fill(c, "M494 143L483 171L481 197L492 201L499 165L514 156L499 161L499 149ZM461 159L445 155L453 164L463 164Z", dusk);
    fill(c, "M467 150Q481 154 477 196L473 197L468 166Z M469 200Q479 193 491 199L490 205Q480 211 468 206Z", wash(pale, .67));
    line(c, "M471 203L475 202M485 202L489 202M496 167L491 170M465 165L470 168", C.ink, 4);
    dot(c, 466, 166, 1.8, pale); dot(c, 493, 167, 1.8, pale);
  } else {
    fill(c, "M180 248Q196 230 208 245Q197 253 180 248M164 267L184 260Q179 266 164 267Z", dusk);
    line(c, "M151 262L157 304M164 268L173 265M146 303L156 303", wash(pale, .57), 3.6);
  }
  const horn = up
    ? `M463 154Q401 128 399 67L396 36Q403 44 410 76Q424 119 471 137Z
       M490 138Q553 106 554 58L555 24Q577 109 501 153Z`
    : "M145 232Q97 229 74 204Q84 226 139 247ZM169 244Q202 224 185 181Q189 209 158 234Z";
  fill(c, horn, pale); line(c, horn, dusk, 3.7);
  line(c, up ? "M404 75Q416 123 464 148M498 145Q551 117 555 79" : "M104 228L139 242M165 240L185 216", amber, 3.8);
  c.restore();
}

// The shepherd in the valley, PxHere 101870. The standing figure
// with the staff, Tanzania, PxHere 1043471.
function herder(c: Pen, east: boolean) {
  c.save();
  if (east) {
    c.translate(395, 382); c.scale(-.293, .293); c.translate(-217, -657);
    line(c, "M234 667L340 230", dusk, 8);
    fill(c, `M208 218Q212 205 203 194C199 177 215 161 234 163Q269 171 262 205L264 214L260 218
      L257 230L251 237L244 237L251 275L264 379L274 398L299 431L297 452L285 450L278 440L271 472
      L258 539L240 593L214 664L184 663L189 609L172 595L180 577Z`, dusk);
    fill(c, `M197 218Q223 209 245 237L251 273L263 382L248 398L228 367L267 460L260 527L239 597
      L155 581L162 477L125 479L103 527L90 514L92 484L147 354Q162 250 178 237Z`, rust);
    fill(c, "M201 215L237 228L157 320L199 341L151 424L102 526L90 507L155 325L165 259Z M152 429L209 334L229 348L217 369Z M157 568L167 457L221 407L220 503Z", C.selfish);
    fill(c, "M240 239L202 339L153 329ZM234 342L252 249L267 382L254 394ZM164 461L229 365L256 415L190 424L171 481Z M168 573L234 488L251 416L257 539L232 532Z", wash(C.ink, .72));
    line(c, "M289 436L338 237M161 309L239 240M248 397L266 382M168 583L239 596", amber, 3);
  } else {
    c.translate(91, 393); c.scale(-.443, .443); c.translate(-119, -405);
    line(c, "M40 432L76 253", dusk, 5);
    fill(c, `M80 416L77 348L90 269L64 251L82 173L99 158L104 151L97 146L101 128L98 113
      Q115 88 134 112L137 133L128 152L157 163Q181 167 172 250L159 278L157 346L146 413H124
      L130 361L125 318L108 373L98 421Z`, blue);
    fill(c, "M89 167L130 150L165 166L178 233L168 265L154 275L88 277Z", mix(blue, leaf, .45));
    fill(c, "M89 168Q108 196 79 263L63 251L79 179Z M128 151L162 164L173 203L157 173L106 171Z", mix(amber, C.paper, .27));
    fill(c, "M91 277L160 276L154 354L141 418L127 410L129 319L107 374L98 422L75 406L75 357Z", C.ink);
    fill(c, "M65 247L81 257L69 274L66 298L54 306L57 274Z", dusk);
    line(c, "M98 116L136 126M128 151L158 163M96 176Q106 205 94 243M156 205L151 271", wash(pale, .6), 2);
  }
  c.restore();
}

// Umbrella thorn in the far light, PxHere 1226166.
function thorn(c: Pen) {
  c.save();
  c.translate(158, 307); c.scale(.91, .91); c.translate(-230, -291);
  fill(c, `M220 296Q237 248 196 219L145 198L198 208L228 229L219 197L232 227L263 191L234 238
    L238 261L261 239L314 213L276 237L258 260L264 250L237 269L233 298Z`, dusk);
  const rand = brushRandom(83);
  for (let i = 0; i < 620; i++) {
    const x = 68 + 301 * rand(), y = 205 - 33 * sin(Math.PI * (x - 68) / 301) + (x - 181) * .085;
    const r = 2 + rand() * 13;
    if (i % 7 === 0) {
      const right = x > 245, root = right ? "M266 236" : "M202 216";
      line(c, `${root}Q${x} ${y + 32 * rand()} ${x + 7} ${y - 7}`, wash(dusk, .51), .36 + rand());
    }
    const dy = sin(x * .065) * 7 + (rand() - .46) * (57 - Math.abs(x - 180) * .23);
    bloom(c, x, y + dy, r, r * .46, rand() < .2 ? rust : dusk, .4, i + 17);
  }
  for (let i = 0; i < 1330; i++) {
    const x = 68 + 301 * rand(), y = 205 - 33 * sin(Math.PI * (x - 68) / 301) + (x - 181) * .085;
    const r = .47 + rand() * 1.69, offset = (rand() - .5) * (68 - Math.abs(x - 180) * .24);
    dot(c, x, y + sin(x * .065) * 7 + offset, r, wash(i % 7 ? dusk : amber, .38));
  }
  c.restore();
}

function panorama(east: boolean) {
  return cached("pasture-" + east, () => plate(480, 540, c => {
    const rand = brushRandom(east ? 29 : 124);
    const sky = east ? mix(amber, C.paper, .39) : mix(C.membrane, C.water, .26);
    const slope = east ? mix(C.ink, C.proton, .36) : mix(leaf, C.ink, .26);
    c.fillStyle = sky; c.fillRect(0, 0, 480, 540);
    bloom(c, 246, 20, 515, 149, C.paper, .79, 2);
    for (let i = 0; i < 48; i++) {
      const x = 480 * rand(), y = 125 + rand() * 190;
      const tone = i % 3 ? (east ? C.proton : C.paper) : (east ? C.selfish : C.machine);
      bloom(c, x, y, 48 + 153 * rand(), 6 + rand() ** 3 * 28, tone, .15, 11 + i);
    }
    if (east) {
      bloom(c, 333, 231, 144, 81, C.energy, .61, 32);
      dot(c, 333, 231, 39, pale);
    }
    for (let i = 0; i < 3; i++) {
      const d = new Path2D("M0 550");
      for (let x = 0; x <= 480; x += 3) d.lineTo(x, 244 + 32 * i + sin(.013 * x + 4 * i) * (east ? 9 : 25) + rand() * 4);
      d.lineTo(480, 550);
      fill(c, d, mix(sky, slope, .23 + .13 * i));
    }
    if (east) thorn(c);
    else for (let i = 0; i < 19; i++) {
      const x = i * 28 - 20, y = 314 + 10 * cos(i * .34), h = 29 + 46 * rand();
      line(c, `M${x} ${y}v${-h}m-4 14l4 14l6 -18`, slope, 1.5);
      for (let j = 0; j < 14; j++) bloom(c, x + rand() * 31 - 17, y - h + rand() * 24, 14, 12 + 23 * rand(),
        j % 3 ? blue : leaf, .28, j + i * 16 + 2);
      for (let j = 0; j < 93; j++) {
        const a = 2 * Math.PI * rand(), r = Math.sqrt(rand());
        dot(c, x + 29 * r * cos(a), y - h + 7 + 37 * r * sin(a), 1 + 4 * rand(), wash(j % 3 ? blue : leaf, .18));
      }
    }
    fill(c, "M0 315Q182 288 480 317V550H0Z", mix(slope, C.energy, east ? .43 : .35));
    for (let i = 0; i < 60; i++) {
      bloom(c, 480 * rand(), 322 + rand() * 197, 70 + rand() * 104, 3 + rand() * 26, i % 3 ? slope : pale, .27, 32 + i);
    }
    if (east) {
      ankole(c, 180, 339, -.235, false);
      ankole(c, 501, 375, .32, false);
      ankole(c, 298, 410, .53, true);
      ankole(c, 96, 423, -.54, false);
    } else {
      grazer(c, 444, 351, -.48, false);
      grazer(c, 156, 333, .36, true);
      grazer(c, 232, 337, -.58, false);
      grazer(c, 361, 405, 1.45, true);
      grazer(c, 13, 404, -.94, true);
      grazer(c, 191, 434, 1.26, false);
    }
    herder(c, east);
    for (let i = 0; i < 4700; i++) {
      const x = 481 * rand(), y = 330 + 232 * rand();
      const h = (y - 300) * (.02 + .16 * rand());
      if (y < 413 && rand() < .74) continue;
      line(c, `M${x} ${y}q1 ${-.8 * h} ${h * .5} ${-h}`, wash(i % 7 ? slope : pale, .18 + .4 * rand()), .42 + h / 17);
    }
    bloom(c, 242, 556, 608, 125, dusk, .53, 41);
    grain(c, new Path2D("M0 0H480V540H0Z"), .21);
  }));
}

// Two independent variants in the same enhancer, −13910 C>T in northern
// Europe and −14010 G>C in East Africa. Show one example in each landscape.
export function pastures(c: Pen, t: number, start: number, north: number, east: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const u = ease(t, start, Math.min(3, north - start));
  for (const side of [-1, 1]) {
    c.save(); c.translate(side < 0 ? 0 : 480, 0);
    c.beginPath(); c.rect(0, 0, 480, 540); c.clip();
    const s = lerp(1.15, 1, u);
    c.drawImage(panorama(side > 0), 240 - 240 * s, 310 - 310 * s, 480 * s, 540 * s);
    const rand = brushRandom(side < 0 ? 151 : 30);
    for (let i = 0; i < 118; i++) {
      const x = 558 * rand() - 32, h = 17 + rand() * 103;
      const bend = 19 + 9 * sin(1.21 * t + x * .023);
      const pigment = i % 4 ? wash(dusk, .67) : wash(pale, .53);
      line(c, `M${x} 554q0 ${-h * .58} ${bend} ${-h}`, pigment, 1.6);
      if (h > 67) fill(c, `M${x + bend} ${554 - h}q6 -16 17 -20q-6 14 -17 20`, pigment);
    }
    c.restore();
  }
  line(c, "M480 0V540", C.paper, 5);
  faded(c, ease(t, north - .49, .56), () => {
    // Separate the two switches so each change belongs to its own herd.
    const paper = c.createLinearGradient(0, 0, 0, 225);
    paper.addColorStop(0, C.paper);
    paper.addColorStop(.78, wash(C.paper, .95));
    paper.addColorStop(1, wash(C.paper, 0));
    c.fillStyle = paper; c.fillRect(0, 0, 960, 225);
    line(c, "M52 78H428M532 78H908", blue, 3.5);
    say(c, tr("开关", "Switch"), 480, 44, { size: 30, color: blue, weight: 660 });
    for (const side of [-1, 1]) {
      const x = 480 + side * 240, cue = side < 0 ? north : east;
      const k = ease(t, cue, .25), out = ease(t, cue + .07, .24), back = ease(t, cue + .31, .3);
      const bases = side < 0 ? "AGCCC" : "TCGAA";
      for (let i = -2; i <= 2; i++) {
        if (i) letter(c, x + 63 * i, 111, 60, { base: bases[i + 2] });
      }
      letter(c, x, 111 + 62 * out, 60, { base: bases[2], alpha: 1 - out });
      c.save();
      c.beginPath(); c.rect(x - 34, 76, 68, 83); c.clip();
      letter(c, x, 111 - 50 * (1 - back), 60, { base: side < 0 ? "T" : "C", alpha: back, highlight: 1 });
      c.restore();
      ring(c, x, 111, 35, 46, k, rust);
      faded(c, k, () => {
        say(c, side < 0 ? tr("北欧", "Northern Europe") : tr("东非", "East Africa"),
          x, 44, { size: 30, weight: 680 });
        say(c, side < 0 ? "C → T" : "G → C", x, 181, { size: 36, weight: 710, color: rust, alpha: back });
      });
    }
  });
}
