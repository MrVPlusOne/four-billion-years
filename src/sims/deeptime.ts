// One ruler, with today exactly halfway along it. The span for green plants
// is an estimate. A separate dotted stem leads into the imagined future.
import { tr } from "../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { animate, button, C, easeInOut, label, mix, NARROW, playButton, readout, reducedMotion, row, slider, stage, wash } from "./lib";

const green = mix(C.ok, C.ink, 0.36);
const amber = mix(C.energy, C.ink, 0.39);
const blue = mix(C.membrane, C.ink, 0.36);
const centre = { align: "center", weight: 600, halo: false } as const;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.73, 510, resize, 1.35);
  const controls = row(host);
  const still = reducedMotion();
  const sun = sunlight(), garden = glasshouse();
  const ocean = planet("early"), leaves = planet("green"), hot = planet("hot");
  let ground: HTMLCanvasElement;
  let branch: Path2D;
  let time = -4, last = -100, hold = 0;
  const stops = [0, 1, 1.9, 4];
  const play = playButton(controls, false, running => {
    if (running && time === 4) time = -4;
  });
  button(controls, tr("下一站", "Next stop"), () => {
    const next = stops.find(year => year > time + 0.001);
    seek(next ?? -4);
  });
  button(controls, tr("↺ 从头", "↺ Start over"), () => seek(-4));
  const scrub = slider(row(host), {
    label: tr("沿时间尺走", "Travel in time"),
    min: -40, max: 40, step: 1, value: -40, fmt: () => "",
    onInput: n => seek(n / 10),
  });
  scrub.input.parentElement!.style.flex = "1";
  scrub.input.style.cssText = "flex:1;min-width:0;width:0";
  (scrub.input.nextElementSibling as HTMLElement).hidden = true;
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function seek(year: number) {
    play.set(false);
    hold = 0;
    time = year;
    draw();
  }
  const X = (year: number) => 18 + (year + 4) * (s.w - 36) / 8;
  const axis = () => s.h * 0.6;

  function resize() {
    const { w, h } = s;
    const y = axis();
    ground = plate(w, h, c => {
      c.fillStyle = C.paper;
      c.fillRect(0, 0, w, h);
      const sky = new Path2D();
      sky.roundRect(9, 38, w - 18, h * 0.36 - 20, 18);
      c.save();
      c.clip(sky);
      bloom(c, w * 0.26, h * 0.235, w * 0.23, h * 0.16, C.energy, 0.11, 27);
      bloom(c, w * 0.75, h * 0.23, w * 0.21, h * 0.15, C.membrane, 0.055, 33);
      grain(c, sky, 0.1);
      c.restore();
      label(c, tr("地球（示意）", "Earth (sketch)"), w * 0.76, h * 0.425, { ...centre, size: 13 });
      // The green wash starts at today. Its broken end shows the spread
      // between models, never a single deadline for all life.
      const band = new Path2D();
      band.roundRect(X(0), y - 31, X(1.9) - X(0), 12, 3);
      fill(c, band, mix(C.paper, C.ok, 0.25));
      c.save();
      c.clip(band);
      bloom(c, X(0.43), y - 24, X(0.97) - X(0), 16, C.ok, 0.85, 18);
      grain(c, band, 0.32);
      c.restore();
      const marks = new Path2D();
      for (let x = X(0.5); x < X(1.9); x += 3.5) {
        marks.moveTo(x, y - 17);
        marks.lineTo(x + 5, y - 33);
      }
      hatch(c, band, marks, green);
      label(c, tr("陆地植物还能长多久", "Land plants on Earth"), X(0) - 10, y - 25, { align: "right", weight: 600, color: green });
      c.fillStyle = green;
      c.fillRect(X(1) - 0.75, y - 34, 1.5, 18);
      label(c, tr("约十亿年 · 估计", "About 1 billion years"), X(0), y - 45, { weight: 600, color: green });
      // Regular ticks are dates. The current position travels across both
      // the measured past and the projected future at the same rate.
      line(c, `M18 ${y}H${w - 18}`, C.inkSoft, 1.25);
      for (let i = -40; i <= 40; i++) {
        const x = X(i / 10);
        c.fillStyle = i % 10 ? C.machine : C.ink;
        const len = i % 10 === 0 ? 9 : i % 5 === 0 ? 6 : 3;
        c.fillRect(x - 0.5, y - len, 1, len + (i % 10 ? 0 : 4));
      }
      // Short English end labels on phones, so they don't run into "Today".
      const short = w < NARROW;
      label(c, tr("40 亿年前", short ? "4 bn yrs ago" : "4 billion years ago"), X(-4) - 4, y + 19, { weight: 600 });
      label(c, tr("今天", "Today"), X(0), y + 19, centre);
      label(c, tr("40 亿年后", short ? "In 4 bn yrs" : "In 4 billion years"), X(4) + 4, y + 19, { align: "right", weight: 600 });
      // A double thread recalls the course strand. The future branch has
      // no dated destination. Its whole route is marked as imagination.
      const stem = h * 0.735;
      c.beginPath();
      for (let i = 0; i <= 56; i++) {
        const x = X(-4 + i / 14);
        const a = Math.sin(i * Math.PI / 14) * 5;
        c.moveTo(x, stem - a);
        c.lineTo(x, stem + a);
      }
      c.strokeStyle = wash(blue, 0.44);
      c.lineWidth = 0.8;
      c.stroke();
      for (const sign of [-1, 1]) {
        c.beginPath();
        for (let i = 0; i <= 112; i++) c.lineTo(X(-4 + i / 28), stem + sign * Math.sin(i * Math.PI / 28) * 5);
        c.strokeStyle = blue;
        c.lineWidth = 1.65;
        c.stroke();
      }
      dot(c, X(0), stem, 3.4, blue);
      c.setLineDash([3, 4]);
      line(c, `M${X(0)} ${stem}H${X(4)}`, C.machine, 1.35);
      branch = new Path2D();
      branch.moveTo(X(0), stem);
      branch.bezierCurveTo(w * 0.59, stem + 2, w * 0.55, h * 0.915, w * 0.74, h * 0.915);
      line(c, branch, C.dead, 1.15);
      c.setLineDash([]);
      label(c, tr("离开地球", "Beyond Earth"), 17, h * 0.855, { weight: 600, size: 15 });
      label(c, tr("下面这一枝是想象", "An imagined branch"), 17, h * 0.912, { color: C.inkSoft });
    });
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const light = (time + 4) / 8;
    c.drawImage(ground, 0, 0, w, h);
    const x = w * 0.239, y = h * 0.236;
    const radius = Math.min(w * 0.135, h * 0.102);
    c.lineCap = c.lineJoin = "round";
    // Keep the disc the same size. Bring up the gold halo, then fill the
    // gaps between rays so the change reads even on the short phone ruler.
    const reach = radius * (1.08 + 0.56 * light);
    c.globalAlpha = 0.26 + 0.74 * light;
    c.drawImage(sun.rays, x - reach, y - reach, 2 * reach, 2 * reach);
    c.globalAlpha = 1;
    c.drawImage(sun.body, x - radius, y - radius, radius * 2, radius * 2);
    c.globalAlpha = 0.78 * light * light;
    dot(c, x, y, radius * 0.94, C.paper);
    c.strokeStyle = C.energy;
    for (let i = -6; i <= 6; i++) {
      const dy = i * radius * 0.114;
      const fine = i % 2 !== 0;
      c.globalAlpha = fine ? easeInOut((light - 0.5) * 2) : 0.23 + 0.77 * light;
      c.lineWidth = fine ? 1.1 : 0.8 + 1.6 * light;
      c.beginPath();
      c.moveTo(x + radius, y + dy * 0.77);
      c.lineTo(w * 0.76 - radius * 0.86, y + dy);
      c.stroke();
    }
    c.globalAlpha = 1;
    const r = radius * 0.85;
    const worldX = w * 0.76;
    c.drawImage(ocean, worldX - r, y - r, r * 2, r * 2);
    // Green on the globe is schematic. It fades across model estimates.
    const greenCover = easeInOut((time + 0.47) / 0.19) * (1 - easeInOut((time - 0.5) / 1.4));
    c.globalAlpha = greenCover;
    c.drawImage(leaves, worldX - r, y - r, r * 2, r * 2);
    c.globalAlpha = easeInOut((time - 1.9) / 2.1);
    c.drawImage(hot, worldX - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    const tenths = Math.round(time * 10);
    const when = dateLabel(tenths);
    label(c, when, w / 2, 20, { ...centre, size: 16 });
    label(c, tenths < 0 ? tr("太阳比今天暗", "A dimmer Sun") : tenths === 0 ? tr("今天的太阳", "Today's Sun") : tr("太阳比今天亮", "A brighter Sun"), x, h * 0.425, { ...centre, size: 13 });
    dot(c, X(time), axis(), 7.5, C.paper);
    dot(c, X(time), axis(), 5.6, C.energy);
    c.strokeStyle = amber;
    c.lineWidth = 1;
    c.stroke();
    // Follow the strand to the present, then let the imagined fork unfold.
    if (time <= 0) {
      dot(c, X(time), h * 0.735, 5.5, C.paper);
      dot(c, X(time), h * 0.735, 3.8, C.energy);
    }
    const start = easeInOut(time / 3.3);
    c.save();
    c.setLineDash([3, 4]);
    c.beginPath();
    c.rect(0, 0, w * (0.5 + start * 0.24), h);
    c.clip();
    line(c, branch, green, 2.1);
    c.restore();
    const size = Math.min(h * 0.228, w * 0.32);
    c.globalAlpha = 0.25 + 0.75 * start;
    c.drawImage(garden, w * 0.808 - size / 2, h * 0.88 - size / 2, size, size);
    c.globalAlpha = 1;
    if (last === tenths) return;
    last = tenths;
    scrub.input.value = String(tenths);
    scrub.input.setAttribute("aria-valuetext", when);
    const message = tenths < 0 ? tr("走完前十三集的四十亿年，也只走了这把尺的一半。", "The four billion years of our first thirteen episodes take up just half the ruler.")
      : tenths === 0 ? tr("站在正中间。看看前面那半把尺，绿叶还能陪我们走多远？", "We’re halfway along. How much of the next half can green leaves share with us?")
      : tenths < 10 ? tr("太阳越来越亮。有些模型里，叶子先缺二氧化碳。另一些模型里，天先热过了头。", "The Sun brightens. In some models leaves run short of carbon dioxide first. In others they overheat.")
      : tenths <= 19 ? tr("斜线这段，各种模型算得不一样。有的估计，陆地植物从今天算起还能再长近十九亿年。", "The hatching shows where estimates differ. Some models give land plants up to 1.9 billion years from today.")
      : tr("陆地植物的日子可能已经过完，微生物还可能活得更久。想象有一枝生命在别处发了芽。", "Land plants may be gone. Microbes could last longer. Imagine one branch of life taking root elsewhere.");
    if (out.textContent !== message) out.textContent = message;
  }
  resize();
  animate(host, dt => {
    if (!play.isPlaying()) return;
    if (hold > 0) {
      hold -= dt;
      return;
    }
    const next = stops.find(year => year > time) ?? 4;
    // The long past goes by quickly; the future, where the stops are, more slowly.
    time = Math.min(next, time + dt * (time < -0.5 ? 1.2 : 0.5));
    if (time === 4) play.set(false);
    else if (time === next) hold = 1.7;
    if (!still || Math.round(time * 10) !== last) draw();
  });
}

