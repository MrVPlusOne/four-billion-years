// The outline and the curved pair follow the anatomy visible in light
// micrographs of Paulinella micropora (J. Phycol., PMCID PMC7734844, fig. 1).
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blade } from "../battery/leaf-art";
import { bacterium, chloroplast, nucleus } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";

const { sin, cos, PI } = Math;
const glass = mix(C.machine, C.membrane, .48), slate = edge(glass);
const green = mix(C.ok, C.membrane, .16), deep = edge(green), lime = mix(C.ok, C.energy, .39);
const shell = new Path2D("M-219-24C-156-36-126-156 13-165C120-177 200-109 204-12C213 85 144 158 46 163C-107 174-164 45-218 25Z");

export function paulinella(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("again", zh, en);
  const small = at("有一种单细胞", "There's a tiny single-celled");
  const bottle = at("身子像个小瓶子", "a body like a little vase");
  const age = at("大约一亿年前", "About a hundred million years");
  const newGuest = at("它的祖先也收留", "its ancestors took in");
  const oldGuest = at("跟叶绿体", "It wasn't the merger");
  const separate = at("是另外一只", "It was a different one");
  const now = at("今天", "By now");
  const lost = at("它也丢掉了很多基因", "it has lost");
  const move = at("有些也搬进了", "and some of them");
  const later = at("隔了十几亿年", "Over a billion years later");
  const same = at("同一条路", "the same road");
  const room = ease(t, bottle + .48, age - bottle + .52);
  const chart = ease(t, oldGuest, 1.38);
  const enter = ease(t, now - .4, 1.82);
  const leave = ease(t, same, 1.84);
  const detail = enter - leave;
  const pair = room - chart, wide = chart - enter;

  pond(c, t, wide + .47 * pair);
  const x = 612 - 96 * ease(t, small, age - small) + 240 * wide + 195 * pair - 36 * detail + 15 * leave;
  const y = 265 + 87 * wide - 7 * detail;
  const scale = 1.28 - .74 * wide - .38 * pair + 1.92 * detail;
  c.save();
  c.translate(x, y + 4 * sin(.87 * t));
  c.scale(scale, scale);
  c.rotate(lerp(-.2 + .047 * sin(t * .7), -.85, detail));
  c.translate(-12 * detail, 37 * detail);
  specimen(c, t, wide + pair, detail, (t - newGuest) / (oldGuest - newGuest));
  faded(c, during(t, now, same + 1.3, 1.04), () => genome(c, t, lost, move, later));
  c.restore();

  say(c, tr("保林虫", "Paulinella"), 185, 99, { size: 35, weight: 650, alpha: during(t, small + .27, age) });
  faded(c, during(t, age, now + .02, .53), () => {
    comparison(c, t, chart, oldGuest, separate);
  });
  faded(c, during(t, now + 1.17, same + .19, .33), () => {
    say(c, "DNA", 253, 255, { size: 27, weight: 650 });
    faded(c, ease(t, move + .82), () => {
      line(c, "M585 398L617 359", C.paper, 6);
      line(c, "M585 398L617 359", slate, 2);
      say(c, tr("细胞核", "Nucleus"), 566, 421, { size: 29, weight: 650 });
    });
  });
}

function pond(c: Pen, t: number, quiet: number) {
  c.drawImage(cached("pond", () => plate(W, H, p => {
    p.drawImage(ground("deep"), 0, 0, W, H);
    bloom(p, 408, 148, 598, 338, C.paper, .94, 33);
    bloom(p, 118, 481, 296, 129, green, .24, 101);
    bloom(p, 841, 599, 249, 240, glass, .46, 4);
    const r = brushRandom(414);
    for (let i = 0; i < 22; i++) {
      const x = i % 2 ? 898 + r() * 190 : 108 * r() - 98, y = 118 + 389 * r();
      const d = i % 2 ? -119 * r() : 73 * r();
      const path = new Path2D(`M${x} 540Q${x + 4} 431 ${x + d} ${y}Q${x + d + 43} 397 ${x + 44} 540Z`);
      fill(p, path, wash(i % 5 ? green : lime, .09));
    }
    grain(p, new Path2D("M0 0H960V540H0Z"), .16);
  })), 0, 0, W, H);
  faded(c, quiet, () => {
    c.fillStyle = wash(C.paper, .78);
    c.fillRect(0, 0, W, H);
  });
  const r = brushRandom(249);
  for (let i = 0; i < 93; i++) {
    const x = r() * W + 15 * sin(t * .24 + i), y = (r() * H + t * 4) % H;
    dot(c, x, y, .8 + r() ** 3 * 3.3, wash(i % 2 ? glass : C.card, .26 * (1 - .7 * quiet)));
  }
}

