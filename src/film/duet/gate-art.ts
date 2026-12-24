// The two chambers share a cast rim. The light and the landscape change.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, wash } from "../kit";

export const night = mix(C.ink, C.membrane, .18);
const iron = mix(C.machine, C.ink, .57);
export const straw = mix(C.energy, C.paper, .54);
const red = mix(C.selfish, C.proton, .37);
const sea = mix(C.membrane, C.ok, .29);
const turn = Math.PI * 2;

export function oval(x: number, y: number, rx: number, ry = rx) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, turn);
  return p;
}

// The airport traveller from the letters film, traced from https://pxhere.com/en/photo/223 (CC0).
// Backlit outline, rolled sleeves and the strip of light down each trouser leg.
const outline = new Path2D(`
  M166 101L166 70L168 74L171 58L173 62L177 50L180 53L184 45L191 50
  Q203 33 222 40L224 39Q241 42 248 55L248 52Q256 66 253 85L255 82L247 115C262 106 246 145 238 139Q223 166 236 182
  C255 193 303 198 312 227Q323 273 329 312L323 339L323 357L329 370L328 393
  L318 396Q312 428 297 468L301 475L297 486L289 490C284 506 300 555 292 570
  Q296 589 288 658L288 696L293 729Q292 786 300 857L297 870Q308 878 302 892
  C325 905 316 939 298 950Q271 962 254 955C249 939 237 915 241 895L248 867
  C241 831 229 788 239 729L231 687C216 645 219 620 209 589L207 559L198 560L190 578
  Q179 641 168 694L163 727C169 748 156 829 160 866L168 881L167 895L155 903
  Q151 938 151 955Q127 965 102 954L83 934Q73 903 101 893L104 871L97 859
  Q93 797 104 735L113 698Q101 632 113 576Q102 556 115 524L121 483L111 481L109 470
  L118 466L80 398L67 395L68 369L73 355C73 307 77 247 92 220Q102 205 136 193
  L176 165L172 130Q158 132 158 111Z M118 359L116 386L126 416L127 383Z M275 377L277 410L282 390Z`);
export const figure = new Path2D();
figure.addPath(outline, new DOMMatrix().scale(.33).translate(-199, -37));

export function traveller() {
  return cached("traveller", () => plate(110, 310, c => {
    c.translate(55, 2);
    fill(c, figure, C.ink);
    c.save();
    c.clip(figure);
    const blue = mix(C.membrane, C.machine, .38);
    bloom(c, -15, 75, 49, 91, blue, .93, 9);
    bloom(c, 33, 66, 37, 73, C.membrane, .66, 44);
    bloom(c, 0, 5, 24, 42, C.ink, .97, 26);
    c.scale(.33, .33);
    c.translate(-199, -37);
    fill(c, "M131 211Q141 303 124 362L136 433L201 475L243 467L254 324L235 361L236 237L219 336L204 276L197 389L185 291L157 321Z", wash(night, .35));
    fill(c, "M63 360L109 354L115 393L93 395L128 460L136 461L107 477L55 397ZM277 355L332 347L338 396L313 399L291 474L275 465L293 396L271 390Z", iron);
    fill(c, "M78 393L111 391L127 419L132 466L108 462ZM282 393L319 389L298 470L277 468Z", mix(iron, red, .25));
    line(c, "M69 385L110 380M280 380L326 376M78 394L110 390M284 391L327 388", wash(C.paper, .34), 3);
    fill(c, "M111 476Q166 497 232 485L300 479L312 590L104 615Z", wash(C.ink, .73));
    line(c, "M124 486Q165 504 279 490M130 255Q135 307 117 349M270 258Q261 340 284 359", wash(C.ink, .41), 4);
    fill(c, "M75 550L118 567L121 633L137 620L115 706L107 850L112 882L92 853ZM257 497Q290 532 274 636L289 596L283 810L323 882L319 493Z", wash(C.machine, .48));
    line(c, "M159 181Q207 195 232 181M137 459L167 473L125 469M292 455L262 471L288 467M113 572L140 568M259 579L288 569M115 719L133 708", wash(C.water, .28), 3);
    line(c, "M175 85L181 56L194 47M187 68L199 51M168 81L176 69M219 47L236 58", wash(straw, .48), 2.4);
    line(c, "M88 273Q89 219 117 205L165 182M229 174Q230 188 263 193L302 210L315 250M113 580L107 642M294 548L284 515", wash(straw, .83), 5);
    line(c, "M81 401L95 430M310 407L302 435M96 891L132 895M244 893Q279 900 303 885M84 928Q101 956 150 947M246 942Q302 953 315 918", wash(C.water, .38), 3);
    c.restore();
    grain(c, figure, .5);
    line(c, figure, C.ink, 1.6);
  }));
}

