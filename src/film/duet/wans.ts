// The first difference between the two Lin Wans is one line of a song.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, ease, faded, ground, mix, say, wash } from "../kit";
import { apricot, arch, ash, claret, cloth, night, ochre, quay, saturn, silk, story, wan } from "./wans-art";
import { ward } from "./wans-ward";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("linwan", zh, en);
  return {
    start: m("linwan"), yes: a("大约三成五", "About thirty-five"), no: a("四成觉得", "Forty percent"),
    change: a("那我再改", "So let me change"), here: a("要是这一头", "What if the you"),
    story: a("讲一个编出来的故事", "Here's a made-up story"), future: a("两百年以后", "Two hundred years"),
    copy: a("从头到脚", "make a copy"), same: a("连记得的事", "right down to"),
    ticket: a("林晚有一张船票", "Lin Wan has a ticket"), planet: a("去土星", "to Saturn"),
    years: a("一去三十年", "She'll be gone"), mother: a("妈妈摔了一跤", "her mother has a fall"),
    sail: a("登船那天", "On the day the ship sails"), leave: a("去了一位林晚", "one Lin Wan goes"),
    stay: a("还留下一位", "And one stays"), ward: a("手术做完", "After the operation"),
    hum: a("哼起了", "starts humming"), halfway: a("哼到一半", "Halfway through"),
    forget: a("词忘了", "she forgets"), invent: a("就自己胡编", "and makes up"),
    laugh: a("母女两个", "The two of them"), end: m.end("linwan"),
  };
}
type Plan = ReturnType<typeof plan>;

const sheet = new Path2D("M0 0H960V540H0Z");
const pale = mix(C.paper, silk, .47);

function table(c: Pen) {
  const rng = brushRandom(76);
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  fill(c, sheet, mix(claret, C.energy, .39));
  for (let i = 0; i < 16; i++) bloom(c, 960 * rng(), 540 * rng(), 90 + 270 * rng(), 70 * rng(), i % 3 ? claret : apricot, .17, i + 13);
  for (let i = 0; i < 180; i++) {
    const x = rng() * 1180 - 290, y = rng() * 540;
    line(c, `M${x} ${y}q${90 + rng() * 90} ${rng() * 16} ${130 + rng() * 221} 3`, wash(i % 2 ? night : silk, .07), .5 + 2 * rng());
  }
  // A cup and the reading glasses lie beyond the cards.
  for (const [r, pigment] of [[112, claret], [104, pale], [90, apricot], [80, pale], [71, ash], [68, ochre], [62, claret]] as const) {
    dot(c, 16, -2, r, pigment);
  }
  line(c, "M10 47Q35 51 57 25", apricot, 3);
  for (const x of [747, 876]) {
    const lens = new Path2D();
    lens.ellipse(x, x === 747 ? 8 : 28, 58, 39, .13, 0, Math.PI * 2);
    fill(c, lens, wash(silk, .22));
    line(c, lens, night, 5);
    line(c, lens, ochre, 1.6);
  }
  line(c, "M802 12Q812 4 822 17M690 0L627-19M934 30L980 45", night, 6);
  grain(c, sheet, .19);
  cloth(c, "M78 93L877 89L884 427L72 431Z", pale, ochre, 102, 405, 428, 30);
  line(c, "M94 108H860M94 409H860", wash(ash, .55), 2);
  c.save();
  c.translate(453, 483);
  c.rotate(-.101);
  line(c, "M-109 0H207", C.ink, 19);
  line(c, "M-108-4H200", ash, 2);
  fill(c, "M-111-9L-151 0L-111 10Z", silk);
  fill(c, "M-151 0L-138-3V4Z", C.ink);
  for (const x of [119, 124, 202]) line(c, `M${x}-9V9`, ochre, 3);
  c.restore();
}

