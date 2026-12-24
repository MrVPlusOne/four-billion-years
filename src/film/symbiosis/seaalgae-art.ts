// Silica, armour plates and chalk. Each kind catches the light differently.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, mix, wash } from "../kit";

const { cos, sin, PI } = Math;
const teal = mix(C.membrane, C.ok, .48), deep = mix(teal, C.ink, .57);
const ivory = mix(C.paper, C.energy, .1), ochre = mix(C.energy, C.proton, .33);
const umber = mix(ochre, C.ink, .62), olive = mix(C.ok, C.energy, .53);

function pool(c: Pen, d: Path2D, w: number, h: number, hue: string) {
  c.save();
  c.clip(d);
  fill(c, d, mix(ivory, hue, .24));
  bloom(c, .49 * w, .48 * h, w, .83 * h, hue, .86, 42);
  bloom(c, -.54 * w, .65 * h, .65 * w, .73 * h, deep, .45, 17);
  bloom(c, -.31 * w, -.72 * h, .92 * w, .75 * h, C.paper, .8, 51);
  grain(c, d, .65);
  c.restore();
  line(c, d, deep, 2.2);
}

// Living Coscinodiscus: a scatter of golden chloroplasts below radial rows
// of tiny pores. See De Tommasi et al., Sci Rep 8, 16285, fig. 1.
function sun(c: Pen) {
  c.translate(164, 182);
  const r = brushRandom(72);
  // Oblique view. A short, striated girdle joins the two valves.
  c.scale(1, .88);
  const side = new Path2D("M-153-44H153V0A153 153 0 0 1-153 0Z");
  pool(c, side, 152, 142, teal);
  for (let i = 0; i <= 115; i++) {
    const a = PI * i / 115, x = 152 * cos(a), y = 152 * sin(a);
    line(c, `M${x} ${y - 41}v40`, wash(i % 2 ? C.paper : deep, .68), i % 2 ? 1.4 : .8);
  }
  for (const h of [8, 17, 22]) {
    const seam = new Path2D();
    seam.arc(0, -h, 153, 0, PI);
    line(c, seam, h === 17 ? ivory : deep, h === 17 ? 3 : 1.2);
  }
  c.translate(0, -44);
  const disc = oval(0, 0, 153);
  pool(c, disc, 150, 150, olive);
  c.save();
  c.clip(disc);
  bloom(c, -28, 18, 118, 124, C.energy, .68, 13);
  bloom(c, 43, -35, 74, 79, ochre, .46, 8);
  for (let i = 0; i < 370; i++) {
    const a = i * 2.4, d = 129 * Math.sqrt(r());
    const fleck = oval(d * cos(a), d * sin(a), 4.2 + 5 * r(), 3.2 + 3 * r(), a);
    fill(c, fleck, wash(i % 3 ? ochre : C.ok, .16 + .68 * r()));
    line(c, fleck, wash(umber, .4), 1);
  }
  // Shorter rays start between longer ones as the circumference grows.
  for (let i = 0; i < 96; i++) {
    c.rotate(PI / 48);
    const from = i % 2 ? 86 : i % 4 ? 46 : 21;
    line(c, `M${from} 0H142`, wash(deep, .62), 1.08);
    for (let x = from + 4; x < 137; x += 6.3) {
      const y = .031 * x * (x < 46 ? 4 : x < 86 ? 2 : 1);
      dot(c, x, y, 1.9, wash(ivory, .92));
      dot(c, x, y, 1.12, wash(umber, .88));
    }
    line(c, "M140 0H151", ivory, 2.6);
    if (i % 6 === 0) dot(c, 135, 0, 3.6, ivory);
  }
  bloom(c, -79, -67, 71, 58, ivory, .28, 51);
  grain(c, disc, .5);
  c.restore();
  for (const rad of [18, 139, 149, 153]) line(c, oval(0, 0, rad), rad === 149 ? C.card : deep, rad === 149 ? 4 : 2);
  for (let i = 0; i < 7; i++) {
    c.rotate(2 * PI / 7);
    const pore = oval(9, 0, 3.35);
    fill(c, pore, ivory);
    line(c, pore, umber, 1.2);
  }
}

// Tripos, formerly Ceratium. The paired antapical horns turn back up.
// The transverse groove runs obliquely between the plates of the two halves.
const horns = new Path2D(`M-4-251Q0-256 4-251L12-103
  C14-57 49-56 63-1Q67 14 78 19L65 24
  C56 54 105 109 166 86C227 62 216-47 164-72
  Q217-62 221 18C227 119 128 152 57 86
  C32 63 40 88-6 89Q-25 89-50 102
  C-146 154-239 69-213-72L-197-163
  Q-194-166-194-159C-217-35-214 63-139 86
  C-102 99-62 71-58 47Q-55 26-72-13L-79-21
  C-45-20-48-44-23-65Q-11-78-10-119Z`);

