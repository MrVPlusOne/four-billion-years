// The error threshold: a population of RNA-like strings where only the exact
// original copies fast. Raise the error rate and the original "melts".

import { FONT, animate, css, lineChart, playButton, readout, row, slider, stage, button } from "./lib";
import { tr } from "../i18n";

const N = 300;
const ADVANTAGE = 5;
const LETTERS = "AUGC";
const LETTER_COLORS = ["#3d8b5a", "#c2562b", "#b88a1e", "#2f6db5"];
const SHOWN = 12;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 520, () => draw(), 1.2);
  const ctl = row(host);
  const play = playButton(ctl);
  let L = 20;
  let mu = 0.01;
  const master: number[] = [];
  let pop = new Uint8Array(0);
  let history: number[] = [];
  let gen = 0;
  const reset = () => {
    master.length = 0;
    for (let i = 0; i < L; i++) master.push(Math.floor(Math.random() * 4));
    pop = new Uint8Array(N * L);
    for (let k = 0; k < N; k++) for (let i = 0; i < L; i++) pop[k * L + i] = master[i];
    history = [1];
    gen = 0;
    draw();
  };
  slider(ctl, {
    label: tr("每个字母抄错的概率", "Error rate per letter"),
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
  slider(ctl, {
    label: tr("长度（字母数）", "Length (letters)"),
    min: 8,
    max: 40,
    step: 1,
    value: L,
    fmt: (v) => `${v}`,
    onInput: (v) => {
      L = v;
      reset();
    },
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  const isMaster = (k: number) => {
    for (let i = 0; i < L; i++) if (pop[k * L + i] !== master[i]) return false;
    return true;
  };

  const generation = () => {
    const cum = new Float64Array(N);
    let t = 0;
    for (let k = 0; k < N; k++) {
      t += isMaster(k) ? ADVANTAGE : 1;
      cum[k] = t;
    }
    const next = new Uint8Array(N * L);
    for (let k = 0; k < N; k++) {
      const r = Math.random() * t;
      let lo = 0;
      let hi = N - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cum[mid] < r) lo = mid + 1;
        else hi = mid;
      }
      for (let i = 0; i < L; i++) {
        let c = pop[lo * L + i];
        if (Math.random() < mu) c = (c + 1 + Math.floor(Math.random() * 3)) % 4;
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
    ctx.clearRect(0, 0, w, h);
    const chartH = 110;
    const rowsH = h - chartH - 16;
    const cellW = Math.min(34, (w - 80) / L);
    const cellH = Math.min(cellW, rowsH / (SHOWN + 1.6));
    const x0 = 64;
    ctx.font = `${Math.round(cellH * 0.62)}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const drawRow = (seq: (i: number) => number, y: number, label: string, strong: boolean) => {
      ctx.fillStyle = css("--muted");
      ctx.textAlign = "right";
      ctx.fillText(label, x0 - 8, y + cellH / 2);
      ctx.textAlign = "center";
      for (let i = 0; i < L; i++) {
        const c = seq(i);
        const wrong = c !== master[i];
        ctx.globalAlpha = strong || wrong ? 1 : 0.3;
        ctx.fillStyle = LETTER_COLORS[c];
        ctx.fillRect(x0 + i * cellW + 1, y + 1, cellW - 2, cellH - 2);
        ctx.fillStyle = "#fff";
        ctx.fillText(LETTERS[c], x0 + i * cellW + cellW / 2, y + cellH / 2 + 0.5);
      }
      ctx.globalAlpha = 1;
    };
    drawRow((i) => master[i], 0, tr("原版", "original"), true);
    for (let r = 0; r < SHOWN; r++) {
      const k = Math.floor((r * N) / SHOWN);
      drawRow((i) => pop[k * L + i], (r + 1.6) * cellH, r === 0 ? tr("抽查", "sample") : "", isMaster(k));
    }
    const top = h - chartH + 14;
    lineChart(ctx, { x: 40, y: top, w: w - 56, h: chartH - 30 }, [{ data: history, color: css("--blue") }], {
      xmax: 300,
      ymin: 0,
      ymax: 1,
      yTicks: [0, 0.5, 1],
      yFmt: (v) => `${Math.round(v * 100)}%`,
      xLabel: tr("代 →", "generations →"),
      yLabel: tr("和原版一字不差的比例", "share that exactly match the original"),
    });
    const share = Math.round(history[history.length - 1] * 100);
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 每抄一份平均错 <b>${(mu * L).toFixed(2)}</b> 个字母 · 原版占 <b>${share}%</b>`,
      `Generation <b>${gen}</b> · <b>${(mu * L).toFixed(2)}</b> wrong letters per copy on average · originals: <b>${share}%</b>`,
    );
  }

  let acc = 0;
  animate(host, (dt) => {
    if (play.isPlaying()) {
      acc += dt;
      while (acc > 0.08) {
        acc -= 0.08;
        generation();
      }
    }
    draw();
  });
  reset();
}
