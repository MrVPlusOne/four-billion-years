// Leave the ward twice, first to see what changed between two injections,
// then to follow the sugar through the boy's body before treatment.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { leakGate, membrane } from "../membrane";
import { glucose, machine } from "../molecules";
import { missing, starving, vessel } from "./boy-inside";
import { stain, ward } from "./boy-ward";

const slate = mix(C.machine, C.ink, .52), blue = mix(C.membrane, C.ink, .32);
const gold = mix(C.energy, C.ink, .49);
const { sin, cos } = Math;

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("boy", zh, en);
  return {
    start: m("boy"), city: b("多伦多", "in Toronto"), weight: b("瘦得", "weighed"),
    inside: b("他的身体", "His body"), absent: b("几乎放不出", "could barely release"),
    sugar: b("血里全是糖", "His blood was full of sugar"),
    hungry: b("肌肉却在挨饿", "and his muscles"), doors: b("因为门", "because their doors"),
    doctor: b("医生", "Doctors"), source: b("动物的胰腺", "an animal's pancreas"), first: b("给他打了一针", "gave him a shot"),
    failed: b("没见好转", "He got no better"), later: b("十二天以后", "Twelve days later"),
    second: b("换了一针", "they tried again"), fall: b("血糖降了下来", "His blood sugar came down"),
    strong: b("他说", "He said"), daily: b("靠着天天打针", "With shots every day"),
    thirteen: b("他又活了", "he lived another"), why: m("starving"),
    blood: m("starving", "血里的糖", "There was so much sugar"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const study = during(t, p.inside, Math.max(p.fall + 3.09, p.strong + .7), .64);
  const back = ease(t, p.why, .68);
  const recall = ease(t, p.blood + .12, .69);
  c.lineCap = c.lineJoin = "round";
  if (study < 1 && recall < 1) {
    const up = t >= p.fall && back < 1;
    const year = clamp((t - p.daily) / (p.why - p.daily));
    const push = ease(t, p.city, 3.6);
    const sit = up ? 1 - back : 0;
    const z = lerp(1 + .12 * push, 1.04 + .1 * ease(t, p.strong, 3.25), sit);
    camera(c, 480 - 19 * push * (1 - sit), lerp(270 + 21 * push, 263, sit), z, () => {
      const rise = ease(t, Math.max(p.strong, p.fall + 2.57), 1.14);
      ward(c, t, up, up ? year : 0, rise);
      if (up) faded(c, back, () => ward(c, t, false, 0));
    });
    faded(c, ease(t, p.why + .68, .33), () => {
      fill(c, "M0 0H960V540H0Z", wash(C.paper, .34));
      say(c, tr("治疗以前", "Before treatment"), 61, 83, { align: "left", size: 34, weight: 680 });
    });
    faded(c, during(t, p.daily, p.why, .34), () => {
      const turn = year * 4 % 1;
      faded(c, during(turn, 0, 1, .21), () => {
        c.translate(84 - 16 * turn, 62); c.scale(.39, .39);
        syringe(c, ease(turn, .32, .53), true);
      });
    });
    const title = during(t, p.start + .16, p.inside + .27);
    const left = { align: "left" as const, halo: false, weight: 620 };
    say(c, "1922", 68, 66, { ...left, size: 49, serif: true, alpha: title });
    say(c, tr("多伦多", "Toronto"), 191, 71, { ...left, size: 26, alpha: title * ease(t, p.city) });
    say(c, tr("不到 30 公斤", "About 65 lb"), 71, 121,
      { ...left, size: 32, color: slate, alpha: during(t, p.weight, p.inside + .42, .31) });
    say(c, tr("13 年", "13 years"), 73, 114,
      { ...left, size: 44, alpha: during(t, p.thirteen, p.why, .32) });
  }
  faded(c, study, () => treatment(c, t, p));
  faded(c, recall, () => starving(c, t, m));
}

const ports = [146, 365, 590, 811];
function muscle(c: Pen, t: number, p: Plan) {
  const lift = ease(t, p.fall, .52);
  const see = ease(t, p.doors, .62);
  const gaps = lift ? ports.map(x => [x - 45 * lift, x + 45 * lift] as const) : [];
  c.drawImage(cached("fibre", () => plate(W, 222, q => {
    q.drawImage(ground("water"), 0, 0, W, 222);
    bloom(q, 227, 109, 430, 116, C.membrane, .21, 8);
    bloom(q, 861, 157, 309, 150, C.machine, .35, 21);
    const f = new Path2D("M0 0H960V222H0Z");
    for (let j = 0; j < 4; j++) {
      const y = 158 + 22 * j;
      line(q, `M-5 ${y}q290-49 540-2t457-7`, wash(C.machine, .28), 17);
      line(q, `M-5 ${y}q290-49 540-2t457-7`, wash(blue, .18), 1.6);
    }
    grain(q, f, .4);
  })), 0, 318, W, 222);
  membrane(c, { x0: -30, x1: 990, y: 321, thick: 40, gaps, t });
  for (const [i,x] of ports.entries()) {
    const y = lerp(393 + 4 * sin(t * 1.7 + i), 321, lift);
    // Each transporter is already in a membrane, on a storage vesicle.
    // Its two sides merge into the surface as the transporter arrives.
    faded(c, (.58 + .42 * see) * (1 - lift), () => {
      const r = 44;
      membrane(c, { x0: .82 * r, x1: (2 * Math.PI - .82) * r, thick: 14, t,
        along(s) {
          const nx = sin(s / r), ny = -cos(s / r);
          return { x: x + nx * r, y: y + r + ny * r, nx, ny };
        } });
    });
    faded(c, .52 + .48 * see, () => {
      c.translate(x, y);
      c.scale(2.09, 1);
      leakGate(c, 0, 0, 73, lift);
    });
  }
  say(c, tr("肌肉", "Muscle"), 480, 396, { size: 25, weight: 650, color: slate, alpha: ease(t, p.hungry) });
}

function treatment(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, H);
  const drop = clamp((t - p.fall) / 1.32);
  vessel(c, t, 197, ease(t, p.sugar, .8), drop);
  muscle(c, t, p);
  const insulin = during(t, p.absent, p.sugar + .08);
  faded(c, insulin, () => {
    missing(c, 405, 56, 78, t);
    say(c, tr("胰岛素", "Insulin"), 514, 58, { size: 27, weight: 650, color: blue });
  });
  const label = during(t, p.sugar + .08, p.doctor)
    + during(t, p.failed + .45, p.later) + ease(t, p.fall + .45);
  say(c, tr("血糖", "Blood sugar"), 480, 60, { size: 29, color: gold, weight: 650, alpha: label });
  const again = t >= p.later;
  const start = again ? p.later : p.doctor;
  const until = again ? p.fall : p.failed;
  // English names the shot first. Preserve the order of the objects
  // on the page, allowing time to see the contents before the push.
  const needle = again ? p.second : Math.max(p.doctor + .91, Math.min(p.first, p.source + .64));
  const plunger = Math.max(needle + .55, until - .76);
  const k = ease(t, plunger, .7);
  faded(c, during(t, p.doctor, p.failed + .31, .44), () => {
    c.drawImage(cached("pancreas", () => plate(190, 90, q => {
      const d = "M13 46C17 25 41 13 60 22C81 12 111 28 124 28Q143 27 156 16Q177 7 181 25C179 40 167 52 143 52C119 67 98 52 82 57C65 65 58 51 49 69C28 94 2 77 13 46Z";
      const umber = mix(C.proton, C.ink, .49);
      stain(q, d, mix(C.proton, C.paper, .46), C.proton, 83, 72, 86, 44, umber);
      q.clip(new Path2D(d));
      for (let i = 0; i < 16; i++) {
        line(q, `M${8 + 10 * i} ${26 + 6 * sin(i)}q16 2 10 11t7 16t3 14`, wash(umber, .55), 1.3);
      }
      line(q, "M22 65Q36 33 83 39Q152 49 174 21", C.paper, 3);
    })), 36, 9, 189, 90);
  });
  faded(c, during(t, start + (again ? .26 : .46), until + .39, .37), () => {
    c.translate(again ? 324 : 293, 57);
    const glass = "M-16-32H16V-22Q28-19 28-9V32Q28 42 18 42H-18Q-28 42-28 32V-9Q-28-19-16-22Z";
    fill(c, glass, C.water); line(c, glass, slate, 2.2);
    liquid(c, -24, -8, 48, 46, again);
    fill(c, "M-21-41H21V-30H-21Z", slate);
    line(c, "M-18-37H15M-18-14V29", C.card, 3);
  });
  faded(c, during(t, needle, until + .37, .34), () => {
    c.translate(396 - 12 * ease(t, needle), 57); c.scale(.92, .92);
    syringe(c, k, again);
  });
  say(c, tr("12 天后", "12 days later"), 163, 57, { size: 31, weight: 650,
    alpha: during(t, p.later, p.fall + .35, .39) });
  for (const [i,x] of ports.entries()) {
    // The injected signal reaches the surface first. A wave of sugar follows.
    const signal = ease(t, p.fall, .38);
    machine(c, x - 59, lerp(203, 284, signal), 39, { shape: "double", ink: C.membrane, alpha: signal, t });
    for (let j = 0; j < 3; j++) {
      const age = t - p.fall - .01 - .18 * j;
      const v = .55 * ease(age, 0, 1.1) + .45 * clamp(age / 1.1);
      glucose(c, x + (i % 2 ? -1 : 1) * (40 * cos(j) * (1 - ease(v, 0, .3)) + (39 * j - 37) * ease(v, .7, .3)),
        lerp(197, 431 - 12 * sin(j * 3), v), 31, { t, alpha: ease(age, 0, .24) });
    }
  }
}

