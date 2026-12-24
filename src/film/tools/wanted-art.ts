// The coloured backing stays with a fragment, from the invader to each
// daughter. Letters are excerpts, as in the previous film's wanted posters.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacteriophage } from "../cells";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";

export const blue = "#3575a5", red = mix(C.selfish, C.ink, .13);
export const repeat = { seq: "GTTG", ink: blue };
export const pieces = [
  { seq: "CTGA", ink: C.ok }, { seq: "AATC", ink: C.energy }, { seq: "TACG", ink: mix(C.machine, C.selfish, .43) },
];
export const recent = { seq: "CGCA", ink: red };
// The excerpt carried over to the next shot.
export const milk = { seq: "GACGCA", ink: red };
type Piece = typeof repeat;

export function strip(c: Pen, x: number, y: number, pitch: number, piece: Piece, colour = 1) {
  const { seq, ink } = piece, w = pitch * seq.length, dye = mix(C.dead, ink, colour);
  const left = x - w / 2;
  c.save();
  c.translate(left, y);
  const block = new Path2D();
  block.roundRect(1, -1.1 * pitch, w - 2, 2.2 * pitch, .21 * pitch);
  fill(c, block, mix(C.paper, dye, .47));
  line(c, block, mix(dye, C.ink, .35), 1.3);
  for (const [i, base] of [...seq].entries()) {
    say(c, base, (i + .5) * pitch, 0, { size: pitch * .94, weight: 700, color: C.ink, halo: false });
  }
  c.restore();
}

// Below letter scale the same four little cuts identify the sequence.
export function miniature(c: Pen, x: number, y: number, width: number, height: number, piece: Piece) {
  const { seq, ink } = piece;
  const band = new Path2D();
  band.roundRect(x - width / 2 + .9, y - height / 2, width - 1.8, height, 1.8);
  fill(c, band, mix(ink, C.card, .19));
  line(c, band, mix(ink, C.ink, .36), 1);
  for (let i = 0; i < seq.length; i++) {
    const u = x + width * ((i + .5) / seq.length - .5);
    const h = height * (.18 + "CTAG".indexOf(seq[i]) * .15);
    line(c, `M${u} ${y - .37 * height}v${h}`, wash(C.paper, .86), Math.min(2.5, width / seq.length * .41));
  }
}

export function phage(c: Pen, x: number, y: number, size: number, angle: number, piece: Piece, t: number, cut = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  bacteriophage(c, 0, 0, size, { t, cut });
  c.scale(size / 100, size / 100);
  fill(c, "M0-49L17-41L19-19L1-7L-18-17L-18-39Z", wash(piece.ink, .55 - .3 * cut));
  c.restore();
}

const leaf = () => cached("file-leaf", () => plate(240, 270, c => {
  const edge = new Path2D("M6 6Q106 3 231 7Q236 135 230 230L201 261Q119 266 7 262Q11 169 6 6Z");
  fill(c, edge, C.paper);
  c.save();
  c.clip(edge);
  bloom(c, 188, 237, 155, 95, C.energy, .14, 84);
  bloom(c, 52, 18, 119, 74, C.machine, .17, 71);
  grain(c, edge, .31);
  c.restore();
  line(c, edge, C.inkSoft, 1.6);
  const dogear = "M201 261L199 228Q215 232 230 230Z";
  fill(c, dogear, mix(C.dead, C.paper, .51));
  line(c, dogear, C.inkSoft, 1.2);
}));

export function portrait(c: Pen, x: number, y: number, size: number, i: number) {
  const piece = pieces[i];
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate((i - 1) * .057);
  c.drawImage(leaf(), -120, -135, 240, 270);
  line(c, "M-93 -105H93", piece.ink, 5.5);
  phage(c, 0, -9, 162, (1 - i) * .32, piece, 0);
  miniature(c, 0, 98, 118, 17, piece);
  c.restore();
}

// A thread feeding an excerpt from the left, with a free end beyond it.
// Opening two gaps leaves a recognisable piece moving on its own.
export function incoming(c: Pen, t: number, x: number, y: number, pitch: number, piece: Piece, nozzle: number, cut = 0) {
  const reach = piece.seq.length * pitch / 2;
  for (const side of [-1, 1]) {
    const a = x + side * (reach + cut * 60);
    const far = side < 0 ? nozzle : 996;
    const path = new Path2D();
    path.moveTo(a, y);
    const bend = side * Math.min(78, Math.abs(far - a) * .24) * (1 + .16 * Math.sin(t));
    path.bezierCurveTo(lerp(a, far, .37), y, lerp(a, far, .57), y + bend, far, y);
    faded(c, 1 - .5 * cut, () => dnaThread(c, path, 10, { ink: C.machine, t }));
    const edge = x + side * reach;
    faded(c, ease(cut, 0, .12) * (1 - ease(cut, .77, .23)), () => {
      for (const dy of [-1, 1]) {
        const v = y + dy * (pitch * 1.7 + 6);
        drawn(c, `M${edge} ${v}l${side * 8} ${dy * 16}m${side * 6} ${-dy * 20}l${side * 14} ${dy * 7}`,
          44, clamp(cut * 3), red, 3);
      }
    });
  }
}

// Vertical registration marks make the correspondence visible even in
// monochrome. Trace the columns once, then let the result stand.
export function compare(c: Pen, x: number, y: number, other: number, pitch: number, piece: Piece, k: number) {
  const n = piece.seq.length;
  for (let i = 0; i < n; i++) {
    const u = x + (i + .5 - n / 2) * pitch;
    const a = y + 1.1 * pitch, b = other - 1.1 * pitch;
    const pass = ease(k, i * .64 / n, .36);
    if (!pass) continue;
    const colour = mix(piece.ink, C.ink, .32);
    const length = b - a;
    line(c, `M${u} ${a}V${lerp(a, b, pass)}`, wash(colour, .46), 1.8);
    faded(c, pass, () => line(c, `M${u} ${a + 3}v${(length - 6) * pass}`, wash(piece.ink, .16), pitch - 3));
  }
}
