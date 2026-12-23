// Features that vary from one body to the next and may be there by accident:
// earlobes, the swirl in a cat's coat, the number of petals on a flower.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, dot, fill, grain, line, plate } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";

const SKIN = () => mix(mix(C.proton, C.energy, .45), C.paper, .62);
const FUR = () => mix(mix(C.energy, C.proton, .4), C.paper, .55);
const BAND = () => mix(mix(C.energy, C.proton, .5), C.ink, .5);
const PETAL = () => mix(mix(C.membrane, C.selfish, .52), C.paper, .5);

const FREE = "M34 58C22 24 50 2 80 7C112 13 119 50 106 84C99 103 90 108 86 124C82 143 68 154 54 149C43 145 39 134 41 120";
const JOINED = "M34 58C22 24 50 2 80 7C112 13 119 50 106 84C99 103 90 110 82 124C72 141 54 154 31 166";

/** An ear from the side, its lobe hanging free or running straight into the cheek. */
const ear = (free: boolean) => cached(`ear-${free}`, () => plate(210, 210, c => {
  c.translate(56, 26);
  const skin = free ? SKIN() : mix(SKIN(), mix(C.proton, C.ink, .55), .3), shade = mix(skin, C.proton, .35), ink = mix(C.ink, skin, .12);
  // The side of the head is a soft pool of the same skin.
  bloom(c, 50, 84, 78, 84, skin, .22, 4);
  bloom(c, 34, 92, 58, 70, skin, .4, 7);
  const rim = new Path2D(free ? FREE : JOINED), body = new Path2D(rim);
  if (!free) body.quadraticCurveTo(12, 120, 34, 58);
  const front = c.createLinearGradient(free ? 32 : 16, 0, free ? 48 : 52, 0);
  front.addColorStop(0, wash(skin, 0));
  front.addColorStop(1, skin);
  c.fillStyle = front;
  c.fill(body);
  c.fillStyle = skin;
  if (free) c.fill(new Path2D("M41 120C39 134 43 145 54 149C68 154 82 143 86 124L88 112Q64 98 41 120Z"));
  c.save();
  c.clip(body);
  bloom(c, 84, 40, 34, 40, shade, .22, 3);
  bloom(c, 62, 86, 26, 34, shade, .5, 8);
  bloom(c, 62, 134, 24, 20, C.selfish, .1, 5);
  c.restore();
  line(c, rim, ink, 2.6);
  // The rolled edge, the ridge inside it, the hollow and the flap in front of the canal.
  line(c, "M42 62C40 36 56 20 76 21C98 23 103 50 94 76C90 88 84 94 80 104", ink, 1.7);
  line(c, "M52 58C58 40 72 34 84 42M66 50C76 58 78 74 72 90C68 102 60 110 50 108", ink, 1.7);
  line(c, "M34 58C38 66 46 68 60 66", ink, 1.7);
  line(c, "M36 74C48 76 50 90 41 96C38 100 40 108 50 108", ink, 2);
}));

const COAT = "M96 112C128 70 188 46 246 58C312 72 350 124 347 180C345 216 326 232 292 233L92 233C60 233 46 216 53 190C58 160 74 132 96 112Z";
const HEAD = "M43 82C40 62 40 42 47 24C62 33 74 45 82 57C92 54 104 54 114 57C122 45 134 33 149 24C156 42 156 62 153 82C162 112 150 140 128 151C108 160 88 160 68 151C46 140 34 112 43 82Z";

/** A resting cat with the bullseye of a blotched tabby on its side. */
const cat = () => cached("cat", () => plate(380, 260, c => {
  c.translate(8, 8);
  const fur = FUR(), band = BAND();
  const body = new Path2D(COAT);
  const washed = (shape: Path2D, marks: () => void) => {
    fill(c, shape, fur);
    c.save();
    c.clip(shape);
    marks();
    c.restore();
    grain(c, shape, .4);
    line(c, shape, C.ink, 2.6);
  };
  washed(body, () => {
    bloom(c, 210, 226, 170, 34, C.paper, .7, 7);
    bloom(c, 300, 90, 90, 60, C.proton, .1, 4);
    // The swirl: a dark eye, and one band that winds around it.
    const swirl = new Path2D();
    for (let a = 0; a < 4.05 * Math.PI; a += .05) {
      const r = 6 + 5.1 * a;
      swirl.lineTo(242 + r * 1.12 * Math.cos(a + .6), 148 + r * .92 * Math.sin(a + .6));
    }
    line(c, swirl, band, 13);
    line(c, "M150 74C166 110 160 150 140 180M176 58C190 74 186 92 180 104M128 92C140 116 136 134 126 152", band, 12);
    line(c, "M318 98C340 130 342 160 330 196M306 206C316 214 326 218 344 214", band, 11);
  });
  line(c, "M104 233C98 214 112 202 132 204C152 206 158 220 154 233M62 231C58 216 68 206 86 206", C.ink, 2);
  washed(new Path2D(HEAD), () => {
    line(c, "M98 54V82M82 56C82 66 84 74 88 82M114 56C114 66 112 74 108 82M36 104C50 104 58 108 66 114M160 104C146 104 138 108 130 114M40 126C52 122 60 124 66 127M156 126C144 122 136 124 130 127", band, 7);
    bloom(c, 98, 134, 26, 17, C.paper, .9, 5);
    bloom(c, 58, 50, 9, 16, C.selfish, .3, 3);
    bloom(c, 138, 50, 9, 16, C.selfish, .3, 6);
  });
  // Dozing.
  line(c, "M62 104C68 112 80 112 86 104M110 104C116 112 128 112 134 104", C.ink, 2.6);
  fill(c, "M91 121H105L98 129Z", mix(C.selfish, C.ink, .2));
  line(c, "M98 129V134C94 141 86 141 83 136M98 134C102 141 110 141 113 136", C.ink, 1.8);
  line(c, "M64 128L24 122M64 134L26 138M132 128L172 122M132 134L170 138", C.inkSoft, 1);
}));

