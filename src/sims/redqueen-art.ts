import { tr } from "../i18n";
import { bloom, grain, hatch, line, plate } from "./illustration";
import { arrow, C, easeInOut, label, mix, PEN, wash } from "./lib";
import { pond } from "./inheritance-art";
import { type Round } from "./redqueen-model";

const centre = { align: "center", size: 14, weight: 600, halo: false } as const;
const trials = [1, 2, 0];

export function specimens(ctx: CanvasRenderingContext2D) {
  const { lock, key, half } = hardware(ctx);
  const rule = (y: number) => line(ctx, `M12 ${y}h316`, C.line, 1);
  const caption = (s: string, x: number, y: number) => label(ctx, s, x, y, centre);

  function attempt(step: number, t: number) {
    const index = Math.max(0, step - 1), kind = trials[index];
    const travel = step ? easeInOut(t) : 0;
    const x = 183, y = 153, scale = 2.55;
    caption(tr("寄生虫的钥匙", "Parasite key"), 170, 22);
    if (travel < 1) for (const side of [-1, 1]) {
      const px = x + side * 12.5 * scale;
      ctx.setLineDash([3, 5]);
      line(ctx, `M${px} 81V128`, wash(C.machine, 1 - travel), 1);
      ctx.setLineDash([]);
    }
    lock(x, y, kind, scale);
    // The round shoulder catches on the sloping edge of a pointed slot.
    const gap = (1 - travel) * 54 + (kind ? travel * 5.6 * scale : 0);
    key(x, y - 14 * scale - gap, 0, scale);
    if (!step) caption(tr("宿主的锁", "Host lock"), 170, 210);
    else if (t === 1) {
      for (const side of [0, 1]) {
        const fits = !(kind & (2 - side));
        const px = side ? 248 : 101;
        caption(fits ? tr("吻合", "Fits") : tr("卡住", "Blocked"), px, 216);
        arrow(ctx, px, 202, x + (side ? 34 : -34), 189, fits ? C.inkSoft : C.selfish);
      }
    }
    rule(238);
    trials.forEach((type, i) => {
      const px = 63 + i * 107;
      const done = i < step && (i !== index || t === 1);
      if (done) key(px, 285 - (type ? 19.6 : 14), 0, 1);
      lock(px, 285, type, 1);
      caption(done ? type ? tr("打不开", "Blocked") : tr("打开了", "Opens")
        : tr(`第 ${i + 1} 把`, `Lock ${i + 1}`), px, 320);
      if (i === index) line(ctx, `M${px - 27} 336h54`, C.inkSoft, 2);
    });
  }

  function sample(start: Round, next: Round, t: number) {
    const count = start.locks[0] * 8;
    caption(tr(`起初，8 把锁里有 ${count} 把双圆口`, `${count} of 8 locks start with two round slots`), 170, 22);
    ctx.drawImage(pond(), 8, 42, 324, 174);
    // This is the exact starting ratio. Try the same key against every lock.
    for (let i = 0; i < 8; i++) {
      const x = 60 + i % 4 * 76, y = 103 + Math.floor(i / 4) * 80;
      const fits = i < count, progress = easeInOut((t - i * 0.04) / 0.7);
      lock(x, y, fits ? 0 : 3, 1);
      key(x, y - 14 - 27 * (1 - progress) - (fits ? 0 : 5.6), 0, 1);
    }
    caption(tr("这种钥匙在所有钥匙里占多少？", "Share of keys with two round teeth"), 170, 244);
    for (const [r, round] of [start, next].entries()) {
      const y = 279 + r * 39, w = 185;
      caption(tr(`第 ${r} 轮`, `Round ${r}`), 45, y);
      line(ctx, `M86 ${y}h${w}`, C.line, 6);
      const share = round.keys[0];
      if (!r || t === 1) {
        line(ctx, `M86 ${y}h${w * share}`, C.selfish, 6);
        caption(Math.round(share * 100) + "%", 305, y);
      }
    }
  }

  function shuffle(single: boolean, next: Round, t: number) {
    const right = single ? 0 : 3, child = right & 1;
    caption(single ? tr("起初只有双圆口", "Start with round slots only")
      : tr("起初有双圆口和双尖口", "Start with both shapes"), 170, 24);
    lock(84, 75, 0, 1.65);
    lock(256, 75, right, 1.65);
    for (const side of [0, 1]) {
      const sign = side ? 1 : -1;
      arrow(ctx, 170 + sign * 104, 105, 170 + sign * 28, 159, C.machine);
      half(170 + sign * 86 * (1 - t), 75 + 116 * t, child, side, 1.65);
    }
    rule(231);
    caption(tr("下一轮，各种锁占多少？", "Share of each lock in the next round"), 170, 254);
    next.locks.forEach((v, i) => {
      const x = 50 + 80 * i;
      ctx.globalAlpha = v ? 1 : 0.28;
      lock(x, 292, i, 1.05);
      ctx.globalAlpha = 1;
      caption(Math.round(v * 100) + "%", x, 326);
    });
  }
  return { key, lock, attempt, sample, shuffle };
}