function vote(c: Pen, t: number, p: Plan) {
  const push = ease(t, p.start, p.change - p.start);
  camera(c, 480, 270, 1 + .061 * push, () => {
    c.drawImage(cached("ballots", () => plate(960, 540, table)), 0, 0, 960, 540);
    say(c, tr("哲学家问卷，2020", "Survey of philosophers, 2020"), 480, 149, {
      size: 27, weight: 620, color: night, halo: false,
    });
    const votes = [
      [tr("算是", "Yes"), 35, night, p.yes],
      [tr("不算", "No"), 40, claret, p.no],
      [tr("其他", "Other"), 25, ash, p.no + .22],
    ] as const;
    let x = 120;
    for (const [name, percent, colour, at] of votes) {
      const width = 7.2 * percent, k = ease(t, at, .44);
      fill(c, `M${x} 267h${width}v79h-${width}Z`, mix(C.line, colour, k));
      say(c, name, x + width / 2, 225, { size: 35, color: colour, weight: 680, alpha: k });
      say(c, "≈ " + percent + "%", x + width / 2, 307, { size: 39, weight: 690, color: C.paper, halo: false, alpha: k });
      x += width;
    }
  });
}

function ticket(c: Pen, t: number, p: Plan) {
  const show = ease(t, p.ticket, .83);
  if (show <= 0) return;
  fill(c, sheet, wash(night, .84 * show));
  c.save();
  c.translate(480, 270 + 460 * (1 - show));
  c.rotate(-.076 - .1 * (1 - show));
  const pass = cached("ticket", () => plate(680, 276, a => {
    const edge = "M9 9H495Q509 35 523 9H671V108Q625 138 671 168V267H523Q509 243 495 267H9V168Q52 138 9 108Z";
    cloth(a, edge, pale, apricot, 524, 243, 318, 173);
    line(a, "M24 94V23H488M530 23H656V93M655 180V253H530M486 253H24V182", ochre, 2);
    fill(a, "M24 24H485V72H24Z", night);
    a.setLineDash([3, 7]);
    line(a, "M509 35V244", ash, 2.3);
    a.setLineDash([]);
    line(a, "M58 152H451", wash(ash, .58), 1.3);
    dot(a, 587, 137, 68, night);
    const rand = brushRandom(194);
    for (let i = 0; i < 94; i++) {
      const angle = rand() * 2 * Math.PI, r = rand() * 62;
      dot(a, 587 + r * Math.cos(angle), 137 + r * Math.sin(angle), rand() * 1.6, silk);
    }
  }));
  c.drawImage(pass, -340, -138, 680, 276);
  say(c, tr("船票", "Boarding pass"), -285, -89, { size: 24, color: silk, weight: 600, align: "left", halo: false });
  say(c, tr("林晚", "Lin Wan"), -285, -26, { size: 39, weight: 600, align: "left", halo: false });
  const showPlanet = ease(t, p.planet, .51);
  faded(c, showPlanet, () => saturn(c, 247, 0, 28));
  say(c, tr("土星", "Saturn"), -285, 63, { size: 43, weight: 600, align: "left", halo: false, alpha: showPlanet });
  say(c, tr("30 年", "30 years"), 121, 63, { size: 39, weight: 650, color: claret, align: "right", alpha: ease(t, p.years), halo: false });
  c.restore();
}

function copy(c: Pen, t: number, p: Plan) {
  const shift = ease(t, p.story, p.copy - p.story);
  const scan = .5 - .5 * Math.cos(Math.PI * clamp((t - p.copy) / (p.same - p.copy + .16)));
  const light = .91 + .08 * Math.sin(2 * t);
  const zoom = 1.15 + .31 * ease(t, p.here, p.future - p.here);
  camera(c, 421 - 72 * shift, 278 + 22 * shift, zoom, () => {
    quay(c, t, false);
    arch(c, 255, light * (.24 + .76 * ease(t, p.here, 1.6)));
    wan(c, t, true, 0);
    arch(c, 443, light * ease(t, p.future, p.copy - p.future));
    const y = 169 + 290 * scan;
    c.save();
    c.beginPath(); c.rect(350, 0, 203, y); c.clip();
    wan(c, t, false, 0);
    c.restore();
    faded(c, Math.sin(scan * Math.PI) ** .45, () => {
      for (const x of [255, 443]) {
        line(c, `M${x - 67} ${y}h132`, wash(silk, .48), 8);
        line(c, `M${x - 67} ${y}h132`, C.card, 2);
      }
    });
  });
  ticket(c, t, p);
}

