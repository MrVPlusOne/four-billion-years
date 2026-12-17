import { animate, C, easeInOut, label, mix, readout, reducedMotion, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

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
  const reconstruction = tr("复原图", "Reconstruction");
  const alt = tr("复原图。黑暗里，一株烟草的叶片发着微弱的黄绿色光，隐约看得出叶脉。", "Reconstruction. The tobacco leaves glow faintly yellow-green against the dark, just enough to see the veins.");
  const host = document.createElement("div");
  el.prepend(host);
  // The short, tapering secondary veins follow the midrib rather than a
  // repeating texture. A single clipped plate is reused at different angles.
  const veins: string[] = [];
  const stipple: string[] = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 49; i++) {
      const x = 19 + i * 2.97, y = -6 * Math.sin(x / 55);
      const length = Math.sin(Math.PI * x / 183) * (25 + 11 * Math.sin(i * 2.7));
      veins.push(`M${x} ${y} q${length * 0.54} ${side * 3} ${length * 0.87} ${side * length}`);
      for (let j = 0; j < 4; j++) {
        const v = Math.abs(Math.sin(i * 31 + j * j * 4.7)) * 35;
        stipple.push(`M${x + j} ${y + v * side}l1 -.45`);
      }
    }
  }
  const s = stage(host, 310 / 480, 550, paint);
  s.canvas.setAttribute("aria-label", alt);
  // Render the entire specimen once. Only the exposure changes, so even the
  // soft fringe around the leaf edges costs one image copy on a moving frame.
  const specimen = document.createElement("canvas");
  const scale = s.w < 480 ? 2 : 3;
  specimen.width = 480 * scale; specimen.height = 310 * scale;
  const pen = specimen.getContext("2d")!;
  pen.scale(scale, scale); pen.lineCap = pen.lineJoin = "round";
  const blade = new Path2D("M0 0 C22 -5 22 -21 41 -26 C56 -32 67 -42 84 -38 C105 -41 117 -28 132 -25 C149 -19 160 -6 182 3 C157 1 151 15 134 16 C119 22 99 32 80 27 C68 29 51 22 42 17 Q25 10 19 4Z");
  const veinsPath = new Path2D(veins.join(""));
  const flecks = new Path2D(stipple.join(""));
  const cross = new Path2D("M37 -12L37 -20M44 -19L56 -21M59 -11L64 -25M69 -21L84 -26M78 -11L92 -14M91 -23L93 -33M108 -13L122 -14M113 -18L113 -27M132 -10L140 -10M46 7L50 17M52 14L67 16M65 5L77 7M75 15L75 23M90 4L102 6M99 14L99 22M116 4L129 6M139 0L150 -6");
  const midrib = new Path2D("M0 0 Q41 -5 93 -6 Q126 -6 178 3");
  const branches = new Path2D("M25 -3 Q40 -7 53 -30 M46 -4 Q65 -11 80 -36 M68 -5 Q93 -15 103 -35 M94 -6 Q114 -13 126 -26 M120 -4 Q136 -8 145 -17 M34 -3 Q44 10 59 21 M56 -5 Q73 15 86 25 M79 -6 Q97 13 110 22 M105 -6 Q125 8 133 15 M131 -3 L152 8");
  const wash = pen.createLinearGradient(0, -39, 5, 30);
  for (const [where, gain] of [[0, 0.4], [0.28, 1], [0.47, 1.46], [0.53, 0.84], [0.8, 0.55]]) {
    wash.addColorStop(where, glow(gain));
  }
  wash.addColorStop(1, mix(C.ink, C.ok, 0.2));
  function stroke(path: Path2D, colour: string, width: number, opacity: number) {
    pen.strokeStyle = colour; pen.lineWidth = width;
    pen.globalAlpha = opacity; pen.stroke(path);
  }
  function leaf(x: number, y: number, rotation: number, sx: number, sy: number, strength: number) {
    pen.save(); pen.translate(x, y); pen.rotate(rotation * Math.PI / 180); pen.scale(sx, sy);
    pen.fillStyle = wash; pen.globalAlpha = strength; pen.fill(blade);
    stroke(blade, glow(1.85), 0.8, strength);
    pen.save(); pen.clip(blade);
    stroke(veinsPath, glow(0.38), 0.9, strength * 0.62);
    pen.translate(0.9, 0);
    stroke(veinsPath, glow(2.13), 0.5, strength * 0.68);
    stroke(flecks, glow(2.25), 0.6, strength * 0.55);
    pen.restore();
    stroke(cross, glow(1.82), 0.65, strength * 0.78);
    stroke(midrib, glow(2.2), 2, strength);
    stroke(branches, glow(2.2), 1.1, strength);
    pen.restore();
  }
  leaf(238, 209, 27, .83, .95, .46);
  leaf(244, 172, 9, -.91, .88, .53);
  leaf(249, 134, -48, .78, .61, .55);
  leaf(246, 119, 62, -.61, .55, .58);
  const stem = pen.createLinearGradient(0, 74, 0, 295);
  stem.addColorStop(0, glow(1.95)); stem.addColorStop(0.72, glow(1.32)); stem.addColorStop(1, "transparent");
  pen.strokeStyle = stem; pen.lineWidth = 8;
  pen.stroke(new Path2D("M239 295 C225 230 250 181 248 132 Q245 90 232 74"));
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
  pen.globalAlpha = 0.74; pen.filter = `blur(${5 * scale}px)`;
  pen.drawImage(specimen, 0, 0, 480, 310); pen.restore();
  const corners = new Path2D("M18 38V18H38M442 18H462V38M462 272V292H442");
  const pale = mix(C.paper, C.ok, 0.16);
  const darkroom = s.ctx.createRadialGradient(240, 155, 10, 240, 155, 232);
  darkroom.addColorStop(0, mix(C.ink, C.ok, 0.22)); darkroom.addColorStop(1, C.ink);
  const still = reducedMotion();
  let from = 1, to = 1, t = 1, exposure = 1;
  segmented(row(host), tr("相机", "Camera"), [
    { label: tr("短曝光", "Short exposure"), value: false },
    { label: tr("长曝光", "Long exposure"), value: true },
  ], true, long => {
    from = exposure;
    to = long ? 1 : 0.16;
    t = still ? 1 : 0;
    paint(); describe(long);
  });
  const out = readout(host);
  function describe(long: boolean) {
    out.textContent = long
      ? tr("光积得够久，连叶脉都能看清了。", "Given time to collect light, the camera picks out even the veins.")
      : tr("同一株烟草，短时间里相机只收集到一点光。", "A short exposure collects very little light from the same plant.");
  }
  function paint() {
    exposure = from + (to - from) * easeInOut(t);
    const { ctx, w, h } = s;
    ctx.save(); ctx.scale(w / 480, h / 310);
    ctx.fillStyle = darkroom; ctx.fillRect(0, 0, 480, 310);
    ctx.globalAlpha = exposure; ctx.drawImage(specimen, 0, 0, 480, 310);
    ctx.globalAlpha = 0.65; ctx.lineWidth = 1.5; ctx.strokeStyle = pale; ctx.stroke(corners);
    ctx.restore();
    label(ctx, `1986 · ${reconstruction}`, 13, h - 17, { size: 13, color: pale, halo: false });
  }
  describe(true); paint();
  animate(host, dt => {
    if (t === 1) return;
    t = Math.min(1, t + dt / (to > from ? 1.35 : 0.35));
    paint();
  });
}
