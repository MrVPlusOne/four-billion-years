// The two things a cell pays for, and the two proteins that decide when.
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { C, ease, faded, lerp, mix, wash } from "../kit";
import { part, placed, sheet } from "../membrane-art";
import { dna, machine } from "../molecules";
import { lobe, sugarRing } from "../molecules-art";

export const rust = mix(C.selfish, C.ink, .28);
export const blue = mix(C.membrane, C.ink, .25);
const teal = mix(C.ok, C.membrane, .22);
const azure = mix(C.membrane, C.reporterA, .39);

// The passage runs horizontally. Its two lips move apart just far enough
// for a linked pair of sugars to pass, in single file.
export function door(c: Pen, x: number, y: number, size: number, open = .35) {
  placed(c, x, y, size, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      c.translate(0, 10 * open);
      lobe(c, "lactose-carrier", "M-45 22Q-43 3-25 13Q-1 23 24 13C45 3 54 26 39 37Q35 56 12 46Q-8 60-19 46Q-47 49-45 22Z",
        [-49, 5, 49, 55], 46, C.machine, "M-20 45Q-14 38-18 28M12 46Q20 40 16 35M-39 30Q-22 24-25 13");
      lobe(c, "lactose-lip", "M-22 17Q1 9 23 17C31 26 13 35 0 30Q-24 31-22 17Z",
        [-24, 10, 28, 34], 19, blue, "M-16 20Q-4 17 8 21");
      c.restore();
    }
  });
}

// As in the course's satiety-signal figure, the blades stand for an enzyme's
// cutting site. The pivot sits above the bond, at the edge of the protein.
export function scissors(c: Pen, x: number, y: number, size: number, closed = 0) {
  placed(c, x, y, size, () => {
    lobe(c, "lactase", "M-39-15Q-53-34-31-41C-28-55-7-54-1-44Q12-55 28-43Q48-40 42-21Q46-6 29-3Q21 9 4 1Q-12 8-21-1Q-40-1-39-15Z",
      [-49, -55, 49, 6], 74, C.machine, "M-31-41Q-34-21-15-21T-2-40M32-35Q15-37 19-20Q24-10 29-3");
    for (const side of [-1, 1]) {
      c.save();
      c.rotate(side * lerp(.63, .055, closed));
      c.scale(side, 1);
      sheet(c, "lactase-blade", [-19, -31, 15, 55], (p, pen) => {
        const blade = new Path2D("M-7-14Q-12-30 0-26Q8-23 5-5L0 50Q-16 42-7-14Z");
        part(p, pen, blade, [-12, -27, 6, 50], C.machine, 25);
        line(p, "M1 6L-1 43", C.paper, pen(2));
      });
      c.restore();
    }
    dot(c, 0, 0, 8.5, C.ink);
    dot(c, 0, 0, 6.8, mix(C.machine, C.paper, .53));
    line(c, "M-3 1L3-1", C.ink, 1.4);
  });
}

export function tools(c: Pen, x: number, y: number, size: number) {
  door(c, x - size * .61, y, size);
  scissors(c, x + size * .61, y, size);
}

/** The same two rings. The bond moves from the side to the upper arm
 * of the glucose ring as lactose becomes allolactose. */
export function bentSugar(c: Pen, x: number, y: number, size: number, bend: number) {
  placed(c, x, y, size, () => {
    const left = -59 + 9 * bend, right = -left;
    const dy = 35 * bend, ox = 5 * bend, oy = -6 - 21 * bend;
    const link = `M${left + 41} ${-dy}L${ox} ${oy}L${right - 42 + 14 * bend} ${dy - 51 * bend}`;
    const edge = mix(C.energy, C.ink, .68);
    line(c, link, edge, 8);
    line(c, link, C.energy, 3.2);
    dot(c, ox, oy, 8, edge);
    dot(c, ox, oy, 5, C.paper);
    sugarRing(c, left, -dy, 100, true);
    sugarRing(c, right, dy, 100, false);
  });
}

export function signal(c: Pen, x: number, y: number, size: number) {
  placed(c, x, y, size, () => {
    sheet(c, "signal", [-60, -60, 60, 60], (p, pen) => {
      const ring = new Path2D("M-7-46Q0-55 9-45L48 21Q55 40 33 41H-33Q-55 40-48 21Z");
      part(p, pen, ring, [-50, -48, 50, 41], teal, 107);
      dot(p, 0, 7, 15, mix(teal, C.ink, .67));
      dot(p, 0, 7, 9, C.paper);
    });
  });
}

/** A low, blue pair of lobes. A third fold extends towards the copying machine. */
export function helper(c: Pen, x: number, y: number, size: number, t: number, loaded: number, brace: number) {
  placed(c, x, y, size, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * 17, -9);
      c.rotate(-side * .55 * (1 - loaded));
      lobe(c, "helper-foot", "M-15-20Q-5-24 10-20Q20-13 13 3Q8 15-9 11Q-20 6-15-20Z",
        [-22, -26, 20, 13], 134, blue, "M-14 0Q-5-6 12 0");
      c.restore();
    }
    c.save();
    c.translate(14 + 21 * brace, -35);
    c.rotate(.34 - .43 * brace);
    lobe(c, "helper-contact", "M-7-9Q8-16 20-9C39-16 44 10 26 10Q13 17-2 11Z",
      [-10, -17, 44, 17], 142, azure, "M20-9Q14-3 23 9");
    c.restore();
    machine(c, 0, -33, 93, { shape: "double", ink: azure, open: .36 * (1 - loaded), t });
    faded(c, ease(loaded, .95, .05), () => signal(c, 0, -46, 25));
  });
}

export const track = 295, start = 391, block = 422, seat = 194;
export const grip = track - 23;
export const copier = 209;

// A short illustrative stretch. The bases on the slip match those on
// the coding strand, even as the helix turns and the machine travels.
const coding = "ATGGCTTATGGAGACTAA";
export const message = coding.replaceAll("T", "U");
const pitch = 25;
export const finish = start + coding.length * pitch;

export function strand(c: Pen, t: number) {
  c.save();
  c.translate(0, track);
  c.scale(1, .84);
  const before = "AGTCGAGTCTACGATCGTATGCTA", after = "TACCTAGACTGGTC";
  dna(c, [[start - before.length * pitch, 0], [finish + after.length * pitch, 0]],
    { seq: before + coding + after, twist: 1, t: t * .18 });
  c.restore();
}

export function entrance(c: Pen, x: number, y: number, arrow = 1) {
  c.save();
  c.translate(x, y);
  const site = new Path2D();
  site.roundRect(-76, -55, 152, 110, 16);
  fill(c, site, wash(C.membrane, .24));
  line(c, site, C.membrane, 2.8);
  faded(c, arrow, () => line(c, "M-14 55V113H38M23 100L38 113L23 126", blue, 4.5));
  c.restore();
}
