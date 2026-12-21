import { tr } from "../i18n";
import { C, arrow, circle, css, easeInOut, label, mix, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { outcome, type Race } from "./red-cell-race-model";

export const centre = { align: "center", halo: false, weight: 600, size: 13 } as const;
export const right = { align: "right", halo: false, weight: 600, size: 13 } as const;

export function result(state: number) {
  return state === 0 ? tr("还在路上", "In transit") : state === 1 ? tr("先过线", "Exit first") : tr("先长纤维", "Fibre first");
}

// A cutaway. The dashed line measures the position of the centre of the cell.
function vessel(w: number, h: number, red: string, rim: string) {
  return plate(w, h, c => {
    const rng = brushRandom(25);
    const half = h / 2, neck = h * 0.174, mouth = h * 0.36;
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    bloom(c, w * 0.42, half, w * 0.47, half * 0.8, C.membrane, 0.08, 70);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(0, half);
      c.scale(1, side);
      const contour = new Path2D();
      contour.moveTo(0, mouth);
      contour.bezierCurveTo(w * 0.22, mouth + 1, w * 0.22, neck, w * 0.41, neck);
      contour.quadraticCurveTo(w * 0.55, neck - 1, w * 0.67, neck);
      contour.bezierCurveTo(w * 0.82, neck + 1, w * 0.83, mouth, w, mouth);
      const wall = new Path2D(contour);
      wall.lineTo(w, half);
      wall.lineTo(0, half);
      fill(c, wall, mix(C.paper, red, 0.35));
      c.clip(wall);
      bloom(c, w * 0.54, neck + 5, w * 0.43, 17, red, 0.63, 41);
      bloom(c, w * 0.32, half, w * 0.3, 16, C.paper, 0.7, 24);
      bloom(c, w * 0.87, mouth - 3, 67, 14, rim, 0.25, 17);
      const cuts = new Path2D();
      for (let x = -8; x < w; x += 3 + rng() * 3) {
        const y = half - rng() * 14, dx = (x / w - 0.6) * 34;
        cuts.moveTo(x, y);
        cuts.quadraticCurveTo(x - 2, y - 9, x + dx, y - 12 - rng() * 13);
      }
      line(c, cuts, wash(rim, 0.42), 0.65);
      for (const x of [0.08, 0.39, 0.62, 0.94]) {
        c.save();
        c.translate(w * x + rng() * 7 - 3, (x < 0.2 || x > 0.8 ? mouth : neck) + 8);
        c.rotate((rng() - 0.5) * 0.24);
        c.beginPath();
        c.ellipse(0, 0, 13, 3.9, 0, 0, Math.PI * 2);
        c.fillStyle = mix(red, rim, 0.39);
        c.fill();
        c.lineWidth = 0.9;
        c.strokeStyle = rim;
        c.stroke();
        for (let j = 0; j < 6; j++) dot(c, rng() * 18 - 9, rng() * 3 - 1.5, 0.9, rim);
        c.restore();
      }
      const area = new Path2D();
      area.rect(0, 0, w, half);
      grain(c, area, 0.45);
      line(c, contour, rim, 3.2);
      c.translate(0, 3);
      line(c, contour, wash(rim, 0.7), 0.7);
      c.restore();
    }
    c.setLineDash([3, 4]);
    line(c, `M${w - 46} 0v${h}`, C.ink, 1.4);
    c.setLineDash([]);
    for (const x of [0.08, 0.32, 0.56, 0.78]) arrow(c, x * w - 9, half, x * w + 9, half, wash(C.membrane, 0.52), 1.2);
  });
}

