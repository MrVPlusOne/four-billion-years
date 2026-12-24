// Figures seen from behind or at a distance. The feet all stand on the
// same rule, from the first measurement to Fisher's row.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";

export const blue = mix(C.membrane, C.ink, .42);
export const brass = mix(C.energy, C.selfish, .24);
export const brown = mix(brass, C.ink, .57);

const coats = [
  // PxHere 312 (CC0). Back and shadows, from the lakeside.
  {
    foot: [156, 856], height: 711,
    edge: `M83 848Q83 839 95 825L97 800L90 792L87 775L90 771Q78 726 87 684L85 643Q78 609 76 527
      L69 510L74 496L80 475L82 448L68 436Q58 390 62 342Q57 305 63 286L83 272L114 251L123 244L129 218
      C114 187 120 148 152 145Q173 143 198 166L197 176L202 196L198 204L199 219L186 243L187 250L228 268
      Q244 278 240 314Q247 390 241 413L228 438L234 486L245 504L238 516Q239 582 224 635L221 664
      Q232 716 222 753L224 772L215 789L212 814Q214 826 228 833Q237 837 236 850L214 855L181 856L183 796L178 781
      L181 766L178 758L177 669Q174 632 167 612L158 550L151 553L145 603Q127 660 132 708L129 753L133 766
      L129 771L131 786L126 799L129 822L125 842Q131 850 127 856L96 856Z`,
    shade: `M114 106H223L193 169L183 188Q172 181 172 205L176 219L159 213L131 224H111Z
      M53 268L99 314L107 430L155 491L175 533L98 545H42ZM192 265L237 344L226 430L200 377L212 414
      L229 444L247 467V262ZM65 575L105 618L96 745L128 815V865H67ZM162 559L199 628L193 756L215 801V863H163Z`,
    light: "M111 247Q162 251 189 245M68 504Q91 544 126 536C160 528 220 552 242 505M79 851Q99 849 128 854M182 855L238 845",
    cuts: "M205 289Q231 330 228 399M213 298L229 337M199 343Q210 402 226 430M202 485L208 520M83 361L81 425M125 557L141 572M177 675L185 691M180 755L207 765",
    ink: blue,
  },
  // The adult on the right in the shoreline photograph, PxHere 612946 (CC0).
  {
    foot: [579, 460], height: 292,
    edge: `M542 460Q541 456 557 453L565 449L566 429L565 385L553 386L548 349Q537 322 550 277L543 231Q541 222 559 211
      L553 209Q547 198 553 173Q559 167 570 168Q583 171 582 196Q594 198 591 215L609 226Q617 240 624 264Q626 275 611 287
      Q613 317 606 337L604 359Q611 389 605 415L602 438Q601 449 606 455L606 459H581Q581 455 588 449L592 406
      L590 392Q589 386 586 392L586 429Q582 447 582 454L580 460Z`,
    shade: "M533 158H606V211L591 224L584 211L560 218L541 209ZM528 237L563 291L557 341L590 381H534ZM591 216L584 246L593 267L582 279L613 286L602 324H642V208Z",
    light: "M554 224L564 218",
    cuts: "M550 254Q544 228 552 223L573 215M575 177Q579 185 578 197M583 196Q588 211 581 218M597 244Q615 275 593 283M589 288L607 290M587 320L599 340M551 377Q581 379 602 376M560 453L577 453",
    ink: mix(C.ok, blue, .63),
  },
  // Two pedestrians on Regent Street, PxHere 938709 (CC0).
  {
    foot: [183, 772], height: 696,
    edge: `M125 770L126 757L144 737L139 700L124 630L105 530L104 492L89 498Q65 483 59 454Q48 393 56 318
      L74 229Q80 198 145 178L146 155Q130 95 174 79Q232 70 226 141L217 169L222 185Q279 195 295 221
      L319 350L309 423L297 479Q282 515 269 513L270 490L262 505L263 557L253 612L260 640L246 656
      L255 687L247 692L253 723Q286 754 248 763L203 772L197 750L202 727L189 673L184 677L195 729L184 770Z`,
    shade: "M115 58H243V142L209 121L154 128L148 158L105 152ZM43 225L107 337L98 466L235 503L259 480L278 268L353 453L287 541L237 732L198 795H70Z",
    light: "M149 164L187 305L227 171M148 194L212 207",
    cuts: "M123 197L140 285L179 335M101 321L103 437M241 212L241 255L201 330M125 560L162 578M245 613L219 634",
    ink: mix(C.machine, C.ink, .35),
  },
  {
    foot: [465, 732], height: 661,
    edge: `M475 732L468 720L480 714L463 689L443 686L445 672L457 662L453 606L437 582L406 592L331 597
      Q320 579 349 531L353 494L380 464L372 408L386 363L391 252L402 217L421 176L443 144
      Q439 66 486 72Q529 66 541 151L565 181Q591 204 587 300L580 442L586 514L551 520L545 587
      L559 621L572 658L529 682L533 708L546 717L537 724L517 721L507 732Z
      M357 488L385 478L394 418L376 435Z`,
    shade: "M412 71H555L563 180L531 147Q507 176 449 153L410 214ZM369 401L424 223L413 438L504 467L530 259L598 223V785H359Z",
    light: "M493 238L481 416L476 248",
    cuts: "M428 221L411 397M539 218Q488 242 437 209M535 271L549 374M508 512L546 655M472 486L466 578L475 669M346 562Q390 572 429 558",
    ink: mix(C.selfish, C.ink, .52),
  },
  // Left adult in the same shoreline photograph, carrying sandals.
  {
    foot: [218, 940], height: 905,
    edge: `M128 940Q133 905 153 873L155 845Q143 839 139 806L121 710Q90 702 103 676L112 651L110 635L120 602
      L40 590L45 569L68 557Q66 521 78 498L97 438L102 431L109 372L124 333L117 327L122 251Q125 201 146 198
      Q165 181 201 164L194 146L189 109Q168 81 193 58Q204 34 230 39Q262 24 277 62L287 84L281 136L262 143
      L260 153L282 173L331 210Q352 224 339 297L330 343L315 350L319 402L312 416Q337 458 326 501L317 563
      L334 612L323 641Q346 665 321 686L313 801L320 823Q312 844 282 844L273 855L274 880Q308 904 294 928H235L244 865
      L245 812L246 740Q235 706 238 685L228 646L225 594L220 606L217 728L211 784L218 828L212 840L183 843
      L187 879Q212 891 186 921L184 940Z
      M110 556L126 558L118 514L130 466Q114 472 110 556ZM50 576L118 579L123 565L64 564Z`,
    shade: `M160 20H302L274 114L248 137L246 172L192 150ZM83 210L184 276L140 445L233 472L145 625L216 604V696
      L170 788L201 866L138 965H14ZM274 240Q329 346 275 436L316 501L260 596L252 747L270 835L239 940H354V221Z`,
    light: "M128 223Q192 152 322 208M175 261Q246 253 339 262M121 315Q194 342 313 335M146 405Q227 421 314 402M138 479L316 451",
    cuts: "M134 257L163 342L125 441M170 191Q228 162 289 187M244 661L284 645M131 711L182 713M248 813L280 820M118 291L139 300",
    ink: mix(brass, C.ink, .61),
  },
];

