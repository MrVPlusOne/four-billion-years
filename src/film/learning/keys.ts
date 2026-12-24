// Follow one lymphocyte in the current, in to the identical forks on
// its rim, then out past its neighbours to the whole repertoire.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { antibody, antigen, bCell, receptor } from "./binding";

const { sin, cos } = Math;
const tips = ["round", "step", "point"] as const;

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("repertoire", zh, en);
  const l = (zh: string, en: string) => m("lots", zh, en);
  return {
    start: m("repertoire"),
    white: r("一种白细胞", "white blood cells"), name: r("叫 B 细胞", "called B cells"),
    each: r("每一个", "Each one"), key: r("一种钥匙", "one kind of key"),
    worn: r("就挂在自己身上", "wears it on its surface"),
    now: r("这会儿", "Right now"), ask: r("一共有多少种不同的钥匙", "how many different keys"),
    many: m("lots"), billion: l("说不定有十亿种", "maybe even a billion"),
    unknown: l("谁也不知道", "Nobody knows"), make: l("那就先造", "so make as many"),
    lock: l("锁来了", "When the lock turns up"),
    chance: l("很可能有一把", "there's a good chance"),
    fit: l("碰巧对得上", "happens to fit"), next: m("cutpaste"),
  };
}
type Plan = ReturnType<typeof plan>;

// Warm pools and fine streaks behind the cells, following the same bend.
function plasma() {
  return cached("plasma", () => plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    const rand = brushRandom(1508);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(480, 270 + 219 * side);
      c.rotate(-.13);
      for (let i = 0; i < 18; i++) {
        const x = rand() * 1100 - 550;
        bloom(c, x, side * (rand() * 116 - 57), 150 + rand() * 260, 41 + rand() * 112,
          i % 5 ? C.selfish : C.machine, .025 + .038 * rand(), 213 + i);
      }
      for (let i = 0; i < 38; i++) {
        const x = rand() * 1100 - 550, y = side * (rand() * 215 - 127);
        line(c, `M${x} ${y}q-142 19 -268 8`, wash(i % 3 ? C.paper : C.selfish, .16), .4 + 1.6 * rand());
      }
      c.restore();
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .17);
  }));
}

// Three depths pass at different speeds. Only the far bank crosses
// behind the forks, and it washes away as we move in on them.
function stream(c: Pen, s: number, close: number, focus: number) {
  c.drawImage(plasma(), 0, 0, W, H);
  const rand = brushRandom(3407);
  for (let i = 0; i < 170; i++) {
    const x = (rand() * 990 + s * (12 + 35 * rand())) % 990 - 15;
    const y = rand() * 670 - 65 + (480 - x) * .1 + 5 * sin(i + s);
    dot(c, x, y, .4 + 1.7 * rand(), wash(C.selfish, .08 + .14 * rand()));
  }
  for (let i = 0; i < 40; i++) {
    const near = i >= 30, far = i < 20;
    const side = i % 2 ? 1 : -1;
    const size = (far ? 84 : near ? 223 : 140) * (.72 + .46 * rand());
    const speed = (far ? 22 : near ? 63 : 43) * (.8 + rand() * .46);
    const x = (i * 283 + 90 * rand() + speed * s) % 1360 - 200;
    const d = far ? rand() * 287 : near ? 192 + 120 * rand() : 76 + 145 * rand();
    const y = 270 + (480 - x) * .15 + side * d + 14 * sin(s * .53 + i);
    const angle = (rand() - .5) * 1.25 + .31 * sin(s * .62 + i) - .2;
    const k = (far ? .28 : near ? 1 : .76) * (1 - .89 * close)
      * lerp(1, .28 + .72 * clamp((Math.abs(x - 425) - 192) / 140), focus);
    const disc = cached(`red-${i % 5}`, () => plate(244, 186, q => {
      redBloodCell(q, 122, 93, 176, { squeeze: i % 5 * .19 });
    }));
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size / 176, size / 176);
    c.globalAlpha *= k;
    c.drawImage(disc, -122, -93, 244, 186);
    c.restore();
  }
}