function landscape(c: Pen, mars: boolean) {
  const ink = mars ? red : sea;
  c.drawImage(ground(mars ? "earth" : "water"), -660, 0, 1320, 540);
  bloom(c, -151, 157, 480, 218, ink, .37, 24);
  bloom(c, 240, 38, 440, 173, mars ? C.selfish : C.membrane, .49, 41);
  bloom(c, 35, 240, 284, 97, mars ? C.energy : C.paper, .59, 54);
  const rand = brushRandom(mars ? 71 : 29);
  if (mars) {
    bloom(c, -121, 176, 120, 80, C.proton, .47, 15);
    bloom(c, 81, 80, 268, 69, C.selfish, .51, 59);
    dot(c, -98, 200, 18, mix(straw, C.paper, .68));
  } else {
    bloom(c, -95, 256, 194, 101, C.paper, .59, 4);
    bloom(c, 161, 57, 320, 52, sea, .32, 51);
  }
  for (let i = 0; i < 20; i++) {
    const x = 900 * rand() - 450, y = 85 + 178 * rand();
    bloom(c, x, y, 40 + 110 * rand(), 2 + 8 * rand(), C.paper, .14, 27 + i);
  }
  const hills = mars ? [
    "M-540 140L-277 215L-242 218L-202 247L-150 239L-139 236L-116 253L-83 250L-57 245L-27 258L50 236L76 208L83 189L139 187L145 205L201 248L254 191L466 148",
    "M-540 197L-217 225L-154 255L-141 270L-75 281L65 269L112 246L118 233L142 233L183 256L221 264L342 225L460 192",
    "M-520 224L-255 267Q-84 353 97 307T520 237",
  ] : [
    "M-500 200L-254 243L-128 229L-81 210L-69 213L-57 206L-22 225L32 208L56 186L66 187L90 161L112 185L122 183L167 232L265 219L520 169",
    "M-510 195L-263 214L-211 249L-119 255L-74 268L-44 261L31 277L100 247L141 241L178 217L234 196L341 235L523 149",
    "M-521 185L-266 228L-185 241Q-151 245-101 277L-47 293L72 304Q113 273 245 260L520 225",
  ];
  hills.forEach((d, i) => {
    const shape = new Path2D(d + "V432H-540Z");
    const base = mix(ink, C.paper, .56 - .2 * i);
    fill(c, shape, base);
    c.save();
    c.clip(shape);
    for (let j = 0; j < 13; j++) bloom(c, rand() * 820 - 410, 210 + rand() * 130, 35 + rand() * 130, 63, night, .11, 10 * i + j + 1);
    if (i === 0 && !mars) {
      fill(c, "M29 221L58 167L98 148L165 205L156 216L120 189L125 204L103 190L111 208L95 193L87 204L91 174L78 190L61 195L66 200Z", wash(C.water, .82));
      fill(c, "M88 165L75 201L65 200L38 230L67 219L59 233L91 212L81 210Z", wash(sea, .4));
    }
    if (mars && i < 2) {
      const x = i ? 120 : 83, y = i ? 233 : 187;
      fill(c, `M${x} ${y}l32 -2l-4 24l14 23l-74 23l26 -30Z`, wash(C.ink, .26));
      for (let j = 0; j < 45; j++) {
        const u = x - 26 + rand() * 79, v = y - 7 + rand() * 47;
        line(c, `M${u} ${v}l${rand() * -7} ${rand() * 30}`, wash(C.ink, .29), .8);
      }
    }
    if (mars && i === 2) {
      for (let j = 0; j < 67; j++) {
        const u = rand() * 362 - 181, v = 283 + rand() * 79;
        line(c, `M${u} ${v}l${rand() * 78} -6`, wash(j % 2 ? night : straw, .17), .6 + 1.8 * rand());
      }
    }
    grain(c, shape, .36);
    c.restore();
  });
  if (!mars) {
    fill(c, "M-530 298H530V413H-530Z", mix(sea, C.paper, .47));
    bloom(c, 45, 341, 220, 29, C.water, .48, 54);
    for (let i = 0; i < 260; i++) {
      const x = 745 * rand() - 362, y = 298 + rand() * 103;
      line(c, `M${x} ${y}h${2 + rand() * 45}`, wash(i % 3 ? C.water : night, rand() * .45), .55 + rand());
    }
  }
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const cape = new Path2D(`M${s > 0 ? 63 : 39} 362Q148 350 204 308L460 240V430H-53Z`);
    fill(c, cape, mix(ink, night, .52));
    grain(c, cape, .34);
    for (let i = 0; i < 76; i++) {
      const x = 68 + 184 * rand(), y = 361 - (x - 82) * .24 + rand() * 19;
      const h = x * (.09 + .47 * rand()) * (s === 1 ? 1 : .71);
      if (mars) {
        const r = .2 + .7 * rand();
        c.save();
        c.translate(x, y);
        c.scale(r * (.55 + rand()), r * (.24 + rand()));
        c.rotate(rand() * .53 - .25);
        fill(c, "M-4 0L0 -4L4 -4L6 -8L11 -8L17 -2L20 0Z", wash(night, .48));
        line(c, "M-4 0L0 -4L4 -4L6 -8L11 -8", wash(straw, .44), 1.3);
        c.restore();
      } else {
        const tree = new Path2D();
        const branch = (k: number, side: number) => {
          const r = (.075 + .16 * rand()) * h * k ** .72;
          tree.lineTo(x + side * r, y - (1 - k) * h);
          tree.lineTo(x + side * r * .39, y - (1 - k) * h - r * .34);
        };
        tree.moveTo(x, y - h);
        for (let j = 1; j < 19; j++) branch(j / 18, 1);
        for (let j = 18; j > 0; j--) branch(j / 18, -1);
        fill(c, tree, mix(night, sea, rand() * .23));
      }
    }
    c.restore();
  }
}

