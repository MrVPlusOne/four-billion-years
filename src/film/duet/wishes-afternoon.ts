// The shadow of the cup grows longer across the table. Keep the boards
// and the light continuous as we come down to the unwritten page.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, camera, clamp, ease, faded, ground, mix, wash } from "../kit";

const wheat = mix(C.energy, C.paper, .62), sienna = mix(C.energy, C.proton, .59);
const oak = mix(sienna, C.ink, .54), dark = mix(C.machine, C.ink, .63);
const cream = mix(C.paper, C.energy, .2);
const height = 710;

interface Afternoon {
  sun: number;
  spend: number;
  fifth: number;
  write: number;
  you: number;
  end: number;
}

export function afternoon(c: Pen, t: number, p: Afternoon, opacity: number) {
  const move = ease(t, p.fifth, Math.min(2.6, p.you - p.fifth));
  const paper = ease(t, p.fifth, .91);
  const light = .32 * clamp((t - p.sun) / (p.spend - p.sun))
    + .58 * clamp((t - p.spend) / (p.fifth - p.spend))
    + .1 * clamp((t - p.fifth) / (p.end - p.fifth));
  camera(c, 480 + move * 15, 270 + move * 161, 1 + .125 * move, () => {
    faded(c, opacity, () => c.drawImage(cached("room", room), 0, 0, W, height));
    faded(c, opacity * (1 - paper), () => cup(c, light));
    faded(c, paper, () => c.drawImage(cached("sheet", sheet), 220, 225, 640, 417));
    faded(c, ease(t, p.write, .67), () => {
      c.translate(704, 276); c.rotate(-.24);
      c.drawImage(cached("pencil", pencil), -152, -17, 223, 345);
    });
    faded(c, opacity, () => shade(c, light, move));
  });
}

function room() {
  return plate(W, height, c => {
    c.drawImage(ground("earth"), 0, 0, W, height);
    const rng = brushRandom(88);
    const floor = new Path2D();
    floor.rect(0, 139, W, height);
    fill(c, floor, wheat);
    c.save(); c.clip(floor);
    bloom(c, 486, 630, 680, 367, sienna, .64, 73);
    bloom(c, 210, 217, 403, 224, C.paper, .84, 59);
    bloom(c, 878, 216, 247, 369, C.proton, .29, 57);
    for (let i = 0; i < 146; i++) {
      const y = 136 + 587 * rng();
      bloom(c, W * rng(), y, 34 + 209 * rng(), 1 + 8 * rng(), i % 2 ? oak : C.paper, .1, 102 + i);
    }
    for (let i = 0; i < 319; i++) {
      const x = 1300 * rng() - 320, y = 145 + 570 * rng();
      line(c, `M${x} ${y}q77 ${-7 + 14 * rng()} ${32 + 300 * rng()} 0`,
        wash(i % 3 ? oak : cream, .13 + rng() * .18), .39 + rng());
    }
    let last = 141;
    for (const [y, x] of [[184, 398], [238, 69], [303, 614], [389, 336], [496, 850], [625, 106], [779, 512]]) {
      const end = x + (x - 480) * .085;
      const board = new Path2D(`M${x} ${last}L${end} ${y}H968V${last}Z`);
      fill(c, board, wash(x % 3 ? C.paper : sienna, .17));
      line(c, `M0 ${y}H960M${x} ${last}L${end} ${y}`, wash(oak, .75), 2.1);
      line(c, `M0 ${y + 2.5}H960`, cream, 1.6);
      for (const a of [-9, 9]) dot(c, end + a, y - 11, 1.8, wash(oak, .56));
      last = y;
    }
    grain(c, floor, .43); c.restore();
    // Low sun behind the open window. Only the bottom of its casing is in view.
    fill(c, "M0 0H960V142H0Z", oak);
    const window = new Path2D("M0 0H636V73H0Z");
    c.save(); c.clip(window);
    fill(c, window, wheat);
    bloom(c, 212, 17, 253, 63, cream, .87, 23);
    bloom(c, 512, 44, 169, 41, sienna, .26, 27);
    for (let i = 0; i < 9; i++) bloom(c, 624 * rng(), 65 * rng(), 70 + 82 * rng(), 4, C.paper, .63, i + 61);
    dot(c, 186, 17, 48, C.card);
    fill(c, "M0 25L67 49L93 41Q163 72 282 61L364 42L443 55L584 15L636 30V79H0Z", wash(sienna, .37));
    fill(c, "M0 48Q82 56 177 75H398L449 62L470 64L515 47L534 52L586 29L638 44V78H0Z", wash(oak, .36));
    grain(c, window, .23); c.restore();
    const plaster = new Path2D("M647 0H960V139H647Z");
    fill(c, plaster, mix(oak, C.machine, .6)); c.save(); c.clip(plaster);
    bloom(c, 699, 54, 138, 127, oak, .22, 61);
    c.restore();
    line(c, "M0 74H638V0M466 74V0M0 96H655", oak, 16);
    line(c, "M0 80H634M459 66V0M631 67V0M0 94H656", wheat, 4);
    fill(c, "M0 102H662L639 121H0Z", wash(C.ink, .63));
    line(c, "M649 0V86M641 97V101H653", dark, 3);
    for (let j = 0; j < 18; j++) {
      const x = 577 * rng();
      line(c, `M${x} ${84 + 7 * rng()}q40 -2 67 0`, wash(wheat, .37), .8);
    }
    line(c, "M0 135H960", dark, 12);
    line(c, "M0 130H960", sienna, 2);
    const wall = new Path2D("M0 105H647V0H960V141H0Z");
    grain(c, wall, .51);
    branch(c, false);
  });
}