function current(c: Pen, t: number, p: Plan, retreat: number) {
  const s = t - p.start, arrive = ease(t, p.start, p.white - p.start + .42);
  const studyAt = Math.max(p.name + 1.55, p.each + .56);
  const study = ease(t, studyAt, Math.max(1.5, p.worn + .17 - studyAt));
  const pull = Math.min(p.now - .58, p.ask - 1.76);
  const ask = ease(t, pull, p.ask - pull);
  const zoom = (1170 / 176) ** (1 - ask);
  const close = study * (zoom - 1) / (1170 / 176 - 1);
  faded(c, 1 - ease(t, p.many, 1.03), () => stream(c, s, close, arrive));

  // Keep the same receptor at twelve o'clock as we follow it into
  // close-up. Three copies fit above the arc of membrane.
  const x = 363 + 6 * sin(.58 * s), y = 159 + 5 * cos(.7 * s);
  const size = lerp(lerp(212, 284, arrive), 176 * zoom, study);
  const cx = lerp(lerp(192, 434, arrive) + 6 * sin(.58 * s), x, study) + (481 - x) * close;
  const cy = lerp(lerp(327, 265, arrive) + 5 * cos(.7 * s), y, study) + (942 - y) * close;

  // The three fit beside the choices, then drift apart to leave a
  // clear space for the two numbers before the field recedes.
  const part = ease(t, p.many, 1.35), scale = .08 ** retreat;
  bCell(c, lerp(cx, 147, part), lerp(cy, 93, part), size * scale, { t: s * .45, tip: "step" });
  // The neighbours are at the same depth. Bring them into frame
  // through the same lens so they can never pass through the first cell.
  if (zoom < 3.3) {
    c.save();
    c.translate(cx, cy);
    c.scale(zoom, zoom);
    c.translate(-x, -y);
    bCell(c, 567 + 7 * sin(.71 * s) + 244 * part, 307 + 8 * sin(.47 * s), 143 * scale,
      { t: s * .54, tip: "round", angle: .38 + .033 * s });
    bCell(c, 343 + 5 * cos(.51 * s) - 112 * part, 409 + 6 * cos(.56 * s), 126 * scale,
      { t: s * .61, tip: "point", angle: -.12 - .047 * s });
    c.restore();
  }

  faded(c, during(t, p.name, studyAt + .59, .28), () => {
    const lead = `M${cx + size * .41} ${cy - size * .09}L669 199H712`;
    line(c, lead, C.paper, 5);
    line(c, lead, C.ink, 1.5);
    say(c, tr("B 细胞", "B cell"), 728, 198, { size: 31, weight: 660, align: "left" });
  });
  faded(c, during(t, p.key, p.now - .11), () => {
    say(c, tr("钥匙", "Key"), cx, lerp(49, 91, close), { size: 30, weight: 650 });
  });
}

// A deep field. The pinpoints are the unresolved cells beyond the
// engraved ones. The figures have a quiet patch only while on screen.
function sky(c: Pen, t: number, p: Plan, retreat: number, back: number) {
  const s = t - p.many, figures = during(t, p.many + .78, p.unknown, .48);
  const radius = 1 + 4.5 * (1 - retreat) ** 2 + back * .54;
  const rand = brushRandom(953);
  c.drawImage(ground("night"), 0, 0, W, H);
  const heavens = cached("shoal", () => plate(W, H, q => {
    const r = brushRandom(7415);
    q.translate(480, 270);
    q.rotate(-.38);
    for (let i = 0; i < 40; i++) {
      const x = r() * 1120 - 560, y = 43 * sin(x / 184) + r() * 164 - 82;
      bloom(q, x, y, 70 + 90 * r(), 34 + 68 * r(), i % 4 ? C.membrane : C.water, i % 4 ? .11 : .024, 81 + i);
    }
    for (let i = 0; i < 4700; i++) {
      const x = r() * 1160 - 580, y = i % 3 ? (r() + r() + r() - 1.5) * 165 : r() * 960 - 480;
      dot(q, x, y, .22 + 1.29 * r() ** 4, wash(C.water, .14 + .57 * r()));
    }
    grain(q, new Path2D("M-600-500H600V500H-600Z"), .29);
  }));
  camera(c, 480, 270, radius, () => c.drawImage(heavens, 0, 0, W, H));
  for (let i = 0; i < 530; i++) {
    const z = rand() ** 3, zoom = radius * (1 + (1 - retreat) * z * 2);
    const x = 480 + zoom * (rand() * 1020 - 510 + 3 * sin(i + s * .43));
    const y = 270 + zoom * (rand() * 610 - 305 + 3 * cos(i + s * .53));
    const d = (4 + 27 * z ** 2) * zoom;
    if (x < -d || x > W + d || y < -d || y > H + d) continue;
    const space = Math.hypot((x - 480) / 300, (y - 262) / 134);
    const alpha = (.44 + .55 * z) * (1 - figures * clamp((1.34 - space) * 3));
    const cell = cached(`far-${i % 9}`, () => plate(110, 110, q => {
      bCell(q, 55, 55, 72, { t: i % 9, tip: tips[i % 3], angle: i % 9 });
    }));
    faded(c, alpha, () => c.drawImage(cell, x - d * .76, y - d * .76, d * 1.52, d * 1.52));
  }
  faded(c, figures, () => {
    const shade = cached("ink pool", () => plate(780, 354, q => {
      const ink = mix(C.ink, C.membrane, .42);
      for (let i = 0; i < 5; i++) bloom(q, 390, 171, 314 - i * 18, 111 - i * 7, ink, .19, 91 + i);
    }));
    c.drawImage(shade, 90, 88, 780, 354);
    const style = { size: 51, color: C.paper, weight: 700, halo: false };
    say(c, tr("上千万种", "10 million or more"), 480, 219, style);
    say(c, tr("说不定有十亿种", "Maybe even a billion"), 480, 298,
      { ...style, size: 43, alpha: ease(t, p.billion + .17) });
  });
}