function figure(i: number) {
  const { foot: [x, y], height, edge, light, shade, cuts, ink } = coats[i];
  return cached("coat" + i, () => plate(204, 460, c => {
    const s = 450 / height;
    c.translate(102, 455); c.scale(s, s); c.translate(-x, -y);
    const body = new Path2D(edge);
    fill(c, body, mix(ink, C.machine, .27));
    c.save(); c.clip(body);
    fill(c, shade, mix(ink, C.ink, .67));
    line(c, light, mix(C.paper, ink, i === 1 ? .8 : i === 4 ? .45 : .25), [10, 2, 10, 10, 24][i]);
    line(c, cuts, wash(C.paper, .29), 2);
    bloom(c, x + height * .12, y - height * .68, .14 * height, .41 * height, C.membrane, .52, 19);
    if (!i) {
      fill(c, "M120 247L129 217L163 213L175 187L206 167V248Z", mix(brass, C.paper, .32));
      fill(c, "M111 238L159 243L165 225L173 232L172 198L129 218Z", wash(brown, .65));
      line(c, "M177 203Q168 181 180 191L182 197M155 219Q161 225 163 239M132 184Q135 163 155 155M136 185Q139 164 161 154", wash(C.ink, .58), 1.5);
    }
    bloom(c, x - .1 * height, y - height * .7, height * .12, .35 * height, C.ink, .56, 24);
    grain(c, body, .52);
    c.restore();
    line(c, body, C.ink, 1.1 / s);
  }));
}

export function person(c: Pen, x: number, foot: number, h: number, i = 0) {
  const s = h / 450;
  c.save(); c.translate(x, foot);
  c.scale(i >= coats.length ? -s : s, s);
  c.drawImage(figure(i % coats.length), -102, -455, 204, 460);
  c.restore();
}

// A board of pale maple. The same strips crop up as a height rule and
// the rails that contain the pins.
export function wood(width: number, h: number) {
  return cached(`maple-${width}-${h}`, () => plate(width, h, c => {
    const strip = new Path2D();
    strip.rect(0, 0, width, h);
    const rng = brushRandom(318);
    fill(c, strip, mix(C.paper, brass, .35));
    bloom(c, width * .7, h * .81, width * .9, h * .44, brown, .33, 38);
    bloom(c, 2, h * .4, width * .58, h * .61, brass, .51, 19);
    for (let i = 0; i < width; i += 2) {
      const y = h * rng();
      line(c, `M${i} ${y - h * .49}q${rng() * 5} ${h * .45} 0 ${h * .84}`, wash(brown, rng() * .28), .7);
    }
    grain(c, strip, .42);
    line(c, strip, brown, 3);
    line(c, `M4 0V${h}M${width - 6} 0V${h}`, wash(C.paper, .8), 1.2);
  }));
}

export function die(face: number) {
  return cached("pip" + face, () => plate(64, 64, c => {
    const side = new Path2D();
    side.roundRect(9, 9, 53, 53, 10);
    fill(c, side, mix(brass, C.paper, .23));
    line(c, side, brown, 2.7);
    const top = new Path2D();
    top.roundRect(2, 2, 52, 52, 9);
    fill(c, top, mix(C.paper, C.energy, .09));
    c.save(); c.clip(top);
    bloom(c, 49, 39, 27, 22, brass, .54, 47);
    grain(c, top, .39); c.restore();
    line(c, top, brown, 2.7);
    line(c, "M52 51L59 58M52 6L60 14M4 50L13 59", brown, 1.6);
    for (const s of [-1, 1]) {
      if (face > 1) dot(c, 28 + s * 14, 28 - s * 14, 5.3, C.ink);
      if (face > 3) dot(c, 28 + s * 14, 28 + s * 14, 5.3, C.ink);
      if (face === 6) dot(c, 28 + s * 14, 28, 5.3, C.ink);
    }
    if (face % 2) dot(c, 28, 28, face === 1 ? 9 : 5.3, face === 1 ? C.selfish : C.ink);
  }));
}