/** The two episodes use the same disc, fibre marks, exit line and clocks. */
export function raceArt(c: Pen) {
  const red = css("--cell"), rim = mix(red, C.ink, 0.58);
  const light = mix(red, C.paper, 0.68);
  const tint = plate(108, 86, p => {
    p.fillStyle = red;
    p.fillRect(0, 0, 108, 86);
    bloom(p, 36, 26, 36, 20, light, 0.87, 49);
    bloom(p, 72, 62, 46, 20, rim, 0.67, 57);
    const box = new Path2D();
    box.rect(0, 0, 108, 86);
    grain(p, box, 0.8);
  });
  const discs = [0, 1, 2].map(state => plate(32, 26, p => {
    p.translate(16, 13);
    p.rotate(-0.2);
    if (state === 2) {
      const crescent = "M-14 5Q-3 -19 14 3Q2 -2 -14 5Z";
      fill(p, crescent, red);
      line(p, crescent, rim, 1.5);
      line(p, "M-10 1Q-1 -10 10 0M-8 2Q0 -6 9 0", C.ink, 1.3);
      return;
    }
    p.beginPath();
    p.ellipse(0, 0, 11, 8.3, 0, 0, Math.PI * 2);
    p.fillStyle = state ? red : C.paper;
    p.fill();
    p.strokeStyle = state ? rim : C.dead;
    p.lineWidth = 1.5;
    p.stroke();
    if (!state) return;
    p.beginPath();
    p.ellipse(0, -0.6, 6.2, 4, 0, 0, Math.PI * 2);
    p.fillStyle = light;
    p.fill();
    line(p, "M-6 0Q-4 -6 4 -4M-8 3Q-3 10 7 5", rim, 0.9);
  }));
  function stamp(state: number, x: number, y: number, size: number, selected = false) {
    if (selected) {
      circle(c, x, y, size * 0.57);
      c.strokeStyle = C.ink;
      c.lineWidth = 1.6;
      c.stroke();
    }
    c.drawImage(discs[state], x - size / 2, y - size * 0.40625, size, size * 0.8125);
  }

  // Free haemoglobin drifts until the first fibre. The instant of formation
  // is marked by a bundle, not by slowly extending a fibre during the delay.
  const loose = [[5, -8], [-15, 10], [21, 1], [-17, -5], [9, 8], [-7, -11], [16, -10], [-4, 4], [-24, 3], [-3, 14]];
  const outline = new Path2D("M-33 0C-32 -34 27 -37 33 -3C35 29 -28 39 -33 0Z");
  const cuts = new Path2D("M-30 7Q-15 37 27 12M-30 2Q-17 35 29 9M-27 1Q-12 30 29 6M-24 2Q-8 25 28 4");
  const bundle = new Path2D("M-25 1L19 -7M-22 5L24 -3M-17 9L25 1");
  let background: HTMLCanvasElement;
  function lane(w: number, y: number, h: number, cell: Race, progress: number, fetal = 0) {
    if (!background || background.width !== 2 * w || background.height !== 2 * h) background = vessel(w, h, red, rim);
    c.drawImage(background, 0, y, w, h);
    const t = Math.min(progress, cell.stop);
    const x = 43 + (w - 89) * t, half = y + h / 2;
    const squeeze = easeInOut(t / 0.4) * easeInOut((1 - t) / 0.32);
    const scale = Math.min(h / 105, 1.1);
    c.save();
    c.translate(x, half);
    c.scale((1 + 0.32 * squeeze) * scale, (1 - 0.37 * squeeze) * scale);
    c.rotate(-0.075);
    c.save();
    c.clip(outline);
    c.drawImage(tint, -54, -43, 108, 86);
    fill(c, "M-20 0C-21 -17 18 -19 20 -2C21 15 -18 19 -20 0", light);
    line(c, "M-20 -2Q-16 -15 8 -12M-19 1Q-17 -9 -7 -10", rim, 0.8);
    line(c, cuts, wash(rim, 0.66), 0.8);
    if (outcome(cell, progress) === 2) {
      line(c, bundle, C.ink, 3.8);
      line(c, bundle, mix(C.machine, C.paper, 0.35), 1.5);
    } else {
      for (let i = 0; i < loose.length; i++) {
        const [u, v] = loose[i];
        const px = u + 2 * Math.cos(i + 14 * t), py = v + 2 * Math.sin(i * 2 + 12 * t);
        // A few representative molecules. The arc gives the exact share.
        if (i < Math.round(loose.length * fetal / 100)) {
          dot(c, px, py, 3.5, C.ok);
          dot(c, px, py, 1.6, C.paper);
        } else dot(c, px, py, 2.25, C.machine);
      }
    }
    c.restore();
    line(c, outline, rim, 1.6);
    c.restore();
    if (fetal > 0) {
      c.beginPath();
      c.ellipse(x, half, 37 * scale * (1 + 0.32 * squeeze), 30 * scale * (1 - 0.37 * squeeze),
        -0.075, -Math.PI / 2, (fetal / 50 - 0.5) * Math.PI);
      c.strokeStyle = C.ok;
      c.lineWidth = 3.5;
      c.stroke();
    }
    label(c, tr("出口", "Exit"), w - 46, y + 9, { align: "center", size: 11, weight: 600 });
  }

  function clocks(w: number, y: number, cell: Race, progress: number) {
    const t = Math.min(progress, cell.stop);
    const left = 95, end = w - 19;
    for (let i = 0; i < 2; i++) {
      const at = y + i * 24;
      const f = i ? t * cell.transit / cell.delay : t;
      const ink = i ? C.machine : rim;
      label(c, i ? tr("等纤维出现", "Fibre delay") : tr("穿过窄处", "Crossing"), 12, at, { weight: 600, halo: false });
      c.fillStyle = C.line;
      c.fillRect(left, at - 2, end - left, 4);
      c.fillStyle = ink;
      c.fillRect(left, at - 2, (end - left) * f, 4);
      dot(c, left + (end - left) * f, at, 4.5, C.paper);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.stroke();
      if (outcome(cell, progress) === i + 1) dot(c, end, at, 2.5, C.ink);
    }
  }
  return { stamp, lane, clocks };
}
