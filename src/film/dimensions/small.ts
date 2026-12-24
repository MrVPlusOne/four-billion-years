// Warm all day, warm only in the sun, and warm under an extra blanket.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { nursery } from "./small-baby";
import { escaping, hummingbird } from "./small-bird";
import { wall } from "./small-wall";

const leaf = mix(C.ok, C.energy, .25), pine = mix(C.ok, C.ink, .53);
const rose = mix(C.selfish, C.proton, .42), gold = mix(C.energy, C.paper, .42);
const { sin, cos, PI } = Math;

function flower(c: Pen) {
  c.drawImage(cached("corolla", () => plate(391, 575, p => {
    const stem = "M85 604C130 432 42 270 208 224M102 328Q87 201 92 151M99 407Q92 330 46 287";
    line(p, stem, pine, 13);
    line(p, stem, leaf, 9);
    for (const [x, y, a, s] of [[101, 364, -2.18, 1.15], [103, 407, -.41, 1.22], [100, 463, -3, .91], [96, 515, .04, 1.46]]) {
      p.save();
      p.translate(x, y); p.rotate(a); p.scale(s, s);
      const d = new Path2D("M0 0Q23-46 91-48Q138-50 198-16C156-28 117 40 57 26Q22 21 0 0Z");
      fill(p, d, leaf);
      p.save();
      p.clip(d);
      bloom(p, 30, 13, 93, 65, pine, .86, 82);
      bloom(p, 136, -22, 88, 40, C.energy, .35, 27);
      fill(p, "M0 0Q95-26 200-16V55H0Z", wash(pine, .38));
      for (let i = 1; i < 10; i++) {
        line(p, `M${i * 16} ${-i * 2 - 1}q18-21 41-37m-41 37q18 12 40 41`, wash(gold, .43), 1);
      }
      grain(p, d, .74);
      p.restore();
      line(p, d, pine, 1.3);
      line(p, "M0 0Q107-27 193-17", mix(leaf, C.paper, .56), 2);
      p.restore();
    }
    for (const [x, y, angle, s] of [[91, 153, -1.38, .7], [92, 170, -.66, .6], [44, 285, -2, .64], [175, 227, -.25, 1]]) {
      p.save();
      p.translate(x, y); p.rotate(angle); p.scale(s, s);
      const cup = new Path2D(`M0 0Q19-22 65-19C112-16 104-58 146-70
        Q169-75 180-55Q194-39 174-20C207-18 210 2 189 15
        Q174 23 152 21Q168 38 147 53Q124 64 110 38C84 8 67 22 33 15Q11 10 0 0Z`);
      fill(p, cup, rose);
      p.save();
      p.clip(cup);
      bloom(p, 98, 15, 76, 31, C.selfish, .91, 43);
      bloom(p, 110, -31, 65, 37, gold, .6, 17);
      bloom(p, 47, -10, 52, 14, C.energy, .65, 29);
      fill(p, "M113-13C124-17 142-73 169-61Q177-49 144-19Q167-25 173-11L152 12L130 6L146 38Z", mix(rose, C.ink, .33));
      for (let i = 0; i < 12; i++) {
        line(p, `M12 0Q103 ${i * 2.7 - 17} 149 ${i * 9 - 56}`, wash(C.paper, .37), 1);
      }
      grain(p, cup, .74);
      p.restore();
      line(p, cup, mix(rose, C.ink, .36), 1.3);
      for (let i = 0; i < 3; i++) {
        const yy = 3 * i - 33;
        line(p, `M91-7Q136 ${yy + 8} ${180 + i * 7} ${yy}`, gold, 2);
        fill(p, oval(180 + i * 7, yy, 6, 3, -.42), gold);
      }
      fill(p, "M12 1Q71-5 109-5C122-6 136 6 146 22Q123 16 109 10Q78 4 50 11Z", rose);
      line(p, "M46 2Q105-14 139 15", mix(C.paper, C.proton, .41), 2);
      fill(p, "M-10 3Q6-20 32-19L16-11L46-2L23 3L32 18Z", pine);
      p.restore();
    }
  })), 0, 0, 391, 575);
}