function tripos(c: Pen) {
  c.translate(226, 258);
  const rand = brushRandom(221);
  pool(c, horns, 218, 191, ochre);
  c.save();
  c.clip(horns);
  bloom(c, 44, -20, 81, 140, C.proton, .69, 49);
  bloom(c, 100, 81, 60, 123, C.energy, .53, 61);
  bloom(c, -39, 45, 44, 91, umber, .5, 16);
  line(c, horns, wash(umber, .59), 10);
  line(c, horns, ivory, 5);
  for (let i = 0; i < 215; i++) {
    const x = (rand() - .5) * 139, y = (rand() - .5) * 165 + 9;
    const plate = oval(x, y, 3 + 6 * rand(), 1.6 + 2 * rand(), .032 * x - .8);
    fill(c, plate, wash(i % 2 ? umber : C.energy, .42 + .33 * rand()));
    line(c, plate, wash(umber, .6), .83);
  }
  const seams = `M0-256Q6-28-5-28L-7-4L-17 13L-9 39L-20 60L-19 95
    M-39-71L-13-54L-5-28L23-24L46-48M-13-54L8-57L23-24L22 1L31 26L23 47L36 72L31 98
    M-73-27L-40-21L-36-42L-13-54M-40-21L-43 1L-50 29L-36 47L-41 71L-64 101
    M-50 29L-17 13L31 26L57 25L45 54L23 47L-9 39L-36 47
    M-41 71L-20 60L1 68L23 47M1 68L7 92M45 54L74 95
    M-52 77Q-109 143-171 72Q-221 15-203-91M64 74Q127 142 189 80Q235 31 200-33`;
  line(c, seams, wash(umber, .7), 3.7);
  line(c, seams, wash(ivory, .93), 1.64);
  for (let i = 0; i < 380; i++) {
    const x = 435 * rand() - 217, y = 220 * rand() - 106;
    dot(c, x, y, 1.36, ivory);
    dot(c, x, y, .82, deep);
  }
  const groove = "M-81-20Q-14 9 82 22";
  line(c, groove, ivory, 12);
  line(c, groove, deep, 9);
  line(c, groove, mix(ochre, ivory, .6), 4.5);
  grain(c, horns, .65);
  c.restore();
  line(c, horns, deep, 1.7);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
    const y = -223 + i * 9, x = s * (5.2 + i * .34);
    fill(c, `M${x} ${y}l${3 * s} -7l${-s} 12Z`, umber);
  }
}

// Coccolithus: overlapping fluted chalk shields tilted about a sphere.
function chalk(c: Pen) {
  c.translate(100, 100);
  pool(c, oval(0, 0, 86), 89, 89, teal);
  for (const [x, y, a, h] of [
    [-37,-60,-.5,.45], [38,-66,.45,.44], [69,3,1.55,.56], [56,53,-.77,.47],
    [-68,-7,1.2,.46], [-36,61,.49,.6], [5,-37,2.94,.8], [26,23,2.59,.85], [-27,3,1.29,.82],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(1, h);
    const shield = oval(0, 0, 45, 41);
    pool(c, shield, 45, 41, mix(teal, C.paper, .62));
    for (let i = 0; i < 33; i++) {
      const u = PI * 2 * i / 33;
      const d = `M${22 * cos(u)} ${15 * sin(u)}L${44 * cos(u + .08)} ${40 * sin(u + .08)}`;
      line(c, d, wash(teal, .7), 1.6);
      line(c, d, C.card, .8);
    }
    const hole = oval(0, 0, 21, 14);
    fill(c, hole, deep);
    line(c, hole, ivory, 4);
    line(c, "M-3-13L2 13", C.paper, 3);
    line(c, shield, ivory, 1.6);
    c.restore();
  }
}

function pennate(c: Pen) {
  c.translate(169, 45);
  const d = new Path2D("M-163 0C-45-53 37-55 163 0C48 55-42 53-163 0Z");
  pool(c, d, 159, 37, teal);
  c.save(); c.clip(d);
  for (const s of [1, -1]) {
    c.scale(1, s);
    const leaf = new Path2D("M-123 0Q-7 18 123 0Q68 32 6 32Q-76 28-123 0Z");
    fill(c, leaf, ochre);
    bloom(c, 6, 25, 89, 17, C.energy, .7, 17);
    for (let i = -25; i <= 25; i++) {
      const x = i * 6;
      const cut = `M${x} 0l${x * .14} 43`;
      line(c, cut, wash(deep, .8), 2);
      line(c, cut, ivory, .96);
    }
  }
  line(c, d, C.paper, 7.4);
  line(c, d, deep, 3);
  line(c, "M-155 0H155", deep, 5);
  line(c, "M-152 0H152", ivory, 2.8);
  fill(c, oval(0, 0, 19, 12), ivory);
  c.restore();
}

export type Alga = "disk" | "horns" | "chalk" | "needle";
const plates = { disk: [328, 342, sun], horns: [458, 402, tripos], chalk: [200, 200, chalk], needle: [338, 90, pennate] } as const;

export function alga(c: Pen, kind: Alga, t: number) {
  const [w, h, paint] = plates[kind];
  c.drawImage(cached(kind, () => plate(w, h, paint)), -w / 2, kind === "horns" ? -258 : -h / 2, w, h);
  if (kind !== "horns") return;
  // The second flagellum trails from the groove, free of the armour.
  const tail = `M-20 3C-53 39-12 84 -24 123S${12 + 18 * sin(t * 2)} 160 ${-6 + 16 * sin(t * 2.4)} 202`;
  line(c, tail, wash(deep, .7), 3);
  line(c, tail, ivory, 1.28);
}