// Two parallel histories, each with its own arrival, measured back from today.
function comparison(c: Pen, t: number, chart: number, ancient: number, separate: number) {
  // Leave the upper row empty until the shell and its date have cleared it.
  const past = ease(t, ancient + .88, .53);
  const mark = during(t, separate, separate + 1.67, .63);

  bacterium(c, 550, 405, 106, { t, colour: green, cut: .81, width: 53, angle: -.21, bend: .72, alpha: ease(chart, .72, .28) });
  const date = tr("约一亿年前", "About 100 million years ago");
  say(c, date, 270, 166, { size: 31, weight: 650, alpha: 1 - ease(chart, 0, .46) });
  say(c, date, 470, 406, { size: 29, weight: 650, alpha: ease(t, ancient + .61, .42), align: "right" });
  say(c, tr("保林虫", "Paulinella"), 711 + 45 * chart, lerp(445, 459, chart), { size: 24, weight: 600 });
  faded(c, past, () => {
    blade(c, 651, 170, 229, -.41, 1.16);
    chloroplast(c, 695, 166, 122, { angle: .12, t });
    say(c, tr("叶绿体", "Chloroplasts"), 756, 221, { size: 24, weight: 600, alpha: ease(t, ancient + .49, .45) });
    bacterium(c, 129, 96, 106, { t, colour: green, width: 53, angle: -.21 });
    say(c, tr("十几亿年前", "Over a billion years ago"), 204, 96, { size: 29, weight: 650, align: "left" });
  });
  for (const old of [false, true]) {
    const axis = old ? 151 : 353;
    const start = old ? 129 : 550;
    const k = old ? ease(t, ancient + .96, .94) : chart;
    faded(c, old ? past : ease(chart, .76, .24), () => {
      line(c, `M71 ${axis}H586`, wash(slate, .43), 2.5);
      drawn(c, `M${start} ${axis}H586`, 586 - start, k, green, 6);
      faded(c, ease(k, .67, .33), () => line(c, `M572 ${axis - 9}l16 9-16 9`, green, 4));
      line(c, `M${start} ${axis + (old ? -22 : 22)}V${axis}`, deep, 2.2);
      dot(c, start, axis, 9, C.paper);
      dot(c, start, axis, 7 + mark * 3, deep);
    });
  }
}

// Along the mouth, four filopodia fan out. The rear of the shell
// bulges out behind the two curved chromatophores.
function specimen(c: Pen, t: number, wide: number, detail: number, arrival: number) {
  c.drawImage(cached("shell", () => plate(444, 350, p => {
    p.translate(226, 175);
    surface(p, shell, 224, 177, pale(glass, .76));
    p.save(); p.clip(shell);
    bloom(p, -67, -96, 173, 125, C.paper, .87, 63);
    bloom(p, 122, 119, 173, 66, green, .23, 64);
    line(p, shell, wash(C.paper, .85), 19);
    grain(p, shell, .45);
    p.restore();
    for (const [x, y, r] of [[-147,8,14],[-111,1,6],[-68,-4,11],[142,-9,18],[116,-5,6],[97,117,9],[12,-145,6],[-16,-12,6]]) {
      const vacuole = oval(x, y, r, r * .96);
      fill(p, vacuole, wash(C.water, .7));
      line(p, vacuole, wash(slate, .73), 1.15);
    }
  })), -226, -175, 444, 350);
  // Pass through the narrow mouth before expanding into the curved pair.
  // The shell plates go on top, so the same cell slips under them.
  const take = .5 - .5 * cos(PI * clamp((arrival - .13) / .49));
  const fit = ease(arrival, .12, .29), settle = ease(arrival, .57, .17);
  const divide = .5 - .5 * cos(PI * clamp((arrival - .73) / .41));
  const guest = cached("lodger", () => plate(300, 150, p => {
    p.translate(150, 150); lodger(p);
  }));
  bacterium(c, -496 + 420 * take, -24 * ease(take, .76, .24), 225 - 123 * fit, {
    t, colour: green, cut: .81, width: 110 - 77 * fit, bend: .72 - .49 * fit,
    alpha: ease(arrival, 0, .15) * (1 - settle),
  });
  faded(c, settle, () => {
    const size = lerp(.38, 1, divide);
    c.translate(-74 * (1 - divide), 4 * (1 - divide));
    c.drawImage(guest, -150 * size, -150 * size, 300 * size, 150 * size);
    if (divide) {
      c.translate(24 * divide, lerp(-32, 4, divide));
      c.rotate(PI + .12);
      c.scale(divide, divide);
      c.drawImage(guest, -150, -150, 300, 150);
    }
  });
  nucleus(c, 54, 10, 74, { t: .53 * t });
  faded(c, 1 - detail, () => {
    c.drawImage(scales(), -226, -175, 444, 350);
    rim(c, shell, glass, 2.2);
    const mouth = oval(-219, 0, 9, 25);
    fill(c, mouth, pale(glass, .5));
    line(c, mouth, slate, 2.5);
    fill(c, oval(-222, 0, 4, 16), slate);
    for (const j of [-2, -1, 1, 2]) {
      const bend = 17 * sin(t * .72 + j);
      const x = -431 + 190 * wide - 16 * cos(t * .49 + j), y = 77 * j + bend;
      const d = `M-222 ${j * 3}C-261 ${j * 6} ${x + 64} ${y * .48} ${x} ${y}`;
      faded(c, 1 - wide, () => {
        line(c, d, wash(C.water, .89), 4);
        line(c, d, slate, 1.4);
      });
    }
  });
}

