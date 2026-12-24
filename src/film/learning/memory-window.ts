// The 1918 hall and the portrait share the same source of light.
// Hall after Camp Funston, Kansas, Otis Historical Archives, NMHM, NCP 1603
// (public domain). The near iron beds, blankets and patients follow the two
// occupied cots at the foot of the photograph.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ease, faded, ground, mix, say, wash } from "../kit";

const slate = mix(C.machine, C.ink, .46), blue = mix(C.machine, C.membrane, .34);
const linen = mix(C.paper, blue, .21), stone = mix(slate, C.paper, .48);
const umber = mix(C.ink, C.proton, .33), ochre = mix(C.energy, C.proton, .35);
const sheet = new Path2D("M0 0H960V540H0Z");

function cot(c: Pen, x: number, y: number, s: number, side: number, knee: boolean, light: number) {
  c.save();
  c.translate(x, y);
  c.scale(s * side, s);
  const wool = mix(slate, C.paper, light);
  line(c, "M8 5L1 66M43-17V37M310-14L316 43M297 4L301 66M5 44L52 5M299 47L253 4", C.ink, 4);
  line(c, "M7 3L-5-30Q-6-52 19-55L39-43L43-16M298 5L310-33Q311-44 311-18", slate, 4);
  fill(c, "M-1 0L17-26L311-23L298 7Z", C.ink);
  fill(c, "M5-4Q1-12 20-32L304-27L294 1Z", linen);
  line(c, "M5 0L294 5", C.ink, 5);
  // A high folded hospital pillow.
  fill(c, "M6-12Q1-21 14-41L23-52L51-44L78-10Q44-15 15-5Z", C.paper);
  fill(c, "M8-11L24-25L15-14L55-18L34-13Z", wash(blue, .31));
  const head = "M32-49Q28-60 43-62Q53-63 57-55L64-53L64-50L71-47Q73-43 67-38L77-30L59-19L53-33Q36-31 32-49Z";
  fill(c, head, stone);
  fill(c, "M53-60Q26-69 30-47Q33-36 46-36L46-44L51-43L48-50L54-54Z", slate);
  line(c, "M53-53L55-50M62-47L64-46", slate, 1);
  fill(c, "M48-28Q70-45 99-44L156-28L166-9L72-9Q54-7 48-28Z", mix(linen, blue, .25));
  line(c, "M69-33Q61-27 63-20L99-27M82-14L122-36M55-23L57-17", wash(slate, .65), 1.6);
  const cover = knee
    ? "M106-35Q132-37 154-31Q172-37 184-65Q196-87 213-63L252-32Q287-27 298-19L294 5L126 0Z"
    : "M105-41Q132-48 171-41Q218-40 262-49Q287-54 294-26Q298 9 287 30Q269 18 257 3L98-6Z";
  fill(c, cover, wool);
  fill(c, knee ? "M124-20L174-21L198-68L189-23Q208-19 211-7L263-9L293 0L124-2Z"
    : "M104-23Q205-18 273-45L264-40Q259-26 245-12Q227-1 110-9Z", wash(C.ink, .42));
  line(c, knee ? "M161-23L176-40M187-27L198-64M211-55L242-22M110-30L157-23"
    : "M121-32Q183-23 254-43M238-11Q253-16 269-42M273-39L284 17M275-31L275 1", wash(C.paper, .52), 2.6);
  for (let j = 0; j < 6; j++) line(c, `M${123 + 4 * j}-21l-7 13`, wash(slate, .58), .9);
  line(c, "M297 7L305-38Q309-46 315-36L316-16", C.ink, 3.6);
  line(c, "M300-4L306-36", linen, 1);
  c.restore();
}

// Two of the attendants seated in the aisles at Camp Funston.
function nurse(c: Pen, x: number, y: number, s: number, cap: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(s, Math.abs(s));
  c.translate(-820, -913);
  const linenDress = "M821 775Q804 780 802 800L798 824Q784 833 778 851L776 890L784 895L803 873L817 853L844 825Q857 817 857 799L846 782L832 775Z";
  line(c, "M817 819L851 814L857 901M849 834L806 907M812 842L844 905", slate, 5);
  line(c, "M790 875L790 900L780 906M803 871L803 890L798 898", C.ink, 9);
  fill(c, linenDress, linen);
  line(c, linenDress, C.ink, 1.9);
  fill(c, "M824 783L826 806L813 829L790 839L818 842L846 825L847 799L839 815L828 817Z", stone);
  line(c, "M811 791L808 821L821 828M842 795L839 818L821 832M783 861L788 847L800 843M797 874L806 851", wash(slate, .83), 2);
  fill(c, "M818 754Q828 740 841 753L842 766L836 772L837 782L824 788L818 777L816 772L811 771Z", stone);
  fill(c, "M817 760Q816 742 834 744Q852 749 843 768L831 772L829 761Z", slate);
  if (cap) fill(c, "M815 753Q819 733 835 741L850 755L845 767Q831 752 815 753", C.paper);
  line(c, "M833 775L835 782M822 762L818 762", slate, 1.9);
  c.restore();
}