export function chamber(mars: boolean) {
  return cached(mars ? "mars" : "earth", () => plate(1320, mars ? 740 : 540, c => {
    c.translate(660, 0);
    landscape(c, mars);
    const metal = mix(iron, mars ? red : C.membrane, .22);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      const wall = new Path2D("M-1 0V34A202 202 0 0 1 130 391V406H670V0Z");
      fill(c, wall, night);
      c.clip(wall);
      bloom(c, 266, 175, 146, 211, metal, .94, 11);
      bloom(c, 298, 411, 220, 143, C.ink, .83, 35);
      line(c, oval(0, 236, 226), wash(C.ink, .54), 28);
      line(c, oval(0, 236, 236), wash(C.water, .25), 1.1);
      line(c, "M0 387H672M0 35H390", wash(C.water, .17), 1.1);
      for (const x of [264, 351, 475]) {
        const bay = new Path2D(`M${x + 18} 386V142L${x - 51} 0H${x - 15}L${x + 54} 142V386Z`);
        fill(c, bay, wash(C.ink, .67));
        c.save();
        c.clip(bay);
        bloom(c, x + 25, 254, 43, 142, metal, .84, 28);
        bloom(c, x + 32, 320, 38, 27, mars ? red : sea, .32, 52);
        c.restore();
        line(c, `M${x + 18} 383V142L${x - 51} 0`, wash(straw, .26), 1);
        line(c, `M${x + 21} 337H${x + 54}M${x + 21} 331H${x + 54}`, wash(C.ink, .67), 2.4);
        line(c, `M${x} 411V138L${x - 60} 0`, wash(C.ink, .69), 23);
        line(c, `M${x - 11} 411V138L${x - 71} 0`, wash(C.paper, .24), 1.4);
      }
      grain(c, wall, .21);
      c.restore();
    }
    const rim = oval(0, 236, 196);
    line(c, rim, C.ink, 30);
    line(c, rim, metal, 26);
    line(c, oval(0, 236, 206), wash(C.water, .54), 1);
    line(c, oval(0, 236, 190), night, 8);
    c.save();
    c.translate(0, 236);
    for (let j = 0; j < 36; j++) {
      c.rotate(turn / 36);
      line(c, "M0 190V210", night, 1.6);
      line(c, "M2 199V207", wash(C.water, .65), .9);
      if (j % 3) continue;
      fill(c, "M-11 190L-8 210H8L11 190Z", night);
      dot(c, 0, 200, 2.2, C.machine);
    }
    c.restore();
    fill(c, "M-660 389H660V740H-660Z", night);
    fill(c, "M-111 391H111L570 740H-570Z", wash(metal, .36));
    for (const y of [405, 443, 532, 622]) line(c, `M-660 ${y}H660`, wash(C.ink, .49), 2);
    bloom(c, 0, 439, 445, 43, metal, .78, 24);
    for (const x of [-320, -113, 113, 320]) line(c, `M${x} 392L${x * 5.04} 740`, wash(C.water, .21), 1.2);
    fill(c, oval(0, 417, 196, 30), C.ink);
    line(c, oval(0, 417, 196, 30), metal, 3);
    const pad = oval(0, 409, 196, 28);
    fill(c, pad, mix(metal, C.water, .25));
    line(c, pad, wash(C.water, .63), 1);
    fill(c, oval(0, 409, 141, 21), metal);
    grain(c, pad, .32);
    grain(c, new Path2D("M-660 389H660V740H-660Z"), .19);
  }));
}

