// Small, reusable illustrations for the animated molecular views. Paint once
// at high resolution in a 100-unit square centred on the object, then move
// the same bitmap. Even a whole membrane needs no gradients on a live frame.
import { C, circle, mix } from "./lib";

type Context = CanvasRenderingContext2D;

export function sprite(size: number, paint: (ctx: Context) => void) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  const ctx = tile.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 100, size / 100);
  ctx.lineCap = ctx.lineJoin = "round";
  paint(ctx);
  return (dest: Context, x: number, y: number, w: number, h = w) => {
    dest.drawImage(tile, x - w / 2, y - h / 2, w, h);
  };
}

export function bead(ink: string) {
  return sprite(40, (ctx) => {
    const light = ctx.createRadialGradient(-16, -22, 1, -5, -6, 54);
    light.addColorStop(0, mix(ink, C.card, 0.56));
    light.addColorStop(0.58, ink);
    light.addColorStop(1, mix(ink, C.ink, 0.43));
    ctx.fillStyle = light;
    circle(ctx, 0, 0, 48);
    ctx.fill();
  });
}

/** Translucent double rim, so the interior can show either cargo or catalyst. */
export function vesicleRim() {
  return sprite(208, (ctx) => {
    const film = ctx.createRadialGradient(-9, -11, 1, 0, 0, 49);
    film.addColorStop(0, C.card + "57");
    film.addColorStop(0.7, C.membrane + "03");
    film.addColorStop(0.85, C.membrane + "2a");
    film.addColorStop(0.89, C.membrane + "b0");
    film.addColorStop(0.93, C.water);
    film.addColorStop(1, C.membrane);
    ctx.fillStyle = film;
    circle(ctx, 0, 0, 49);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.membrane;
    ctx.stroke();
    for (let i = 0; i < 62; i++) {
      ctx.rotate(Math.PI / 31);
      ctx.strokeStyle = C.membrane + "75";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -47);
      ctx.lineTo(0.5, -44);
      ctx.stroke();
    }
    ctx.strokeStyle = C.card;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 39, 3.58, 4.3);
    ctx.stroke();
  });
}

/** An irregular protein surface. Short ridges follow the folds of each lobe. */
export function protein(ink: string) {
  return sprite(148, (ctx) => {
    const shade = ctx.createLinearGradient(-25, -45, 26, 45);
    shade.addColorStop(0, mix(ink, C.card, 0.6));
    shade.addColorStop(0.45, ink);
    shade.addColorStop(1, mix(ink, C.ink, 0.45));
    const edge = mix(ink, C.ink, 0.38);
    const body = new Path2D("M-16-44Q-3-51 8-43Q31-45 34-28Q48-20 42-5Q52 13 39 23Q36 41 19 40Q4 51-9 43Q-26 48-33 33Q-48 29-43 10Q-51-6-39-17Q-41-33-24-35Z");
    ctx.fillStyle = shade;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.fill(body);
    ctx.stroke(body);
    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = C.ink + "54";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = -32; i < 48; i += 5) {
      ctx.moveTo(i, 54);
      ctx.quadraticCurveTo(i + 18, 36, i + 18, 12 + 8 * Math.cos(i * 0.12));
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = C.card + "8c";
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M-33-18Q-33-31-20-29Q-10-44 5-37M-37 5Q-31-7-19-6M5 14Q15 6 26 9"));
    ctx.strokeStyle = C.ink + "40";
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D("M-39-15Q-20-22-10-10M34-26Q17-26 17-15M-32 32Q-20 25-22 12M10 42Q16 29 34 26"));
  });
}
