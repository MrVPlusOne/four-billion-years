// Upper thorax after Gray's Anatomy, fig. 112. The foreground bone
// becomes translucent to show the gland immediately behind it.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { edge, oval, pale } from "../cells-art";
import { C, cached, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { drawEyeball } from "../replicators/retina-art";

const umber = mix(C.ink, C.energy, .32);
const clay = mix(C.selfish, C.energy, .32);
const ribCage = () => cached("rib-cage", () => plate(466, 314, c => {
  c.translate(13, 0);
  const rng = brushRandom(140);
  const bone = (d: string, joint = false) => {
    const path = new Path2D(d);
    const color = joint ? C.machine : umber;
    fill(c, path, pale(color, joint ? .69 : .89));
    c.save();
    c.clip(path);
    line(c, path, wash(color, .15), 5.4);
    line(c, path, wash(color, .23), 1.9);
    for (let i = 0; i < 14; i++) bloom(c, 94 + 147 * rng(), 313 * rng(), 54, 29, color, .12, 11 + i);
    grain(c, path, .46);
    c.restore();
    line(c, path, wash(edge(color), .86), .78);
  };
  // Trace each rib continuously from spine to costal cartilage.
  // The fronts of the higher ribs hide the backs of the lower ones.
  c.save();
  c.translate(219, 0);
  for (const sign of [1, -1]) {
    c.save();
    c.scale(sign, 1);
    const ribs = [
      "M17 18C96-8 164 85 80 101L77 83C117 71 86 13 21 35Z",
      "M9 21C81-2 155 62 155 109C155 139 117 159 79 166L76 146C114 139 138 128 138 109S79 21 9 38Z",
      "M9 54C91 31 181 108 181 155C181 187 138 218 95 221L93 198C132 195 165 177 165 155S89 54 9 72Z",
      "M9 89C103 61 201 144 201 201C201 238 163 263 123 270L118 248C161 240 185 226 185 201S104 85 9 107Z",
      "M9 127C113 100 213 191 213 251C213 293 181 322 143 331L136 309C175 296 197 278 197 251S115 122 9 145Z",
      "M9 166C107 137 217 236 217 302C217 344 191 371 157 386L149 365C180 348 201 333 201 302S110 161 9 184Z",
      "M9 204C112 179 198 258 214 327H198C173 265 106 200 9 222Z",
      "M9 245C88 224 158 263 191 319H169C139 281 83 247 9 263Z",
    ];
    const cartilage = [
      "M79 83Q46 83 35 77L29 110Q49 104 80 101Z",
      "M23 142Q35 145 77 145L79 166Q39 159 26 161Z",
      "M25 184Q67 198 93 198L95 221Q55 216 25 204Z",
      "M26 232C75 250 84 252 118 248L123 270Q83 277 26 249Z",
      "M26 266Q69 310 136 309L143 331Q78 340 26 281Z",
    ];
    for (let i = ribs.length - 1; i >= 0; i--) {
      bone(ribs[i]);
      c.save();
      c.clip(new Path2D(ribs[i]));
      bloom(c, 61, 15 + i * 34, 114, 45, C.machine, .33, 22 + i);
      c.restore();
      const d = cartilage[i];
      if (!d) continue;
      bone(d, true);
      const cuts = new Path2D();
      for (let x = 20; x < 146; x += 2.7) {
        cuts.moveTo(x, 70);
        cuts.lineTo(x - 29, 333);
      }
      hatch(c, new Path2D(d), cuts, wash(C.ink, .26));
    }
    c.restore();
  }
  c.restore();
  bone("M167 88Q188 81 196 69Q218 79 240 69Q253 82 272 88Q271 107 261 116Q249 122 248 134L244 152H196L191 130Q183 120 174 116Z");
  bone("M196 154Q218 147 244 154Q251 164 246 182Q252 189 246 206Q242 221 250 230L247 258Q246 296 233 318H207Q184 301 187 256L190 228Q195 208 190 200L195 179Z");
  for (let i = 0; i < 3; i++) line(c, `M194 ${193 + i * 39}q24 5 51 0`, wash(umber, .42), 1);
}));

export const gland = () => cached("thymus", () => plate(212, 260, c => {
  c.translate(106, 0);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    if (s < 0) { c.translate(1, 26); c.scale(.83, .82); }
    const shape = new Path2D("M0 79C7 63 13 52 14 31S35-4 40 23Q43 58 59 76Q69 86 67 107C83 120 78 148 89 160Q101 179 97 202Q101 231 83 241Q76 254 51 246Q30 247 23 229C-8 221 8 183 0 165Q-5 149 0 135Q-8 110 0 79Z");
    fill(c, shape, pale(clay, .29));
    c.save();
    c.clip(shape);
    bloom(c, 26, 187, 78, 112, C.selfish, .74, 34);
    bloom(c, 12, 101, 22, 114, C.ink, .36, 21);
    bloom(c, 62, 186, 51, 127, C.energy, .39, 7);
    const rand = brushRandom(154 + s);
    for (let j = 0; j < 195; j++) {
      const x = 101 * rand(), y = 260 * rand(), w = 5 + 9 * rand();
      const lobe = oval(x, y, w, w * .8, rand());
      fill(c, lobe, wash(j % 3 ? C.paper : C.selfish, rand() * .36));
      line(c, `M${x - w} ${y}q1 ${w} ${w * 1.46} ${w * .66}`, wash(edge(clay), .55), .94);
    }
    for (const d of [
      "M-1 83Q15 80 20 68T41 61M19 70Q23 58 16 50",
      "M69 106Q51 101 46 113T16 126M45 114Q46 123 56 131",
      "M0 164Q13 157 26 166T56 164M28 167Q19 185 32 191",
      "M99 196Q89 208 73 197T50 194M76 199Q72 212 78 226M22 231Q39 219 51 228",
    ]) {
      line(c, d, wash(C.selfish, .56), 3.2);
      line(c, d, wash(C.paper, .64), 1.33);
    }
    grain(c, shape, .65);
    c.restore();
    line(c, shape, edge(clay), 2.1);
    c.restore();
  }
}));

