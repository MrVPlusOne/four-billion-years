// Regenerate the cover and episode plates with node tools/plates.mjs.
// All marks are drawn here, once. Reading the course only decodes a small WebP.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const browser = await chromium.launch();
const page = await browser.newPage();
mkdirSync("src/plates", { recursive: true });
const names = [
  "paper",
  "jellyfish",
  "jellyfish-streamers",
  "jellyfish-narrow",
  "iris",
  "pollen",
  "blood",
  "dna",
  "fold",
  "spawn",
  "mitochondrion",
  "peas",
  "embryo",
  "dragonfly",
  "neuron",
  "mitosis",
  "rna",
  "fern",
];
for (const name of names) {
  const data = await page.evaluate(engrave, name);
  const image = Buffer.from(data.split(",")[1], "base64");
  console.log(name, image.length);
  writeFileSync("src/plates/" + name + ".webp", image);
}
await browser.close();

function engrave(name) {
  const cover = name.startsWith("jellyfish"),
    narrow = name.endsWith("narrow");
  const canvas = document.createElement("canvas");
  const width = cover ? 1280 : 500,
    height = cover ? 660 : 280;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  const { PI, cos, sin, sqrt, abs, max, min } = Math;
  const TAU = PI * 2;
  let seed = 1239;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const wiggle = () => rand() * 2 - 1;
  const between = (a, b) => a + rand() * (b - a);
  const mix = (x, y, t) => x + (y - x) * t;
  if (name === "paper") {
    canvas.width = canvas.height = 164;
    const grain = ctx.createImageData(164, 164);
    for (let i = 0; i < grain.data.length; i += 4) {
      const v = rand() * 255;
      grain.data.set([v, v, v, 255], i);
    }
    ctx.putImageData(grain, 0, 0);
    return canvas.toDataURL("image/webp", 0.65);
  }
  function line(p, n, c, w = 1, a = 1, from = 0, to = 1) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = p(mix(from, to, i / n));
      ctx.lineTo(x, y);
    }
    ctx.globalAlpha = max(0, min(1, a));
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function dot(x, y, r, c, a = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = c;
    ctx.globalAlpha = max(0, min(1, a));
    ctx.fill();
  }
  function fill(p, n, c, a = 1) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = p(i / n);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.globalAlpha = max(0, min(1, a));
    ctx.fillStyle = c;
    ctx.fill();
  }
  const rust = "#b83c15",
    cinn = "#df5522",
    navy = "#1a3c44",
    sea = "#165764",
    ochre = "#c78436",
    bone = "#fff5d9",
    paperInk = "#673728";
  function medusa() {
    ctx.translate(narrow ? 858 : 923, narrow ? 246 : 224);
    ctx.rotate(narrow ? 0.49 : 0.21);
    ctx.scale(1.065, 1.065);
    const F = (a, t) => {
      const u = t * 1.58,
        q = sin(u),
        edge = cos(24 * a + 0.3);
      const R = 212 * q * (1 + 0.026 * cos(8 * a) * q * q + 0.035 * edge * t ** 13 + 0.003 * sin(a * 4 + 27 * t));
      return [R * cos(a), -155 * cos(u) + 40 * sin(a) * q + q ** 7 * (13 + 6.1 * edge) + 1.4 * q ** 4 * sin(9 * a + t * 12)];
    };
    // Back rim
    fill((t) => F(t * TAU, 1), 480, "#d5b99a");
    for (let j = 0; j < 13; j++) {
      let a = (PI * j) / 12;
      line((t) => F(a + t * 0.26, 1), 35, navy, 1.4, 0.98);
    }
    // Long, tapered fishing filaments.
    function tentacle(i, front) {
      const a = ((i + rand() * 0.3) * TAU) / 32;
      const [x0, y0] = F(a, 1);
      const b = rand() * TAU;
      const r = rand(),
        swing = between(10, 44),
        small = rand() * 0.7;
      const C = rand() > 0.62 ? sea : rand() > 0.35 ? rust : ochre;
      const stop = rand() > 0.65 ? 1 : between(0.43, 0.93),
        l = rand() * 95;
      const path = (t) => {
        const g = t * stop;
        const x = x0 * (1 - g * 0.66) - 1070 * g ** 1.88 + swing * 0.67 * (sin(g * 17 + b) - sin(b)) + g * 26 * cos(g * 23 + b);
        const y =
          mix(y0, 334 + l, 1 - (1 - g) ** 3.2) +
          g * 187 * g +
          (swing + 4) * sin(PI * 1.25 * g) * sin(g * 15 + b) +
          8 * g * sin(38 * g + b) +
          r * g * 14;
        return [x, y];
      };
      for (let j = 0; j < 6; j++) line(path, 52, C, ((1 - j / 6) * 1.15 + 0.13) * (1 + small), front ? 0.85 : 0.48, j / 6, (j + 1) / 6);
      if (i % 3 === 0)
        for (let j = 0; j < 165; j++) {
          const t = j / 166;
          const [x, y] = path(t);
          dot(x, y, (1 - t) * 1.4 + 0.18, C, 0.56);
        }
    }
    for (let i = 0; i < 32; i++) if (i % 5 !== 1) tentacle(i, false);
    // Four folded oral arms, with a frill around each edge.
    function ribbon(off, color, base, width, len, phase) {
      const path = (t, u) => {
        let p = t * len,
          g = p * 0.058 + phase + sin(p * 0.031 + phase) * 0.62,
          k = p * 0.02 + phase;
        const x =
          off * (1 + 0.64 * sin(t * 2)) -
          0.00139 * p * p +
          29 * sin(p * 0.026 + phase) +
          32 * sin(p * 0.014 + phase) +
          sin(p * 0.044 + phase) * 5;
        const y = 7 + p * (1 - 0.00048 * p) + 13 * cos(p * 0.019 + phase) * sin(t * 8) + 6 * sin(p * 0.043 + phase) + 7 * cos(p * 0.025);
        let edge = u * (0.75 + 0.25 * cos(p * 0.076 + u)) * (0.63 + 0.37 * sin(t * PI)) * (1 - t ** 1.7) * width;
        edge *= 1 + 0.17 * cos(g * 3 + u * 2) + 0.09 * sin(g * 7 + u * 3) + 0.05 * sin(g * 11);
        return [x + edge * (0.81 * cos(g) + 0.55) + 4 * sin(k + u * 2.4), y + edge * (0.84 * sin(g) - 0.24) + 5 * cos(k + u * 0.4)];
      };
      for (let j = 0; j < 12; j++) {
        let t0 = j / 12,
          t1 = (j + 1) / 12;
        let stripe = (q) => (q < 0.5 ? path(mix(t0, t1, 2 * q), 1) : path(mix(t0, t1, 2 * q - 1), -1));
        fill(stripe, 128, base, 0.92);
        for (let k = 0; k < 78; k++) {
          let t = mix(t0, t1, k / 78);
          let h = 0.36 + 0.31 * sin(t * len * 0.058 + phase) + 0.13 * wiggle();
          line((u) => path(t, u), 12, color, between(0.23, 0.68), 0.1 + h * 0.6, -1, 1);
          line((u) => path(t, u), 6, color, between(0.35, 1), 0.27 + h * 0.6, 0.63 + wiggle() * 0.22, 1);
          if (k % 3 === 0) line((u) => path(t, u), 8, bone, 0.44, 0.75, -1, 0.78);
        }
        for (let k = -7; k <= 7; k++) {
          let u = k / 7;
          line((t) => path(t, u), 68, abs(k) === 6 ? bone : color, abs(k) === 7 ? 0.96 : 0.46, abs(k) === 7 ? 0.88 : 0.34, t0, t1);
        }
        line((t) => path(t, 0.82), 80, bone, 0.85, 0.86, t0, t1);
      }
    }
    ribbon(55, sea, "#d3ddd1", 39, 388, 3);
    ribbon(-63, navy, "#d1dcd3", 41, 395, 1.3);
    ribbon(21, rust, "#ffe1b8", 35, 475, 2.2);
    ribbon(-12, sea, "#cee1d9", 44, 529, 4.55);
    for (let i = 1; i < 32; i += 5) tentacle(i, true);
    // Underside of the bell.
    for (let i = 0; i < 390; i++) {
      let a = (PI * i) / 390;
      const p = (t) => F(a, t);
      line(p, 16, navy, between(0.31, 1.4), 0.48, 0.8, 1);
      const [x, y] = F(a, 1);
      line(
        (t) => [x + 1.9 * sin(t * 7 + a * 13) + t * 7 * cos(a), y + 12 * t + 2 * t * sin(a * 36)],
        9,
        i % 6 === 0 ? rust : navy,
        0.7,
        0.85,
      );
    }
    // On wide screens the bell and trailing filaments need different
    // resolutions to keep their fine strokes. The phone uses a single plate.
    if (name === "jellyfish-streamers") return;
    if (!narrow) {
      ctx.save();
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    // Bell, engraved from pole to scalloped margin.
    const dome = (q) => (q < 0.25 ? F(PI, 1 - 4 * q) : q < 0.5 ? F(0, 4 * q - 1) : F(2 * PI * (q - 0.5), 1));
    fill(dome, 720, "#ffedd0");
    for (let i = 0; i < 1080; i++) {
      let a = (PI * i) / 1080,
        h = ((a / TAU) * 16) % 1,
        angl = cos(a);
      let d = abs(0.5 - h) * 2;

      let min = 0.055 + 0.23 * d ** 1.7,
        max = 0.98 - 0.46 * d ** 1.3;
      let p = (t) => F(a + 0.008 * sin(12 * t + 4 * a) + 0.014 * sin(t * 6 + 2 * a), t);
      let ink = abs(angl) > 0.91 ? navy : rust;
      line(p, 42, cinn, between(0.3, 0.62), 0.15 + 0.18 * abs(angl), 0.03, 1);
      if (d < 0.86) {
        line(p, 46, rust, between(0.7, 1.6), 0.47 + 0.28 * rand(), min + wiggle() * 0.013, max + wiggle() * 0.036);
        line(p, 46, cinn, between(0.53, 1.25), 0.71, 0.23 + d * 0.24, 0.86 - d * 0.15);
      }
      if (d > 0.91 || d < 0.05) line(p, 42, d < 0.05 ? bone : ink, 0.65, 0.71, 0.09, 1);
      if (rand() < 0.55) line(p, 16, ink, rand() * 0.67, 0.84, 0.72 + rand() * 0.21, 1);
      if (rand() < 0.18) line(p, 27, bone, 0.74, 0.78, 0.03, 0.5 + rand() * 0.28);
      if (rand() < 0.34) line(p, 13, navy, 0.65, 0.62, 0.91 + rand() * 0.07, 1);
    }
    for (let j = 0; j < 160; j++) {
      let t = j / 160;
      if (j % 4 === 0 || t > 0.78 || t < 0.2) line((q) => F(q, t), 240, j % 6 == 0 ? bone : rust, 0.45, 0.37, 0, PI);
    }
    for (let i = 0; i < 6800; i++) {
      let a = rand() * PI,
        t = sqrt(rand()),
        [x, y] = F(a, t);
      dot(x, y, between(0.16, 1.15), rand() > 0.53 ? bone : rust, rand() * 0.74);
    }
    for (let j = 0; j <= 24; j++) {
      let a = (PI * j) / 24;
      line((t) => F(a + 0.009 * sin(t * 7) * sin(5 * a), t), 90, j % 3 === 0 ? rust : bone, j % 3 === 0 ? 1.45 : 0.82, 0.8, 0.04, 0.99);
    }
    for (let j = 0; j < 470; j++) {
      let a = (PI * j) / 470;
      let [x, y] = F(a, 1);
      dot(x, y, 2.8 + rand(), navy, 0.78);
      dot(x - 0.5, y - 0.5, 1.63, bone, 0.98);
      dot(x, y, 0.75, cinn, 0.91);
    }
    line(dome, 620, paperInk, 1.15);
    for (let i = 0; i < 2; i++) line((a) => F(a, 0.968 - i * 0.015), 340, i ? navy : bone, i ? 0.79 : 1.6, 0.95, 0, PI);
  }
  function dna() {
    ctx.translate(-104, 45);
    ctx.rotate(-0.29);
    const scale = 0.91;
    ctx.scale(scale, scale);
    const P = (t, k, d = 0) => {
      const a = t * TAU + (k ? 2.76 : 0);
      let r = 72 + 5 * sin(t * 2.7) + d;
      return [192 * t, r * cos(a) + 26 * sin(3.6 * t - 0.8), -sin(a)];
    };
    const ink = navy;
    for (let i = 0; i < 1500; i++) {
      let t = between(-1.4, 3),
        k = rand() > 0.5;
      const [x, y] = P(t, k, wiggle() * 135);
      dot(x + 30 * wiggle(), y + 45 * wiggle(), 0.15 + rand() ** 3 * 1.49, rand() > 0.4 ? sea : rust, rand() * 0.74);
    }
    let steps = [];
    for (let i = -12; i < 34; i++) {
      let t = i / 10.5,
        a = P(t, 0),
        b = P(t, 1);
      steps.push({
        z: 0,
        draw: () => {
          let path = (q) => [mix(a[0], b[0], q), mix(a[1], b[1], q)];
          line(path, 3, navy, 3.5, 0.68);
          for (let j = 0; j <= 12; j++) dot(...path(j / 12), j === 0 || j === 12 ? 2.5 : 1.83, j < 6 ? rust : sea, 0.8);
        },
      });
    }
    for (let j = 0; j <= 1; j++)
      for (let i = -90; i < 252; i++) {
        let t = i / 84,
          [x, y, z] = P(t, j),
          r = 6 + z * 1.6;
        let col = j ? sea : cinn;
        let top = j ? "#adc2ae" : "#ffdbac";
        steps.push({
          z,
          draw: () => {
            dot(x, y, r + 1, bone);
            dot(x, y, r, col, 0.72 + 0.24 * z);
            for (let l = 0; l < 34; l++) {
              let a = rand() * TAU,
                rr = r * sqrt(rand()),
                u = rr * cos(a),
                v = rr * sin(a);
              dot(x + u, y + v, rand() * 1.09 + 0.18, rand() > 0.43 + v * 0.07 ? top : ink, 0.28 + rand() * 0.51);
            }
            if (i % 8 === 0) {
              dot(x, y, r + 1, bone);
              dot(x, y, r - 0.1, col);
              dot(x - 1.4, y - 1.7, r * 0.58, top, 0.58);
              dot(x - 2.4, y - 2.1, r * 0.25, bone, 0.89);
            }
          },
        });
      }
    steps.sort((a, b) => a.z - b.z).forEach((it) => it.draw());
  }
  const cool = "#c5dbcf",
    warm = "#f0bf8d",
    pale = "#fff9e7",
    green = "#426752",
    lime = "#d3d899";
  const polar = (a, r) => [r * cos(a), r * sin(a)];
  function place(x, y, angle, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  // Letterpress outlines with contour hatching and stipple in the shadows.
  function outline(p, color, base, w = 1) {
    fill(p, 128, base);
    line(p, 128, color, w);
  }
  function sphere(r, color, base) {
    dot(0, 0, r, base);
    const n = Math.ceil(r * 1.25);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      line((a) => polar(a, r * (1 - k * k * 0.93)), 86, color, 0.58, 0.58 * (1 - k ** 1.5), -0.98 + k * 1.4, 2.6 - k * 1.4);
    }
    for (let i = 0; i < r * r * 0.43; i++) {
      const [x, y] = polar(rand() * TAU, r * sqrt(rand()));
      dot(x, y, rand() * 0.8, color, 0.15 + (0.46 * (x + y)) / r);
    }
    line((t) => polar(TAU * t, r), 160, color, 1.3);
  }
  function iris() {
    dot(0, 0, 123, cool);
    for (let i = 0; i < 2900; i++) {
      const a = TAU * rand(),
        p = rand() * 6,
        ridge = 59 + 4 * sin(a * 9) + 3 * sin(a * 25) + wiggle() * 6;
      const curve = (t) =>
        polar(a + 0.025 * sin(11 * t + a * 22) + 0.014 * sin(a * 88 + t * 12) + 0.008 * sin(24 * t + p), mix(37, 122, t));
      line(curve, 36, [sea, navy, bone, navy][i % 4], between(0.4, 1.2), rand() * 0.76, 0.1 + rand() * 0.26, 1 - rand() * 0.1);
      line(curve, 14, [rust, ochre, bone, cinn][i % 4], 0.9, 0.86, 0, (ridge - 37) / 85);
      line(curve, 9, navy, 0.87, 0.78, 0.84 + rand() * 0.14, 1);
      const [x, y] = curve(rand());
      dot(x, y, rand() * 0.78, i % 3 ? bone : navy, 0.8);
    }
    for (let i = 0; i < 90; i++) {
      const a = rand() * TAU,
        r = between(85, 123);
      line((t) => polar(t, r + 0.8 * sin(25 * t)), 28, navy, 0.64, 0.67, a, a + rand() * 0.35);
    }
    dot(0, 0, 38, navy);
    dot(0, 0, 35, "#152328");
    line((t) => polar(t * TAU, 123), 180, navy, 1.7);
  }
  function pollen() {
    function grain() {
      sphere(86, rust, "#ffd588");
      // A Fibonacci spiral distributes the spines across a sphere.
      for (let i = 0; i < 400; i++) {
        const a = i * 2.399963,
          z = i / 400,
          r = sqrt(1 - z * z);
        const [x, y] = polar(a, 86 * r);
        place(x, y, a, 1, () => {
          const h = 21 * r + 1;
          dot(0, 0, 5.7, rust, 0.82);
          dot(0, 0, 4.4, warm);
          for (let k = -7; k <= 7; k++) line((t) => [h * t, k * 0.96 * (1 - t) ** 2], 12, k > 0 ? rust : ochre, 0.89, 0.82);
          line((t) => [h * t, -3 * (1 - t) ** 2], 12, bone, 1);
          dot(h, 0, 1.2, rust);
        });
      }
    }
    place(-128, 48, 0.2, 0.38, grain);
    place(140, -50, 0.7, 0.51, grain);
    place(-5, -6, -0.2, 1.05, grain);
  }
  function blood() {
    for (const [x, y, r, k, s] of [
      [-134, -60, -0.52, 0.56, 0.73],
      [129, 44, -0.86, 0.85, 0.77],
      [-97, 65, 0.3, 0.78, 0.38],
      [112, -76, 0.16, 0.5, 0.48],
      [-16, -20, -0.41, 1, 0.8],
    ]) {
      place(x, y, r, k, () => {
        ctx.scale(1, s);
        for (let i = 0; i < 150; i++) {
          const t = i / 150;
          const rel = abs(t - 0.45);
          dot(0, 13 * (1 - t), 86 * (1 - t), i < 13 ? rust : cinn);
          dot(0, 13 * (1 - t), 86 * (1 - t), pale, max(0.04, 0.68 - rel * 1.44));
        }
        for (let i = 0; i < 370; i++) {
          let a = (i * TAU) / 370;
          line(
            (t) => [t * 86 * cos(a), t * 86 * sin(a) + 9 * t + 7 * sin(t * TAU)],
            20,
            i % 4 ? rust : bone,
            0.72,
            0.22 + 0.18 * cos(a - 1),
            0.19,
            1,
          );
        }
        for (let i = 0; i < 110; i++) {
          let v = i / 110;
          line((a) => [86 * v * cos(a), 86 * v * sin(a) + 12 * v], 80, rust, 0.57, 0.3 + 0.33 * v, -0.5 + v * 0.3, 2.8);
        }
      });
    }
  }
  function fold() {
    // A continuous ribbon winds into helices and flexible loops.
    function pos(t, u) {
      const a = t * TAU,
        turns = 15 * a,
        r = 70 + 32 * cos(3 * a) + 12 * sin(6 * a);
      const bend = 16 * cos(turns) + u * 12 * sin(turns);
      return [1.44 * (r + bend) * cos(a) + 19 * sin(2 * a), (0.91 * r + bend) * sin(a) + 16 * sin(turns) + 7 * u * cos(turns)];
    }
    for (let i = 0; i < 1800; i++) {
      const t = i / 1800,
        c = sin(6 * PI * t) > 0 ? sea : rust;
      line((u) => pos(t, u), 6, c, 1.9, 0.79, -1, 1);
      if (i % 2 === 0) line((u) => pos(t, u), 4, bone, 0.56, 0.84, -0.9, 0.9);
      for (const u of [-1, 1]) line((s) => pos(s, u), 2, navy, 1, 0.73, t, t + 0.0007);
    }
  }
  function spawn() {
    for (const [x, y, r] of [
      [-101, 30, 69],
      [-42, -48, 67],
      [65, -53, 72],
      [119, 23, 68],
      [14, 45, 85],
    ]) {
      place(x, y, x / 200, 1, () => {
        sphere(r, sea, "#e4eddb");
        for (let i = 0; i < 7; i++) line((t) => polar(t * TAU, r * (0.59 + 0.045 * i)), 96, sea, 0.52, 0.36);
        place(-5, -4, 0.44, 0.55, () => {
          sphere(r, navy, "#ad8151");
          fill((t) => polar(PI + t * PI, r), 80, navy, 0.9);
        });
      });
    }
  }
  function mitochondrion() {
    ctx.rotate(-0.29);
    const edge = (a) => [187 * cos(a), sin(a) * (72 + 14 * sin(3 * a)) + 17 * cos(2 * a)];
    const shell = (t) => edge(t * TAU);
    outline(shell, rust, warm, 2.2);
    for (let i = 0; i < 410; i++) {
      let t = i / 410;
      line((u) => edge(t * TAU).map((x) => x * u), 2, rust, 1, 0.78, 0.91, 1);
    }
    line(shell, 160, bone, 2);
    const inner = (t) => {
      const a = t * TAU;
      let f = sin(32 * a + 0.6 * cos(4 * a));
      const [x, y] = edge(a);
      return [x * 0.91, y * 0.86 - 48 * sin(a) * abs(sin(a)) * max(0, f) ** 0.36];
    };
    fill(inner, 1400, "#fbe8b8");
    line(inner, 1400, rust, 6);
    line(inner, 1400, bone, 2.7);
    for (let i = 0; i < 2400; i++) {
      let a = rand() * TAU,
        [x, y] = edge(a),
        t = rand() ** 0.5 * 0.86;
      dot(x * t, y * t, rand() * 1.2, rust, 0.4);
    }
  }
  function peas() {
    ctx.rotate(-0.31);
    const pod = (t) => [192 * cos(t * TAU), 51 * sin(t * TAU) + 35 * sin(t * TAU) ** 2];
    outline(pod, green, lime, 1.6);
    for (let i = 0; i < 60; i++) {
      const k = i / 60;
      line((t) => [192 * t, (1 - t * t) * (89 * k - 12)], 100, green, 0.6, 0.65, -1, 1);
    }
    for (let i = -2; i <= 2; i++) {
      const x = 64 * i;
      place(x, 12 - 4 * i * i, 0, i === 2 ? 0.83 : 1, () => sphere(32, green, "#bdcd72"));
    }
    const fold = (t) => [193 * t, (1 - t * t) * 62 - 5 * sin(t * 17)];
    for (let i = 0; i < 29; i++)
      line(
        (t) => {
          const [x, y] = fold(t);
          return [x, y - i * (1 - t * t)];
        },
        104,
        i % 3 ? green : lime,
        1.6,
        0.91,
        -1,
        1,
      );
    for (let i = 0; i < 8; i++) line((t) => [184 + 43 * t + 10 * sin(8 * t), 2 + i - 41 * t + 14 * sin(6 * t)], 78, green, 1, 0.87);
  }
  function embryo() {
    sphere(121, ochre, "#f2e7cd");
    const cells = [[0, 0, 55], ...Array.from({ length: 7 }, (_, j) => [...polar((TAU * j) / 7, 75), 37 + wiggle() * 3])];
    for (const [x, y, r] of cells)
      place(x, y, 0.26, 1, () => {
        sphere(r, rust, "#f6c488");
        place(-0.15 * r, -0.09 * r, 0, 0.35, () => sphere(r, sea, cool));
      });
  }
  function dragonfly() {
    ctx.rotate(-0.23);
    function wing(hind) {
      const profile = (t, s) => [
        t * 164 - 9 + 5 * sin(t * PI),
        s * sin(PI * t) ** 0.58 * (hind ? 22 : 15) * (1.3 - 0.54 * t) + 8 * sin(PI * t),
      ];
      const shell = (t) => profile(t < 0.5 ? t * 2 : 2 - 2 * t, t < 0.5 ? -1 : 1);
      outline(shell, sea, "#e2e9dc");
      for (let j = -4; j <= 4; j++) line((t) => profile(t, j * 0.24), 52, navy, 0.55, 0.8);
      for (let j = 1; j < 38; j++)
        for (let k = -4; k < 4; k++) {
          const t = (j + 0.36 * wiggle()) / 38;
          line((u) => profile(t + 0.02 * u, (k + u) / 4), 3, navy, 0.41, 0.77);
        }
      line((t) => profile(t, -0.94), 11, rust, 3, 0.84, 0.76, 0.86);
    }
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      place(2, -38, -0.32, 1, () => wing(false));
      place(0, -28, 0.27, 1, () => wing(true));
      ctx.restore();
    }
    // Three pairs of jointed legs, folded beside the thorax.
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const leg = [
          [side * 10, -49 + j * 10],
          [side * (22 + j * 3), -48 + 18 * j],
          [side * (17 + 5 * j), -64 + 24 * j],
          [side * (12 + j * 6), -68 + 27 * j],
        ];
        for (let i = 0; i < 3; i++) line((t) => leg[i].map((x, k) => mix(x, leg[i + 1][k], t)), 2, navy, 1.7 - 0.35 * i);
      }
    for (let i = 0; i < 10; i++) {
      place(0, -12 + 13 * i, 0, 0.98 - 0.033 * i, () => {
        ctx.scale(0.58, 1.31);
        sphere(10, i % 3 ? navy : rust, i % 3 ? sea : warm);
      });
    }
    place(0, -39, 0, 1, () => {
      ctx.scale(0.66, 1);
      sphere(24, navy, sea);
    });
    for (const x of [-8, 8]) place(x, -68, 0, 1, () => sphere(11, rust, ochre));
  }
  function neuron() {
    const branch = (x, y, a, length, depth) => {
      let phase = rand() * TAU;
      const path = (t) => [x + length * t * cos(a) + 4 * sin(t * 6 + phase) * t, y + length * t * sin(a) + 5 * sin(t * 6) * t];
      line(path, 20, depth > 3 ? navy : sea, 0.45 + depth ** 2 * 0.21, 0.9);
      if (depth === 0) return dot(...path(1), 1.1, rust);
      for (const sign of [-1, 1]) branch(...path(1), a + sign * between(0.16, 0.78), length * between(0.56, 0.85), depth - 1);
    };
    ctx.translate(-61, 0);
    ctx.scale(0.91, 0.91);
    for (let i = 0; i < 7; i++) branch(0, 0, 0.81 + i * 0.77, between(29, 50), 5);
    const axon = (t) => [t * 244, 17 * sin(t * 10) + 15 * sin(t * 5)];
    line(axon, 123, navy, 5);
    for (let i = 1; i < 7; i++) {
      line(axon, 20, sea, 13, 0.96, i / 7 - 0.034, i / 7 + 0.071);
      line(axon, 20, cool, 6, 0.76, i / 7 - 0.033, i / 7 + 0.071);
    }
    for (const a of [-1, -0.3, 0.8]) branch(...axon(1), a, 22, 3);
    sphere(31, sea, cool);
    place(-6, -4, 0, 1, () => sphere(15, rust, warm));
  }
  function mitosis() {
    ctx.rotate(-0.26);
    const rim = (t) => [171 * cos(t * TAU), 94 * sin(t * TAU)];
    outline(rim, sea, "#e4eddd", 2);
    for (let j = 0; j < 180; j++) {
      const bend = wiggle() * 88;
      line((t) => [133 * t, (1 - t * t) * bend], 62, sea, 0.61, 0.62, -1, 1);
    }
    for (let i = -2; i <= 2; i++)
      place(wiggle() * 14, i * 28, wiggle() * 0.51, 1, () => {
        for (const s of [-1, 1]) {
          const arm = (t) => [s * (1.3 + 11 * t * t), t * 12];
          line(arm, 18, rust, 6.5, 1, -1, 1);
          line(arm, 18, warm, 1.8, 0.95, -1, 1);
        }
      });
    for (const x of [-133, 133])
      place(x, 0, 0, 1, () => {
        for (let i = 0; i < 60; i++) line((t) => polar(i, t * between(16, 25)), 2, sea, 1, 0.67);
        sphere(8, rust, ochre);
      });
  }
  function rna() {
    ctx.rotate(-0.27);
    // Opposing bases in the paired stem line up. A single backbone turns
    // through the unpaired loop, leaving a short overhang at the other end.
    function pos(t) {
      if (t < 0) return [95 + 16 * t, -33 + 15 * sin(t * 0.43)];
      if (t <= 10) return [95 + 57 * sin((PI * t) / 10), -33 * cos((PI * t) / 10)];
      return [95 - 16 * (t - 10), 33 - 15 * sin((t - 10) * 0.43)];
    }
    for (let j = 0; j < 14; j++) {
      const p = pos(-j),
        q = pos(10 + j);
      const pair = (u) => [p[0], mix(p[1], q[1], u)];
      line(pair, 2, sea, 4);
      line(pair, 2, bone, 1);
    }
    line(pos, 200, navy, 3, 1, -15, 28);
    for (let k = -15; k <= 28; k++) place(...pos(k), 0, 1, () => sphere(7, k % 3 ? rust : sea, k % 3 ? warm : cool));
  }
  function fern() {
    const frond = (t) => [330 * t - 169, 92 - 183 * t - 41 * sin(PI * t)];
    line(frond, 100, green, 4);
    for (let i = 0; i < 22; i++)
      for (const s of [-1, 1]) {
        const t = 0.09 + i * 0.04,
          size = (1 - t * 0.95) * 0.95;
        place(...frond(t), s * (0.89 + 0.21 * sin(5 * t)) - 0.52 + 0.06 * wiggle(), size * (0.95 + 0.08 * wiggle()), () => {
          const pinna = (t) => [106 * t, -18 * t * t];
          line(pinna, 36, green, 2.3);
          for (let j = 0; j < 20; j++)
            for (const side of [-1, 1]) {
              place(...pinna(j / 20), side * 0.88 - j * 0.017, 1 - 0.035 * j, () => {
                const leaf = (a) => [12 * (1 + cos(TAU * a)), 3.7 * sin(TAU * a)];
                outline(leaf, green, j % 2 ? lime : cool, 0.8);
                line((t) => [23 * t, 0], 2, green, 1);
              });
            }
        });
      }
  }

  ctx.lineJoin = ctx.lineCap = "round";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(2, 2);
  if (cover) medusa();
  else {
    ctx.translate(width / 2, height / 2);
    const plates = { iris, pollen, blood, dna, fold, spawn, mitochondrion, peas, embryo, dragonfly, neuron, mitosis, rna, fern };
    plates[name]();
  }
  // Preserve fine strokes by downsampling only after the engraving is complete.
  const result = document.createElement("canvas");
  let scale = narrow ? 1.15 : cover ? 1.4 : 2;
  for (;;) {
    result.width = width * scale;
    result.height = height * scale;
    const g = result.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(canvas, 0, 0, result.width, result.height);
    for (const q of [0.9, 0.81, 0.72, 0.63, 0.54]) {
      const src = result.toDataURL("image/webp", q);
      if (src.length < 66000) return src;
    }
    scale *= 0.88;
  }
}