function dateLabel(tenths: number) {
  if (!tenths) return tr("今天", "Today");
  const n = Math.abs(tenths);
  return tenths < 0 ? tr(`${n} 亿年前`, `${n / 10} billion years ago`) : tr(`${n} 亿年后`, `${n / 10} billion years from now`);
}

function sunlight() {
  const rays = plate(200, 200, c => {
    const random = brushRandom(148);
    const glow = c.createRadialGradient(100, 100, 48, 100, 100, 98);
    glow.addColorStop(0, C.energy);
    glow.addColorStop(0.6, wash(C.energy, 0.48));
    glow.addColorStop(1, wash(C.energy, 0));
    c.fillStyle = glow;
    c.fillRect(0, 0, 200, 200);
    c.translate(100, 100);
    for (let i = 0; i < 100; i++) {
      c.rotate(Math.PI / 50);
      const length = 76 + random() * 11 + (i % 5 ? 0 : 11);
      c.beginPath();
      c.moveTo(43, 0);
      c.lineTo(length, 0);
      c.strokeStyle = i % 5 ? C.energy : amber;
      c.lineWidth = i % 5 ? 0.78 : 1.55;
      c.stroke();
    }
  });
  const body = plate(128, 128, c => {
    const rim = new Path2D();
    rim.arc(64, 64, 61, 0, 2 * Math.PI);
    fill(c, rim, C.energy);
    c.save(); c.clip(rim);
    bloom(c, 75, 39, 61, 36, C.paper, 0.62, 13);
    bloom(c, 49, 88, 68, 37, C.proton, 0.68, 7);
    bloom(c, 36, 50, 31, 35, C.energy, 0.86, 37);
    grain(c, rim, 0.89);
    c.restore();
    line(c, rim, amber, 1.6);
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(64, 64, 58 - 2.9 * i, 0.41 + i * 0.18, 2.34 - i * 0.13);
      c.lineWidth = 0.69;
      c.strokeStyle = amber;
      c.stroke();
    }
  });
  return { rays, body };
}

