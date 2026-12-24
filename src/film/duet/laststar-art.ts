// The observatory after dark. The last warm point in the valley is the
// thought itself. Its light falls on the same rocks each time it wakes.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, ease, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const ice = mix(C.reporterA, C.water, .58), dusk = mix(C.ink, C.membrane, .27);
const honey = mix(C.energy, C.paper, .57), ember = mix(C.proton, C.energy, .35);
const paper = () => new Path2D("M0 0H960V540H0Z");

// A few neighbouring stars stay individually visible after the broad
// milky streak behind them is gone. Red dwarfs burn the longest.
export function sky(c: Pen, t: number, dark: number, cold: number) {
  c.drawImage(ground("night"), 0, 0, W, H);
  c.drawImage(cached("blue hour", () => plate(W, H, p => {
    const rand = brushRandom(911);
    fill(p, paper(), wash(dusk, .49));
    for (let i = 0; i < 59; i++) {
      const y = rand() ** .48 * 335;
      bloom(p, rand() * W, y, 120 + rand() * 170, 44 + rand() * 60,
        i % 4 ? C.membrane : ice, .06 * (y / 170) ** 2, 38 + i);
    }
    bloom(p, 439, 317, 532, 90, C.water, .53, 14);
    grain(p, paper(), .17);
  })), 0, 0, W, H);
  faded(c, 1 - cold, () => {
    c.drawImage(cached("afterlight", () => plate(W, H, p => {
      bloom(p, 442, 305, 428, 111, ember, .67, 931);
      bloom(p, 490, 305, 362, 63, honey, .8, 798);
    })), 0, 0, W, H);
  });
  faded(c, 1 - ease(dark, 0, .56), () => {
    c.drawImage(cached("faint stars", () => plate(W, H, p => {
      const rand = brushRandom(43);
      for (let i = 0; i < 2800; i++) {
        const x = rand() * W, y = i % 2 ? rand() * 315 : 332 - x * .47 + 108 * (rand() + rand() - 1);
        if (i < 112) bloom(p, x, y, 63, 36, [C.machine, ice, dusk, C.paper][i % 4], .085, 37 + i);
        else dot(p, x, y, .32 + rand() ** 6 * 1.27, wash(i % 5 ? C.water : honey, .23 + .75 * rand()));
      }
    })), 0, 0, W, H);
  });
  const stars = [[172, 68], [589, 73], [812, 125], [288, 165], [89, 119], [707, 36], [521, 132], [382, 74]];
  stars.forEach(([x, y], i) => {
    const k = 1 - ease(dark, .106 * i, .25);
    const r = (i < 5 ? 3.2 : 5.6) * k * (1 + .07 * sin(3 * t + i));
    faded(c, k, () => {
      const tint = i >= 4 ? ember : honey;
      bloom(c, x, y, r * 4, r * 4, tint, .2, i + 1);
      dot(c, x, y, r, tint);
      dot(c, x, y, r * .61, C.card);
      line(c, `M${x - 2*r} ${y}h${4*r}M${x} ${y - 3*r}v${6*r}`, wash(honey, .76), 1.05);
    });
  });
}

type Point = [number, number];

function ridge(c: Pen, peaks: Point[], colour: string, seed: number) {
  const rand = brushRandom(seed), cut = new Path2D(), rock = new Path2D();
  let [x, y] = peaks[0];
  rock.moveTo(x, y);
  for (const [u, v] of peaks.slice(1)) {
    const n = Math.ceil((u - x) / 2);
    for (let i = 1; i <= n; i++) {
      const a = lerp(x, u, i / n), b = lerp(y, v, i / n) + (rand() - .5) * 5;
      rock.lineTo(a, b);
      if (i % 2) {
        const length = 6 + 59 * rand() ** 2;
        const dx = (u < 430 ? .63 : -.77) + .23 * sin(u * .1);
        cut.moveTo(a, b);
        cut.quadraticCurveTo(a + .33 * dx * length, b + length * .51, a + dx * length, b + length);
      }
    }
    x = u; y = v;
  }
  rock.lineTo(W, H); rock.lineTo(0, H); rock.closePath();
  fill(c, rock, colour);
  c.save();
  c.clip(rock);
  for (let i = 0; i < 31; i++) {
    bloom(c, W * rand(), 198 + 204 * rand(), 153 * rand(), 97 * rand(), i % 3 ? C.ink : ice, .2, seed + i);
  }
  hatch(c, rock, cut, wash(C.water, .14));
  grain(c, rock, .33);
  c.restore();
}