// Longitudinal files of curved silica plates. Those at the silhouette
// are foreshortened and catch the light, those over the cutaway are clear.
function scales() {
  return cached("silica", () => plate(444, 350, c => {
    c.translate(226, 175);
    c.clip(shell);
    // Half-widths at the seams, from the mouth to the closed end.
    const widths = [19, 31, 48, 71, 96, 117, 134, 147, 154, 156, 154, 147, 135, 120, 98, 66, 9];
    const point = (i: number, k: number) => {
      const a = clamp(i, 0, 16), j = Math.min(15, Math.floor(a));
      const h = lerp(widths[j], widths[j + 1], a - j);
      return `${-221 + 26.55 * i + .047 * h * cos(k)} ${sin(k) * h}`;
    };
    for (let j = -1; j <= 1; j++) {
      for (let index = 0; index < 17; index++) {
        const i = index + .45 * (j % 2), a = j - .5, b = j + .5;
        const d = new Path2D(`M${point(i, a)}Q${point(i + .55, j)} ${point(i, b)}L${point(i + 1, b)}Q${point(i + 1.55, j)} ${point(i + 1, a)}Z`);
        const strength = Math.abs(j) * .21 + .14;
        fill(c, d, wash(C.water, .14 * strength));
        line(c, d, wash(C.card, strength), 2.8);
        line(c, d, wash(slate, strength), 1);
      }
    }
    c.globalCompositeOperation = "destination-out";
    fill(c, oval(54, 10, 42), C.paper);
  }));
}

function lodger(c: Pen) {
  const body = new Path2D("M-138-64C-104-124-39-152 33-133C82-121 121-91 130-56C139-21 100-12 78-32Q35-69-22-50C-54-42-72-29-97-18C-130-5-157-36-138-64Z");
  fill(c, body, mix(green, C.paper, .31));
  c.save(); c.clip(body);
  bloom(c, -81, -24, 98, 71, deep, .86, 79);
  bloom(c, 48, -101, 94, 76, green, .96, 27);
  bloom(c, -54, -125, 99, 33, lime, .68, 13);
  const r = brushRandom(195);
  for (let i = 0; i < 246; i++) dot(c, 284 * r() - 146, r() * 128 - 141, .36 + 2 * r(), wash(i % 3 ? deep : C.paper, .32));
  for (let i = 0; i < 5; i++) {
    line(c, `M-140 ${-38 + i * 5}Q-39 ${-204 + i * 9} 137 ${-50 + i * 4}`, wash(deep, .69), 1.6);
  }
  line(c, body, wash(deep, .78), 12);
  line(c, body, wash(C.card, .76), 8.2);
  line(c, body, green, 5.4);
  grain(c, body, .57);
  c.restore();
  line(c, body, deep, 2);
}

function genome(c: Pen, t: number, lost: number, move: number, later: number) {
  c.save();
  c.translate(-34, -92);
  c.rotate(.85);
  const phase = clamp((t - lost - .68) / Math.max(.91, move - lost - .68));
  const shrink = ease(phase, .33, .67), radius = 31 - 9 * shrink;
  const ring = oval(0, 0, radius);
  fill(c, ring, pale(green, .85));
  dnaThread(c, ring, 3.4, { t });
  // The remaining segments close up around a smaller circle. Two more
  // can be followed all the way onto a strand in the host's nucleus.
  const strand = "M113 13C117 20 116-5 125-10Q137-17 150-14Q160-12 157 0L154 6";
  faded(c, ease(t, move, .62), () => dnaThread(c, strand, 3.8, { t }));
  for (let j = 0; j < 16; j++) {
    const a = (j - .5) * PI / 8;
    const gone = j % 2 === 0 && j !== 0;
    const loss = gone ? ease(phase, (j % 5) * .079, .64) : 0;
    const moving = j === 1 || j === 15;
    const k = moving ? ease(t, move + (j === 1 ? .52 : 0), clamp(later - move - .84, 1.06, 1.72)) : 0;
    const r = radius + 37 * loss, sign = j === 1 ? 1 : -1;
    const x = lerp(r * cos(a), j === 1 ? 150 : 125, k);
    const y = lerp(r * sin(a), j === 1 ? -14 : -10, k) + sign * 22 * sin(PI * k);
    faded(c, 1 - loss, () => {
      c.translate(x, y); c.rotate(lerp(j === 15 ? a - 2 * PI : a, j === 1 ? -1.37 : .97, k) + loss * 1.4);
      const mark = "M-.45-3.75Q.45 0-.45 3.75";
      line(c, mark, C.paper, 7);
      line(c, mark, C.ink, 5.6);
      line(c, mark, moving ? C.energy : gone ? C.dead : C.membrane, 3.7);
    });
  }
  c.restore();
}