function planet(age: "early" | "green" | "hot") {
  const greenLand = age === "green";
  const sea = age === "hot" ? C.dead : C.membrane;
  const dark = age === "hot" ? amber : blue;
  return plate(128, 128, c => {
    const rim = new Path2D();
    rim.arc(64, 64, 61, 0, Math.PI * 2);
    fill(c, rim, mix(sea, C.water, 0.24));
    c.save(); c.clip(rim);
    bloom(c, 50, 86, 69, 38, dark, 0.83, 19);
    bloom(c, 91, 42, 30, 34, C.water, 0.53, 3);
    const coast = new Path2D("M16 0L81 3L72 18L49 23L43 31L32 31L31 38L42 45L50 43L64 54L83 58L88 68L80 75L79 83L70 89L60 111L54 109L51 86L37 72L41 58L27 46L14 37L2 36ZM119 20L92 36L97 49L88 53L98 65L111 66L119 83L132 68Z");
    const land = greenLand ? C.ok : mix(C.dead, C.energy, 0.19);
    fill(c, coast, land);
    c.save(); c.clip(coast);
    bloom(c, 39, 67, 27, 59, greenLand ? green : amber, 0.64, 12);
    bloom(c, 57, 37, 36, 26, C.paper, 0.34, 17);
    c.restore();
    line(c, coast, C.inkSoft, 0.95);
    const cloud = wash(C.card, 0.76);
    fill(c, "M-1 51Q22 58 31 57Q53 53 67 42Q57 54 38 58Q18 64 -1 60ZM67 83Q109 91 132 73Q112 96 67 83ZM73 16Q98 9 114 33Q90 17 73 16Z", cloud);
    line(c, "M21 92Q49 110 84 103M7 62Q36 69 55 58M72 28Q104 20 124 46", cloud, 2);
    grain(c, rim, 0.63);
    c.restore();
    line(c, rim, dark, 2.2);
    line(c, "M12 81Q22 110 57 119M18 85Q27 106 54 115", dark, 1.1);
  });
}

