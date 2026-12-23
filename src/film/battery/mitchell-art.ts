// The reservoir, and the three windows below it, seen after dark.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, through, wash } from "../kit";

const night = mix(C.ink, C.membrane, .12), slate = mix(C.machine, C.membrane, .21);
const light = mix(C.paper, C.energy, .28), amber = mix(C.energy, C.proton, .47);

function sky(c: Pen) {
  const all = new Path2D("M0 0H960V540H0Z");
  const rand = brushRandom(584);
  fill(c, all, night);
  for (let i = 0; i < 32; i++) {
    const x = 1000 * rand(), y = 65 + 220 * rand();
    bloom(c, x, y, 60 + 130 * rand(), 80, mix(slate, C.water, .32), .07 + .24 * y / 285, 21 + i);
  }
  const moon = new Path2D();
  moon.arc(288, 99, 48, 0, 7);
  fill(c, moon, light);
  c.save();
  c.clip(moon);
  for (let i = 0; i < 22; i++) bloom(c, 238 + 95 * rand(), 50 + 96 * rand(), 5 + rand() * 16, 15, slate, .16, i + 1);
  c.restore();
  for (let i = 0; i < 144; i++) {
    const x = 1000 * rand(), y = 25 + 220 * rand();
    bloom(c, x, y, 34 + rand() * 102, 2 + rand() * 17, rand() < .5 ? C.water : night, .11, 33 + i);
  }
  const ridge = (x: number, k: number) => 175 + 24 * k - 23 * Math.cos(x / 109 + k)
    - 15 * Math.sin(x / 57 + 1.6 * k) - .00027 * (x - 390) ** 2;
  for (let k = 0; k < 4; k++) {
    const path = new Path2D();
    for (let x = -2; x < 964; x += 2) path.lineTo(x, ridge(x, k) - rand() * (2 + k));
    path.lineTo(962, 540);
    path.lineTo(-2, 540);
    fill(c, path, mix(slate, night, k * .21 + .06));
    c.save();
    c.clip(path);
    for (let j = 0; j < 12; j++) bloom(c, rand() * 960, 192 + k * 21, 135, 37, j % 2 ? C.ink : C.water, .09, j + 1);
    c.restore();
  }
  const lake = new Path2D("M-2 213Q176 226 421 211L712 217Q313 247-2 422Z");
  fill(c, lake, mix(slate, C.water, .32));
  c.save();
  c.clip(lake);
  for (let i = 0; i < 32; i++) bloom(c, rand() * 810, 216 + 213 * rand(), 130, 27, night, .21, i + 1);
  for (let i = 0; i < 720; i++) {
    const x = rand() * 730, y = 211 + rand() ** 2 * 231;
    line(c, `M${x} ${y}h${rand() * (y - 157) * .16}`, wash(i % 2 ? C.water : night, .44 * rand()), .6 + rand());
  }
  c.restore();
  // The reservoir reaches the parapet. On the near side the wall runs down into the ravine.
  const wall = new Path2D("M-8 416Q313 247 733 218L772 359L-8 542Z");
  fill(c, wall, mix(slate, night, .64));
  c.save();
  c.clip(wall);
  for (let i = 0; i < 22; i++) bloom(c, rand() * 840, 205 + rand() * 295, 94, 81, i % 2 ? C.water : night, .1, i + 1);
  for (let i = 0; i < 12; i++) {
    const x = 678 - 730 * (Math.exp(i / 12) - 1) / 1.6;
    const y = 222 + (733 - x) * (.066 + .00027 * (733 - x));
    const k = (y - 160) / 60;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    fill(c, "M0 0L32 110H-8L-5 0Z", night);
    fill(c, "M0 0L32 110H23L-4 0Z", wash(slate, .55));
    for (let j = 0; j < 6; j++) line(c, `M${2 + j * 3} ${31 + j * 10}l7 16`, wash(C.ink, .45), .6);
    c.restore();
  }
  c.restore();
  const crest = "M-8 416Q313 247 733 218";
  line(c, crest, night, 14);
  line(c, crest, mix(C.water, slate, .36), 5);
  line(c, "M-8 391Q313 234 733 212", night, 1.4);
  for (let i = 0; i <= 42; i++) {
    const u = (1 - i / 42) ** 1.6;
    const x = 733 - 840 * u + 99 * u * u, y = 218 + 58 * u + 140 * u * u;
    line(c, `M${x} ${y}v${-6 - 14 * u - 5 * u * u}`, night, .75 + u);
  }
  for (const [x, y, s] of [[642, 226, .56], [154, 341, 1]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    fill(c, "M-21 2V-55H21V1L35 133H-29Z", night);
    fill(c, "M-21-56H-4V-8L-11 112L-31 136L-21-8Z", mix(slate, C.paper, .16));
    fill(c, "M-29-56L-2-84L30-56Z", night);
    line(c, "M-30-56L-2-84L30-56M-27-54H28M-25-6H25", slate, 2);
    for (let j = 0; j < 3; j++) fill(c, `M${-15 + j * 12}-44h6v14h-6Z`, light);
    c.restore();
  }
  for (let k = 0; k < 2; k++) {
    const r = new Path2D();
    for (let x = -4; x <= 964; x += 3) {
      const y = 450 - 362 * (x / 960) ** 2 + 55 * k + Math.sin(x / 75) * 30;
      r.lineTo(x, y - 20 * rand());
    }
    r.lineTo(964, 545);
    r.lineTo(-4, 545);
    fill(c, r, mix(slate, night, .74 + k * .19));
  }
  grain(c, all, .44);
}

export function reservoir(c: Pen, t: number) {
  c.drawImage(cached("dam", () => plate(960, 540, sky)), 0, 0, 960, 540);
  const rand = brushRandom(76);
  for (let i = 0; i < 125; i++) {
    const x = 288 + (rand() - rand()) * 110, y = 218 + rand() * 61;
    const wave = .5 + .5 * Math.sin(1.65 * t + i * 71);
    line(c, `M${x} ${y}h${rand() * 21 + wave * 6}`, wash(light, (.07 + .64 * wave) * clamp(1 - Math.abs(x - 288) / 112)), .6 + rand() * 1.1);
  }
}

function flask(c: Pen, x: number, y: number, s: number, round: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const d = new Path2D(round
    ? "M-7-69V-44A23 23 0 0 0-8 0H8A23 23 0 0 0 7-44V-69Z"
    : "M-7-69V-42L-25-6Q-27 0-19 0H20Q26 0 24-6L7-42V-69Z");
  fill(c, d, wash(C.water, .5));
  c.save();
  c.clip(d);
  fill(c, "M-27-23Q-6-20 28-23V0H-27Z", wash(round ? slate : amber, .72));
  line(c, "M-25-23Q0-20 25-23", wash(night, .66), 1.8);
  line(c, "M-4-64V-41L-16-12", C.paper, 2.5);
  c.restore();
  line(c, d, night, 2.1);
  line(c, "M-9-69H9", night, 3);
  c.restore();
}

function roomPlate(c: Pen, i: number) {
  const room = new Path2D("M11 0H309V208H11Z");
  const rand = brushRandom(752 + i);
  fill(c, room, mix(C.dead, night, .53));
  c.save();
  c.clip(room);
  for (let k = 0; k < 14; k++) bloom(c, 157 + rand() * 62, 45 + 180 * rand(), rand() * 94 + 84, 125, light, .26, k + 1);
  fill(c, "M135 43L62 213H285L209 43Z", wash(C.energy, .23));
  for (let j = 0; j < 3; j++) bloom(c, 166, 117, 72, 104, C.paper, .56, j + 17);
  for (let y = 0; y < 210; y += 34) {
    line(c, `M0 ${y}h320`, wash(night, .12), .65);
    for (let x = 0; x < 320; x += 36) line(c, `M${x} ${y}v34`, wash(night, .09), .65);
  }
  // Shelves in deep shade. Leave the lamp's pool clear for the sample.
  for (const x of [6, 229]) for (const y of [62, 118]) {
    if (x === 229 && y === 118) continue;
    for (let j = 0; j < 5; j++) {
      c.save();
      c.translate(x + 13 + j * 17, y);
      c.scale(.7 + rand() * .28, .7 + rand() * .65);
      fill(c, "M-6 0V-23Q-6-28-3-28V-34H3V-28Q7-28 7-22V0Z", wash(j % 2 ? night : amber, .36 + rand() * .5));
      fill(c, "M-5-20H6V-8H-5Z", wash(C.paper, .57));
      line(c, "M-4-34H4", C.ink, 3);
      c.restore();
    }
    line(c, `M${x} ${y}h91`, mix(night, C.dead, .23), 6);
    line(c, `M${x} ${y - 3}h91`, C.dead, 1.4);
  }
  line(c, "M226 118H315", mix(night, C.dead, .23), 6);
  line(c, "M226 115H315", C.dead, 1.4);
  grain(c, room, .24);
  c.restore();
  line(c, "M172 0V24", C.ink, 2.5);
  dot(c, 172, 42, 10, C.card);
  fill(c, "M134 43Q137 27 162 21V13H182V21Q206 28 210 43Z", night);
  line(c, "M132 44H212", mix(C.energy, C.ink, .55), 3);
  line(c, "M142 37Q147 29 163 25M165 17H177", C.dead, 1.2);
  if (i === 1) {
    line(c, "M249 204H300M296 202V133M296 144H257V155", night, 3);
    flask(c, 259, 206, .86, false);
  } else {
    flask(c, 284, 206, i === 0 ? 1 : .82, i === 0);
    flask(c, 245, 206, .58, i === 2);
  }
  fill(c, "M0 207H320V290H0Z", night);
  for (const y of [208, 216, 261]) line(c, `M0 ${y}H320`, mix(C.dead, night, .56), y === 208 ? 4 : 1);
}

const ink = mix(C.ink, C.membrane, .06), rim = mix(C.machine, light, .46);
const hair = [
  "M-29 4Q-42-15-32-29Q-30-43-17-42Q-12-51 1-44Q17-51 23-39Q37-38 31-23Q19-33 8-23Q2-16-4-17L-8-1Z",
  "M-35 4Q-41-38-9-43Q11-51 26-34Q36-24 26-21Q13-38-2-11Q-7-2-9 13L-20 23Z",
  "M-32 8Q-47-9-34-26Q-24-39-14-32Q-9-27-15-17L-12 5Z",
];

function head(c: Pen, i: number, turn: number) {
  const facing = 1 - turn;
  dot(c, -6, -7, 34, ink);
  c.save();
  c.scale(facing, 1);
  fill(c, "M-16-36Q24-49 26-21L25-10L34 2Q35 5 26 6L27 10L24 13L26 16L23 18Q26 31 10 27L0 25L-3 42H-32L-28 9Z", ink);
  line(c, "M24-21L25-10L34 2Q35 5 26 6M25 12L21 13M22 19Q24 29 10 27", rim, 1.3);
  if (i !== 1) {
    line(c, "M-8-7L30-12Q31 0 25-1Q18-1 19-10", rim, 1.8);
    line(c, "M19-11L34-13", night, 2.6);
  }
  c.restore();
  c.save();
  c.scale(1 - .22 * turn, 1);
  fill(c, hair[i], ink);
  if (i === 1) dot(c, -35 + 23 * turn, -17, 17, ink);
  if (i === 2) line(c, "M-25-26Q-38-17-30 0M-21-22Q-33-15-28-1", wash(rim, .65), 1.6);
  faded(c, facing, () => line(c, "M-13 5Q-22-8-12-10Q-6-11-7-4M-9-5L-11 1", wash(rim, .48), 1.1));
  c.restore();
  for (let j = 0; j < 5; j++) {
    const x = j * 3;
    line(c, `M${-27 + x}-28q7-9 16-10`, wash(C.dead, .42), .78);
  }
}

// Keep both bones the same length as the hand raises a sample to the light.
function arm(c: Pen, sx: number, x: number, y: number) {
  const dx = x - sx, dy = y - 143, bend = Math.sqrt(Math.max(0, 65 ** 2 / (dx * dx + dy * dy) - .25));
  const ex = sx + dx / 2 - dy * bend, ey = 143 + dy / 2 + dx * bend;
  const seam = wash(rim, .59);
  c.save();
  c.translate(sx, 143);
  c.rotate(Math.atan2(ey - 143, ex - sx));
  const upper = "M-12 11C-24-4-15-21 5-20L69-15Q86 0 68 17L16 19";
  fill(c, upper, ink);
  line(c, upper, seam, 1);
  line(c, "M0-16L18-15M4-13L15-13", wash(rim, .33), .9);
  c.restore();
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(y - ey, x - ex));
  fill(c, "M-75-12L-38-17L-31-15L0-12Q5 0 0 12L-60 18Q-87 19-75-12Z", ink);
  line(c, "M-50-14L-38-17L-31-15L0-12Q5 0 0 12L-60 18Q-78 19-78 9M-5-12Q-1 1-5 12", seam, 1);
  line(c, "M-64 14L-51 9M-63 11L-49 5M-59-11L-66-3", seam, .9);
  c.restore();
}

