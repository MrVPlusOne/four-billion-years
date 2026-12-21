// A jackrabbit seen from the front. Each ear turns about its root, behind the
// brow. The vessel and the moving blood marks share the same path.
import { C, PEN, mix, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";

export function jackrabbit() {
  const umber = mix(mix(C.energy, C.proton, 0.45), C.ink, 0.52);
  const tawny = mix(umber, C.paper, 0.49);
  const blood = mix(C.selfish, C.ink, 0.26);
  const rng = brushRandom(83);

  const face = plate(222, 140, c => {
    c.translate(111, 5);
    const head = new Path2D("M-42 35Q-37 13 -18 9L-20 5L-8 7L-10 2L2 6L11 3L10 7L21 6Q39 13 43 36C54 52 65 70 56 84L59 84Q50 101 26 108Q16 124 1 124Q-16 124 -25 108Q-49 102 -58 86L-55 86C-63 72 -54 50 -42 35Z");
    fill(c, head, tawny);
    c.save();
    c.clip(head);
    bloom(c, -22, 31, 37, 42, umber, 0.7, 27);
    bloom(c, 33, 46, 26, 51, umber, 0.56, 33);
    bloom(c, 0, 100, 59, 42, C.paper, 0.95, 15);
    bloom(c, 9, 55, 10, 48, C.paper, 0.46, 94);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fill(c, "M5 88Q22 76 21 58Q34 72 53 59Q41 78 62 82L52 116L18 121Z", wash(C.paper, 0.65));
      fill(c, "M18 44Q29 15 42 27L51 45Q38 35 18 44Z", wash(C.paper, 0.75));
      for (const ink of [wash(umber, 0.6), wash(C.paper, 0.65)]) {
        const fur = new Path2D();
        for (let i = 0; i < 240; i++) {
          const x = rng() * 61, y = rng() * 105;
          const dx = (x / 11 + rng()) * (y > 54 ? 1.4 : 1);
          const dy = (rng() * 7 + 4) * (y > 54 ? 0.67 : -1);
          fur.moveTo(x, y);
          fur.quadraticCurveTo(x + dx * 0.24, y + dy * 0.56, x + dx, y + dy);
        }
        line(c, fur, ink, PEN.hairline);
      }
      c.restore();
    }
    grain(c, head, 0.83);
    c.restore();
    line(c, head, umber, 1.3);

    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      // Pale orbital ring, dark upper lid and the catchlight on the same
      // side of both eyes.
      fill(c, "M21 49Q26 29 42 32Q52 37 48 53Q42 66 30 61Z", C.paper);
      const eye = "M23 47Q29 32 40 36Q48 40 46 49Q39 61 29 55Q25 53 23 47Z";
      fill(c, eye, mix(umber, C.energy, 0.36));
      line(c, eye, C.ink);
      dot(c, 35.5, 45.3, 8.8, C.ink);
      dot(c, 35.5 - side * 3, 41.5, 2.35, C.card);
      line(c, "M21 48Q28 26 48 39M24 55Q34 67 46 56M16 40Q20 28 30 22", umber, 1.1);
      line(c, "M23 47Q33 28 46 40", C.ink, 2.2);
      fill(c, "M0 88C18 74 35 83 34 95Q29 112 9 111L0 105Z", C.paper);
      line(c, "M32 99Q18 118 0 104", umber, 1.2);
      for (let i = 0; i < 6; i++) {
        const x = 12 + rng() * 14, y = 87 + i * 2 + rng() * 3;
        dot(c, x, y, 0.9, umber);
        c.beginPath();
        c.moveTo(x + 2, y);
        c.quadraticCurveTo(49, 70 + i * 6, 84 + rng() * 22, 65 + i * 10 + rng() * 4);
        c.lineWidth = PEN.hairline;
        c.strokeStyle = wash(C.ink, 0.68);
        c.stroke();
      }
      c.restore();
    }
    const nose = "M-11 85Q-10 80 0 84Q10 80 11 85Q6 92 0 94Q-6 92 -11 85Z";
    fill(c, nose, mix(C.selfish, tawny, 0.52));
    line(c, nose, umber, 1.2);
    line(c, "M-8 86L-4 88M8 86L4 88M0 94V104M-9 114Q0 118 9 114", C.ink, 1.25);
  });

  const skin = new Path2D("M-9 -5C-22 -49 -38 -137 -11 -168Q-1 -181 10 -167C32 -139 29 -67 8 -6Z");
  const ear = plate(86, 210, c => {
    c.translate(43, 199);
    const rim = new Path2D("M-15 6C-35 -45 -48 -151 -16 -184Q-3 -199 10 -190C43 -166 40 -73 13 7Z");
    fill(c, rim, tawny);
    c.save();
    c.clip(rim);
    bloom(c, 23, -129, 24, 80, umber, 0.67, 5);
    bloom(c, -19, -80, 18, 76, C.paper, 0.8, 13);
    bloom(c, 1, -191, 34, 27, C.ink, 0.94, 17);
    grain(c, rim, 0.88);
    c.restore();
    const cuts = new Path2D();
    for (let i = 0; i < 450; i++) {
      const x = rng() * 75 - 37, y = -rng() * 191;
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x + x * 0.05, y - 5, x + x * (y < -130 ? -0.14 : 0.09), y - 6 - rng() * 10);
    }
    hatch(c, rim, cuts, wash(C.paper, 0.6));
    line(c, rim, umber);
    fill(c, skin, mix(C.paper, tawny, 0.22));
    line(c, skin, umber, 1);
    line(c, "M-16 -26Q-34 -102 -24 -142M12 -23Q25 -63 28 -100", wash(umber, 0.76), 0.8);
  });

  // Up the centre and back along the outer margin. The short semicircle
  // joins the two trunks at the tip of the ear.
  const route = new Path2D();
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= 330; i++) {
    const t = Math.min(i, 330 - i) / 157;
    const a = Math.PI * (i - 157) / 16;
    const x = t > 1 ? 1 - 5 * Math.cos(a) : i < 165 ? -4 - 4 * Math.sin(Math.PI * t) : 6 + 14 * Math.sin(Math.PI * t);
    const y = t > 1 ? -165 - 5 * Math.sin(a) : -8 - 157 * t;
    route.lineTo(x, y);
    points.push({ x, y });
  }
  const vessels = plate(86, 210, c => {
    c.translate(43, 199);
    c.clip(skin);
    for (let i = 18; i < 148; i += 16) {
      const { x, y } = points[i];
      for (const side of [-1, 1]) {
        const dx = side * (12 + rng() * 9);
        const branches = new Path2D();
        branches.moveTo(x, y);
        branches.quadraticCurveTo(x + dx * 0.62, y - 8, x + dx, y - 25);
        for (let j = 1; j <= 3; j++) {
          const u = j / 4, bx = x + dx * u, by = y - 17 * u - 8 * u * u;
          branches.moveTo(bx, by);
          branches.quadraticCurveTo(bx + 5 * side, by - 1, bx + 9 * side, by - rng() * 11);
        }
        line(c, branches, wash(blood, 0.65), 0.85);
      }
    }
    line(c, route, blood, 5.3);
    line(c, route, mix(C.paper, C.selfish, 0.25), 3.8);
  });

  function pinna(c: Pen, temperature: number, phase: number, extra: number) {
    c.drawImage(ear, -43, -199, 86, 210);
    c.globalAlpha = Math.max(0, (temperature - 21) / 48);
    fill(c, skin, C.proton);
    c.globalAlpha = 1;
    c.drawImage(vessels, -43, -199, 86, 210);
    for (let j = 0; j < 12; j++) {
      if (j % 2 && !extra) continue;
      const d = (phase + 27.5 * j) % 330, i = Math.floor(d);
      const p = points[i], q = points[i + 1];
      c.globalAlpha = j % 2 ? extra : 1;
      dot(c, p.x + (q.x - p.x) * (d - i), p.y + (q.y - p.y) * (d - i), 1.95, blood);
    }
  }
  return { face, pinna, blood };
}
