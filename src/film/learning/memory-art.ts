import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, ground, mix, wash } from "../kit";
import { oval } from "../cells-art";
import { mouse } from "../development/eyes-art";
import { redBloodCell } from "../cells";

const umber = mix(C.proton, C.ink, .62), straw = mix(C.energy, C.paper, .55);
const pink = mix(C.selfish, C.paper, .6), steel = mix(C.machine, C.ink, .47);
const { sin, cos } = Math;

function wood(c: Pen, front: boolean) {
  const r = brushRandom(front ? 830 : 594);
  const edge = new Path2D();
  for (let i = -20; i < 990; i += 9) {
    const y = (front ? 391 : 280) + 38 * sin(i / 285) + 12 * r();
    edge.lineTo(i, y);
  }
  edge.lineTo(990, 540);
  edge.lineTo(-20, 540);
  fill(c, edge, front ? straw : mix(straw, C.paper, .61));
  c.save();
  c.clip(edge);
  for (let i = 0; i < 35; i++)
    bloom(c, r() * 960, 360 + r() * 180, 94, 38, i % 2 ? umber : C.paper, .17, i + 1);
  grain(c, edge, .59);
  c.restore();
  for (let i = 0; i < 270; i++) {
    c.save();
    const x = r() * 960, y = (front ? 385 : 281) + 38 * sin(x / 285) + 165 * r();
    c.translate(x, y);
    c.rotate(1.64 * r() - .53);
    c.scale((i % 3 ? 1 : -1) * (r() * .77 + .27), .4 + r() * .74);
    const chip = "M-39 1Q-7-18 29-7L26 0Q-7-10-32 10Z";
    fill(c, chip, mix(straw, i % 3 ? C.paper : umber, .51 * r()));
    line(c, "M-39 1Q-7-18 29-7M-24-1Q-14-8 4-8", wash(umber, .29), .9);
    if (i % 4 === 0) fill(c, "M27-7Q41-6 34 12L21 8Q32 7 27-7", wash(umber, .34));
    c.restore();
  }
}

// The brown mouse in Maggie Bartlett's NIH photograph Knockout_Mice5006-300
// (public domain). The course portrait is anchored at the eye. Let the neck
// lift and the lid open while the lower body stays hidden in the bedding.
export function recovery(c: Pen, t: number, rise: number) {
  const up = ease(t, rise, .86), sniff = up * sin(5 * t);
  const shut = 1 - ease(t, rise, .59);
  c.drawImage(ground(), 0, 0, 960, 540);
  bloom(c, 170, 264, 364, 209, C.machine, .18, 78);
  bloom(c, 698, 249, 414, 245, C.energy, .15 * up, 57);
  faded(c, .66, () => c.drawImage(cached("shavings", () => plate(960, 540, p => wood(p, false))), 0, 0, 960, 540));
  c.save();
  c.translate(569 + 34 * up + 4 * sniff, 361 - 95 * up + 3 * sin(3.4 * t));
  c.rotate(.26 - .34 * up + .014 * sniff);
  c.scale(.72, .72);
  c.save();
  c.rotate(-.42 + .008 * sin(2 * t));
  c.translate(-861, -665);
  // The tail turns behind the rump and goes out of the photograph on the left.
  const tail = new Path2D("M343 208Q312 229 271 202C108 78-11 269-158 511L-159 534C-5 295 121 115 253 228Q291 263 347 229Z");
  fill(c, tail, mix(pink, C.dead, .37));
  line(c, tail, umber, 1.7);
  c.clip(tail);
  line(c, "M326 218Q299 228 264 207C119 94-8 265-157 512", wash(C.paper, .55), 4);
  line(c, "M301 250C124 136 93 118-152 508", wash(umber, .29), 10);
  for (let j = -120; j <= 348; j += 5) line(c, `M${j} 82l${(j - 178) * .81} 336`, wash(umber, .23), .9);
  c.restore();
  mouse(c, 0, 0, 1, t, .62 * shut);
  c.rotate(-.42 + .008 * sin(2 * t));
  c.scale(1, 1 + .006 * sin(t * 3));
  if (shut > 0) {
    const lid = new Path2D("M-38 3Q-5-32 35 3Q-5 34-38 3Z");
    const fur = mix(umber, straw, .38);
    faded(c, ease(shut, .36, .64), () => {
      fill(c, lid, fur);
      bloom(c, 3, 12, 29, 13, straw, .51, 39);
      const r = brushRandom(902);
      for (let j = 0; j < 220; j++) {
        const x = r() * 65 - 36, y = 2 + (r() - .5) * (35 - Math.abs(x) * .73);
        line(c, `M${x} ${y}l${-9 - r() * 12} ${2 - 9 * r()}`, wash(j % 3 ? umber : C.paper, r() * .51), .9);
      }
    });
    const y = -18 + 16 * shut;
    faded(c, ease(shut, 0, .39), () => {
      line(c, `M-28 ${y}Q-2 ${y + 12} 22 ${y + 2}L30 ${y - 2}`, umber, 4.7);
      line(c, `M-25 ${y}Q-2 ${y + 11} 22 ${y + 1}`, C.ink, 2.7);
    });
  }
  c.restore();
  c.drawImage(cached("nest", () => plate(960, 540, p => wood(p, true))), 0, 0, 960, 540);
}

