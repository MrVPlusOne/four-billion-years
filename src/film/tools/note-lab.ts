// Night at the bench. The light stays on when the room gets smaller.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { deskLamp } from "../battery/spinach-art";
import { flask, testTube } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { medal } from "../switches/mountain-art";

const dark = mix(C.ink, C.membrane, .13), sky = mix(C.membrane, C.machine, .59);
const amber = mix(C.energy, C.paper, .59), wood = mix(C.energy, C.ink, .55);
const blueInk = mix(C.machine, C.ink, .45);
const paper = { halo: false, weight: 630, color: C.paper };

export function laboratory(c: Pen, t: number, m: Moments) {
  const k = (zh: string, en: string) => m("kariko", zh, en);
  const lab = k("研究这件事", "Katalin Karikó"), name = k("卡里科", "Katalin Karikó");
  const grant = k("一次一次申请经费", "had her grant"), refused = k("一次一次被拒", "turned down");
  const move = k("还被学校降了职", "and her university");
  const year = k("二〇二三年", "In twenty twenty-three");
  const together = k("她和同事韦斯曼", "she and her colleague");
  const prize = k("拿到了诺贝尔奖", "won the Nobel Prize");
  const narrow = ease(t, move, Math.min(1.52, year - move));
  const award = ease(t, year, .3);
  const kariko = tr("卡里科", "Katalin Karikó");
  if (award < 1) faded(c, ease(t, lab, .82), () => {
    c.drawImage(ground("night"), 0, 0, W, H);
    c.save();
    const scale = 1 - .42 * narrow;
    c.translate(336 * narrow, 143 * narrow);
    c.scale(scale, scale);
    c.drawImage(windowAtNight(), 0, 0, W, H);
    const time = (t - lab) / (year - lab);
    for (let j = 0; j < 7; j++) {
      const a = Math.sin(time * 16 - j * 2.1);
      dot(c, 92 + 34 * j, 227 + j % 2 * 14, 2.4, wash(amber, .52 + a * .4));
    }
    bench(c, t);
    for (let i = 0; i < 3; i++) {
      const arrive = ease(t, grant + .41 * i, .61);
      const no = ease(t, lerp(refused, move - .42, i / 2), .34);
      faded(c, arrive, () => rejection(c, 551 + i * 77 + 38 * (1 - arrive), 220 + 73 * i + 41 * (1 - arrive), (i - 1) * .058, no));
    }
    say(c, kariko, 662, 67, { ...paper, size: 40, alpha: ease(t, name, .47) * (1 - award) });
    c.restore();
    faded(c, narrow, () => {
      const x = 336 * narrow, y = 143 * narrow, right = x + scale * W;
      for (const [u, sign] of [[x,-1], [right,1]]) {
        c.save();
        c.translate(u, 0); c.scale(sign, 1);
        fill(c, "M0 0H420V540H0Z", wash(C.ink, .69));
        line(c, "M2 0V540M19 0V540", C.machine, 1.4);
        line(c, "M5 0V540", dark, 7);
        c.restore();
      }
      fill(c, `M${x} 0H${right}V${y}H${x}Z`, dark);
      line(c, `M${x} ${y}H${right}`, C.machine, 2);
      line(c, `M${x-12} ${y-13}H${right+12}`, C.ink, 15);
      line(c, `M${x} ${y+H*scale}L${x-126} 540M${right} ${y+H*scale}L${right+70} 540`, C.ink, 4);
    });
  });

  // The date of the demotion in the course's account of Karikó.
  const numeral = { ...paper, color: amber, size: 62, weight: 710 };
  say(c, "1995", 164, 243, { ...numeral, alpha: ease(narrow, .64, .32) * (1 - ease(award, 0, .54)) });
  faded(c, award, () => c.drawImage(ground("night"), 0, 0, W, H));
  faded(c, award, () => {
    const both = ease(t, together, .56);
    const gold = ease(t, prize, .59);
    const left = lerp(480, 262, both);
    say(c, "2023", left, lerp(243, 120, both), numeral);
    faded(c, both, () => {
      say(c, kariko, 656, 154, { ...paper, size: 36 });
      say(c, tr("韦斯曼", "Drew Weissman"), 656, 223, { ...paper, size: 36 });
      line(c, "M491 287H821", wash(amber, .7), 1.5);
    });
    faded(c, gold, () => {
      say(c, tr("诺贝尔奖", "Nobel Prize"), 656, 354, { ...paper, color: amber, size: 46 });
      c.translate(262, 314);
      c.scale(1.85 + .37 * gold, 1.85 + .37 * gold);
      medal(c, 0, 0);
    });
  });
}