export const seats = Array.from({ length: 11 }, (_, i) => {
  const x = (i - 5) * 87 - 18;
  return { x: 480 + x, y: 426 + .0001 * x * x };
});

// A long curved table, lit from beyond the audience.
export function table() {
  return cached("table", () => plate(960, 180, c => {
    c.translate(0, -380);
    const desk = new Path2D("M0 408Q480 361 960 408V473Q480 413 0 473Z");
    fill(c, desk, mix(C.energy, iron, .75));
    c.save();
    c.clip(desk);
    bloom(c, 500, 410, 264, 48, straw, .54, 54);
    bloom(c, 105, 451, 261, 47, iron, .74, 6);
    for (let i = 0; i < 18; i++) {
      const y = 413 + i * 3.6;
      line(c, `M0 ${y}Q480 ${y - 46} 960 ${y}`, wash(iron, .19), .62);
    }
    seats.forEach(({ x, y }, i) => {
      c.save();
      c.translate(x, y);
      c.rotate(.08 * Math.cos(i * 8));
      if (i % 4 === 1) {
        fill(c, "M-42 -5L-41 -16L-22 -21L-11 -15L-14 -5Z", iron);
        line(c, "M-40 -10H-13", C.paper, 4);
        line(c, "M-41 -13L-31 -21H-18", C.ink, 1.3);
      } else {
        fill(c, "M-38 -6L-30 -21H1L-4 -5Z", wash(C.paper, .72));
        line(c, "M-29 -17H-11M-30 -14H-14M-31 -11H-22", wash(iron, .54), .87);
      }
      c.restore();
    });
    grain(c, desk, .45);
    c.restore();
    line(c, "M0 408Q480 361 960 408", straw, 2.4);
    fill(c, "M0 473Q480 413 960 473V560H0Z", night);
    line(c, "M0 473Q480 413 960 473", C.ink, 16);
    line(c, "M0 468Q480 408 960 468", wash(straw, .66), 1.7);
  }));
}

// A mix of collars and coats seen from the back, with the screen light
// catching the shoulders. Leave the raised sleeve and head free to move.
export function seated(i: number, coat: string) {
  return cached(`coat-${i}`, () => plate(80, 152, c => {
    c.translate(40, 12);
    const shoulders = new Path2D("M-36 123L-32 35Q-32 16 -21 12L-8 6V-10H8V6L23 11Q30 16 31 37L37 123Z");
    fill(c, shoulders, coat);
    c.save();
    c.clip(shoulders);
    bloom(c, -18, 35, 14, 33, C.ink, .54, 14 + i);
    bloom(c, -9, 13, 19, 9, straw, .23, 7 + i);
    fill(c, "M-32 39L-28 21L-23 17L-22 47L-14 26L-17 52H-33Z", wash(C.ink, .51));
    line(c, "M-29 37L-24 20M17 19L20 34L22 43", wash(C.water, .21), 1.2);
    grain(c, shoulders, .33);
    c.restore();
    line(c, "M-35 96L-32 35Q-32 16 -21 12L-8 6V-10H8V6L23 11", C.ink, 1.4);
    line(c, "M-27 16L-11 8Q1 12 12 8", wash(straw, .63), 1.3);
    if (i % 3 === 0) fill(c, "M-12 8L-9 3Q1 6 9 3L13 8Q1 13 -12 8", wash(C.water, .52));
    if (i % 3 === 1) line(c, "M-15 12Q0 24 15 12", wash(C.ink, .55), 2.7);
    fill(c, "M-32 138V60Q-32 51 -24 51Q0 48 24 51Q32 51 32 60V138Z", C.ink);
    line(c, "M-30 97V60Q-30 53 -24 53Q0 50 24 53Q30 53 30 60V97", wash(straw, .31), 1.2);
  }));
}
