// Looking out of the laboratory towards the two unequal spires of Basel Münster.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, ground, mix, wash } from "../kit";

const lamp = mix(C.energy, C.paper, .52);
const indigo = mix(C.ink, C.membrane, .23);
const stone = mix(C.machine, C.paper, .34);

function skyline(c: Pen) {
  const rand = brushRandom(1976);
  c.drawImage(ground("night"), 0, 0, W, H);
  bloom(c, 335, 243, 553, 207, C.membrane, .51, 41);
  bloom(c, 400, 260, 341, 130, C.water, .42, 6);
  bloom(c, 82, 270, 220, 94, lamp, .38, 26);
  for (let i = 0; i < 11; i++) {
    bloom(c, rand() * W, 135 + rand() * 169, 166, 4 + rand() * 15, i % 2 ? C.machine : lamp, .1, i + 3);
  }
  bloom(c, 138, 86, 202, 112, indigo, .55, 93);
  fill(c, "M0 272Q137 229 227 257Q323 235 359 239T645 211L960 238V369H0Z", wash(indigo, .6));

  function houses(y: number, width: number, distant: boolean) {
    for (let x = -10; x < W;) {
      const w = width * (.52 + rand() * .81);
      const h = width * (.66 + rand() * .71) - 23 * Math.cos(x / 85);
      const eave = y - h;
      const colour = mix(indigo, C.machine, rand() * .55);
      const roof = `M${x} ${eave}l${w * .36} ${-w * .37}h${w * .52}l${w * .22} ${w * .37}Z`;
      fill(c, roof, indigo);
      c.fillStyle = colour;
      c.fillRect(x, eave, w + .8, h);
      c.fillStyle = wash(C.ink, .35);
      c.fillRect(x, eave, w * .24, h);
      for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) {
        if (eave + j * 11 > y - 6) continue;
        c.fillStyle = rand() > .78 ? wash(lamp, .73 + rand() * .25) : wash(C.ink, .73);
        c.fillRect(x + i * w * .26, eave + j * 11, w * .086, 7);
      }
      if (!distant) {
        line(c, roof, C.ink, .93);
        line(c, `M${x + 3} ${eave + 1.5}h${w * .91}`, wash(C.paper, .38), .71);
      }
      x += w;
    }
  }
  houses(299, 27, true);
  fill(c, "M277 281V212L319 165L411 179L457 235V281Z", indigo);
  const roof = new Path2D("M267 214L313 159L422 172L456 225Z");
  fill(c, roof, mix(C.selfish, C.ink, .74));
  c.save();
  c.clip(roof);
  for (let x = 206; x < 478; x += 5) {
    line(c, `M${x} 153l62 76m0-76l-62 76`, wash(lamp, .27), .62);
  }
  c.restore();
  for (let x = 290; x < 445; x += 13) line(c, `M${x} 221v37`, C.ink, 4);
  for (const x of [356, 413]) {
    const h = x === 356 ? 8 : 0;
    c.save();
    c.translate(x, -h);
    fill(c, "M-16 261V142L-12 118L0 48L13 119L17 142V261Z", indigo);
    fill(c, "M-15 142L0 48L-4 141V259H-15Z", wash(stone, .45));
    for (const side of [-1, 1]) {
      const u = 15 * side;
      line(c, `M${u} 206V121l${-2 * side} -12`, indigo, 3);
      for (let j = 0; j < 2; j++) {
        const y = 158 + 35 * j;
        const arch = `M${7 * side - 3} ${y + 16}v-16q3-12 6 0v16Z`;
        fill(c, arch, j ? wash(lamp, .76) : C.ink);
        line(c, arch, C.ink, 1.15);
      }
    }
    line(c, "M0 41V64M-3 46H3M-19 142H19M-18 179H18M-19 214H19", indigo, 2.4);
    line(c, "M-19 143H14M-18 180H9M-19 216H17", wash(stone, .67), 1.2);
    line(c, "M-12 133L0 64L6 132M-16 132L-16 98M16 134L16 100", indigo, 1.7);
    for (let i = 0; i < 7; i++) line(c, `M-12 ${150 + 4 * i}l-3 2`, stone, .51);
    c.restore();
  }
  dot(c, 385, 200, 9.2, indigo);
  for (let j = 0; j < 8; j++) dot(c, 385 + 5 * Math.cos(j * .785), 200 + 5 * Math.sin(j * .785), 1.45, lamp);
  dot(c, 385, 200, 2, lamp);
  houses(309, 44, false);
  fill(c, "M0 301Q210 317 475 291L960 290V351H0Z", indigo);
  line(c, "M0 307Q216 324 467 297", wash(stone, .65), 1.3);

  const river = new Path2D("M0 327Q262 337 551 311L960 315V540H0Z");
  fill(c, river, mix(C.machine, C.membrane, .38));
  c.save();
  c.clip(river);
  bloom(c, 521, 410, 415, 88, indigo, .87, 3);
  bloom(c, 170, 403, 213, 92, indigo, .7, 5);
  for (let i = 0; i < 490; i++) {
    const x = W * rand(), y = 300 + rand() * 162;
    line(c, `M${x} ${y}l${rand() * 98} ${rand() * 1.5}`, wash(i % 3 ? C.ink : C.paper, .06 + rand() * .14), .48 + rand() * 2);
  }
  c.restore();
  // Stone bridge, each pier descending into its own reflection.
  c.save();
  c.translate(-39, 289);
  c.rotate(.035);
  for (let i = 0; i < 7; i++) {
    const arch = "M0 0H116V58H109C102 3 17 3 7 58H0Z";
    fill(c, arch, indigo);
    line(c, "M107 52C99 1 19 2 8 52", wash(stone, .82), 2);
    line(c, "M0 4H116M0-3H116M0-10V-2", C.ink, 1.5);
    dot(c, 0, -12, 2.8, lamp);
    c.translate(116, 0);
  }
  c.restore();
  grain(c, new Path2D("M0 0H960V540H0Z"), .25);
  // Window jamb and the bench, both very close.
  fill(c, "M547 0H577V460H547ZM556 0H960V40H556ZM0 426H960V540H0Z", C.ink);
  line(c, "M542 0V426M574 39H960M0 426H960", stone, 3);
  fill(c, "M578 40H960V426H578Z", wash(C.ink, .54));
  fill(c, "M0 433H960V540H0Z", mix(C.inkSoft, C.energy, .22));
  grain(c, new Path2D("M0 434H960V540H0Z"), .29);
  bloom(c, 770, 513, 308, 44, C.energy, .19, 38);
  for (let j = 0; j < 40; j++) {
    line(c, `M${W * rand()} ${434 + rand() * 105}h${rand() * 230}`, wash(C.ink, .56), .7);
  }
}