function branch(c: Pen, shadow: boolean) {
  line(c, "M-8 7Q72 7 109 41M55 13L69 46M88 26Q117 33 147 17", shadow ? dark : oak, 3.5);
  for (const [x, y, angle] of [[13, 9, .4], [37, 12, 1.4], [65, 36, 1.1], [84, 24, .83], [115, 28, -.81], [140, 20, .4]]) {
    c.save(); c.translate(x, y); c.rotate(angle);
    const leaf = "M0 0Q19-19 44-6Q21 11 0 0Z";
    fill(c, leaf, shadow ? dark : mix(oak, C.ok, .24 + angle * .36));
    if (!shadow) line(c, "M0 0L27-4", wash(wheat, .63), .89);
    c.restore();
  }
}

function cup(c: Pen, light: number) {
  c.save(); c.translate(461, 318);
  // Light from the window, grazing the table as afternoon passes.
  const end = 99 + 311 * light, low = 39 + 123 * light;
  fill(c, `M-48 4Q-2 -24 60 -9L${end + 70} ${low - 20}q32 43 -115 45Z`, wash(dark, .51));
  const handle = "M61 -101Q135 -139 115 -74Q101 -41 54 -39";
  line(c, handle, oak, 23); line(c, handle, cream, 17);
  const pot = new Path2D("M-79 -135Q-79 -54 -58 -8Q-5 19 58 -8Q78 -51 79 -135Z");
  fill(c, pot, cream); line(c, pot, oak, 3);
  c.save(); c.clip(pot);
  bloom(c, 63, -71, 92, 142, C.membrane, .8, 16);
  line(c, "M-86 -71Q-9 -23 86 -71M-71 -35Q0 -1 70 -35", C.membrane, 8);
  grain(c, pot, .39); c.restore();
  const rim = new Path2D(); rim.ellipse(0, -135, 79, 21, 0, 0, Math.PI * 2);
  fill(c, rim, C.paper); line(c, rim, oak, 3);
  c.beginPath(); c.ellipse(0, -131, 70, 14, 0, 0, Math.PI * 2);
  c.fillStyle = sienna; c.fill();
  line(c, "M-53 -134Q-18 -146 21 -139", wheat, 2.7);
  c.restore();
}

// Project the sash onto the floor. The far end travels further as the sun
// drops. Successively wider edges soften the shadow away from the sill.
function shade(c: Pen, light: number, move: number) {
  const d = -54 + light * 233, right = 149 + 151 * light;
  for (let i = -2; i <= 2; i++) {
    const shade = new Path2D();
    shade.rect(0, 140, W, height - 140);
    for (const [u, v] of [[0, 480], [505, 669]]) {
      const x = d + u, y = d + v;
      shade.moveTo(x, 140); shade.lineTo(y, 140);
      shade.lineTo(y + right + v * .36 + 4 * i, height);
      shade.lineTo(x + right + u * .36 + i * 4, height);
      shade.closePath();
    }
    c.fillStyle = wash(dark, .212 - .119 * move);
    c.fill(shade, "evenodd");
  }
  faded(c, .21 * (1 - move), () => {
    c.transform(1.18, 0, -right / 382, -1.5, d + right * .21, 260);
    branch(c, true);
  });
}

function sheet() {
  return plate(640, 417, c => {
    const page = new Path2D("M65 35Q214 27 571 3L614 354Q580 346 7 399Z");
    c.save(); c.translate(5, 3);
    fill(c, page, wash(dark, .46)); c.restore();
    fill(c, page, C.paper);
    c.save(); c.clip(page);
    bloom(c, 56, 54, 121, 322, wheat, .21, 73);
    bloom(c, 619, 367, 46, 91, wheat, .39, 16);
    grain(c, page, .105); c.restore();
    line(c, page, oak, 1.4);
    line(c, "M68 37L569 5", C.card, 1.6);
  });
}

function pencil() {
  return plate(223, 345, c => {
    c.translate(11, 301); c.rotate(-1.109);
    const body = new Path2D("M0 0L49-12H317Q322-12 322-7V7Q322 12 317 12H49Z");
    c.save(); c.translate(0, 17); fill(c, body, wash(oak, .31)); c.restore();
    fill(c, body, C.energy);
    fill(c, "M46-12H288V-5H46Z", wheat);
    fill(c, "M46 5H288V12H46Z", sienna);
    fill(c, "M0 0L49-12Q54-7 47-5Q55 1 46 5Q54 7 49 12Z", wheat);
    fill(c, "M0 0L15-3.6L16 3.6Z", C.ink);
    line(c, "M23-3L39-8M29 4L45 8", sienna, 1.3);
    fill(c, "M282-12H299V12H282Z", C.machine);
    fill(c, "M299-12H317Q322-12 322-7V7Q322 12 317 12H299Z", mix(C.selfish, C.paper, .39));
    line(c, "M285-10V10M295-10V10", C.dead, 2.7);
    line(c, "M282-11V11M298-11V11", dark, 1.4);
    line(c, "M57-9H278M285-7H296", cream, 1.4);
    line(c, body, mix(oak, C.ink, .51), 1.65); grain(c, body, .48);
  });
}