// The glass barrel slopes up and away from the point. Keep the antigen
// separate from the syringe so a dose shows only the part to be recognised.
export function syringe(c: Pen, x: number, y: number, scale: number, press: number, angle = -.39) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  const metal = (d: string) => {
    fill(c, d, mix(C.machine, C.water, .31));
    line(c, d, steel, 2.2);
  };
  const piston = 355 - 172 * press;
  fill(c, "M0 2L11-2H134V2Z", steel);
  line(c, "M11 0H134", C.water, .85);
  metal("M126-6L146-8L158-15H186V15H158L146 8L126 6Z");
  line(c, "M137-4H155M163-10V10M171-10V10", C.paper, 2.3);
  const barrel = "M176-25Q176-35 184-35H390V35H184Q176 35 176 25Z";
  fill(c, barrel, C.water);
  c.fillStyle = mix(C.energy, C.paper, .46);
  c.fillRect(180, -31, piston - 180, 62);
  c.save();
  c.translate(piston, 0);
  metal("M12-12H214V12H12ZM211-41Q224-46 226-38V38Q224 46 211 41ZM0-30H17V30H0Z");
  line(c, "M22-7H206M216-38V36", C.paper, 3.1);
  line(c, "M1-28V28M11-28V28", C.inkSoft, 6);
  c.restore();
  for (let i = 0; i <= 20; i++) line(c, `M${189 + 9.3 * i} -34v${i % 5 ? 8 : 18}`, steel, 1.6);
  line(c, "M182 20H386M182 25H386", wash(C.card, .72), 2.8);
  line(c, barrel, steel, 2.55);
  metal("M381-50Q388-53 396-49V49Q388 53 381 50Z");
  line(c, "M386-47V46", C.paper, 3.3);
  dot(c, -5, 3, 5 * (1 - press), C.energy);
  c.restore();
}

const corpuscles = [[64,68,226,-.9],[321,-36,145,.12],[868,50,165,.57],[831,448,190,-.35],[102,485,204,.58],[364,551,188,-.22]];
export function blood(c: Pen, t: number, strength: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, strength, () => {
    c.drawImage(cached("plasma", () => plate(960, 540, p => {
      bloom(p, 570, 68, 691, 190, pink, .43, 16);
      bloom(p, 306, 452, 493, 212, C.selfish, .12, 5);
      bloom(p, 867, 471, 284, 124, pink, .51, 31);
      grain(p, new Path2D("M0 0H960V540H0Z"), .27);
    })), 0, 0, 960, 540);
    corpuscles.forEach(([x,y,size,a], i) => {
      const u = t * .32 + 6.7 * i;
      redBloodCell(c, x + 51 * cos(u), y + 22 * sin(u), size, { angle: a + .14 * sin(u), t, alpha: .44 });
    });
    for (let i = 1; i <= 68; i++) {
      const x = (t * 9 + i * 415.68) % 1000 - 20, y = (i * 210.43) % 526 + 12 * cos(t * .6 + i);
      fill(c, oval(x, y, 1 + i % 3, .7 + i % 3), wash(umber, .16));
    }
  });
}
