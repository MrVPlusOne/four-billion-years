import { C, label, mix, stage } from "./lib";
import { tr } from "../i18n";
import { bloom, brushRandom, fill, grain, line } from "./illustration";

// A long-exposure impression. Vary the tilt, foreshortening and light across
// the rosette, with the brightest traces following the midribs.
export function mount(el: HTMLElement): void {
  // Illuminate the green blade with the course's light-energy colour. Higher
  // gains trace the bright veins. Keep a near-black plate behind the specimen.
  const glow = (gain: number) => {
    const channels = [1, 3, 5].map(i => {
      const leaf = parseInt(C.ok.slice(i, i + 2), 16);
      const light = parseInt(C.energy.slice(i, i + 2), 16);
      return Math.round((leaf * 0.7 + light * 0.3) * gain);
    });
    return `rgb(${channels.join(",")})`;
  };
  const reconstruction = tr("长曝光复原图", "Reconstruction");
  const alt = tr("复原图。黑暗里，一株烟草的叶片发着微弱的黄绿色光，隐约看得出叶脉。", "Reconstruction. The tobacco leaves glow faintly yellow-green against the dark, just enough to see the veins.");
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 310 / 480, 550, paint);
  s.canvas.setAttribute("aria-label", alt);
  // Keep the plate separate so the glow follows the silhouette of the plant.
  const specimen = document.createElement("canvas");
  const scale = s.w < 480 ? 2 : 3;
  specimen.width = 480 * scale; specimen.height = 310 * scale;
  const pen = specimen.getContext("2d")!;
  pen.scale(scale, scale); pen.lineCap = pen.lineJoin = "round";
  const blade = new Path2D("M0 0C18-5 24-21 40-25Q49-27 56-32C69-38 81-36 91-39Q112-37 121-31C142-25 158-5 182 3C159 4 148 16 129 18Q116 25 99 25C83 32 59 25 42 18Q26 12 14 4Z");
  const midrib = new Path2D("M0 0C49-6 103-11 181 3Q81-6 0 2Z");
  const light = glow(2.17), shadow = glow(0.32), hairline = glow(1.82);
  function leaf(x: number, y: number, rotation: number, sx: number, sy: number, strength: number) {
    const rng = brushRandom(x + y);
    pen.save(); pen.translate(x, y); pen.rotate(rotation * Math.PI / 180); pen.scale(sx, sy);
    pen.globalAlpha = strength;
    fill(pen, blade, glow(0.54));
    pen.save(); pen.clip(blade);
    bloom(pen, 78, -17, 76, 20, glow(1.27), 0.72, x);
    bloom(pen, 134, 0, 48, 16, glow(1.38), 0.77, y);
    bloom(pen, 63, 8, 46, 13, shadow, 0.73, x + 17);
    grain(pen, blade, 0.94);
    // The long exposure picks out branching veins against a much dimmer blade.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const a = 14 + i * 15.2 + 3 * rng() + side * 2;
        const base = -5 * Math.sin(a / 54);
        const X = (t: number) => a + 55 * t - 22 * t * t;
        const Y = (t: number) => base + side * (13 * t + 25 * t * t);
        const vein = new Path2D();
        vein.moveTo(a, base);
        vein.quadraticCurveTo(a + 27.5, base + side * 6.5, X(1), Y(1));
        line(pen, vein, shadow, 1.9);
        line(pen, vein, light, 1.04);
        for (let j = 1; j < 8; j++) {
          const t = (j + 0.56 * rng()) / 8, u = X(t), v = Y(t);
          const d = (1.4 + 4 * rng()) * side;
          line(pen, `M${u} ${v}q8 ${-d * 0.6} 16 ${d}`, hairline, 0.54);
          line(pen, `M${u+7} ${v}l4 ${-d}`, light, 0.4);
        }
      }
    }
    fill(pen, midrib, light);
    pen.restore();
    line(pen, blade, glow(1.92), 0.89);
    pen.restore();
  }
  leaf(238, 209, 27, .83, .95, .46);
  leaf(244, 172, 9, -.91, .88, .53);
  leaf(249, 134, -48, .78, .61, .55);
  leaf(246, 119, 62, -.61, .55, .58);
  fill(pen, "M235 293C224 231 256 155 231 73C268 143 230 227 243 293Z", glow(0.89));
  line(pen, "M239 287C227 227 250 181 248 132Q245 90 232 74", glow(1.76), 2.1);
  leaf(237, 224, -4, -1.06, 1.12, .82);
  leaf(243, 198, -6, 1.1, 1.08, .86);
  leaf(246, 174, 31, -.99, 1.15, .83);
  leaf(247, 149, -21, .91, 1.05, .93);
  leaf(248, 130, 16, -.65, .72, .89);
  leaf(245, 113, -64, .53, .44, .75);
  leaf(241, 103, 46, -.55, .6, .94);
  leaf(244, 117, -12, .45, .53, .95);
  leaf(240, 205, 67, .43, 1, .78);
  pen.save(); pen.globalCompositeOperation = "destination-over";
  pen.globalAlpha = 0.58; pen.filter = `blur(${6 * scale}px)`;
  pen.drawImage(specimen, 0, 0, 480, 310); pen.restore();
  const corners = new Path2D("M18 38V18H38M442 18H462V38M462 272V292H442");
  const pale = mix(C.paper, C.ok, 0.16);
  // Only the plant emits light. Keep the field behind the faint halo dark.
  pen.save(); pen.globalCompositeOperation = "destination-over";
  pen.fillStyle = C.ink; pen.fillRect(0, 0, 480, 310);
  pen.restore();
  function paint() {
    const { ctx, w, h } = s;
    ctx.save(); ctx.scale(w / 480, h / 310);
    ctx.drawImage(specimen, 0, 0, 480, 310);
    ctx.globalAlpha = 0.65; ctx.lineWidth = 1.5; ctx.strokeStyle = pale; ctx.stroke(corners);
    ctx.restore();
    label(ctx, `1986 · ${reconstruction}`, 13, h - 17, { size: 13, color: pale, halo: false });
  }
  paint();
}