export function valley(c: Pen, t: number) {
  c.drawImage(cached("tarn", () => plate(W, H, p => {
    ridge(p, [[0,164],[122,230],[187,202],[266,245],[299,234],[342,263],[360,252],[387,267],[429,246],
      [452,257],[463,255],[506,271],[554,234],[583,246],[627,211],[646,225],[807,150],[960,216]], mix(C.machine, ice, .41), 27);
    ridge(p, [[0,135],[36,145],[75,188],[119,179],[159,213],[170,210],[221,254],[248,249],[283,276],[320,282],
      [361,301],[414,296],[460,310],[502,300],[531,301],[606,247],[630,256],[683,194],[695,202],[741,147],[757,153],
      [829,83],[846,108],[874,125],[900,159],[932,171],[960,148]], mix(dusk, C.machine, .65), 78);
    fill(p, "M829 82L813 137L805 142L795 180L766 195L774 171L747 211L737 217L758 153Z M741 146L720 207L701 214L687 249L673 240L695 202Z M683 195L671 241L598 290L631 255Z M119 178L160 212L169 210L218 253L172 232L181 251L135 209Z M36 145L74 187L34 169Z", wash(ice, .52));
    fill(p, "M828 83L868 154L900 168L830 141L777 250L814 141Z M741 147L722 233L677 286L752 234L770 182L754 195Z M119 178L77 187L8 230L112 217Z", wash(C.ink, .34));
    const lake = new Path2D("M0 308H960V540H0Z");
    fill(p, lake, mix(C.machine, dusk, .79));
    const rand = brushRandom(785);
    for (let i = 0; i < 48; i++) {
      bloom(p, W * rand(), 319 + rand() ** 2 * 117, 115, 12, i % 3 ? C.machine : ice, .22, 81 + i);
    }
    for (let i = 0; i < 650; i++) {
      const y = 309 + 193 * rand() ** 1.58, x = rand() * W;
      line(p, `M${x} ${y}h${6 + rand() ** 2 * (y - 287)}`, wash(i % 3 ? C.ink : C.water, .06 + .28 * rand()), .42 + rand());
    }
    grain(p, lake, .28);
    const hills = new Path2D("M0 187L47 222L87 232L120 260L231 290L243 307L341 324L207 330L255 338L0 350Z M960 206L883 229L848 259L799 271L747 295L584 317L702 324L675 330L960 353Z");
    fill(p, hills, mix(dusk, C.ink, .39));
    p.save();
    p.clip(hills);
    for (let i = 0; i < 122; i++) {
      const x = rand() * W, y = 160 + 200 * rand(), dx = x < 460 ? 1 : -1;
      bloom(p, x, y, 64, 42, i % 3 ? C.ink : C.machine, .18, i + 26);
      for (let j = 0; j < 7; j++) {
        const u = x + j * 3.2;
        line(p, `M${u} ${y}l${dx * (29 + 1.68 * j)} ${53 + 9 * rand()}`, wash(ice, .14), .67);
      }
    }
    grain(p, hills, .22);
    p.restore();
    const shore = new Path2D("M0 301L66 319L90 338L174 344L205 360L284 348L369 349L411 345L497 348L541 343L599 346L611 352L593 357L631 362L656 378L631 387L648 410L626 428L729 449L808 497L960 502V540H0Z");
    fill(p, shore, C.ink);
    p.save();
    p.clip(shore);
    for (let i = 0; i < 47; i++) {
      bloom(p, rand() * 760, 347 + rand() * 210, 43 + 174 * rand(), 54, i % 3 ? dusk : C.ink, .34, 78 + i);
    }
    // Fractured slate, with the lit planes on top of the ledge.
    const faces = [
      "M0 342L82 363L146 357L88 374L84 397L0 399Z",
      "M0 437L77 392L142 381L257 392L261 409L180 397L125 428L76 416Z",
      "M139 376L222 357L324 361L344 371L256 385L221 372Z",
      "M107 490L142 431L208 413L276 419L203 437L179 436L147 477Z",
      "M306 378L358 362L466 367L416 378L333 384L298 426L266 435Z",
      "M298 470L310 413L377 389L455 389L438 413L366 411L339 433Z",
      "M447 388L491 365L600 361L629 372L568 373L541 387L476 378Z",
      "M379 478L445 408L554 394L523 412L530 431L479 454L505 417L454 427Z",
      "M540 433L571 404L624 390L660 407L599 404L579 425Z",
      "M535 520L581 453L689 434L738 446L739 472L682 458L624 468Z",
      "M0 504L121 469L76 488L72 511L8 539H0Z",
    ];
    for (const face of faces) {
      const slab = new Path2D(face);
      fill(p, slab, wash(C.machine, .1 + rand() * .31));
      line(p, slab, wash(ice, .15), .92);
    }
    for (let i = 0; i < 83; i++) {
      const x = rand() * 723, y = 347 + 174 * rand(), r = 6 + rand() ** 2 * 81;
      for (let j = 0; j < 6; j++) {
        const cut = r * (.52 + .64 * rand());
        line(p, `M${x + 3*j} ${y}l${-.79 * cut} ${cut}`, wash(C.ink, .52), .74);
      }
    }
    fill(p, "M267 345L600 337L627 349L587 356L631 362L600 364L544 360L431 368L397 363L343 371L309 368Z", wash(dusk, .65));
    for (let i = 0; i < 100; i++) {
      const x = 274 + rand() * 308, y = 343 + 24 * rand();
      line(p, `M${x} ${y}l${4 + rand() ** 4 * 71} ${rand() * 5 - 2}`, wash(ice, rand() * .35), .91);
    }
    grain(p, shore, .28);
    p.restore();
    line(p, "M298 349L370 349L412 345L497 348L541 343L598 346M593 357L631 362L656 378L632 387L582 404M0 300L65 319L89 339L173 344", wash(ice, .54), 1.7);
  })), 0, 0, W, H);
  for (let i = 0; i < 32; i++) {
    const x = 690 + (167 * i) % 263, y = 334 + (43 * i) % 93;
    line(c, `M${x} ${y}h${18 + 14*sin(i + t*.88)}`, wash(ice, .16 + .13 * cos(.91*t + i)), .95);
  }
}