export function rhine(c: Pen, t: number) {
  c.drawImage(cached("rhine", () => plate(W, H, skyline)), 0, 0, W, H);
  const rand = brushRandom(199);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 15; j++) {
      const x = 75 + i * 116 + 3 * Math.sin(j + t * 1.4) - 10 * rand();
      const y = 352 + j * 5 + 1.1 * Math.sin(i + j + t);
      const w = (4 + 19 * rand()) * (.93 + .5 * Math.sin(j + t + 6 * i));
      line(c, `M${x} ${y}l${w} .4`, wash(lamp, rand() * .72), rand() * 2.65 + .6);
    }
  }
}

export function rack(c: Pen) {
  c.drawImage(cached("holder", () => plate(370, 230, q => {
    const wood = mix(C.energy, C.inkSoft, .59);
    for (const [x, y, w, h] of [[25, 29, 18, 166], [325, 29, 18, 166], [15, 15, 338, 17], [9, 182, 351, 24]]) {
      const plank = new Path2D();
      plank.roundRect(x, y, w, h, 3);
      fill(q, plank, wood);
      q.save();
      q.clip(plank);
      bloom(q, 50, y + 3, 119, 151, C.energy, .35, 55);
      bloom(q, 295, y + 26, 130, 76, C.ink, .38, 31);
      grain(q, plank, .74);
      q.restore();
      line(q, plank, C.ink, 2.4);
      line(q, `M${x + 1} ${y + 2}h${w - 3}`, wash(lamp, .63), 1.47);
      if (w > h) for (const u of [34, 334]) dot(q, u, y + h / 2, 2.7, C.ink);
    }
  })), 575, 251, 370, 230);
}
