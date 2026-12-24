// Keep the changed sixth residue in view from one generation to the next.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";
import { aminoAcid } from "../molecules";
import { bead } from "./water-art";

type Point = [number, number];
const { sin } = Math;
const umber = mix(C.oil, C.ink, .57);

export function generations(c: Pen, t: number, m: Moments, start: number, old: Point[], radii: number[]) {
  const story = m("onelong", "这背后", "There's a story");
  const fly = m("onelong", "蚊子", "a mosquito");
  const next = m("onelong", "第八集", "episode eight");
  const focus = ease(t, start, 1.07);
  const apart = ease(t, story, Math.max(1.55, fly - story + .36));
  const settle = ease(t, fly, 1.03);
  const title = ease(t, next, .44);
  faded(c, apart, () => c.drawImage(washOnPaper(), 0, 0, 960, 540));
  faded(c, 1 - ease(t, start, .97), () => {
    const tail = new Path2D();
    for (const pt of old.slice(5)) tail.lineTo(...pt);
    line(c, tail, C.ink, 2);
    for (let i = 6; i < old.length; i++) {
      dot(c, ...old[i], radii[i], C.ink);
      dot(c, ...old[i], .68 * radii[i], C.machine);
    }
    say(c, tr("146 颗珠子", "146 beads"), 406, 177, { size: 52, weight: 640, alpha: 1 - ease(t, start, .4) });
  });

  const x = lerp(475, 191, apart), scale = 1.22 - .56 * apart;
  const rise = 123 * (1 - ease(t, start + .81, story - start - .94));
  const y = (row: number) => 83 + row * 116 + (18 - 16 * row) * apart + rise;
  const interval = (story - start - 1.1) / 3;
  for (let row = 0; row <= 3; row++) {
    const age = t - start - .88 - (row - 1) * interval;
    const arrive = row ? ease(age, .29, .48) : 1;
    if (row && age > 0) {
      const top = y(row - 1) + 34 * scale;
      const k = ease(age, 0, .38);
      faded(c, k, () => arrow(c, x, top, x, lerp(top, y(row) - 34 * scale, k), umber, 3.8));
    }
    if (!arrive) continue;
    // The ten neighbouring beads distinguish four copies of one short
    // stretch of chain from four mutations at different sites.
    const cord = new Path2D();
    const points = old.slice(0, 11).map(([px, py], i): Point => {
      const u = i - 5;
      const a = x + scale * (45 * u + 10 * Math.sign(u));
      const b = y(row) + scale * (13 * sin(u * .85) + 2 * sin(t * 1.3 + u + row));
      const pt: Point = [lerp(px, a, focus), lerp(py, b, focus)];
      cord.lineTo(...pt);
      return pt;
    });
    faded(c, arrive, () => {
      line(c, cord, mix(C.ink, C.paper, .46 * apart), 2 + 4 * focus * scale);
      for (const [i, point] of points.entries()) {
        if (i === 5) continue;
        const r = scale * (22 - .47 * (i - 5) ** 2);
        const size = lerp(radii[i] * 1.1, r, focus);
        if (apart) dot(c, ...point, size * .86, C.paper);
        aminoAcid(c, ...point, size, { kind: " ", alpha: 1 - .36 * apart });
      }
    });
    bead(c, ...points[5], lerp(radii[5], 26 * scale, focus) * arrive, true);
  }

  if (settle > 0) faded(c, ease(t, fly, .38), () => {
    c.translate(941 + 44 * (1 - settle), 36 - 145 * (1 - settle));
    c.scale(-.57, .57);
    mosquito(c, t - fly);
  });
  say(c, tr("第 8 集", "Episode 8"), 501, 105, { size: 42, weight: 670, color: C.ink, alpha: title, halo: false });
}

