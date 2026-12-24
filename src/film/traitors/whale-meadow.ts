import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mouse } from "../development/address-art";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const night = mix(C.membrane, C.ink, .69), dusk = mix(C.machine, C.membrane, .28);
const mist = mix(C.water, C.machine, .38), amber = mix(C.energy, C.paper, .42);
const reed = mix(C.ok, C.ink, .61), grass = mix(C.ok, C.energy, .43);

function sky(c: Pen) {
  const r = brushRandom(13);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  for (let i = 0; i < 10; i++) {
    bloom(c, i * 111, 160, 212, 257, night, .72, i + 1);
    bloom(c, i * 111, 272, 207, 97, dusk, .64, i + 52);
  }
  bloom(c, 706, 146, 315, 209, dusk, .76, 58);
  bloom(c, 708, 142, 208, 159, mist, .44, 13);
  for (let i = 0; i < 90; i++) dot(c, 960 * r(), 223 * r(), .48 + r(), wash(C.card, .14 + .68 * r()));
  dot(c, 701, 136, 103, mix(C.paper, amber, .24));
  c.save();
  c.clip();
  for (let i = 0; i < 47; i++)
    bloom(c, 616 + 169 * r(), 47 + 170 * r(), 3 + r() * 32, 8 + r() * 14, dusk, .09, 76 + i);
  c.restore();
  for (let i = 0; i < 44; i++)
    bloom(c, 970 * r(), 180 + 133 * r(), 26 + 204 * r(), 1 + 12 * r(), mist, .17, i + 3);
  for (let j = 0; j < 4; j++) {
    const bank = new Path2D("M0 540");
    for (let x = 0; x < 980; x += 4) {
      const y = 264 + 36 * j + 38 * sin(x / 171 + 2 * j) + 12 * cos(x / 39);
      bank.lineTo(x, y + 8 * r());
    }
    bank.lineTo(980, 540);
    fill(c, bank, wash(j > 1 ? reed : night, .39 + j * .15));
  }
  for (let i = 0; i < 570; i++) {
    const x = r() * 960, y = 448 + r() * 121;
    const top = 253 + 178 * r() - 120 * (x / 480 - 1) ** 2;
    fill(c, `M${x} ${y}q-21 -82 ${r() * 123 - 61} ${top - y}Q${x - 16} ${y - 91} ${x + 17} ${y}`,
      wash(i % 5 ? night : mist, r() * .42));
  }
  for (let i = 0; i < 19; i++)
    bloom(c, i * 54, 486, 144, 48 + 43 * r(), i % 4 ? reed : grass, .64, i + 14);
  bloom(c, 482, 444, 393, 26, night, .9, 21);
  grain(c, new Path2D("M0 0H960V540H0Z"), .27);
}

function blades(c: Pen, t: number, front: boolean) {
  const r = brushRandom(front ? 789 : 456);
  for (let i = 0; i < (front ? 156 : 106); i++) {
    const x = r() * 1080 - 60, high = clamp((Math.abs(x - 475) - 251) / 208);
    const h = 70 + 74 * r() + high ** 2 * (108 + 338 * r());
    const dx = h * (.56 * (r() - .5) + .042 * sin(t * 1.4 + x * .019));
    const tip = x + dx;
    // Keep the decision about seed heads independent of the wind.
    const clear = front && x > 64 && x < 366;
    const y = Math.max(clear ? 477 : 0, (front ? 581 : 486) - h);
    const ink = front ? mix(C.ink, reed, r()) : mix(reed, grass, r() * .68);
    c.save(); c.translate(tip, y);
    if (!clear && i % 6 === 0) {
      line(c, `M0 0q${-dx} 81 ${-dx} ${h}`, ink, 2.2);
      c.rotate(dx / h);
      for (let j = 0; j < 13; j++) {
        const s = j % 2 ? 1 : -1;
        fill(c, `M0 ${-3 * j}q${s * 6} -3 ${s * 8} -16q${-s * 10} 6 ${-s * 8} 16`, mix(ink, amber, .34 + .31 * r()));
        line(c, `M${s * 6} ${-3 * j - 12}l${s * 4} -18`, wash(amber, .57), .73);
      }
    } else {
      const blade = `M0 0Q${-dx * .71} ${h * .22} ${-dx} ${h}`;
      fill(c, blade + `h${6 + 21 * r()}Q${-dx * .62 + 12} ${h * .36} 0 0`, ink);
      line(c, blade, wash(i % 3 ? mist : amber, .16 + r() * .32), .8 + 1.5 * r());
    }
    c.restore();
  }
}

