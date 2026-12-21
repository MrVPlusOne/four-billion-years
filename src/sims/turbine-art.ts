// The guided exchanges and the live trials use the same binding sites,
// charge marks and curved channels, including when a proton goes back out.
import { tr } from "../i18n";
import { arrow, betAnswered, C, easeInOut, label, mix } from "./lib";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
import type { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import type { Outside } from "./turbine-model";

const pitch = Math.PI / 4;

export function rotorArt(f: ReturnType<typeof molecularFigure>) {
  const { ctx } = f;
  const revealed = betAnswered("lipid", f.redraw);
  const proton = disc(C.proton), lipid = disc(C.membrane, "open");
  const fixed = proteinSurface(110, 204, [
    [54, 98, 44, 76], [56, 47, 40, 44], [56, 157, 40, 44], [33, 84, 31, 40],
    [31, 128, 29, 34], [79, 99, 27, 40], [81, 42, 20, 28], [80, 163, 22, 30],
  ]);
  const site = proteinSurface(46, 50, [
    [22, 24, 21, 23], [31, 26, 13, 19], [12, 17, 11, 12], [17, 37, 12, 10], [30, 10, 10, 9],
  ]);
  const core = mix(C.paper, C.oil, 0.13);
  const shade = mix(C.machine, C.ink, 0.43);
  const x = 106, y = 177, radius = 67;
  const lipX = x + radius * Math.cos(pitch / 2), offset = radius * Math.sin(pitch / 2);
  const channel = new Path2D();
  for (const side of [-1, 1]) {
    channel.moveTo(lipX, y + side * offset);
    channel.quadraticCurveTo(230, y + side * offset, 230, y + side * 102);
  }
  // The membrane and both bodies of water stay fixed behind the rotor.
  const layer = plate(320, 286, c => {
    c.translate(-10, -34);
    const bath = new Path2D();
    bath.roundRect(10, 34, 320, 286, 12);
    c.clip(bath);
    fill(c, bath, C.water);
    bloom(c, 188, 61, 161, 40, C.membrane, 0.1, 12);
    bloom(c, 155, 278, 181, 35, C.membrane, 0.1, 37);
    c.save();
    c.beginPath();
    c.rect(10, 85, 320, 184);
    c.clip();
    fill(c, bath, core);
    bloom(c, 110, 88, 186, 36, C.oil, 0.15, 46);
    bloom(c, 195, 269, 193, 56, C.oil, 0.13, 93);
    c.restore();
    grain(c, bath, 0.18);
  });
  const lipids = plate(320, 286, c => {
    c.translate(-10, -34);
    c.strokeStyle = mix(C.oil, C.ink, 0.28);
    c.lineWidth = 1.3;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const px = 15 + i * 10, py = y + side * (92 + Math.sin(0.5 * i));
        for (const d of [-2, 2]) {
          c.beginPath(); c.moveTo(px + d, py);
          for (let k = 1; k <= 4; k++) c.lineTo(px + d + Math.sin(i + k * 3), py - side * (k * 4 + Math.cos(i * 2)));
          c.stroke();
        }
        c.drawImage(lipid, px - 5, py - 5, 10, 10);
      }
    }
  });
  const wheel = plate(168, 168, c => {
    c.translate(84, 84);
    const ring = new Path2D();
    ring.arc(0, 0, 82, 0, 2 * Math.PI);
    ring.moveTo(42, 0);
    ring.arc(0, 0, 42, 0, 2 * Math.PI, true);
    fill(c, ring, mix(C.machine, C.water, 0.36));
    c.save();
    c.clip(ring);
    bloom(c, 16, 22, 106, 61, C.machine, 0.69, 55);
    bloom(c, -53, -36, 61, 60, shade, 0.45, 61);
    grain(c, ring, 0.56);
    const cuts = new Path2D();
    for (let i = 0; i < 96; i++) {
      const a = i * Math.PI / 48;
      cuts.moveTo(43 * Math.cos(a), 43 * Math.sin(a));
      cuts.lineTo(53 * Math.cos(a + 0.06), 53 * Math.sin(a + 0.06));
    }
    line(c, cuts, shade, 0.75);
    c.restore();
    line(c, ring, shade, 1.8);
  });

  function particle(px: number, py: number, size: number, charged = false, c = ctx) {
    c.drawImage(proton, px - size / 2, py - size / 2, size, size);
    if (charged) {
      c.fillStyle = C.card;
      c.fillRect(px - 4, py - 1, 8, 2);
      c.fillRect(px - 1, py - 4, 2, 8);
    }
  }
  function slot(px: number, py: number, loaded: boolean) {
    f.dot(px, py, 12, shade); f.dot(px, py, 10, C.card);
    if (loaded) particle(px, py, 17);
    else f.line([[px - 5, py], [px + 5, py]], C.ink, 2.6);
  }
  const positions = [198, 133, 273, 99, 164, 306, 251];
  function bath(ctx: CanvasRenderingContext2D, outside: Outside, coupled: boolean) {
    ctx.drawImage(layer, 10, 34, 320, 286);
    if (revealed()) ctx.drawImage(lipids, 10, 34, 320, 286);
    for (const side of [-1, 1]) {
      const n = side < 0 ? outside : 8 - outside;
      const by = y + side * 119;
      const title = side < 0 ? tr("膜外侧", "Outside") : tr("膜内侧", "Inside");
      label(ctx, title, 20, by, { size: 14, weight: 600, halo: false });
      for (let i = 0; i < n; i++) {
        particle(positions[i], by + side * (i % 2 ? 6 : -5), 14, true, ctx);
      }
    }
    ctx.drawImage(fixed, 160, 75, 110, 204);
    ctx.lineCap = "butt";
    ctx.strokeStyle = shade; ctx.lineWidth = 26; ctx.stroke(channel);
    ctx.strokeStyle = C.water; ctx.lineWidth = 22; ctx.stroke(channel);
    ctx.lineCap = "round";
    label(ctx, coupled ? tr("入口", "Entry") : tr("外侧", "Outer"), 273, 119, { weight: 600, halo: false });
    label(ctx, coupled ? tr("出口", "Exit") : tr("内侧", "Inner"), 273, 235, { weight: 600, halo: false });
    label(ctx, tr("固定部分", "Fixed part"), 322, 177, { align: "right", halo: C.water });
    line(ctx, "M268 119H242M268 235H242", C.inkSoft, 1.4);
    label(ctx, tr("油层", "Oil"), 17, 110, { halo: core });
    if (coupled) {
      arrow(ctx, 230, y - 90, 225, y - 63, C.proton, 2);
      arrow(ctx, 225, y + 63, 230, y + 90, C.proton, 2);
    }
  }

  const background = plate(340, 320, () => {});
  const print = background.getContext("2d")!;
  let printed = 0;
  return (time: number, outside: Outside, mode: "coupled" | "equal" | "free", step = 0, p = 1) => {
    const coupled = mode === "coupled";
    // Floor, not truncation: the first stop backwards is the inner mouth
    // of the previous pitch. The empty site travels along the fixed part.
    const count = Math.floor(time / 3), phase = time - 3 * count;
    const blocked = coupled && (step === 1 || step === 4 && time > 2.6);
    const jitter = mode === "equal" || blocked && step === 4 ? Math.max(0, (p - 0.65) / 0.35) : blocked ? p : 0;
    const rock = (0.13 * Math.sin(17 * jitter) + 0.05 * Math.sin(31 * jitter)) * Math.sin(Math.PI * jitter);
    const turn = count + easeInOut(phase - 1) + rock;
    const key = outside + (coupled ? 8 : 0) + (revealed() ? 16 : 0);
    if (key !== printed) {
      print.clearRect(0, 0, 340, 320);
      bath(print, outside, coupled);
      printed = key;
    }
    ctx.drawImage(background, 0, 0, 340, 320);
    f.dot(x, y, 42, C.water);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-turn * pitch);
    ctx.drawImage(wheel, -84, -84, 168, 168);
    ctx.restore();
    for (let i = 0; i < 8; i++) {
      const angle = -(i + turn + 0.5) * pitch;
      const px = x + radius * Math.cos(angle), py = y + radius * Math.sin(angle);
      ctx.drawImage(site, px - 22, py - 23, 44, 46);
      const index = ((i + count) % 8 + 8) % 8;
      const filled = index === 0 ? phase >= 1 : index !== 7 && (index !== 6 || phase <= 2);
      slot(px, py, filled);
      if (i === 0) {
        ctx.beginPath(); ctx.arc(px, py, 16, 0, 2 * Math.PI);
        ctx.strokeStyle = C.card; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.stroke();
      }
    }
    label(ctx, tr("转子", "Rotor"), x, y, { size: 15, weight: 600, align: "center", halo: false });
    ctx.beginPath(); ctx.arc(x, y, 30, -0.36, -2.76, true);
    ctx.lineWidth = 2; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    arrow(ctx, x - 24, y - 18, x - 29, y - 9, C.inkSoft, 2);
    if (!coupled || step === 1) arrow(ctx, x + 24, y - 18, x + 29, y - 9, C.inkSoft, 2);
    // Mark the oil boundary, first on entry and then on the return path.
    if (blocked) {
      const side = step === 1 ? -1 : 1;
      const bar = [[147, y + side * 39], [173, y + side * 57]];
      f.line(bar, C.card, 6);
      f.line(bar, C.ink, 2.6);
    }
    // Follow the same quadratic paths as the two channels.
    for (const side of [-1, 1]) {
      const u = side < 0 ? 1 - easeInOut(phase) : easeInOut(phase - 2);
      if (u === 0 || u === 1) continue;
      const px = lipX + (230 - lipX) * u * (2 - u);
      const py = y + side * (offset + (119 - offset) * u * u);
      particle(px, py, 17, u > 0.15);
    }
    slot(27, 339, false); slot(178, 339, true);
    label(ctx, tr("空槽，带负电", "Empty · negative"), 46, 339, { halo: false });
    label(ctx, tr("带质子，不带电", "With proton · neutral"), 197, 339, { halo: false });
    if (mode === "free") return;
    const atp = coupled ? Math.floor((count + easeInOut(phase - 1)) * 3 / 8) : 0;
    label(ctx, tr(`净转过 ${Math.round(turn)} 格`, `Net steps  ${Math.round(turn)}`), 16, 365, { weight: 600, size: 14 });
    label(ctx, tr(`放出 ${atp} 个 ATP`, `ATP released  ${atp}`), 324, 365, { align: "right", weight: 600, size: 14 });
  };
}