function sample(c: Pen, x: number, y: number, crossed: number, tint: string) {
  c.save();
  c.translate(x, y);
  const body = "M-14 19V-12Q-14-18-7-18V-24H7V-18Q14-17 14-12V19Q14 22 10 22H-11Q-14 22-14 19Z";
  fill(c, body, mix(C.water, C.paper, .6));
  fill(c, "M-14-11Q-4-8 14-11V19Q14 22 10 22H-11Q-14 22-14 19Z", tint);
  line(c, body, night, 2);
  line(c, "M-8-24H8", night, 6);
  line(c, "M-11-12V16", C.paper, 1.3);
  fill(c, "M-13-7H13V14H-13Z", C.paper);
  drawn(c, "M-9-5L9 12M9-6L-9 13", 53, crossed, C.selfish, 3.7);
  c.restore();
}

function researcher(c: Pen, i: number, t: number, trial: number, turn: number) {
  const lift = ease(trial, 0, .56), lower = ease(trial, 1, .62);
  const raised = lift - lower;
  const shake = Math.sin((trial - .57) * 13) * Math.sin(Math.PI * clamp((trial - .57) / .78));
  const bend = .34 - raised * .41 + .048 * Math.sin(t * 1.6 + i * 3);
  const sx = 78 - turn * 11;
  const tint = [amber, slate, mix(C.energy, night, .24)][i];
  fill(c, "M20 232C20 157 33 124 73 118L78 91L102 98L98 130Q129 144 131 232Z", ink);
  c.save();
  c.translate(96 + 8 * bend + 7 * shake - 25 * turn, 91 + 17 * bend - 3 * turn);
  c.rotate(bend + .13 * shake);
  c.scale(1 - .12 * Math.abs(shake), 1);
  head(c, i, turn);
  c.restore();
  line(c, "M51 126L69 113L103 131L118 169M68 114L66 104L95 119L103 131", wash(rim, .66), 1.4);
  for (let j = 0; j < 6; j++) line(c, `M${30 + j * 3} 169q3-23 12-30`, wash(rim, .34), .85);
  const x = 174 + 13 * raised + 33 * lower, y = 184 - raised * 91;
  const leave = ease(trial, 1.65, .54);
  const palm = lerp(x - 21, 145 - 27 * turn, leave), py = lerp(y + 2, 203, leave);
  const angle = raised * .98;
  arm(c, sx, palm - 16 * Math.cos(angle), py + 16 * Math.sin(angle));
  sample(c, x, y, ease(trial, .92, .53), tint);
  c.save();
  c.translate(palm, py);
  c.rotate(leave * .67);
  line(c, `M0 1l${-16 * Math.cos(angle)} ${16 * Math.sin(angle)}`, ink, 17);
  fill(c, "M-10-2L-4-10Q3-17 14-16Q19-13 13-11L7-9L6-6Q16-10 15-4L11-1Q14 3 10 5Q10 10 6 11Q-3 14-10 7Z", ink);
  line(c, "M1-6Q5-9 11-9M4 0L11-2M4 5L9 4", wash(rim, .57), .9);
  c.restore();
  for (let j = 0; j < 3; j++) faded(c, ease(trial, 1.28 + .19 * j, .45), () => {
    c.translate(243 + 25 * j, 99);
    c.scale(.68, .68);
    sample(c, 0, 0, 1, tint);
  });
  faded(c, turn, () => {
    fill(c, "M19 226Q5 130 42 124L54 111Q73 118 91 111L103 125Q142 133 129 226Z", ink);
    line(c, "M30 199L36 150M54 111Q69 122 91 111L97 124Q73 133 46 123Z M110 152L116 199", wash(rim, .46), 1.3);
  });
}

/** A bowed profile in each room, then one bottle at a time, then three turned backs. */
export function laboratory(c: Pen, t: number, search: number, nobody: number, doubt: number) {
  c.save();
  fill(c, "M0-16H960V296H0Z", night);
  for (let i = 0; i < 3; i++) {
    const trial = t - lerp(search, nobody - .76, i / 2);
    const turn = ease(t, doubt + i * .42, .69);
    c.save();
    c.translate(i === 2 ? 960 : 320 * i, 0);
    if (i === 2) c.scale(-1, 1);
    c.drawImage(cached(`lab-${i}`, () => plate(320, 290, p => roomPlate(p, i))), 0, 0, 320, 290);
    c.save();
    c.clip(new Path2D("M11 0H309V207H11Z"));
    researcher(c, i, t, trial, turn);
    const dim = through(trial, [-.5, .09], [.2, 0], [1.25, 0], [1.85, .19]);
    fill(c, "M0 0H320V211H0Z", wash(night, dim + .52 * turn));
    c.restore();
    line(c, "M4 0V252M315 0V253", wash(slate, .56), 1.4);
    c.restore();
  }
  line(c, "M0-17H960M0-11H960", slate, 1.5);
  c.restore();
}