function washOnPaper() {
  return cached("bank", () => plate(960, 540, c => {
    bloom(c, 662, 390, 434, 159, C.energy, .19, 43);
    bloom(c, 952, 148, 244, 276, C.machine, .16, 62);
    const bank = new Path2D("M-10 547C250 531 322 408 410 412Q549 400 731 412T975 439V557H-10Z");
    c.clip(bank);
    bloom(c, 697, 420, 443, 174, C.proton, .21, 16);
    bloom(c, 748, 501, 403, 84, C.selfish, .24, 45);
    bloom(c, 440, 539, 295, 133, C.energy, .22, 42);
    grain(c, bank, .4);
    line(c, bank, wash(umber, .62), 3);
  }));
}

// Anopheles punctipennis, side view traced at 1024 × 768 from
// Samuel Paul Galick's CC0 photograph, https://www.inaturalist.org/photos/490401651
function mosquito(c: Pen, age: number) {
  const ink = mix(C.ink, C.selfish, .13);
  const rest = ease(age, .79, .45), tremor = .012 * sin(age * 4);
  const far = mix(C.ink, C.paper, .33);
  line(c, "M661 316L712 297L728 416Q766 464 835 506M603 328L506 289L462 394Q415 486 384 479", far, 5);
  // The hind femora run back along the abdomen. Their tips stay
  // extended in the air while the other feet come to rest.
  const leg = new Path2D("M506 190Q434 226 396 232C291 242 144 249 135 173M505 201Q431 251 390 258C262 291 136 314 27 285");
  c.save();
  c.translate(506, 190);
  c.rotate(.16 * (1 - rest) + tremor);
  c.translate(-506, -190);
  line(c, leg, ink, 4);
  line(c, "M505 201Q432 249 388 258M506 190Q433 225 395 232", ink, 6);
  line(c, "M390 258L395 257M396 232L401 231", C.energy, 4);
  c.restore();
  const body = new Path2D("M470 149Q470 185 493 199L534 237L585 274L598 301L584 314L596 339L613 347L636 340Q652 352 665 348C685 326 660 276 643 268L610 246L551 196Q539 186 529 177Z");
  fill(c, body, ink);
  line(c, "M641 273Q676 308 664 340M616 333L628 323L615 304M602 282L626 299L639 315", wash(C.energy, .54), 4);
  line(c, "M482 185L503 179M505 208L521 198M531 228L545 217M554 244L567 231M576 260L588 250", wash(C.paper, .42), 3);
  line(c, "M505 201L567 264L585 314M506 190L569 236L609 298", ink, 5);
  fill(c, "M648 339Q637 364 653 370L660 390L707 466Q713 468 707 456L664 368Q691 351 666 337Z", ink);
  line(c, "M661 364Q716 403 731 422M662 360L736 363", ink, 2.5);
  dot(c, 657, 361, 7, umber);

  // The two folded wings settle back against the abdomen.
  for (const side of [-1, 1]) {
    c.save();
    c.translate(625, 282);
    c.rotate((1 - rest) * (.47 + .13 * sin(age * 23) + .11 * side) + .012 * side);
    c.translate(-625, -282);
    const wing = new Path2D("M637 275Q534 176 461 120Q431 99 436 121Q494 194 624 279Z");
    fill(c, wing, mix(ink, C.paper, .24));
    line(c, wing, ink, 4);
    line(c, "M440 114Q521 190 615 262M477 147L496 173L531 200M545 220L569 224", wash(C.paper, .6), 3);
    line(c, "M463 124l-4 7M493 147l-3 8M527 175l-6 9M566 210l-7 10M609 249l-8 8", ink, 8);
    line(c, "M479 136l-4 5M510 161l-5 7M546 194l-6 8M586 230l-4 4", wash(C.energy, .78), 5);
    c.restore();
  }
  line(c, "M527 207L585 334L526 325L491 436M620 317L602 349L702 360L763 484", ink, 7);
  line(c, "M491 436Q435 570 373 661M763 484Q888 609 913 643L933 660", ink, 4.3);
  line(c, "M642 357L654 359M702 362L705 368M489 440L491 435", C.paper, 3);
}