/** A flower seen from the front. Its relatives have a petal more or less. */
const flower = (petals: number) => cached(`flower-${petals}`, () => plate(200, 200, c => {
  c.translate(100, 100);
  for (let i = 0; i < petals; i++) {
    c.save();
    c.rotate(i * 2 * Math.PI / petals);
    const w = 200 / petals, petal = new Path2D(`M0 -8C${-w * .7} -34 ${-w * 1.05} -80 ${-w * .34} -91Q0 -80 ${w * .34} -91C${w * 1.05} -80 ${w * .7} -34 0 -8Z`);
    fill(c, petal, PETAL());
    c.save();
    c.clip(petal);
    bloom(c, 0, -20, 18, 34, mix(C.selfish, C.membrane, .5), .4, 3 + i);
    bloom(c, w * .3, -76, 20, 14, C.paper, .4, 9 + i);
    line(c, `M0 -14V-74M-3 -16Q${-w * .3} -44 ${-w * .34} -72M3 -16Q${w * .3} -44 ${w * .34} -72`, mix(PETAL(), C.ink, .35), .8);
    c.restore();
    grain(c, petal, .35);
    line(c, petal, C.ink, 2.2);
    c.restore();
  }
  dot(c, 0, 0, 17, C.ink);
  dot(c, 0, 0, 15, C.energy);
  const random = brushRandom(5);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 2.6 * Math.sqrt(i);
    dot(c, r * Math.cos(a), r * Math.sin(a), 1 + .4 * random(), mix(C.energy, C.ink, .5));
  }
}));

/** Specks of ink where a question mark stands, in units of its size. */
const specks = (() => {
  let found: [number, number, number][] | undefined;
  return () => found ??= (() => {
    const size = 60, tile = document.createElement("canvas");
    tile.width = tile.height = size;
    const c = tile.getContext("2d")!;
    say(c, "?", size / 2, size / 2, { size: 54, weight: 600, serif: true, halo: false, color: "#000" });
    const { data } = c.getImageData(0, 0, size, size), random = brushRandom(31);
    const out: [number, number, number][] = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[(y * size + x) * 4 + 3] > 120 && random() < .5) out.push([(x - size / 2) / 54, (y - size / 2) / 54, random()]);
    return out;
  })();
})();

/** A question that rises from its subject and comes apart in the air. */
function wonder(c: Pen, x: number, y: number, t: number, asked: number, gone: number) {
  const up = ease(t, asked, .6), apart = clamp((t - gone) / 1.5), rise = 16 * clamp((t - asked) / (gone - asked)) + 18 * apart;
  if (!up || apart >= 1) return;
  const size = 62;
  say(c, "?", x, y - rise + 14 * (1 - up), { size, weight: 600, serif: true, halo: false, alpha: up * (1 - ease(apart, 0, .25)) });
  if (!apart) return;
  for (const [u, v, luck] of specks()) {
    const a = luck * 40, far = 34 * apart * (.3 + luck);
    faded(c, (1 - apart) * .9, () => dot(c, x + u * size + far * Math.cos(a), y - rise + v * size + far * Math.sin(a) - 26 * apart * luck, 1.1, C.ink));
  }
}

/** All three side by side. The questions rise at `asked` and dissolve at `gone`. */
export function oddities(c: Pen, t: number, asked: number, gone: number) {
  c.drawImage(ear(true), -26, 62, 294, 294);
  c.drawImage(ear(false), 98, 214, 294, 294);

  for (const [n, x, y, size, lean] of [[6, 850, 276, 194, 1], [5, 736, 142, 232, -1]] as const) {
    const dx = 5 * Math.sin(t * .9 + n), leaf = mix(C.ok, C.paper, .3);
    const stem = new Path2D(`M${x + dx} ${y}Q${x + lean * 16} ${lerp(y, 560, .5)} ${x - lean * 6} 560`);
    line(c, stem, C.ink, 7);
    line(c, stem, leaf, 4);
    c.save();
    c.translate(x + dx, y);
    c.rotate(.05 * Math.sin(t * .9 + n) + n);
    c.drawImage(flower(n), -size / 2, -size / 2, size, size);
    c.restore();
  }

  const sway = Math.sin(t * 1.3);
  c.save();
  c.translate(322, 180);
  c.scale(1.2, 1.2);
  c.drawImage(cat(), 0, 0, 380, 260);
  // The tail lies along its side and flicks at the tip.
  const tail = new Path2D(`M340 222C336 254 270 258 214 ${246 + sway}C196 ${243 + sway} 184 ${238 + 2 * sway} 176 ${230 + 5 * sway}`);
  line(c, tail, C.ink, 27);
  line(c, tail, FUR(), 22);
  c.save();
  c.setLineDash([11, 17]);
  c.lineCap = "butt";
  line(c, tail, BAND(), 22);
  c.restore();
  c.restore();

  wonder(c, 246, 96, t, asked, gone);
  wonder(c, 480, 158, t, asked + .3, gone + .2);
  wonder(c, 878, 118, t, asked + .6, gone + .4);
}