// Enlarge one copy above each cell, keeping its stem planted in exactly
// the same place as the uppermost receptor in the shared bCell drawing.
function specimens(c: Pen, t: number, p: Plan, back: number) {
  const enlarge = ease(t, p.make, p.lock - p.make - .54);
  const look = lerp(p.lock, p.chance, .38);
  const focus = ease(t, look, p.fit - look);
  const s = t - p.lock + 5.6;
  const size = lerp(38, 209, back);
  const rise = 270 + 193 * enlarge;
  const space = lerp(75, 314, back);
  const draw = (i: number) => camera(c, 480 + 51 * focus, 270 - 43 * focus, 1 + .63 * focus, () => {
    const time = .39 * s + i;
    const x = 480 + (i - 1) * space + 4 * sin(i + s * .47);
    const y = rise + 7 * cos(i + s * .39) + (i - 1) * 18 * back;
    const tip = tips[i];
    if (!enlarge) return bCell(c, x, y, size, { t: time, tip });

    // The rim and tilt at angle zero in cells.ts. Cut out the small
    // fork before magnifying it or its arms peek past the larger stem.
    const { r, tilt } = receptor(time, 0);
    const rim = y - size * r / 100;
    const rest = new Path2D();
    rest.rect(x - size, y - size, 2 * size, 2 * size);
    rest.rect(x - size * .15, rim - size * .28, size * .3, size * .23);
    c.save();
    c.clip(rest, "evenodd");
    bCell(c, x, y, size, { t: time, tip });
    c.restore();

    const key = lerp(.22 * size, 237, enlarge);
    c.translate(x, rim);
    c.rotate(tilt);
    c.translate(0, -key * 9 / 22);
    antibody(c, 0, 0, key, { t: time, tip });
    if (i !== 1 || t < p.lock) return;

    // The gold surface drifts past the wrong neighbour. Its final
    // turn and profile share the right arm's own hinge coordinates.
    const near = ease(t, p.lock, p.fit - p.lock);
    const grip = ease(t, p.fit, clamp(p.next - p.fit - 1.5, .35, .54));
    c.translate(.07 * key, -.03 * key);
    c.rotate(.73 + .052 * sin(time * 1.4 + 1));
    const gap = (1 - near) * 103 + (1 - grip) * 36;
    antigen(c, (1 - near) * 87, -.51 * key - gap, .24 * key,
      { t: time, tip, angle: -.87 * (1 - near), alpha: ease(t, p.lock, .44) });
  });

  const water = () => c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, ease(back, .25, .75), water);
  draw(0);
  draw(2);
  faded(c, .83 * focus, water);
  draw(1);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const retreat = ease(t, p.many, Math.min(4, p.unknown - p.many));
  const back = ease(t, p.unknown, p.make - p.unknown + .17);
  if (t > p.many && back < 1) sky(c, t, p, retreat, back);
  if (retreat < 1) faded(c, 1 - ease(retreat, .37, .47), () => current(c, t, p, retreat));
  faded(c, ease(t, p.unknown, .86), () => specimens(c, t, p, back));
}