function hall(c: Pen) {
  const rand = brushRandom(438);
  c.drawImage(ground(), 0, 0, 960, 540);
  fill(c, sheet, slate);
  bloom(c, 676, 162, 378, 178, linen, .44, 29);
  bloom(c, 51, 152, 290, 311, C.ink, .57, 39);
  // Rafters, cross braces and the small open transoms along each wall.
  for (let i = -16; i <= 16; i++) {
    line(c, `M${480 + i * 61} 0L${480 + i * 15} 124`, wash(linen, .27), 5);
  }
  for (let i = 0; i <= 8; i++) {
    const k = 1 / (1 + i * .36);
    const y = 126 - 125 * k;
    line(c, `M0 ${y}L960 ${y - 10 * k}`, C.ink, 14 * k);
    line(c, `M0 ${y + k}L960 ${y - 9 * k}`, stone, 3 * k);
    line(c, `M${480 + 58 * k} ${y}v${15 * k}`, stone, 2);
    dot(c, 480 + 58 * k, y + 15 * k, 3.7 * k, linen);
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(480, 0);
    c.scale(sign, 1);
    fill(c, "M185 94L500-35V330L185 201Z", mix(slate, blue, .28));
    for (let j = -8; j <= 7; j++) line(c, `M185 ${146 + j * 6}L500 ${146 + j * 18}`, wash(C.ink, .21), 1);
    for (let i = 0; i < 7; i++) {
      const k = 1 / (1 + i * .216), x = 473 * k;
      line(c, `M${x + 19 * k} -20V340M${x + 19 * k} ${148 - 155 * k}l${-49 * k} ${-61 * k}`, C.ink, 7 * k);
      for (const z of [-55, 24]) {
        c.save();
        c.translate(x, 148 + z * k);
        c.scale(k, k);
        fill(c, "M-24-14L0-16V20L-24 18Z", C.paper);
        line(c, "M-12-14V19M-24-2H0", stone, 1.3);
        if (z < 0) line(c, "M0 20L-17-6L-35-3L-24 18", linen, 2);
        bloom(c, -8, -2, 34, 49, linen, .25, 96 + i);
        c.restore();
      }
    }
    c.restore();
  }
  fill(c, "M421 195V143H552V195Z", slate);
  line(c, "M416 144H558M430 153V196M539 153V196", stone, 5);
  for (const x of [442, 523]) fill(c, `M${x} 155h10v17h-10Z`, linen);
  fill(c, "M0 260L299 189H663L960 254V540H0Z", mix(blue, C.ink, .53));
  for (let i = -22; i <= 22; i++) line(c, `M${480 + 9 * i} 189L${480 + 77 * i} 540`, wash(linen, .19), .82);
  for (let j = 14; j >= 0; j--) {
    const k = 1 / (1 + .335 * j);
    for (const lane of [-3, -2, -1, 0, 1, 2]) {
      const side = (lane + 4 + (j % 5 === 1 ? 1 : 0)) % 2 === 0 ? 1 : -1;
      const x = 476 + (lane * 390 + (side === 1 ? 40 : 345) + rand() * 14) * k;
      cot(c, x, 125 + (383 + 28 * (lane % 2) + 12 * rand()) * k, k, side,
        j ? rand() < .37 : lane === 0, .13 + .56 * rand());
    }
    if (j === 2) nurse(c, 473, 374, .81, true);
    if (j === 4) nurse(c, 306, 306, -.55, false);
    if (j === 7) nurse(c, 589, 260, .42, true);
    if (j > 0) fill(c, sheet, wash(linen, .025));
  }
  bloom(c, 894, 201, 165, 324, C.paper, .42, 18);
  bloom(c, 107, 286, 180, 183, C.ink, .25, 101);
  fill(c, "M883 0L650 0L77 540H337Z", wash(C.paper, .12));
  fill(c, "M747 0L721 0L156 540H215Z", wash(linen, .13));
  bloom(c, 480, 73, 130, 58, C.ink, .71, 37);
  grain(c, sheet, .63);
}

export function ward(c: Pen, t: number, start: number, end: number) {
  const k = ease(t, start, end - start);
  camera(c, 480, 270 + 11 * (1 - k), 1.085 - .08 * k, () => {
    c.drawImage(cached("hall", () => plate(960, 540, hall)), 0, 0, 960, 540);
    fill(c, `M${713 + 67 * k} 0h109L${288 + 46 * k} 540H${103 + 46 * k}Z`, wash(linen, .14));
  });
  const dust = brushRandom(457);
  for (let i = 0; i < 87; i++) {
    const y = (dust() * 540 + 5 * t) % 540;
    dot(c, 757 + 73 * k + 81 * dust() - 1.13 * y + 5 * Math.sin(t + i), y, .35 + .88 * dust(), wash(C.paper, .48));
  }
}

