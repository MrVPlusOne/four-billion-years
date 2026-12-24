// A fixed trunk and a fixed checkerboard against the runners' moving feet.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";
import { runners } from "./chase-runners";

interface Art {
  lock(x: number, y: number, kind: number, size: number): void;
  key(x: number, y: number, kind: number, size: number): void;
}

const green = mix(C.ok, C.energy, .34), pine = mix(C.ok, C.ink, .4);
const bark = mix(C.energy, C.ink, .73), gilt = mix(C.energy, C.selfish, .28);

function chessboard(c: Pen) {
  const sky = new Path2D();
  sky.rect(0, 0, 960, 362);
  fill(c, sky, C.paper);
  bloom(c, 345, 30, 647, 127, C.membrane, .26, 14);
  bloom(c, 777, 72, 290, 115, C.machine, .25, 36);
  bloom(c, 80, 80, 192, 48, C.paper, .84, 22);
  // Distant downs with hedgerows.
  const random = brushRandom(91);
  for (const [i, ridge] of [
    "M0 173Q148 78 322 144T680 136Q814 74 970 139V235H0Z",
    "M0 164Q158 131 355 179T707 166Q806 126 964 173V225H0Z",
    "M0 213Q192 136 458 192T976 181V242H0Z",
  ].entries()) {
    const d = new Path2D(ridge);
    fill(c, d, mix(i === 2 ? green : pine, C.paper, .79 - .128 * i));
    c.save();
    c.clip(d);
    for (let j = 0; j < 10; j++) bloom(c, random() * 950, 160, 115, 36, i === 2 ? C.energy : C.membrane, .12, j + i * 6);
    c.restore();
  }
  for (let i = 0; i < 370; i++) {
    const x = random() * 960, y = 210 - 11 * Math.sin(x * .024);
    dot(c, x, y + random() * 5, 3 + random() ** 3 * 12, wash(pine, .31));
  }
  const field = new Path2D("M0 213H960V363H0Z");
  fill(c, field, mix(C.energy, C.paper, .88));
  const y = (i: number) => 179 + 335 / (10 - i);
  for (let i = 0; i < 9; i++) {
    for (let j = -18 + i % 2; j <= 18; j += 2) {
      const x = (k: number, r: number) => 480 + (k + .35) * (y(r) - 179) * .97;
      const d = new Path2D();
      d.moveTo(x(j, i), y(i));
      d.lineTo(x(j + 1, i), y(i));
      d.lineTo(x(j + 1, i + 1), y(i + 1));
      d.lineTo(x(j, i + 1), y(i + 1));
      fill(c, d, wash(pine, .24 + .036 * i));
    }
  }
  for (let i = 0; i < 13; i++) bloom(c, random() * 960, 226 + random() * 136, 96, 24, green, .13, 43 + i);
  grain(c, sky, .3);
}

function tree(c: Pen) {
  const random = brushRandom(515);
  const wood = new Path2D("M703 316Q742 305 748 289Q773 248 770 184L746 127L681 83L747 104Q763 137 786 146L800 99L774 49L824 93L813 164Q857 147 902 93Q871 154 833 183L809 220Q800 291 855 317Q829 302 802 304L816 325L772 306L749 323L760 302Z");
  fill(c, wood, mix(bark, C.paper, .24));
  c.save();
  c.clip(wood);
  bloom(c, 810, 236, 33, 122, bark, .92, 37);
  grain(c, wood, .86);
  c.restore();
  line(c, wood, C.ink, 1.7);
  for (let i = 0; i < 12; i++) {
    const x = 761 + 4.7 * i;
    line(c, `M${x} ${299 + random() * 7}q${22 - 3 * i} -32 ${13 - 2 * i} -91`, wash(C.ink, .66), .93);
  }
  line(c, "M777 216Q800 191 751 125M795 202Q787 184 796 142M806 240Q799 190 833 161M755 308L779 289M804 302L791 284", bark, 2.2);
  line(c, "M790 175Q762 119 758 82M858 143L873 141L911 108M719 103L665 107L623 92M823 163Q844 132 844 79", bark, 4);
  line(c, "M777 286Q778 250 788 228Q802 205 795 187M785 292Q800 255 789 249Q786 240 800 215M799 279L805 292", bark, 1.35);
  line(c, "M778 260Q773 249 784 237M782 235Q799 214 782 167M763 298L777 274", wash(C.paper, .63), 2);
  for (const [x, y, r] of [[685, 65, 85], [767, 69, 72], [839, 48, 92], [908, 87, 73], [897, 116, 53]]) {
    bloom(c, x, y, r, r * .8, pine, .84, Math.round(r));
    bloom(c, x - 11, y - 15, r, r * .62, green, .91, Math.round(x));
    for (let i = 0; i < 180; i++) {
      const a = random() * 6.28, d = Math.sqrt(random()) * r;
      const u = x + d * Math.cos(a), v = y + d * .78 * Math.sin(a);
      line(c, `M${u} ${v}l${2 + 5 * random()} -4`, wash(v > y + 5 ? pine : i % 3 ? green : C.energy, .51), 1 + random() * 5);
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = 703 + 150 * random(), y = 311 + random() * 14;
    line(c, `M${x} ${y}l${15 * random() - 7} ${-2 - 12 * random()}`, wash(pine, .68), 1);
  }
}

// The narrow gilt frame, curved corners and reflected light are all on
// the same plane. Nothing in the landscape moves past the viewer.
function mirror(c: Pen) {
  const edge = new Path2D();
  edge.roundRect(39, 19, 882, 337, 113);
  c.save();
  c.clip(edge);
  chessboard(c);
  tree(c);
  fill(c, "M119 4L211 4L23 300L13 166ZM229 0H262L31 362H0Z", wash(C.card, .36));
  c.restore();
  for (const [width, ink] of [[17, bark], [14, gilt], [10, C.energy], [7, mix(C.energy, C.paper, .72)], [4, gilt]] as const) line(c, edge, ink, width);
  const inside = new Path2D();
  inside.roundRect(51, 31, 858, 313, 101);
  line(c, inside, wash(C.paper, .82), 2.7);
}

export function lookingGlass(c: Pen, art: Art, t: number, race: number, glass: number, run: number, name: number) {
  const enter = ease(t, glass, 1.43);
  const age = t - race;
  // Integrate the change of pace so the feet never jump a phase.
  const u = Math.max(t - run, 0);
  const phase = age * .96 + .48 * (u - 1 + Math.exp(-u));
  faded(c, enter, () => c.drawImage(cached("glass", () => plate(960, 368, mirror)), 0, 0, 960, 368));
  faded(c, ease(t, glass + .48, .95), () => {
    c.translate(157, 37);
    c.scale(.304, .304);
    runners(c, phase);
  });
  const retreat = ease(t, glass, 1.63);
  faded(c, 1 - ease(t, name - .27, .39), () => {
    for (let i = 0; i < 10; i++) {
      const v = 3.1 * age - .84 * i;
      const x = 95 + 86 * i;
      const lift = lerp(32, 8, retreat);
      const y = lerp(177, 410, retreat) + lift * Math.sin(v);
      const s = lerp(1.56, 1, retreat);
      art.lock(x, y, i % 4, s);
      art.key(x + 8, lerp(342, 457, retreat) + lift * Math.sin(v - 2.2), i % 4, 1.15);
    }
  });
  say(c, tr("红皇后", "The Red Queen"), 480, 423, { size: 47, weight: 680, color: C.selfish, alpha: ease(t, name, .48) });
}
