import { bloom, brushRandom, dot, grain, line, type Pen } from "../../../sims/illustration";
import { mix, wash } from "../../kit";
import { tallGround, TH, TW } from "../tall";

export const soot = "#040c17", dusk = "#12283b", rust = "#b7441c", honey = "#ffb443", paper = "#fff8d5";

export function night(c: Pen) {
  c.lineCap = c.lineJoin = "round";
  c.drawImage(tallGround("night"), 0, 0, TW, TH);
  c.fillStyle = wash(soot, .87);
  c.fillRect(0, 0, TW, TH);
}

/** A wet spot with soft falloff under the broken edges of the washes. */
export function wet(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, opacity: number) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, wash(ink, opacity));
  g.addColorStop(.46, wash(ink, opacity * .49));
  g.addColorStop(1, wash(ink, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

export function ember(c: Pen, x: number, y: number, r: number) {
  wet(c, x, y, r * 2, r * 1.6, rust, .6);
  wet(c, x, y, r, r, "#f57823", .88);
  bloom(c, x, y, r * .45, r * .36, honey, .34, x);
  wet(c, x, y, r * .55, r * .55, paper, 1);
  wet(c, x, y, r * .24, r * .16, paper, 1);
}

/** Rim light. The widest passes stain the dark, the last leaves a hair of bare paper. */
export function gold(c: Pen, path: string, width: number) {
  const rim = new Path2D(path);
  for (let i = 22; i > 0; i--)
    line(c, rim, wash(mix(honey, rust, i / 22), .014 + .23 * (1 - i / 22) ** 5), width * (1 + i * i / 22));
  line(c, rim, honey, width * 1.35);
  line(c, rim, paper, width * .62);
}

export function sediment(c: Pen, seed: number) {
  const rand = brushRandom(seed);
  for (let i = 0; i < 1300; i++) {
    const x = TW * rand(), y = TH * rand(), r = rand() ** 5;
    dot(c, x, y, .22 + r * 1.15, wash(mix("#82ced2", paper, rand()), .035 + .32 * rand()));
  }
  grain(c, new Path2D("M0 0H540V960H0Z"), .12);
}