function liquid(c: Pen, x: number, y: number, w: number, h: number, clear: boolean) {
  c.fillStyle = clear ? mix(C.membrane, C.water, .53) : mix(C.dead, C.proton, .39);
  c.fillRect(x, y, w, h);
  if (!clear) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < 61; i++) {
      dot(c, x + (i * 29 % 180), y + (17 * i % h), 4 + 4 * sin(i), wash(C.paper, .46));
    }
    c.restore();
  }
  line(c, `M${x} ${y}h${w}`, clear ? blue : slate, 2.4);
}

// A glass barrel, steel ferrules and a travelling piston. Keep the needle
// separate from the vessel: neither injection was intravenous.
function syringe(c: Pen, k: number, pure: boolean) {
  const piston = 360 - k * 172;
  const metal = (d: string) => {
    fill(c, d, C.machine); line(c, d, C.inkSoft, 2);
  };
  line(c, "M21 0H155", C.ink, 3);
  line(c, "M12 2L29-1H150", slate, 1.4);
  metal("M135-7L182-15V15L135 7ZM149-13H173V13H149Z");
  fill(c, "M179-27H393V27H179Z", C.water);
  liquid(c, 182, -23, piston - 182, 46, pure);
  c.save(); c.translate(piston, 0);
  metal("M0-7H192V7H0ZM189-32Q202-39 204-28V29Q202 39 189 32ZM0-24H17V24H0Z");
  line(c, "M20-4H188M193-30V30", C.water, 2.5);
  line(c, "M1-22V22M9-22V22", C.inkSoft, 5);
  c.restore();
  for (let i = 0; i <= 20; i++) line(c, `M${196 + 9 * i} -23v${i % 5 ? 9 : 18}`, slate, 1.6);
  line(c, "M179-27H393V27H179Z", slate, 2.8);
  line(c, "M180 19H386", wash(C.card, .68), 4);
  metal("M170-30H187V30H170ZM385-42H394V42H385ZM374-30H385V30H374Z");
  line(c, "M173-16H184M376-16H392M153-7H170", C.water, 4);
}