// Cut the same two profiles into the lock and the blade of the key.
function hardware(ctx: CanvasRenderingContext2D) {
  const slot = (shape: Path2D, x: number, pointed: boolean) => {
    shape.lineTo(x - 8, -12);
    if (pointed) { shape.lineTo(x, 1); shape.lineTo(x + 8, -12); }
    else { shape.lineTo(x - 8, -9); shape.arc(x, -9, 8, Math.PI, 0, true); shape.lineTo(x + 8, -12); }
  };
  // Keep the colour and the engraving attached to the pieces as the two
  // halves separate. The paper shows through the eye of the key.
  function stamp(colour: string, shape: Path2D) {
    const image = plate(140, 76, c => {
      c.scale(2, 2); c.translate(44, 24);
      const key = colour === C.selfish;
      const rim = mix(colour, C.ink, 0.62);
      c.fillStyle = mix(colour, C.paper, 0.28);
      c.fill(shape, "evenodd");
      c.save(); c.clip(shape, "evenodd");
      bloom(c, key ? -17 : 5, key ? -12 : 9, key ? 43 : 19, 12, colour, 0.83, 31);
      grain(c, shape, 0.48);
      c.restore();
      const cuts = new Path2D();
      const y = key ? -9 : 6;
      for (let i = -24; i <= 24; i += PEN.hatchGap) {
        cuts.moveTo(i, y + 9); cuts.lineTo(i + 6, y);
      }
      hatch(c, shape, cuts, wash(rim, 0.78));
      line(c, shape, rim, 1.35);
      if (key) line(c, "M-24 -15H20", wash(C.paper, 0.62), PEN.hairline);
      else line(c, "M-9 5H9", rim, PEN.hairline);
    });
    return (x: number, y: number, scale: number) => ctx.drawImage(image, x - 44 * scale, y - 24 * scale, 70 * scale, 38 * scale);
  }
  const halves = [C.membrane, C.energy].map((color, point) => {
    const shape = new Path2D();
    shape.moveTo(-12, -12); slot(shape, 0, Boolean(point));
    shape.lineTo(12, -12); shape.lineTo(12, 7); shape.quadraticCurveTo(12, 12, 7, 12);
    shape.lineTo(-7, 12); shape.quadraticCurveTo(-12, 12, -12, 7); shape.closePath();
    return stamp(color, shape);
  });
  const keys = [0, 1, 2, 3].map(kind => {
    const shape = new Path2D();
    shape.moveTo(-27, -12);
    slot(shape, -12.5, Boolean(kind & 2)); slot(shape, 12.5, Boolean(kind & 1));
    shape.lineTo(23, -12); shape.lineTo(23, -18); shape.lineTo(-27, -18);
    shape.arc(-34, -15, 7.6, -0.4, 0.4, true); shape.closePath();
    shape.moveTo(-31, -15); shape.arc(-34, -15, 3, 0, 2 * Math.PI);
    return stamp(C.selfish, shape);
  });
  function half(x: number, y: number, kind: number, side: number, scale: number) {
    const point = (kind >> (1 - side)) & 1;
    halves[point](x + (side ? 12.5 : -12.5) * scale, y, scale);
  }
  function lock(x: number, y: number, kind: number, scale: number) {
    half(x, y, kind, 0, scale); half(x, y, kind, 1, scale);
  }
  function key(x: number, y: number, kind: number, scale: number) {
    keys[kind](x, y + 14 * scale, scale);
  }
  return { lock, key, half };
}