function garden(c: Pen, t: number, night: number, down: number) {
  c.drawImage(cached("garden", () => plate(W, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    const rand = brushRandom(138);
    for (let i = 0; i < 58; i++) {
      const x = rand() * W;
      const y = 456 + rand() * 211 - .00136 * (x - 455) ** 2;
      bloom(p, x, y, 87 + rand() * 109, 68 + rand() * 123, [C.ok, leaf, gold, C.membrane][i % 4], .13, i + 1);
    }
    grain(p, new Path2D("M0 0H960V540H0Z"), .21);
  })), 0, 0, W, H);
  c.save();
  c.translate(0, 480);
  c.rotate(.013 * sin(t * 1.91));
  c.translate(-24 * down, -480);
  flower(c);
  c.restore();
  faded(c, night, () => {
    c.drawImage(cached("moon", () => plate(W, H, p => {
      p.drawImage(ground("night"), 0, 0, W, H);
      bloom(p, 371, 312, 372, 311, C.membrane, .39, 8);
      bloom(p, 683, 107, 153, 128, C.water, .13, 4);
      const rand = brushRandom(325);
      for (let i = 0; i < 66; i++) dot(p, 30 + rand() * 899, rand() * 341, rand() * 1.75, wash(C.paper, .61));
      fill(p, "M619 45A52 52 0 1 1 578 122A48 48 0 0 0 619 45", C.water);
      const branch = "M999 295C807 286 634 376 535 384Q452 395 363 459L321 475L382 469Q491 408 547 404C709 388 840 313 998 341Z";
      fill(p, branch, C.ink);
      line(p, "M979 298C774 294 656 378 536 387Q466 393 355 464", C.machine, 4);
      line(p, "M771 343Q812 296 855 228M816 285Q820 259 815 218M613 382L645 408L705 444", C.ink, 10);
      for (const [x, y, a] of [[844, 240, -.8], [818, 238, -2.21], [704, 446, .87], [671, 418, 0], [822, 292, -.15], [185, 558, -2.62], [233, 539, -1.72]]) {
        p.save();
        p.translate(x, y); p.rotate(a);
        const d = "M0 0Q38-51 172-47Q66 37 0 0Z";
        fill(p, d, C.ink);
        line(p, "M2 0Q42-51 171-47", wash(C.water, .48), 1.2);
        p.restore();
      }
    })), 0, 0, W, H);
  });
}

function scales(c: Pen, weight: number, coin: number) {
  c.drawImage(cached("weigh", () => plate(400, 212, p => {
    const blue = mix(C.membrane, C.ink, .53);
    const base = new Path2D("M63 104H337L376 147Q380 152 380 166V189Q380 200 369 200H31Q20 200 20 189V165Q20 152 24 147Z");
    fill(p, base, mix(blue, C.paper, .47));
    p.save();
    p.clip(base);
    bloom(p, 211, 205, 228, 63, blue, .86, 71);
    bloom(p, 351, 126, 84, 77, C.membrane, .34, 62);
    grain(p, base, .61);
    p.restore();
    line(p, base, C.ink, 2);
    line(p, "M31 153H369", C.water, 1.7);
    for (const x of [69, 331]) {
      dot(p, x, 168, 12, blue);
      dot(p, x, 168, 8, C.dead);
    }
    const display = new Path2D();
    display.roundRect(107, 127, 186, 65, 6);
    fill(p, display, C.water);
    line(p, display, C.ink, 2);
    fill(p, "M53 88H347V107Q317 129 200 123Q83 129 53 107Z", blue);
    fill(p, oval(200, 88, 147, 21), C.water);
    line(p, oval(200, 88, 147, 21), blue, 2);
    // A free-standing perch, level with the little bird's feet.
    line(p, "M195 93V38M120 45Q197 22 280 27", blue, 17);
    line(p, "M195 93V38M120 45Q197 22 280 27", C.dead, 13);
    line(p, "M192 91V38M119 42Q191 20 277 24", C.card, 2);
  })), 240, 268, 400, 212);
  say(c, tr("2 克", "2 g"), 440, 429, { size: 48, weight: 700, alpha: weight, halo: false });
  faded(c, coin, () => {
    c.drawImage(cached("penny", () => plate(206, 206, p => {
      const copper = mix(C.proton, C.energy, .26), rim = mix(copper, C.ink, .5);
      const disc = oval(103, 103, 91);
      fill(p, oval(98, 105, 92), rim);
      fill(p, disc, mix(copper, C.paper, .21));
      p.save();
      p.clip(disc);
      bloom(p, 64, 46, 66, 74, gold, .92, 22);
      bloom(p, 110, 156, 91, 58, copper, .73, 56);
      grain(p, disc, .76);
      p.restore();
      line(p, disc, rim, 3);
      line(p, oval(103, 103, 83), rim, 1.5);
      for (let i = 0; i < 66; i++) dot(p, 103 + 78 * cos(i * PI / 33), 103 + 78 * sin(i * PI / 33), 1.4, rim);
      for (const side of [-1, 1]) {
        p.save();
        p.translate(103, 103); p.scale(side, 1);
        line(p, "M-10 63Q64 47 46-34", rim, 2.5);
        for (let i = 0; i < 8; i++) {
          const a = i * .267 - .58;
          fill(p, oval(50 * cos(a), 55 * sin(a), 11, 3.4, a - .91), rim);
          fill(p, oval(38 * cos(a), 41 * sin(a), 9, 2.6, a + .85), rim);
        }
        p.restore();
      }
      say(p, "1¢", 103, 93, { size: 41, weight: 700, halo: false, color: rim });
    })), 679, 139, 206, 206);
    say(c, tr("2.5 克", "2.5 g"), 782, 386, { size: 39, weight: 650 });
  });
}