function windowAtNight() {
  return cached("night-window", () => plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    const rand = brushRandom(929);
    const glass = new Path2D("M30 0H421V314H30Z");
    fill(c, glass, mix(dark, sky, .42));
    c.save(); c.clip(glass);
    bloom(c, 295, 210, 202, 94, sky, .68, 15);
    bloom(c, 123, 162, 240, 72, C.machine, .36, 33);
    dot(c, 132, 74, 29, amber);
    dot(c, 144, 65, 29, mix(dark, sky, .42));
    for (let i = 0; i < 2; i++) {
      for (let x = 12; x < 425;) {
        const width = 32 + rand() * 60, y = 121 + i * 93 + rand() * 92;
        c.fillStyle = mix(dark, sky, i ? .05 : .22);
        c.fillRect(x, y, width, 315 - y);
        c.fillRect(x + width * .26, y - 8, width * .5, 9);
        for (let k = x + 7; k < x + width - 6; k += 13) {
          for (let v = y + 13; v < 310; v += 17) {
            if (rand() < .68) continue;
            c.fillStyle = wash(rand() < .41 ? C.water : amber, .24 + rand() * .55);
            c.fillRect(k, v, 5, 8);
          }
        }
        x += width;
      }
    }
    grain(c, glass, .65);
    c.restore();
    line(c, glass, dark, 18);
    line(c, "M31 138H422M221 0V314M16 315H438", dark, 13);
    line(c, "M33 0V310H422M221 0V309M32 142H420M18 322H437", C.machine, 1.7);
    bloom(c, 371, 363, 250, 133, C.energy, .33, 431);
    const top = new Path2D("M-6 372H968V495H-6Z");
    fill(c, top, wood);
    c.save(); c.clip(top);
    bloom(c, 325, 414, 374, 72, C.energy, .76, 15);
    bloom(c, 403, 405, 234, 48, amber, .6, 133);
    for (let i = 0; i < 37; i++) line(c, `M${rand()*899} ${374 + rand()*119}q130 -3 258 0`, wash(C.ink, .24), .78);
    grain(c, top, .47);
    c.restore();
    line(c, "M0 372H960M0 495H960", C.ink, 3);
    line(c, "M0 496H960", amber, 1.4);
    for (const x of [0, 323, 646]) {
      line(c, `M${x} 540v-33h315v33`, C.machine, 1);
      line(c, `M${x+117} 524h81`, C.machine, 5);
    }
  }));
}

function bench(c: Pen, t: number) {
  c.save();
  c.translate(338, 207);
  c.scale(.87, .87);
  deskLamp(c, 1);
  c.restore();
  flask(c, 104, 326, 211, { t, colour: C.membrane });
  for (let i = 0; i < 4; i++) testTube(c, 219 + 34 * i, 383, 110, { t, level: .57 - .075 * i });
  for (const y of [353, 423, 438]) {
    const rail = `M192 ${y}h154v9H192Z`;
    fill(c, rail, wood); line(c, rail, C.ink, 1.6);
  }
  line(c, "M197 361V437M340 361V437", C.ink, 6);
  for (let i = 0; i < 6; i++) {
    const x = 872 + 2 * Math.sin(8 * i), y = 418 - 19 * i;
    const spine = `M${x} ${y}h98v17h-98q-9-8 0-17Z`;
    fill(c, spine, i % 2 ? sky : dark);
    line(c, spine, C.ink, 2);
    line(c, `M${x+9} ${y+4}v9m6 -9v9m9 -5h27`, amber, 2);
  }
  const pages = new Path2D("M417 406L722 400L802 465L387 474Z");
  fill(c, pages, C.paper);
  line(c, pages, wood, 2);
  line(c, "M563 404L574 469M569 404L580 469", C.dead, 2);
  for (let y = 415; y < 467; y += 8) line(c, `M424 ${y}l131 -2`, C.machine, 1.2);
  line(c, "M325 469L444 438", dark, 8);
  fill(c, "M325 465L328 473L309 474Z", amber);
  line(c, "M313 473l-6 2", C.ink, 2.3);
}

function rejection(c: Pen, x: number, y: number, angle: number, no: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(cached("grant", () => plate(250, 290, q => {
    const sheet = new Path2D("M5 4H244L246 283L3 287Z");
    fill(q, sheet, C.paper);
    q.clip(sheet);
    bloom(q, 18, 244, 65, 85, C.energy, .14, 39);
    line(q, sheet, C.inkSoft, 2.6);
    for (let i = 0; i < 16; i++) {
      const h = 28 + 12 * i;
      line(q, `M29 ${h}h${i < 3 ? 75 : 142 + 39 * Math.sin(i*4)**2}`, wash(blueInk, .63), 3);
    }
    line(q, "M148 250h63M148 257h39", blueInk, 2);
    grain(q, sheet, .38);
  })), -120, -118, 240, 236);
  // Leave the top of each refusal visible above the following letter.
  faded(c, no, () => {
    c.rotate(-angle);
    const ink = mix(C.selfish, C.ink, .16);
    c.translate(0, -80);
    const stamp = new Path2D("M-95-24H95V24H-95Z");
    fill(c, stamp, C.paper); line(c, stamp, ink, 4);
    say(c, tr("未获资助", "Declined"), 0, 1, { size: 30, weight: 720, halo: false, color: ink });
  });
  c.restore();
}