// A brass cradle and a single point of light, dim but still there in sleep.
export function thought(c: Pen, t: number, awake: number) {
  c.save();
  c.translate(422, 315);
  const k = awake * (.96 + .04 * sin(t * 4)), brass = mix(C.energy, C.dead, .43);
  faded(c, k, () => {
    bloom(c, 0, 47, 115, 16, ember, .43, 15);
    line(c, "M-93 38L-50 39L-10 35L72 41M-73 49L-52 47L-27 48M0 51L36 48L51 51", wash(honey, .74), 1.1);
  });
  const stand = "M-42 -12Q-40 16 -18 25L-12 31L-26 36L-26 42Q0 48 26 42L26 36L12 31L18 25Q40 16 42 -12H36A36 36 0 0 1 -36 -12Z";
  fill(c, stand, C.ink);
  line(c, stand, brass, 1.25);
  line(c, "M-25 37Q0 43 25 37M-13 32Q0 35 13 32M-42 -12H42", brass, 1);
  c.translate(0, -12);
  fill(c, oval(0, 0, 32), dusk);
  line(c, oval(0, 0, 32), C.ink, 5);
  line(c, oval(0, 0, 32), brass, 2.7);
  line(c, oval(0, 0, 26), brass, .93);
  for (const side of [-1, 1]) {
    dot(c, side * 39, 0, 4.4, C.ink);
    line(c, oval(side * 39, 0, 4.4), brass, 1.5);
    // Two curved shutters draw back as the machine wakes.
    const slit = 5 + 21 * k;
    const lid = `M-25 0A25 25 0 0 1 25 0Q0 ${-2 * slit} -25 0Z`;
    c.save();
    c.scale(1, side);
    fill(c, lid, mix(C.machine, C.ink, .46));
    c.clip(new Path2D(lid));
    for (let i = 0; i < 13; i++) line(c, `M-25 0Q0 ${-17 - 4*i} 25 0`, wash(brass, .48), .71);
    c.restore();
    line(c, lid, brass, 1);
  }
  const r = 3.7 + 9 * k;
  faded(c, .17 + .82 * k, () => {
    for (let i = 0; i < 7; i++) {
      const d = (31 + 64 * k) * .76 ** i;
      bloom(c, 0, 0, d, d, i > 4 ? honey : ember, .09 + .044 * i, 11 + i);
    }
    for (let i = 0; i < 48; i++) {
      c.rotate(PI / 24);
      line(c, `M${r + 2} 0h${(i % 4 ? 6 : 11) * k}`, honey, .9);
    }
  });
  dot(c, 0, 0, r, honey);
  dot(c, 0, 0, r * .74, C.card);
  c.restore();
}

