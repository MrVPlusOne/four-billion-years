// Helpers and free riders, drawn. In open water (episode 1) the free riders
// win and everyone ends up slower; with membranes (episode 2) the helpers
// survive, because a helper's catalyst stays with its own relatives.

import { FONT, animate, button, css, lineChart, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { BAGS, FreeRiderWorld, SOUP_SIZE, generation, helperShare, makeFreeRider, meanRate, totalHelperShare, SPLIT_AT } from "./freerider-model";

const GREEN = "#3d8b5a";
const RED = "#c2562b";

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 560, () => draw(), 1.25);
  const ctl = row(host);
  const play = playButton(ctl);
  const locked = opts.membrane === "locked";
  let bags = false;
  if (locked) {
    const b = button(ctl, tr("🔒 加一层膜（下一集解锁）", "🔒 Add a membrane (unlocks next episode)"), () => {});
    b.disabled = true;
  } else
    segmented(ctl, "", [
      { label: tr("敞开的水", "Open water"), value: false },
      { label: tr("装进小泡", "In little bubbles"), value: true },
    ], false, (v) => {
      bags = v;
      reset();
    });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let w: FreeRiderWorld = makeFreeRider(false);
  let shareHist: number[] = [];
  let rateHist: number[] = [];
  // Open-water positions in 0..1, one per soup slot, kept across replacements.
  let px = new Float64Array(SOUP_SIZE);
  let py = new Float64Array(SOUP_SIZE);
  const reset = () => {
    w = makeFreeRider(bags);
    shareHist = [1];
    rateHist = [meanRate(w)];
    for (let i = 0; i < SOUP_SIZE; i++) {
      px[i] = Math.random();
      py[i] = Math.random();
    }
    draw();
  };

  const step = () => {
    if (!w.bags) {
      // Children appear next to a random helper or rider of their kind: reposition replaced slots.
      const before = w.soup.slice();
      generation(w);
      for (let i = 0; i < SOUP_SIZE; i++)
        if (w.soup[i] !== before[i]) {
          const j = w.soup.findIndex((k, idx) => k === w.soup[i] && idx !== i);
          if (j >= 0) {
            px[i] = clamp01(px[j] + (Math.random() - 0.5) * 0.06);
            py[i] = clamp01(py[j] + (Math.random() - 0.5) * 0.06);
          }
        }
    } else generation(w);
    shareHist.push(totalHelperShare(w));
    rateHist.push(meanRate(w));
    if (shareHist.length > 300) {
      shareHist.shift();
      rateHist.shift();
    }
  };

  let clock = 0;
  function draw() {
    const { ctx, w: W, h: H } = s;
    ctx.clearRect(0, 0, W, H);
    const chartW = Math.min(260, W * 0.36);
    const pond = { x: 0, y: 0, w: W - chartW - 24, h: H - 8 };
    const f = totalHelperShare(w);
    if (!w.bags) drawSoup(ctx, pond, f);
    else drawBags(ctx, pond);
    const cx = W - chartW;
    lineChart(ctx, { x: cx + 10, y: 26, w: chartW - 16, h: H * 0.36 }, [{ data: shareHist, color: GREEN }], {
      xmax: 300, ymin: 0, ymax: 1, yTicks: [0, 1], yFmt: (v) => `${v * 100}%`, yLabel: tr("帮手占的比例", "share of helpers"),
    });
    lineChart(ctx, { x: cx + 10, y: H * 0.36 + 70, w: chartW - 16, h: H * 0.36 }, [{ data: rateHist, color: css("--gold") }], {
      xmax: 300, ymin: 0, ymax: 4, yTicks: [1, 2, 3], yFmt: (v) => `${v}×`, yLabel: tr("大家的平均复制速度", "average speed"), xLabel: tr("代 →", "generations →"),
    });
    const pct = Math.round(f * 100);
    const rate = meanRate(w).toFixed(2);
    out.innerHTML = tr(
      `第 <b>${w.generation}</b> 代 · 帮手占 <b>${pct}%</b> · 平均复制速度 <b>${rate}</b> 倍`,
      `Generation <b>${w.generation}</b> · helpers <b>${pct}%</b> · average copying speed <b>${rate}×</b>`,
    );
  }

  function drawSoup(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, f: number) {
    ctx.fillStyle = `rgba(61,139,90,${0.05 + 0.22 * f})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    const level = f > 0.66 ? 0 : f > 0.33 ? 1 : f > 0.05 ? 2 : 3;
    ctx.fillText(
      tr(`水里的催化剂：${["很浓", "变淡了", "几乎没了", "没有了"][level]}`, `Catalyst in the water: ${["plenty", "thinning", "almost gone", "none"][level]}`),
      r.x + 12,
      r.y + 20,
    );
    for (let i = 0; i < SOUP_SIZE; i++) {
      px[i] = clamp01(px[i] + (Math.random() - 0.5) * 0.004);
      py[i] = clamp01(py[i] + (Math.random() - 0.5) * 0.004);
      dot(ctx, r.x + 10 + px[i] * (r.w - 20), r.y + 30 + py[i] * (r.h - 40), w.soup[i]);
    }
  }

  function drawBags(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }) {
    const cols = 6;
    const rows = Math.ceil(BAGS / cols);
    const cw = r.w / cols;
    const ch = r.h / rows;
    const maxR = Math.min(cw, ch) * 0.46;
    for (const bag of w.cells) {
      bag.age += 1 / 60;
      const cx = r.x + (bag.slot % cols) * cw + cw / 2;
      const cy = r.y + Math.floor(bag.slot / cols) * ch + ch / 2;
      const n = bag.members.length;
      const rad = maxR * Math.sqrt(0.25 + (0.75 * n) / SPLIT_AT);
      const fh = helperShare(bag.members);
      ctx.fillStyle = `rgba(61,139,90,${0.04 + 0.3 * fh})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bag.age < 0.5 ? css("--accent") : css("--membrane");
      ctx.lineWidth = bag.age < 0.5 ? 3 : 2;
      ctx.stroke();
      bag.members.forEach((k, i) => {
        // Stable scatter per member index, with a little wobble.
        const a = i * 2.39996 + bag.slot + clock * 0.7;
        const d = rad * 0.72 * Math.sqrt((i + 0.5) / Math.max(n, 1));
        dot(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, k);
      });
    }
  }

  function dot(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
    ctx.fillStyle = k ? GREEN : RED;
    ctx.beginPath();
    if (k) ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    else ctx.rect(x - 3.2, y - 3.2, 6.4, 6.4);
    ctx.fill();
  }

  let acc = 0;
  animate(host, (dt) => {
    clock += dt;
    if (play.isPlaying()) {
      acc += dt;
      while (acc > 0.2) {
        acc -= 0.2;
        step();
      }
    }
    draw();
  });
  reset();
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