// Looking through the glass from the dark room. Bare branches, then
// the same tree in leaf. There is no change of viewpoint with the years.
function tree(c: Pen, leaf: boolean) {
  const r = brushRandom(170), foliage = brushRandom(71);
  for (const sign of [-1, 1]) {
    c.save();
    if (sign < 0) c.transform(-1, .06, -.18, 1, 942, -71);
    const bark = mix(umber, C.paper, .34);
    if (!leaf) {
      fill(c, "M-8 569Q112 395 135 224L94 167L5 105L108 163L138 198Q152 146 105 82L53 38L128 85L162 140L209 111L269 29L217 118L166 159L157 236Q234 158 282 148L353 100L286 162Q135 223 107 559Z", bark);
      line(c, "M114 479Q153 294 145 246M155 229Q176 193 224 180M130 118L87 80M210 115L203 57L194 29M121 81L122 35", wash(C.ink, .49), 2);
      line(c, "M144 253L118 202L58 172M165 182L160 133L118 88M136 321L146 278", wash(C.paper, .66), 4.5);
    }
    for (const [x,y] of [[38,86],[104,56],[223,64],[274,137],[71,175],[306,72],[75,342],[223,217]]) {
      for (let j = 0; j < 7; j++) {
        const u = x + 145 * (r() - .5), v = y + 138 * (r() - .5);
        if (!leaf) {
          line(c, `M${x} ${y + 45}L${(u + x) * .5} ${v + 23}L${u} ${v}`, wash(bark, .73), 1.3);
        } else {
          bloom(c, u, v, 15 + 50 * foliage(), 9 + 26 * foliage(), j % 2 ? ochre : C.energy, .28, j + x);
          for (let a = 0; a < 13; a++) {
            const b = u - 39 + foliage() * 78, d = v - 20 + foliage() * 40;
            fill(c, `M${b} ${d}q-4 -14 16 -14q-4 13 -16 14`, wash(a % 3 ? ochre : umber, foliage() * .54));
          }
        }
      }
    }
    c.restore();
  }
  grain(c, sheet, .26);
}

function windowLight(c: Pen, t: number, time: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const autumn = ease(time, .15, .74);
  fill(c, sheet, wash(C.energy, autumn * .14));
  c.drawImage(cached("winter", () => plate(960, 540, p => tree(p, false))), 0, 0, 960, 540);
  faded(c, autumn, () => c.drawImage(cached("autumn", () => plate(960, 540, p => tree(p, true))), 0, 0, 960, 540));
  // A few leaves turn in the light through the stillness of the question.
  faded(c, autumn, () => {
    for (let i = 0; i < 16; i++) {
      const u = t * .83 + i * 8.12, y = (i * 172.6 + t * 24) % 579 - 19;
      const x = (i % 2 ? 110 : 666) + i * 13 + Math.sin(u) * 61;
      c.save();
      c.translate(x, y);
      c.rotate(.54 + .92 * Math.cos(u));
      c.scale(.8 + .2 * Math.sin(i), .55 + .46 * Math.cos(u * 2));
      fill(c, "M-12 0Q-4-12 13-2Q2 12-12 0", wash(i % 3 ? ochre : umber, .74));
      line(c, "M-15 1Q-6 -1 8-1", wash(umber, .8), .9);
      c.restore();
    }
  });
  for (const x of [31, 219, 384, 576, 741, 929]) {
    line(c, `M${x} 0V540`, slate, 16);
    line(c, `M${x + 5} 0V540`, stone, 5);
  }
  line(c, "M0 114H960M0 390H960", slate, 13);
  line(c, "M0 119H960M0 394H960", stone, 3);
  fill(c, "M0 410H960V540H0Z", slate);
  line(c, "M0 420H960", stone, 6);
  fill(c, "M0 428H960V540H0Z", C.ink);
  fill(c, sheet, wash(C.paper, .36));
  bloom(c, 455, 181, 268, 218, C.paper, .67, 13);
  bloom(c, 231, 250, 213, 199, C.energy, .095, 32);
}