function bird(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("hummingbird", zh, en);
  const enter = b("最小的蜂鸟", "The smallest hummingbird"), weight = b("只有两克重", "weighs two grams");
  const coin = b("比一枚硬币", "less than a penny");
  // “A penny” falls right at the end of its sentence. Keep both readings
  // still through the first words of the next sentence in English.
  const lift = Math.max(coin + 1.94, b("这么小的身子", "A body that small"));
  const loss = b("热一转眼", "heat runs"), heart = b("它的心脏", "its heart");
  const fast = b("一千多下", "more than a thousand"), feed = b("隔一会儿", "feed several");
  const dusk = b("到了晚上", "At night"), cool = b("把体温调低", "turn its temperature down");
  const dawn = b("熬到天亮", "until morning"), end = b("再小下去", "Any smaller");
  const dark = ease(t, dusk, 1.6) * (1 - ease(t, dawn, 1.55));
  const sleep = ease(t, cool, 1.4) * (1 - ease(t, dawn, 1.1));
  const rest = ease(t, dusk, 1.6) * (1 - ease(t, dawn + .34, 1.26));
  const perch = Math.min(enter + .95, weight);
  const landing = ease(t, enter, perch - enter);
  const rise = ease(t, lift + .36, 1.12);
  // Open the wings while the feet are still on the perch or branch.
  const folded = during(t, perch - .27, lift + .39, .39) + during(t, dusk + 1.33, dawn + .34, .38);
  const fly = 1 - folded;
  // The throat of the corolla is at (304,194). The bill tip in flight
  // sits 216 units left of the feet and 169 above them.
  const drink = during(t, feed, dusk + .12, .65) + ease(t, end, .73);
  const sip = .5 + .5 * cos((t - feed) * 5);
  const flightX = lerp(654 + 5 * sin(2.4 * t), 529 - 15 * sip, drink);
  const x = lerp(lerp(622, 440, landing), lerp(flightX, 456, rest), rise);
  const y = lerp(lerp(271, 299, landing), lerp(lerp(367 + 5 * cos(4 * t), 360 + 5 * sip, drink), 403, rest), rise)
    - 34 * sin(PI * rise);
  const s = .468;

  garden(c, t, dark, 1 - rise);
  faded(c, 1 - ease(t, lift + .16, .49), () => scales(c, ease(t, weight, .48), ease(t, coin, .42)));
  const warmth = ease(t, loss, .74) * (1 - sleep) * (1 - .58 * during(t, heart, end, .78));
  escaping(c, t, x - 8, y - 126, 84, 89, warmth);
  // Slow the pulses for the screen. Preserve the phase as the rate
  // changes so the breast never jumps between beats.
  const ramp = (at: number) => Math.max(t - at, 0);
  const beat = 3.2 * t - 2.68 * (ramp(cool) - ramp(dawn));
  faded(c, ease(t, enter, .51), () => {
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(-.127 * (1 - landing * (1 - rise) - rest));
    hummingbird(c, t, fly, sleep, beat, during(t, heart, end, .55));
  });
  // The near lip hides the tip as the bird probes, then withdraws.
  faded(c, drink * (1 - dark), () => {
    c.translate(0, 480); c.rotate(.013 * sin(t * 1.91));
    c.translate(175, -253); c.rotate(-.25);
    c.clip(new Path2D("M79 -14H129Q143 -8 146 22L134 37H79Z"));
    c.rotate(.25); c.translate(-175, -227);
    flower(c);
  });
  faded(c, sleep * .18, () => {
    c.fillStyle = mix(C.membrane, C.ink, .3);
    c.fillRect(0, 0, W, H);
  });
  faded(c, during(t, fast, dusk, .48), () => {
    c.drawImage(cached("pulse-label", () => plate(380, 129, p => {
      bloom(p, 190, 66, 143, 40, C.paper, .87, 65);
    })), 148, 322, 380, 129);
    const ink = mix(C.selfish, C.ink, .3);
    say(c, tr("1,000 多次", "Over 1,000"), 334, 379, { size: 38, weight: 700, color: ink });
    say(c, tr("每分钟", "beats per minute"), 334, 417, { size: 23, weight: 600 });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const next = ease(t, m("coldblood"), .54), baby = ease(t, m("baby"), .57);
  if (next < 1) bird(c, t, m);
  if (baby < 1) faded(c, next, () => wall(c, t, m));
  faded(c, baby, () => nursery(c, t, m));
}