export function chest(c: Pen, t: number, name: number, x: number, scale: number) {
  const show = ease(t, name, .61);
  c.save();
  c.translate(x, 223);
  const size = scale * (1 + .006 * Math.sin(t * 1.7));
  c.scale(size, size);
  faded(c, .2 - .08 * show, () => c.drawImage(ribCage(), -465, -298, 932, 628));
  c.drawImage(gland(), -104, -134, 212, 260);
  faded(c, show, () => {
    drawn(c, "M82 42L155-15H189", 138, show, C.inkSoft, 1.7);
    say(c, tr("胸腺", "Thymus"), 203, -15, { size: 26 / size, weight: 680, align: "left" });
  });
  c.restore();
}

// An excerpt from the earlier retinal section, with the nerve cropped
// at the edge of the engraved figure.
export function eye(c: Pen, x: number, y: number, width: number) {
  c.save();
  c.translate(x, y);
  c.scale(width / 451, width / 451);
  c.clip(new Path2D("M-245-225H266V225H-245Z"));
  drawEyeball(c);
  c.restore();
}

// Same anterior view as the glucose episode. The duct runs through
// small clusters of acini into the broad head on the viewer's left.
const pancreas = () => cached("pancreas", () => plate(285, 137, p => {
  const organ = new Path2D("M14 69Q8 55 27 44Q45 27 66 36Q86 26 112 37C147 38 164 8 184 18Q197 6 220 17Q249 9 271 24Q280 40 251 48Q239 63 219 61C194 75 147 76 117 84Q91 87 97 100Q108 122 77 117Q70 125 54 119Q30 130 22 111Q4 101 14 69Z");
  const ink = edge(clay);
  fill(p, organ, pale(clay, .53));
  p.save();
  p.clip(organ);
  bloom(p, 156, 80, 153, 34, C.selfish, .52, 3);
  bloom(p, 76, 44, 121, 42, C.energy, .52, 8);
  const r = brushRandom(493);
  for (let j = 0; j < 280; j++) {
    const x = r() * 268, y = r() * 113;
    const lobe = oval(x, y, 5 + 8 * r(), 4 + 5 * r(), r() * 3);
    fill(p, lobe, wash(j % 3 ? C.paper : clay, r() * .4));
    line(p, `M${x - 7} ${y}q2 11 15 6`, wash(ink, .57), .9);
  }
  grain(p, organ, .68);
  p.restore();
  line(p, organ, ink, 1.7);
  const duct = "M14 93Q34 92 56 71C84 42 136 71 195 40L251 29";
  line(p, duct, ink, 6);
  line(p, duct, C.paper, 3.5);
  line(p, "M39 89L45 110M72 57L70 42M102 59L110 75M153 55L149 37M204 41L217 51", C.paper, 2.6);
}));

export function organ(c: Pen, x: number, y: number, w: number, shade = 0) {
  c.save();
  c.translate(x - w / 2, y - w * .24);
  c.scale(w / 285, w / 285);
  const picture = pancreas();
  c.drawImage(picture, 0, 0, 285, 137);
  faded(c, shade, () => c.drawImage(cached("risk", () => plate(285, 137, q => {
    q.drawImage(picture, 0, 0, 285, 137);
    q.globalCompositeOperation = "source-atop";
    bloom(q, 108, 24, 152, 102, C.ink, .87, 13);
  })), 0, 0, 285, 137));
  c.restore();
}

export function mystery(c: Pen, t: number, mEye: number) {
  const reveal = ease(t, mEye, .85);
  const move = ease(t, mEye - .8, 1.74);
  chest(c, t, -1, lerp(480, 242, move), lerp(1.12, .89, move));
  faded(c, reveal, () => {
    eye(c, 752, 234, 284);
    say(c, "?", 520, 314, { size: 63, weight: 600, color: C.inkSoft });
  });
}
