import { angelfish } from "./arms-angelfish";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";

const blue = C.membrane;
const midnight = mix(blue, C.ink, 0.57);
const ochre = mix(C.energy, C.ink, .26);

function eye(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, C.ink);
  dot(c, x, y, .86 * r, C.energy);
  for (let j = 0; j < 28; j++) {
    const a = j * Math.PI / 14;
    line(c, `M${x + Math.cos(a) * r * .59} ${y + Math.sin(a) * r * .59}l${Math.cos(a) * r * .24} ${Math.sin(a) * r * .24}`, C.ink, .05 * r);
  }
  dot(c, x + .09 * r, y, .63 * r, C.ink);
  dot(c, x + .29 * r, y - .31 * r, .14 * r, C.paper);
}

/** The grown fish keeps swimming as the question turns to its skin. */
export function grownFish(c: Pen, t: number, question: number, unknown: number) {
  angelfish(c, t, 480, 253 + 2 * Math.cos(t * 1.6), 403);
  faded(c, ease(t, question), () => {
    bloom(c, 480, 251, 51, 57, C.paper, .99, 8);
    dot(c, 480, 251, 40, wash(C.paper, .92));
    say(c, "?", 480, 253, { size: 68 + 7 * ease(t, unknown), weight: 700, halo: false });
  });
}

// Profile, fin attachments, dark bands and shadows after Soulkeeper's
// Danio rerio port.jpg (Wikimedia Commons, public domain).
const danio = new Path2D("M119 274Q124 272 141 277Q124 253 167 234C246 190 449 145 605 145C733 156 845 186 941 174Q1009 218 945 281C878 275 741 322 641 341C492 368 284 371 202 340Q122 320 119 274Z");
const fork = new Path2D("M915 179C968 176 1073 119 1114 174Q1124 201 1087 230Q1139 269 1091 305C1049 326 983 291 918 277Z");
const indigo = mix(C.membrane, C.ink, .69);

function fin(c: Pen, shape: Path2D, ray: (u: number) => string, bands = "") {
  c.save();
  c.clip(shape);
  fill(c, shape, mix(C.energy, C.paper, .73));
  line(c, bands, midnight, 12);
  for (let i = 0; i <= 27; i++) line(c, ray(i / 27), wash(indigo, .65), 1.35);
  grain(c, shape, .63);
  c.restore();
  line(c, shape, midnight, 2.2);
}

function striped(c: Pen) {
  fin(c, new Path2D("M600 147Q730 108 762 119Q781 123 808 142L775 178Z"),
    u => `M${624 + 88 * u} 169Q${632 + 133 * u} 130 ${735 + u * 92} ${109 + u * 35}`);
  fin(c, new Path2D("M634 334Q659 372 697 362L749 354Q795 353 827 325L867 294L833 274Z"),
    u => `M${641 + u * 167} ${330 - u * 64}l58 48`, "M631 349Q715 357 866 289M674 361Q766 349 844 319");
  fin(c, new Path2D("M511 336Q552 369 635 347L663 328Z"), u => `M${521 + u * 35} 332l${71 + u * 27} 32`);
  c.save();
  c.clip(danio);
  fill(c, danio, mix(C.paper, C.energy, .32));
  bloom(c, 532, 164, 446, 62, indigo, .71, 54);
  bloom(c, 473, 296, 311, 79, C.energy, .68, 4);
  bloom(c, 387, 349, 287, 32, ochre, .69, 31);
  bloom(c, 219, 287, 113, 55, blue, .65, 27);
  const stripes = [
    "M270 224C438 192 647 165 999 177C671 185 431 214 270 224Z",
    "M275 231C377 244 743 175 986 190L986 206C761 203 372 282 275 231Z",
    "M303 258C456 275 782 200 991 215L991 237C758 239 407 308 303 258Z",
    "M322 294C521 296 755 250 994 250L990 264C744 262 491 331 322 294Z",
    "M347 331C541 324 776 278 911 277Q805 302 702 310Q458 344 347 331Z",
  ];
  for (const d of stripes) fill(c, d, indigo);
  bloom(c, 495, 217, 224, 23, C.card, .18, 67);
  const rand = brushRandom(18);
  for (let j = -5; j < 6; j++) {
    for (let i = 0; i < 35; i++) {
      const x = 305 + i * 19.2 + (j % 2) * 9.6;
      const y = 264 + 17 * j + 38 * Math.cos((x - 141) * .0039);
      line(c, `M${x} ${y}q21 8 2 17`, wash(j > 2 ? C.ink : C.card, .13 + .26 * rand()), 1.5);
      line(c, `M${x} ${y - 1}q16 7 9 13`, wash(C.ink, .23), 1.2);
    }
  }
  fill(c, "M251 243Q297 213 316 285Q323 338 236 345Q271 320 251 243Z", wash(blue, .43));
  line(c, "M251 231C323 224 365 342 233 346M267 243Q330 266 296 316M106 264Q133 275 150 283M135 288Q144 289 153 288", indigo, 3.8);
  for (let i = 0; i < 211; i++) {
    const a = rand() * 6.28, r = Math.sqrt(rand());
    dot(c, 277 + r * 28 * Math.cos(a), 286 + r * 39 * Math.sin(a), .4 + 2.1 * rand(), wash(i % 4 ? C.water : C.energy, .68));
  }
  grain(c, danio, .96);
  c.restore();
  line(c, "M941 174C845 186 733 156 605 145C449 145 246 190 167 234Q124 253 141 277Q124 272 119 274Q122 320 202 340C284 371 492 368 641 341C741 322 878 275 945 281", indigo, 3);
  dot(c, 157, 263, 4.1, C.ink);
  eye(c, 195, 280, 25);
  line(c, "M168 256Q194 241 220 264M170 299Q190 319 221 297", C.inkSoft, 2.8);
}

export function zebrafish(c: Pen, t: number, zoom: number) {
  c.save();
  c.translate(479 + 18 * Math.cos(t * 1.18), 254 + 9 * Math.sin(t * 1.24));
  c.rotate(lerp(-.16, -.067, zoom));
  const scale = .844 * 10 ** zoom;
  c.scale(-scale, scale);
  c.translate(-620, lerp(-234, -214, zoom));
  const wag = .9 + .1 * Math.sin(4 * t);
  c.drawImage(cached("fork", () => plate(250, 205, q => {
    q.translate(-890, -128);
    fin(q, fork, u => `M905 ${188 + 83 * u}Q1000 ${186 + 83 * u} 1135 ${118 + 212 * u}`,
      "M906 206Q1011 170 1122 213M909 223Q1042 224 1107 229M921 254Q1028 258 1101 233M930 278Q1055 290 1112 254");
  })), 930 - 40 * wag, 128, 250 * wag, 205);
  c.drawImage(cached("danio", () => plate(882, 280, q => {
    q.translate(-100, -100);
    striped(q);
  })), 100, 100, 882, 280);
  c.translate(329, 327);
  c.rotate(.11 * Math.sin(5 * t));
  faded(c, .63, () => fin(c, new Path2D("M-3 1Q44-17 126-18L109-2Q68 29 3 11Z"), u => `M1 ${8 * u}l124 ${-19 + 31 * u}`));
  c.restore();
}
