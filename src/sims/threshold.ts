// The error threshold: a population of RNA-like strings where only the exact
// original copies fast. Raise the error rate and the original "melts".

import { stepPlayer } from "./step-player";
import { C, guide, FONT, button, label, mix, readout, row, slider, stage, wash } from "./lib";
import { bloom, grain, plate } from "./illustration";
import { populationHistory, populationShare } from "./population-history";
import { tr } from "../i18n";

const N = 300;
const ADVANTAGE = 5;
const LETTERS = "AUGC";
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 465, draw, 1.24);
  const reference = plate(340, 40, c => {
    const strip = new Path2D();
    strip.roundRect(0, 0, 340, 40, 4);
    c.clip(strip);
    c.fillStyle = C.water;
    c.fill(strip);
    bloom(c, 88, 31, 152, 30, C.membrane, 0.12, 3);
    bloom(c, 260, 16, 115, 19, C.membrane, 0.09, 12);
    grain(c, strip, 0.14);
  });
  const box = wash(C.selfish, 0.16);
  const changed = mix(C.selfish, C.ink, 0.34);
  const ctl = row(host);
  const play = stepPlayer(ctl);
  button(ctl, tr("下一代", "+1 gen"), () => {
    play.set(false);
    generation();
    draw();
  });
  button(ctl, "↺", () => reset()).setAttribute("aria-label", tr("重来", "Restart"));
  let L = 20;
  let mu = 0.01;
  const master: number[] = [];
  let pop = new Uint8Array(0);
  let history: number[] = [];
  let gen = 0;
  const reset = (random = Math.random, extend = false) => {
    // A length comparison extends the same reference, one letter at a time.
    if (!extend) master.length = 0;
    while (master.length < L) master.push(Math.floor(random() * 4));
    pop = new Uint8Array(N * L);
    for (let k = 0; k < N; k++) for (let i = 0; i < L; i++) pop[k * L + i] = master[i];
    history = [1];
    gen = 0;
    draw();
  };
  const error = slider(ctl, {
    label: tr("每字抄错率", "Error per letter"),
    min: 0,
    max: 0.15,
    step: 0.005,
    value: mu,
    fmt: (v) => `${(v * 100).toFixed(1)}%`,
    onInput: (v) => {
      mu = v;
      draw();
    },
  });
  const length = slider(ctl, {
    label: tr("字母数", "Letters"),
    min: 8,
    max: 40,
    step: 1,
    value: L,
    fmt: (v) => `${v}`,
    onInput: (v) => {
      L = v;
      if (!el.hasAttribute("data-lecture-step")) reset();
    },
  });
  // Keep both scales side by side, with each value directly above its track.
  for (const field of ctl.querySelectorAll<HTMLElement>(".slider")) {
    field.style.cssText = "display:grid;grid-template-columns:1fr auto;gap:0 4px;flex:1 1 140px";
    field.querySelector("input")!.style.cssText = "grid-column:1/-1;grid-row:2;width:100%;margin:0";
    field.querySelector<HTMLElement>(".slider-value")!.style.minWidth = "0";
  }
  const out = readout(host);

  const isMaster = (k: number) => {
    for (let i = 0; i < L; i++) if (pop[k * L + i] !== master[i]) return false;
    return true;
  };

  const generation = (random = Math.random) => {
    const cum = new Float64Array(N);
    let t = 0;
    for (let k = 0; k < N; k++) {
      t += isMaster(k) ? ADVANTAGE : 1;
      cum[k] = t;
    }
    const next = new Uint8Array(N * L);
    for (let k = 0; k < N; k++) {
      const r = random() * t;
      let lo = 0;
      let hi = N - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cum[mid] < r) lo = mid + 1;
        else hi = mid;
      }
      for (let i = 0; i < L; i++) {
        let c = pop[lo * L + i];
        if (random() < mu) c = (c + 1 + Math.floor(random() * 3)) % 4;
        next[k * L + i] = c;
      }
    }
    pop = next;
    let m = 0;
    for (let k = 0; k < N; k++) if (isMaster(k)) m++;
    history.push(m / N);
    if (history.length > 300) history.shift();
    gen++;
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    // Long sequences wrap in aligned blocks. The same sample number follows
    // the same molecule across both halves, including on the smallest screen.
    const wide = w >= 520;
    const blocks = Math.ceil(L / Math.floor((w - 46) / 12));
    const cols = Math.ceil(L / blocks);
    const panel = (h - 143) / blocks;
    const shown = blocks === 1 ? (wide ? 10 : 8) : Math.min(4, Math.floor((panel - 23) / 13) - 1);
    const dx = Math.min(36, (w - 46) / cols);
    const dy = (panel - 23) / (shown + 1);
    const x = (w - cols * dx) / 2 + 8;
    label(ctx, tr("★ 原版", "★ Original"), 12, 16, { weight: 600, halo: false });
    label(ctx, tr("方框标出不同的字母", "Boxed letters differ"), w - 12, 16, { align: "right", halo: false });
    for (let block = 0; block < blocks; block++) {
      const first = cols * block;
      const end = Math.min(L, first + cols);
      const top = 31 + block * panel;
      ctx.drawImage(reference, x, top, dx * (end - first), dy);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let r = 0; r <= shown; r++) {
        const y = top + dy * (r + 0.5) + (r > 0 ? 4 : 0);
        const k = Math.floor(((r - 1) * N) / shown);
        const exact = r === 0 || isMaster(k);
        ctx.font = `11px ${FONT}`;
        ctx.fillStyle = C.inkSoft;
        ctx.fillText(r ? String(r) : "★", x - 13, y);
        ctx.font = `${r ? 450 : 700} ${Math.max(11, Math.min(15, dx * 0.78, dy * 0.75))}px ${FONT}`;
        for (let i = first; i < end; i++) {
          const c = r ? pop[k * L + i] : master[i];
          const cx = x + (i - first + 0.5) * dx;
          if (c !== master[i]) {
            ctx.fillStyle = box;
            ctx.beginPath();
            ctx.roundRect(cx - dx / 2 + 0.5, y - dy / 2 + 0.5, dx - 1, dy - 1, 3);
            ctx.fill();
            ctx.strokeStyle = C.selfish;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = changed;
          } else ctx.fillStyle = exact ? C.ink : C.inkSoft;
          ctx.fillText(LETTERS[c], cx, y);
        }
      }
      if (blocks > 1) label(ctx, `${first + 1}–${end}`, x + dx * (end - first), top + panel - 10, { align: "right", size: 11, halo: false });
    }
    populationHistory(ctx, { x: 46, y: h - 82, w: w - 64, h: 54 }, history, gen, tr("和原版一字不差", "Exact matches"), C.membrane);
    const share = populationShare(history[history.length - 1], N);
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 原版占 <b>${share}</b> · 每抄一份平均错 <b>${(mu * L).toFixed(2)}</b> 个字母。`,
      `Generation <b>${gen}</b> · <b>${share}</b> exact matches · <b>${(mu * L).toFixed(2)}</b> errors per copy on average`,
    );
  }

  let acc = 0;
  play.animate(host, (dt) => {
    if (!play.isPlaying()) return;
    acc += dt;
    if (acc < 0.12) return;
    acc -= 0.12;
    generation();
    draw();
  });
  reset();
  // Keep the original history through the first error-rate change. Then
  // start fresh trials at the same rate to isolate the effect of length.
  guide(el, (_, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      error.set(.01);
      length.set(20);
      reset(random);
    }
    for (let i = Math.max(1, previous + 1); i <= tick; i++) {
      if (i > 87 && i <= 101) error.set((i - 85) / 200);
      if (i > 150 && i <= 158) error.set((166 - i) / 200);
      if (i === 158 || i === 250) reset(random, true);
      if (i > 180 && i <= 200) {
        length.set(i - 160);
        reset(random, true);
        continue;
      }
      if (i > 244 && i <= 250) error.set((252 - i) / 200);
      generation(random);
    }
    draw();
  });
}
