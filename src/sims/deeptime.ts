// Each notch buys ten times as much time. Both light paths use the same
// linear distance scale within a notch, even when the illustration changes.
import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { arrow, button, C, easeInOut, guide, label, markRestart, mix, readout, reducedMotion, row, stage, stepText, wash } from "./lib";

const green = mix(C.ok, C.ink, 0.36);
const amber = mix(C.energy, C.ink, 0.39);
const blue = mix(C.membrane, C.ink, 0.36);
const centre = { align: "center", weight: 600, halo: false } as const;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.7, 410, resize, 1.1);
  const sun = sunlight(), garden = glasshouse(), earth = planet("green"), hot = planet("hot");
  const stops = itinerary();
  const controls = row(host);
  const next = button(controls, "", () => visit((index + 1) % stops.length), "btn-primary");
  next.dataset.action = "advance";
  const back = button(controls, tr("除以十", "÷ 10"), () => visit(index - 1));
  const still = reducedMotion();
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  let index = 0, start = 0, progress = 1;
  let scene: HTMLCanvasElement;
  let last: HTMLCanvasElement | undefined;
  function visit(i: number, fraction = still ? 1 : 0, from = index) {
    start = from;
    index = i;
    progress = fraction;
    resize();
  }
  function resize() {
    const [, fact, plan] = stops[index];
    const final = index + 1 === stops.length;
    next.textContent = final ? tr("回到十年", "Back to 10 years") : tr("乘以十", "× 10");
    markRestart(next, final);
    back.disabled = index === 0;
    const wait = amount(10 ** (index + 1));
    out.innerHTML = `<strong>${stepText(index + 1, stops.length)} · ${tr(wait + " 年", wait + " years")}</strong>　${fact}<br><strong>${tr("设想", "Imagine")}</strong>　${plan}`;
    // The outgoing picture belongs to the transition, even after a seek
    // from a different part of the scale or a change of viewport.
    last = progress < 1 && start !== index ? picture(start) : undefined;
    scene = picture(index);
    draw();
  }
  function picture(index: number) {
    const { w, h } = s;
    const [subject] = stops[index];
    const final = index + 1 === stops.length;
    return plate(w, h, c => {
      const y = h * 0.34;
      const r = Math.min(0.095 * h, w * 0.1);
      const field = new Path2D();
      field.rect(6, h * 0.16, w - 12, h * 0.36);
      c.save(); c.clip(field);
      bloom(c, w * 0.58, y, w * 0.42, 1.72 * r, C.membrane, 0.11, 13);
      const random = brushRandom(131);
      for (let j = 0; j < w / 6; j++) {
        const x = random() * w, v = y + (random() - 0.5) * r * 3.4;
        dot(c, x, v, 0.35 + random() * 0.8, wash(C.machine, 0.52));
      }
      if ((index >= 3 && index <= 7) || final) {
        galaxy(c, w * 0.5, y, r * 4.6, final);
        if (!final) {
          // Mark a ten-thousand-light-year pair on a roughly 100,000 ly disc.
          const left = index === 3 ? w * 0.5 - r * 0.46 : w * 0.5 - r * 3.8;
          const right = w - left;
          c.setLineDash([3, 3]);
          line(c, `M${left} ${y}H${right}`, C.inkSoft, 1.25);
          c.setLineDash([]);
          for (const x of [left, right]) star(c, x, y, 6);
        }
      } else {
        const near = index < 3, redDwarf = index >= 10;
        const x = w * 0.245, size = index === 9 ? r * 0.28 : redDwarf ? r * 0.68 : r;
        const glow = size * (index === 8 ? 2 : 1.63);
        bloom(c, x, y, glow, glow, C.energy, 0.13, 27);
        c.drawImage(sun.rays, x - glow, y - glow, 2 * glow, 2 * glow);
        c.drawImage(sun.body, x - size, y - size, size * 2, size * 2);
        if (redDwarf) dot(c, x, y, size * 0.95, wash(C.proton, 0.66));
        if (index === 9) dot(c, x, y, size * 0.96, C.card);
        const planetX = w - x;
        if (index < 2) {
          star(c, planetX, y, r * 0.7);
        } else if (index === 2 || redDwarf) {
          c.drawImage(garden, planetX - 1.4 * r, y - 1.4 * r, r * 2.8, r * 2.8);
        } else {
          c.drawImage(index === 9 ? hot : earth, planetX - r, y - r, 2 * r, 2 * r);
        }
        for (let j = -2; j <= 2; j++) {
          const dy = j * r * 0.2;
          line(c, `M${x + size * 1.1} ${y + dy * 0.7}L${planetX - r * 1.2} ${y + dy}`, wash(amber, near ? 0.48 : 0.8), j === 0 ? 1.7 : 0.75);
        }
      }
      grain(c, field, 0.11);
      c.restore();
      label(c, subject, w / 2, h * 0.54, { ...centre, size: 13 });
    });
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const t = easeInOut(progress), years = 10 ** (index + 1);
    const x = (i: number) => 20 + (w - 40) * i / (stops.length - 1);
    const axis = h * 0.126;
    label(c, tr(`等 ${amount(years)} 年`, `Wait ${amount(years)} years`), w / 2, axis * 0.43, { ...centre, size: 16 });
    line(c, `M${x(0)} ${axis}H${x(stops.length - 1)}`, C.dead, 1.1);
    const pos = x(start + (index - start) * t);
    line(c, `M${x(0)} ${axis}H${pos}`, blue, 1.65);
    for (let i = 0; i < stops.length; i++) {
      const len = i % 3 ? 3 : 6;
      c.fillStyle = x(i) <= pos ? blue : C.machine;
      c.fillRect(x(i) - 0.65, axis - len, 1.3, 2 * len);
    }
    dot(c, pos, axis, 6, blue);
    dot(c, pos, axis, 3, C.paper);
    if (last && progress < 1) {
      c.globalAlpha = 1 - t;
      c.drawImage(last, 0, 0, w, h);
    }
    c.globalAlpha = last ? t : 1;
    c.drawImage(scene, 0, 0, w, h);
    c.globalAlpha = 1;

    const left = 18, length = w - 2 * left;
    // Same elapsed time and same light speed. On the second path the
    // receiver replies immediately as soon as the outward pulse arrives.
    const route = (y: number, reply: boolean) => {
      const end = left + length / (reply ? 2 : 1);
      const colour = reply ? blue : amber;
      const text = reply ? tr("想等到回音", "With a reply") : tr("只发出去", "One way");
      label(c, text, left - 4, y - 20, { weight: 600, color: colour });
      const d = amount(years / (reply ? 2 : 1));
      label(c, tr(`${d} 光年`, index < 4 ? `${d} light-years` : `${d} ly`), w - left + 4, y - 20, { weight: 600, size: 13, align: "right" });
      arrow(c, left, y, end, y, colour, 1.65);
      if (reply) {
        line(c, `M${end} ${y}v11`, colour, 1);
        arrow(c, end, y + 11, left, y + 11, colour, 1.65);
      }
      const returning = reply && progress > 0.5;
      const px = left + length * (returning ? 1 - progress : progress);
      dot(c, px, y + (returning ? 11 : 0), 5, C.paper);
      dot(c, px, y + (returning ? 11 : 0), 3.6, colour);
    };
    route(h * 0.7, false);
    route(h * 0.86, true);
    label(c, tr("假设两地间距不变，收到即回", "Fixed distances, instant replies"), w / 2, h - 11, { ...centre, color: C.inkSoft, size: 11 });
  }
  resize();
  guide(el, (i, tick, previous) => {
    if (previous < 0) return visit(i, tick / 100, Math.max(0, i - 1));
    progress = tick / 100;
    draw();
  });
  animateStep(controls, () => progress < 1, dt => {
    progress = Math.min(1, progress + dt / 0.95);
    draw();
  });
}