// A wide mouth with a pouring lip, so the light can enter from above.
export function measure(c: Pen, t: number, level: number, pour: number) {
  c.save();
  c.translate(493, 131);
  fill(c, oval(0, 318, 98, 12), C.ink);
  faded(c, .56 * level, () => bloom(c, 0, 326, 121, 14, ember, .77, 81));
  const jar = new Path2D("M-101 0L-93 298Q-92 311 -81 315Q0 336 81 315Q92 311 93 298L101 0");
  const mouth = new Path2D("M-103 -3Q-101 -24 74 -15Q84 -16 105 -21Q126 -26 134 -20Q127 -17 107 1Q97 23 -52 17Q-109 14 -103 -3Z");
  fill(c, jar, wash(C.water, .17));
  c.save();
  c.clip(jar);
  faded(c, pour, () => {
    fill(c, "M-50 -1L-81 310H81L51 -1Z", wash(C.energy, .18));
    for (let i = 0; i < 65; i++) {
      const u = (i * .362 + t * 1.2) % 1, y = u * (310 - 275 * level);
      const x = sin(i * 53) * (44 + y * .1);
      line(c, `M${x} ${y}l${x * .05} ${3 + (i % 8)}`, wash(honey, .9 * sin(PI * u)), 1.32);
    }
  });
  faded(c, ease(level, 0, .045), () => {
    const y = 310 - level * 275, w = 92 + 7 * level;
    const light = new Path2D(`M-107 ${y}h214V336H-107Z`);
    fill(c, light, C.energy);
    c.save();
    c.clip(light);
    c.drawImage(cached("sun in glass", () => plate(220, 336, p => {
      bloom(p, 67, 150, 121, 151, honey, .91, 41);
      bloom(p, 178, 269, 90, 127, ember, .81, 16);
      bloom(p, 41, 275, 57, 119, C.paper, .45, 72);
      grain(p, new Path2D("M0 0H220V336H0Z"), .24);
    })), -110, 0, 220, 336);
    c.restore();
    const surface = oval(0, y, w, 13, .012 * sin(2.1 * t));
    fill(c, surface, honey);
    line(c, surface, C.paper, 2.1);
    for (let i = 0; i < 41; i++) {
      const u = (i * .3581 + .084 * t) % 1;
      dot(c, 77 * sin(i * 352), lerp(310, y, u), .4 + (i % 4) * .36, wash(C.card, .84 * sin(PI * u)));
    }
  });
  line(c, oval(0, 301, 89, 16), wash(ice, .76 - .63 * ease(level, 0, .15)), 2.1);
  line(c, jar, wash(C.water, .33), 17);
  line(c, jar, wash(C.ink, .52), 9);
  line(c, "M-81 19L-74 292Q-73 301 -67 303M82 23L75 300", wash(C.water, .72), 5);
  line(c, "M-68 32L-66 152M-89 307Q-10 334 85 309", wash(C.card, .7), 2.3);
  c.restore();
  line(c, jar, ice, 2);
  fill(c, mouth, wash(dusk, .39));
  line(c, mouth, C.water, 3.3);
  line(c, oval(-2, 0, 94, 12), ice, 1.25);
  for (let i = 0; i <= 20; i++) {
    const path = `M${62 + i * .23} ${283 - 12 * i}l${i % 4 ? -15 : -39} 2`;
    line(c, path, C.ink, 3.5);
    line(c, path, C.water, 1.9);
  }
  c.restore();
}

export function sunlight(c: Pen, t: number, pour: number) {
  faded(c, pour, () => {
    fill(c, "M693 5L443 131L544 131L737 134Z", wash(honey, .23));
    for (let i = 0; i < 35; i++) {
      const y = 14 + i * 2.93, x = 443 + 3 * i;
      const u = (i * .311 + t * .93) % 1;
      line(c, `M707 ${y}L${x} 131`, wash(honey, .69), i % 5 ? .71 : 1.8);
      dot(c, lerp(707, x, u), lerp(y, 131, u), 1.7, wash(C.card, .9 * sin(PI * u)));
    }
  });
  c.drawImage(cached("sun", () => plate(410, 340, p => {
    const rand = brushRandom(389);
    p.translate(229, 37);
    for (let i = 0; i < 133; i++) {
      p.rotate(PI * 2 / 133);
      const n = 14 + (i % 4 ? rand() * 44 : 86);
      line(p, `M131 0h${n}`, wash(honey, rand() * .63 + .27), i % 4 ? 1.1 : 2);
    }
    const disc = oval(0, 0, 125);
    fill(p, disc, C.energy);
    p.clip(disc);
    bloom(p, -49, 56, 115, 89, C.paper, .89, 8);
    bloom(p, 75, -18, 84, 130, ember, .82, 12);
    for (let i = 0; i < 160; i++) {
      const x = rand() * 220 - 110, y = rand() * 220 - 110, r = 1 + rand() ** 5 * 11;
      bloom(p, x, y, r, r, i % 2 ? honey : ember, .39, i + 8);
    }
    grain(p, disc, .26);
  })), 550, 0, 410, 340);
}