function departure(c: Pen, t: number, p: Plan) {
  quay(c, t, true);
  wan(c, t, true, 0);
  const arrive = Math.min(p.ward - .44, p.stay + 1.94);
  wan(c, t, false, clamp((t - p.leave) / (arrive - p.leave)));
}

// The first line and the missing words have the same hand on the quay.
export function lyric(c: Pen, words: string, x: number, y: number, colour: string) {
  c.save();
  c.translate(x, y);
  c.transform(1, -.015, -.095, 1, 0, 0);
  say(c, words, 0, 0, { size: 37, weight: 580, serif: true, color: colour });
  c.restore();
}

function song(c: Pen, t: number, p: Plan) {
  const first = ease(t, p.hum, .5), pause = ease(t, p.halfway, .38);
  const finish = ease(t, p.invent, .36);
  const ink = mix(night, claret, .41);
  faded(c, first, () => {
    lyric(c, tr("月亮走，我也走，", "The moon walks on, and I walk too,"), 486, 91, ink);
    drawn(c, "M670 239Q563 183 503 227Q413 280 307 218", 418, clamp((t - p.hum) / (p.halfway - p.hum)), wash(ink, .58), 3);
    for (let i = 0; i < 6; i++) {
      const k = ease(t, p.hum + i * .42, .34);
      const x = 632 - i * 57, y = 226 + 16 * Math.sin(i * 1.4 + 2.7) + 3 * Math.sin(t * 2 + i);
      faded(c, k, () => {
        dot(c, x, y, 9, ink);
        line(c, `M${x + 7} ${y}v-31`, ink, 4);
      });
    }
  });
  const zh = lang() === "zh";
  faded(c, pause, () => lyric(c, tr("我给月亮……", "I bring the moon…"), 480 - (zh ? 76 : 131) * finish, 146, ink));
  faded(c, finish, () => lyric(c, tr("牵小狗。", "a bowl of stew."), zh ? 590 : 642, 143, claret));
}

function bedside(c: Pen, t: number, p: Plan, together: boolean) {
  const smile = ease(t, p.laugh, .53);
  const laugh = ease(t, p.laugh + .23, .57);
  const shake = smile * (1 - ease(t, p.end - .98, .69)) * Math.sin(12.8 * (t - p.laugh));
  const singing = ease(t, p.hum, .28) - ease(t, p.forget, .31) + ease(t, p.invent, .25) - smile;
  const push = together ? ease(t, p.ward, p.halfway - p.ward) : ease(t, p.mother, p.sail - p.mother);
  camera(c, together ? 480 : 645, together ? 270 : 218, together ? 1 + .051 * push : 1.54 + .09 * push, () => {
    ward(c, t, together, smile, laugh, singing * (.62 + .38 * Math.sin(t * 7.2)), shake);
    if (together) faded(c, 1 - ease(t, p.end, 1), () => song(c, t, p));
  });
}

// Dissolve complete drawings, so a sleeve never shows through the hand above it.
function scenesAt(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const scenes: [number, (a: Pen) => void][] = [
    [p.start, a => vote(a, t, p)],
    [p.change + .89, a => copy(a, t, p)],
    [p.mother, a => bedside(a, t, p, false)],
    [p.sail, a => departure(a, t, p)],
    [p.ward, a => bedside(a, t, p, true)],
  ];
  const next = scenes.findIndex(([at]) => at > t);
  const i = next < 0 ? scenes.length - 1 : Math.max(0, next - 1);
  const [at, draw] = scenes[i];
  const k = ease(t, at, .72);
  if (!i || k >= 1) return draw(c);
  scenes[i - 1][1](c);
  const top = cached("dissolve", () => plate(960, 540, () => {}));
  const a = top.getContext("2d")!;
  a.clearRect(0, 0, 960, 540);
  a.save(); draw(a); a.restore();
  faded(c, k, () => c.drawImage(top, 0, 0, 960, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  scenesAt(c, t, m);
  faded(c, ease(t, m("linwan", "讲一个编出来的故事", "Here's a made-up story"), .4), () => story(c));
}
