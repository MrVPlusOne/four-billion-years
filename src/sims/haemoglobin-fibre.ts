import { guidedExample } from "./guided-example";
import { proteinSurface } from "./protein-surface";
import { bloom, disc, grain, line, plate } from "./illustration";
import { tr } from "../i18n";
import { animate, C, circle, css, easeInOut, label, mix, reducedMotion, segmented, stage } from "./lib";

// A magnified segment, not a count of all the molecules in a real fibre.
const COUNT = 10;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.66, 435, () => draw(), 1.02);
  const { ctx } = s;
  const red = css("--cell"), rim = mix(red, C.ink, 0.45), centre = mix(red, C.paper, 0.6);
  const dark = mix(rim, C.ink, 0.25);
  // The two beta chains sit opposite one another. Enlarge just the facing sites.
  const alpha = proteinSurface(58, 60, [[29,30,27,25], [21,17,16,14], [45,28,11,17], [14,36,12,14]]);
  const beta = proteinSurface(60, 60, [[29,29,27,24], [20,17,15,13], [43,34,14,17], [28,45,16,12]]);
  const valine = disc(C.oil, "hatched"), glutamate = disc(C.membrane), oxygen = disc(C.electron);
  const water = plate(380, 340, c => {
    c.fillStyle = C.water; c.fillRect(0, 0, 380, 340);
    bloom(c, 139, 107, 165, 73, C.membrane, 0.08, 41);
    bloom(c, 297, 89, 103, 64, C.machine, 0.09, 25);
    bloom(c, 63, 268, 96, 90, C.membrane, 0.055, 75);
    const area = new Path2D();
    area.rect(0, 0, 380, 340);
    grain(c, area, 0.15);
  });
  // Keep the pigment attached to the changing outline. The pale dimple
  // is a separate pass so it can fade as the red cell bends.
  const redWash = plate(180, 144, c => {
    c.fillStyle = red; c.fillRect(0, 0, 180, 144);
    bloom(c, 60, 53, 74, 29, centre, 0.85, 71);
    bloom(c, 120, 80, 65, 38, rim, 0.63, 58);
    bloom(c, 114, 54, 82, 17, red, 0.68, 33);
    const area = new Path2D();
    area.rect(0, 0, 180, 144);
    grain(c, area, 0.78);
  });
  const dimple = plate(100, 70, c => {
    bloom(c, 51, 35, 39, 20, centre, 0.78, 56);
    bloom(c, 44, 30, 29, 14, C.paper, 0.61, 23);
    line(c, "M18 31Q31 12 71 22M23 30Q39 18 59 21", rim, 1.2);
  });
  const hatch = new Path2D();
  for (let i = 0; i < 26; i++) {
    hatch.moveTo(-1.34, 0.13 + 0.035 * i);
    hatch.quadraticCurveTo(0, -2.38 + i * 0.058, 1.36, 0.27 + i * 0.033);
  }
  const still = reducedMotion();
  let sickle = true, low = false, released = 0, approach = 0, assembled = 0;
  let step: number | null = 0;
  const guide = guidedExample(host, [
    tr("左边油性的缬氨酸一直凸在外面，可带着氧的时候，右边分子的小窝还合着。", "The oily valine on the left sticks out, but while oxygen is bound the pocket on its neighbour is closed."),
    tr("氧气从分子里面的铁原子上脱落，分子换了个姿势，右边露出一个油性小窝。", "Oxygen leaves the iron atoms inside. The molecules shift shape, exposing an oily pocket on the right."),
    tr("缬氨酸嵌进小窝，两块油性表面接触的水少了，贴得就稳了。", "Valine nestles in the pocket, shielding both oily surfaces from water and making the contact more stable."),
    tr("再看下图，许多分子这样连成硬纤维，把柔软的红细胞撑弯了。", "In the lower view, many molecules link up into stiff fibres that bend the soft red blood cell into a sickle."),
  ], tr("自己试试", "Try it yourself"), i => {
    step = i;
    if (i === null) {
      kind.set(true);
      oxygenLevel.set(true);
    } else {
      sickle = true;
      low = i >= 1;
      // Each press starts at the preceding stop, even after rapid taps.
      released = Number(i > 1);
      approach = Number(i > 2);
      assembled = 0;
    }
    change();
  });
  const controls = guide.extra;
  const kind = segmented(controls, tr("血红蛋白", "Haemoglobin"), [
    { label: tr("普通", "Usual"), value: false }, { label: tr("镰变型", "Sickle"), value: true },
  ], sickle, v => {
    if (v === sickle) return;
    sickle = v;
    approach = assembled = 0;
    change();
  });
  const oxygenLevel = segmented(controls, tr("氧", "Oxygen"), [
    { label: tr("充足", "High"), value: false }, { label: tr("减少", "Low"), value: true },
  ], low, v => { low = v; change(); });
  function change() {
    if (still) {
      released = Number(low);
      approach = !low || step === 1 ? 0 : sickle ? 1 : 2;
      assembled = sickle && low && (step === null || step === 3) ? COUNT : 0;
    }
    draw();
  }

  function cell(x: number, y: number, k: number) {
    // The membrane bends as a growing bundle stiffens the cell. Its central
    // depression shallows and stays inside that same contour throughout.
    const a = easeInOut((assembled - 2) / (COUNT - 2));
    ctx.save();
    ctx.translate(x, y + k * 0.28 * a); ctx.rotate(-0.22); ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(-1 - 0.23 * a, 0.29 * a);
    ctx.bezierCurveTo(-1 - 0.08 * a, -0.89 - 0.48 * a, 1, -0.89 - 0.48 * a, 1 + 0.23 * a, 0.23 * a);
    ctx.bezierCurveTo(1 - 0.21 * a, 0.89 - 1.38 * a, -1 + 0.23 * a, 0.89 - 1.38 * a, -1 - 0.23 * a, 0.29 * a);
    ctx.closePath();
    ctx.fillStyle = red; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 3 / k; ctx.stroke(); ctx.clip();
    ctx.drawImage(redWash, -1.25, -1, 2.5, 2);
    ctx.globalAlpha = a * 0.65;
    ctx.lineWidth = 0.8 / k; ctx.strokeStyle = dark; ctx.stroke(hatch);
    ctx.globalAlpha = 1 - a;
    ctx.translate(0, -0.27 * a);
    ctx.drawImage(dimple, -0.7, -0.49, 1.4, 0.98);
    ctx.scale(1, 0.69);
    // An engraved crescent follows the high rim around the biconcavity.
    ctx.strokeStyle = dark; ctx.lineWidth = 0.65 / k;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(0, 0, 0.7 + 0.052 * i, -0.12 - i * 0.06, 1.8 + i * 0.12); ctx.stroke();
    }
    ctx.restore();
  }

  function oxygenPair(x: number, y: number) {
    ctx.fillStyle = C.water;
    circle(ctx, x - 3, y + 2, 6); ctx.fill();
    circle(ctx, x + 3, y - 2, 6); ctx.fill();
    ctx.drawImage(oxygen, x - 8, y - 3, 10, 10);
    ctx.drawImage(oxygen, x - 2, y - 7, 10, 10);
  }

  function paintMolecule(ctx: CanvasRenderingContext2D, open: number, side: number, sickle: boolean) {
    ctx.drawImage(alpha, -35 + open * 4, -54, 58, 60);
    ctx.drawImage(alpha, -23 - open * 4, -6, 58, 60);
    ctx.drawImage(beta, -56, -30, 60, 60);
    ctx.drawImage(beta, -4, -30, 60, 60);
    if (side >= 0) {
      // An inset with a dark floor and a raised lip opens on the receiving chain.
      ctx.beginPath();
      ctx.ellipse(-50, 0, 1 + open * 16, 16, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fillStyle = C.inkSoft; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = centre; ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    if (side <= 0) {
      circle(ctx, 53, 0, 10.5);
      ctx.lineWidth = 3; ctx.strokeStyle = C.paper; ctx.stroke();
      ctx.drawImage(sickle ? valine : glutamate, 43, -10, 20, 20);
      if (!sickle) {
        ctx.fillStyle = C.card; ctx.fillRect(47, -1.3, 12, 2.6);
      }
    }
  }

  // In the overview the ten rotating copies usually share one of two poses.
  // Stamp those as a unit. Draw intermediate openings at their actual widths.
  const miniatures = [false, true].map(variant => [0, 1].map(open => plate(68, 56, c => {
    c.translate(34, 28); c.scale(0.5, 0.5);
    paintMolecule(c, open, 0, variant);
  })));

  function molecule(x: number, y: number, scale: number, angle: number, open: number, side = 0) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(angle);
    if (!side && (open === 0 || open === 1)) {
      ctx.drawImage(miniatures[Number(sickle)][open], -68, -56, 136, 112);
    } else {
      paintMolecule(ctx, open, side, sickle);
    }
    if (side && released < 0.82) {
      const t = easeInOut(released / 0.82);
      ctx.globalAlpha = 1 - t * t;
      for (let i = 0; i < 4; i++) {
        // Let oxygen drift clear of the two surface features being compared.
        const a = i * Math.PI / 2 + 0.12 + (i % 2 ? -0.18 : 0.48) * t;
        oxygenPair(Math.cos(a) * (29 + 34 * t), Math.sin(a) * (29 + 30 * t));
      }
    }
    ctx.restore();
  }

  function closeUp(w: number, open: number) {
    const gap = (sickle ? 24 : 18) * easeInOut(1 - Math.abs(approach - 1));
    const d = 75 - gap;
    const mid = w / 2;
    molecule(mid + d, 91, 1, 0, open, 1);
    molecule(mid - d, 91, 1, 0, open, -1);
    const knob = mid - d + 53, lip = mid + d - 50 + open * 10;
    // Leaders converge on distinct sides of the contact, even once it has closed.
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(mid - 67, 29); ctx.lineTo(knob - 14, 29); ctx.lineTo(knob - 3, 78);
    ctx.moveTo(mid + 67, 29); ctx.lineTo(lip + 18, 29); ctx.lineTo(lip + 1, 76);
    ctx.stroke();
    const text = { align: "center", weight: 600, size: 13, halo: false } as const;
    label(ctx, sickle ? tr("油性的缬氨酸", "Oily valine") : tr("带电的谷氨酸", "Charged glutamate"), mid - 78, 17, text);
    label(ctx, open > 0.5 ? tr("小窝露出来了", "Pocket open") : tr("小窝合着", "Pocket closed"), mid + 78, 17, text);
    const oxy = released < 0.5;
    if (oxy) oxygenPair(mid - 53, 159);
    label(ctx, oxy ? tr("装着氧气", "Oxygen bound") : tr("已卸下氧气", "Oxygen released"), mid + (oxy ? 9 : 0), 159, text);
  }

  function overview(w: number, open: number) {
    const x = w * 0.175, k = Math.min(w * 0.119, 63), left = w * 0.34;
    const pw = w - left - 9, y = 259;
    const spotX = x + k * 0.42, spotY = y - k * 0.34;
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 4]); ctx.beginPath();
    ctx.moveTo(spotX, spotY); ctx.lineTo(left, 195);
    ctx.moveTo(spotX, spotY); ctx.lineTo(left, 318); ctx.stroke(); ctx.setLineDash([]);
    cell(x, y, k);
    circle(ctx, spotX, spotY, k * 0.15); ctx.strokeStyle = C.ink; ctx.stroke();
    label(ctx, tr("红细胞", "Red blood cell"), x, 193, { size: 13, weight: 600, align: "center", halo: false });
    ctx.beginPath(); ctx.roundRect(left, 179, pw, 149, 12);
    ctx.fillStyle = C.paper; ctx.fill();
    label(ctx, assembled === COUNT ? tr("血红蛋白纤维", "Haemoglobin fibre") : tr("血红蛋白", "Haemoglobin"),
      left + pw / 2, 196, { size: 13, weight: 600, align: "center" });
    const scale = Math.min(0.411, (pw - 20) / 598);
    const pitch = 102 * scale;
    for (let i = COUNT - 1; i >= 0; i--) {
      const t = easeInOut((assembled - i * 0.85) / 2.35);
      const col = Math.floor(i / 2) - 2, side = i % 2 ? 1 : -1;
      const bx = left + pw / 2 + (col + side * 0.16) * pitch;
      const by = 266 + pitch * (side * 0.407 + col * 0.09);
      const freeX = left + pw / 2 + col * (pw - 18) / 5 + 3 * Math.sin(i * 1.8);
      const freeY = 266 + side * (29 + 12 * Math.sin(2.3 * i));
      molecule(freeX + (bx - freeX) * t, freeY + (by - freeY) * t,
        scale, (1 - t) * Math.sin(1 + i * 1.13) * 2.7 + t * 0.09, Math.max(open, t));
    }
  }

  function draw() {
    const scale = Math.min(s.w / 340, s.h / 340);
    const w = s.w / scale;
    ctx.drawImage(water, 0, 0, s.w, s.h);
    ctx.save();
    ctx.translate(0, (s.h - 340 * scale) / 2); ctx.scale(scale, scale);
    const open = easeInOut((released - 0.4) / 0.6);
    closeUp(w, open);
    overview(w, open);
    ctx.restore();
    if (step !== null) return;
    const message = !low && assembled > 0 ? tr("氧气回来，分子松开，纤维逐渐散开。", "As oxygen returns, the contacts loosen and the fibre comes apart.")
      : !low && sickle ? tr("缬氨酸一直在。邻居的小窝合着，它就嵌不进去。", "The valine bump is there. It can’t fit into a closed pocket.")
      : !low ? tr("小窝合着，普通血红蛋白彼此分散。", "The pocket is closed. Usual haemoglobin stays dispersed.")
      : released < 1 ? tr("氧气离开，分子换了个姿势，露出小窝。", "Oxygen leaves. Each molecule shifts shape, exposing its pocket.")
      : !sickle ? tr("小窝虽露出来了，亲水的谷氨酸却粘不住。", "The pocket is open, but water-loving glutamate doesn’t stick.")
      : assembled === COUNT ? tr("缬氨酸嵌进邻居的小窝，分子接成硬纤维，撑弯了红细胞。", "Valine fits into the open pocket. Stiff fibres form and bend the red blood cell.")
      : tr("一个分子上的缬氨酸嵌进邻居的小窝。", "Valine on one molecule fits into the pocket on its neighbour.");
    if (message !== guide.out.textContent) guide.out.textContent = message;
  }
  guide.start();
  if (still) return;
  animate(host, dt => {
    if (!low && !released && !assembled) return;
    if (step === 1 && released === 1 || step === 2 && approach === 1) return;
    if (low && (sickle ? assembled === COUNT : approach === 2)) return;
    if (low) {
      released = Math.min(1, released + dt);
      if (released === 1 && step !== 1) approach = Math.min(sickle ? 1 : 2, approach + dt * 1.4);
      if (sickle && approach === 1 && step !== 2) assembled = Math.min(COUNT, assembled + dt * 3.5);
    } else {
      if (approach > 1) approach = 2 - approach;
      approach = Math.max(0, approach - dt * 2.2);
      if (approach < 0.5) released = Math.max(0, released - dt);
      assembled = Math.max(0, assembled - dt * 5.5);
    }
    draw();
  });
}