function glasshouse() {
  return plate(120, 120, c => {
    const dome = new Path2D("M8 90C8 2 112 2 112 90Q62 107 8 90Z");
    fill(c, dome, C.water);
    c.save(); c.clip(dome);
    bloom(c, 81, 63, 52, 48, C.membrane, 0.24, 17);
    bloom(c, 35, 98, 60, 29, C.ok, 0.6, 9);
    grain(c, dome, 0.43);
    c.restore();
    line(c, dome, blue, 1.7);
    line(c, "M10 67Q60 77 110 67M27 94Q29 23 60 24Q92 22 94 94M60 24V91", wash(blue, 0.57), 1);
    line(c, "M11 90Q60 98 110 90M18 95Q58 109 102 95", green, 2);
    for (const [x, y, size] of [[32, 90, 0.73], [82, 92, 0.63], [56, 94, 1.1]]) sprout(c, x, y, size);
    for (const [x, y] of [[16, 28], [97, 20], [109, 43]]) line(c, `M${x - 3} ${y}h6M${x} ${y - 3}v6`, amber, 1.3);
  });
}

function sprout(c: Pen, x: number, y: number, size: number) {
  c.save(); c.translate(x, y); c.scale(size, size);
  line(c, "M0 0Q1 -17 5 -33", green, 2.6);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 1 : 3, side < 0 ? -9 : -22);
    c.scale(side, 1);
    fill(c, "M0 0Q-4 -17 21 -16Q17 -1 0 0Z", C.ok);
    line(c, "M0 0Q-4 -17 21 -16Q17 -1 0 0ZM0 0L15 -11", green, 1.3);
    c.restore();
  }
  c.restore();
}