// Barn owl, gliding straight toward us, after PxHere 834629 (CC0).
function owl(c: Pen, k: number) {
  c.save();
  c.translate(lerp(764, 454, k), 127 + sin(k * Math.PI) * 17 - 550 * k ** 7 - 155 * k ** 12);
  c.rotate(.1 - .17 * k);
  const s = .14 + .23 * k + 1.3 * k ** 4;
  c.scale(s, s); c.translate(-606, -323);
  // A shallow correction of the wings on the glide.
  c.save(); c.translate(585, 320); c.rotate(-.18 * sin(7 * k)); c.translate(-585, -320);
  fill(c, `M540 358Q522 248 485 251L432 277L405 280Q384 296 342 286L299 283L255 280L261 264
    Q203 269 197 260L197 246L146 243L155 216Q88 209 123 189L109 181C157 118 309 127 450 174
    Q519 173 534 211L575 294L599 317L578 399Z`, C.ink);
  line(c, "M136 165Q283 97 452 182Q515 174 546 249M161 217Q224 172 304 172M199 243Q283 188 354 183M301 268Q348 204 406 193M383 276L433 205", wash(mist, .13), 4);
  c.restore();
  c.save(); c.translate(625, 318); c.rotate(.18 * sin(7 * k)); c.translate(-625, -318);
  fill(c, `M625 318Q652 301 657 281L697 197Q712 174 774 170
    C938 109 1088 86 1141 150L1123 152Q1163 174 1104 175L1113 200L1066 211L1064 224L1026 230
    Q1033 249 974 253Q947 272 914 262Q872 271 852 260L807 250L747 225Q718 249 672 364L645 403Z`, C.ink);
  line(c, "M689 241Q706 182 797 170Q992 83 1110 134M1072 196Q974 149 925 147M1039 216Q944 169 880 159M959 245Q886 187 830 184M864 249L793 202", wash(mist, .14), 4);
  c.restore();
  c.drawImage(cached("barn owl", () => plate(355, 250, owlBody)), 480, 290, 355, 250);
  c.restore();
}

// Crop on the facial disc and the two folded feet of the same owl.
function owlBody(c: Pen) {
  c.scale(1 / 3, 1 / 3);
  const rim = mix(C.ink, mist, .24);
  const body = new Path2D(`M152 425Q110 320 169 167Q199 84 334 67L430 80Q576 47 600 242L965 305
    Q959 329 906 338L911 343L782 368L810 418Q820 441 751 442L745 452L714 454Q702 486 663 474L653 480
    L604 477L546 531L538 557Q564 629 598 669L568 663Q592 728 560 696L551 692Q553 730 512 677L510 605L496 570
    L459 560Q477 644 473 670Q494 693 515 692Q415 715 412 660L415 623L410 567Q306 591 201 517L45 515Z`);
  fill(c, body, C.ink);
  c.save(); c.clip(body);
  bloom(c, 643, 352, 234, 65, rim, .47, 88);
  bloom(c, 350, 536, 130, 29, rim, .42, 3);
  line(c, "M615 258L962 305M608 269L820 375M606 322L762 432M612 345L697 467M627 420L653 475", wash(mist, .12), 5);
  line(c, "M426 678Q451 692 483 684M520 625L561 606M528 646L567 627", wash(mist, .36), 6);
  grain(c, body, .23); c.restore();
  const disc = new Path2D(`M332 154C441 112 550 158 576 276C618 404 438 553 342 502
    C235 548 131 441 141 325Q140 117 332 154Z`);
  fill(c, disc, rim);
  c.save(); c.clip(disc);
  bloom(c, 198, 341, 132, 215, C.ink, .62, 19);
  bloom(c, 450, 368, 108, 172, mist, .17, 21);
  for (const x of [265, 425]) {
    const y = x < 300 ? 310 : 301;
    bloom(c, x, y, 68, 74, C.ink, .94, x);
    dot(c, x, y, 29, C.ink);
    line(c, `M${x - 24} ${y - 5}q18 -33 46 -9`, wash(mist, .21), 4);
    for (let i = 0; i < 60; i++) {
      const a = i * .105;
      line(c, `M${x + 43 * cos(a)} ${y + 43 * sin(a)}l${73 * cos(a)} ${98 * sin(a)}`, wash(mist, .12), 2);
    }
  }
  fill(c, "M304 303Q328 368 343 462L387 375Q366 246 337 206Z", wash(mist, .15));
  fill(c, "M317 395L344 420L364 398L345 468Z", C.ink);
  grain(c, disc, .36); c.restore();
  line(c, "M183 215Q250 117 335 161Q524 91 577 282Q602 401 455 489", wash(mist, .31), 7);
}

export function meadow(c: Pen, t: number, flight: number) {
  c.drawImage(cached("moon", () => plate(960, 540, sky)), 0, 0, 960, 540);
  faded(c, ease(flight, 0, .21), () => owl(c, flight));
  blades(c, t, false);
  c.drawImage(cached("bank", () => plate(960, 140, q => {
    const r = brushRandom(759);
    const bank = new Path2D("M-20 136Q198-2 464 22T980 35V143H-20Z");
    fill(q, bank, reed);
    q.save(); q.clip(bank);
    for (let j = 0; j < 15; j++)
      bloom(q, 70 * j, 20, 124, 32 + r() * 41, grass, .45, 74 + j);
    bloom(q, 476, 17, 317, 21, C.ink, .92, 219);
    for (let j = 0; j < 420; j++) {
      const x = r() * 960, y = r() * 88;
      line(q, `M${x} ${y}l${r() * 39} ${3 - r() * 7}`, wash(j % 2 ? amber : night, r() * .46), 1 + r() * 1.5);
    }
    grain(q, bank, .37); q.restore();
  })), 0, 404, 960, 140);
  const duck = ease(flight, .52, .37);
  // The original wood mouse, PxHere 478487 (CC0). Keep the toes on the bank.
  c.save(); c.translate(475, 446); c.scale(1, 1 - .13 * duck);
  mouse(c, t, -24 - duck * 17, -100, 1.59, 0);
  c.restore();
  const shade = ease(flight, .59, .39);
  c.fillStyle = wash(night, .05 + .43 * shade);
  c.fillRect(0, 0, 960, 540);
  blades(c, t, true);
}