function amount(n: number): string {
  const short = (unit: number, name: string) => n / unit + name;
  return tr(n >= 1e12 ? short(1e12, " 万亿") : n >= 1e8 ? short(1e8, " 亿") : n >= 1e4 ? short(1e4, " 万") : String(n),
    n >= 1e12 ? short(1e12, " trillion") : n >= 1e9 ? short(1e9, " billion") : n >= 1e6 ? short(1e6, " million") : n.toLocaleString("en"));
}

function itinerary() {
  return [
    [tr("太阳与比邻星", "Sun and Proxima Centauri"),
      tr("到比邻星的光走一趟约 4.25 年，十年够等一声回音。", "Light takes about 4.25 years to reach Proxima. Ten years buys a reply."),
      tr("发四个音，把第五个留给那边。", "Send four notes. Leave the fifth to the other end.")],
    [tr("两颗星之间", "Between stars"),
      tr("相隔 50 光年，一来一回就用完了这一百年。", "At 50 light-years, one exchange takes the whole century."),
      tr("第一代写信，孙辈来认回信里的暗号。", "Let the grandchildren learn the code for a reply to the first letter.")],
    [tr("远行的温室", "A garden in transit"),
      tr("若水泵每 20 年一换，千年要备 50 轮。", "At one new pump every 20 years, a thousand years takes 50 pumps."),
      tr("试着让温室里的工厂用坏泵造新泵。", "Build a workshop that makes new pumps from the old ones.")],
    [tr("相隔一万光年", "10,000 light-years apart"),
      tr("一万年只够第一声唱到对岸，再等一万年才听得见回答。", "In 10,000 years the first note just arrives. The answer takes another 10,000."),
      tr("把一拍放慢到两万年，给回音留个位置。", "Make one beat last 20,000 years so a reply can land on it.")],
    [tr("银河系恒星盘", "The Milky Way’s stellar disc"),
      tr("光大致能横穿银河系的恒星盘一次。", "Light can cross the Milky Way’s stellar disc roughly once."),
      tr("把乐谱寄到另一头，当地的修理交给当地。", "Send the score across the galaxy. Leave repairs to the locals.")],
    [tr("一首跨越银河的歌", "A song across the galaxy"),
      tr("相隔十万光年的两头，约能问答五回。", "Two singers 100,000 light-years apart have time for five exchanges."),
      tr("把五次回答拼成一首谁也没法独自写完的歌。", "Make a song from five replies that neither side could write alone.")],
    [tr("一条远航路线", "A passage between stars"),
      tr("假如一路保持光速的百分之一，一千万年能走约十万光年。", "A journey at 1% of light speed would cover 100,000 light-years."),
      tr("让途中出生的每一代都有权改目的地。", "Give each generation born on board a vote on where to go.")],
    [tr("会移动的星星", "Stars on the move"),
      tr("星星也在绕银河中心转。出发时瞄准的地方，到时可能早就空了。", "Stars orbit the galaxy. Aim at where a star is now and you may find empty space."),
      tr("让星图跟着时间走，航线也能一代代改。", "Give the map a clock so each generation can chart a new course.")],
    [tr("越来越亮的太阳", "A brightening Sun"),
      tr("一些模型估计，地球上的陆地植物从今天起还能长约十亿到近二十亿年。", "Models give land plants on Earth roughly one to two billion more years."),
      tr("让第一座离开地球的花园学会自己授粉、过冬。", "See if a garden away from Earth can manage pollination and winter on its own.")],
    [tr("地球的远景 · 示意", "A possible Earth"),
      tr("到这时，太阳可能只剩一颗白矮星。地球还能留下来吗？", "The Sun will likely be a white dwarf by now. Will Earth still be there?"),
      tr("把海潮和蛙鸣装进远方孩子的第一本书。", "Put the tides and the calls of frogs in a distant child’s first book.")],
    [tr("红矮星旁的花园 · 设想", "An imagined red dwarf garden"),
      tr("这么久的等待已经超过今天的宇宙年龄。光程只按固定距离算。", "This wait exceeds the present age of the universe. The paths below assume fixed distances."),
      tr("找一颗长寿的小恒星，试种能利用它那种光的叶子。", "Look for leaves that can live by the light of a long-lived little star.")],
    [tr("一万代花园 · 设想", "10,000 gardens · imagined"),
      tr("就算每座花园能维持一亿年，一万座接力才够。", "Even gardens lasting 100 million years each would need 10,000 turns."),
      tr("每一座都试着给下一座留下能用的土。", "Ask each garden to leave living soil for the next.")],
    [tr("低质量恒星 · 示意", "A low-mass star"),
      tr("模型里，一些很小的恒星亮了十万亿年，还没烧完氢。", "Models give some of the smallest stars more than ten trillion years of light."),
      tr("趁还有光，再做一份谁都能读的花园图纸。", "While there’s light, draw plans for a garden anyone can read.")],
    [tr("恒星时代的尾声 · 估计", "The stellar era wanes · estimate"),
      tr("常规的恒星时代可能走到尾声。很久以后，仍可能有褐矮星相撞，点亮新星。", "The age of ordinary stars may be ending. Much later, colliding brown dwarfs could still light new stars."),
      tr("给下一点星光留一双能认出它的眼睛。", "Leave a pair of eyes that could recognise the next light.")],
  ];
}

function star(c: Pen, x: number, y: number, r: number) {
  bloom(c, x, y, r * 1.7, r * 1.7, C.energy, 0.35, 91);
  dot(c, x, y, r * 0.32, amber);
  dot(c, x, y, r * 0.2, C.paper);
  line(c, `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, amber, 1);
}

function galaxy(c: Pen, x: number, y: number, r: number, fading: boolean) {
  const random = brushRandom(79);
  c.save(); c.translate(x, y); c.scale(1, 0.37);
  if (!fading) {
    bloom(c, 0, 0, r, r * 0.9, C.machine, 0.19, 17);
    bloom(c, 0, 0, r * 0.31, r * 0.23, C.energy, 0.42, 41);
  }
  for (let i = 0; i < 1300; i++) {
    const a = random(), theta = (i % 3) * Math.PI * 2 / 3 + a * 4.5 + (random() - 0.5) * 0.56;
    const dx = Math.cos(theta) * a * r, dy = Math.sin(theta) * a * r;
    if (fading && i % 53) continue;
    dot(c, dx, dy, random() * 1.6 + 0.35, i % 5 ? wash(blue, 0.45) : amber);
  }
  c.restore();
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

function planet(age: "green" | "hot") {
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