// White hair, a wool collar and the turn of a shoulder, in silhouette.
const hair = [
  "M-12 0Q-18-6-12-12Q-14-19-8-18Q-3-24 3-20Q8-22 10-17Q16-17 14-9Q18-6 12 2L10-8Q4-7 0-13Q-3-9-10-8Z",
  "M-12 3Q-16 1-13-8Q-11-14-7-13L-8-3L-11-5ZM11 0L9-7L7-11Q14-10 13-3Z",
  "M-11 1Q-20-7-10-16Q-5-24 3-20Q13-20 14-10L12 2L9-10Q-2-7-4-14L-9-7Z",
  "M-12 3Q-17 1-15-9Q-19-16-10-18Q0-24 6-19Q12-20 14-11L12-2L8-11Q-7-11-9-6Z",
];
const seats = Array.from({length: 32}, (_, i) => {
  const row = Math.floor(i / 8), col = i % 8;
  return { row, x: 468 + (col - 3.5) * (51 + row * 2) + (row % 2 ? 7 : -7) + 3 * Math.cos(i * 7),
    y: 149 + row * 75 + 4 * Math.sin(i * 17.4), s: 1 + .055 * row + .055 * Math.sin(7.7 * i) };
});

export const donors = [7, 15, 23].map(i => seats[i]);

function portrait(c: Pen) {
  const r = brushRandom(125);
  seats.forEach(({x,y,row,s}, i) => {
    c.save();
    c.translate(x, y);
    c.scale((r() < .5 ? 1 : -1) * s, s);
    const colour = mix([slate, umber, blue, C.inkSoft][Math.floor(r() * 4)], C.ink, row * .17);
    const coat = new Path2D("M-14 134Q-40 88-30 37Q-28 24-13 20L-7 15L-6 7H6L7 15L17 20Q30 23 31 39Q39 91 15 134Z");
    fill(c, coat, colour);
    line(c, "M-31 52Q-31 23-15 22L-7 15M8 16L15 20Q29 24 30 40", linen, 1.4);
    if (i % 3 === 0) {
      fill(c, "M-14 22L-8 14Q1 21 7 14L14 22L5 29L0 21L-5 29Z", stone);
      line(c, "M0 21L1 58M-14 27L-9 37M15 26L8 39", wash(linen, .57), .92);
    } else if (i % 3 === 1) {
      fill(c, "M-16 20L-7 14Q1 23 12 17L16 21Q7 34-16 20Z", wash(linen, .5));
      line(c, "M-12 18Q11 23 15 40M-11 23Q6 30 10 40", wash(linen, .48), 1.6);
    } else {
      fill(c, "M-13 21L-6 15Q0 19 7 15L14 21L1 42Z", wash(linen, .32));
      line(c, "M-13 24L-19 29L-9 39M12 24L17 31L10 37", wash(linen, .39), .94);
    }
    c.rotate(.34 * r() - .14);
    c.scale(.88 + .21 * r(), 1);
    const profile = i % 3 !== 2;
    const face = profile
      ? "M-11-1C-18-23 10-26 11-8L10-5L14 1L11 2L11 5L9 6Q11 12 6 12L0 12L-7 8Z"
      : "M-11 0C-16-25 12-26 12-5L13 3L10 4Q8 14 3 14Q-6 14-9 4Q-13 4-11 0";
    fill(c, face, mix(colour, umber, .24));
    line(c, face, wash(linen, .75), .89);
    const style = (i + Math.floor(r() * 3)) % 4;
    if (style === 3) dot(c, -11, -9, 6, stone);
    fill(c, hair[style], mix(linen, stone, r() * .86));
    if (i % 5 === 2) line(c, profile ? "M-4-3H12M8-3Q10 4 12-3" : "M-11-3H11M-8-3Q-6 6-2-2M0-3Q4 5 7-3", stone, 1.2);
    if (profile) line(c, "M-7-4Q-3-6-4 2M10-7L12-6", wash(stone, .74), .98);
    c.restore();
  });
  grain(c, new Path2D("M220 119H729V531H220Z"), .31);
}

export function survivors(c: Pen, t: number, years: number, found: number, oldest: number, answer: number) {
  windowLight(c, t, years);
  const show = ease(t, found, .94), reveal = ease(t, answer, 1.46);
  faded(c, show, () => {
    c.drawImage(cached("survivors", () => plate(960, 540, portrait)), 0, 0, 960, 540);
    seats.forEach(({x, y, s}, i) => {
      const k = ease(t, answer + i * .036, .36);
      if (!k) return;
      const v = y + 33 * s;
      dot(c, x, v, 15 * k, wash(C.energy, .34));
      dot(c, x, v, 9.4 * k, C.energy);
      dot(c, x, v, 6.5 * k, mix(C.card, C.energy, .18));
    });
    const who = ease(t, oldest, .5) * (1 - ease(t, answer, .4));
    fill(c, "M0 451Q270 444 485 451T960 447V540H0Z", C.ink);
    say(c, tr("最年长 101 岁", "Oldest · 101 years"), 480, 461,
      { size: 23, color: C.paper, halo: false, weight: 610, alpha: who });
    say(c, "32 / 32", 480, 65, { size: 47, weight: 710, halo: false, alpha: ease(reveal, .87, .13) });
  });
}
