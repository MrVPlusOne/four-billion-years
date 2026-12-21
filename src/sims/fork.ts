// The note on the first beat is the only piece of state in this model.
// Both the score and the optional sound use these same pitches.
import { tr } from "../i18n";
import { dot, line } from "./illustration";
import { animate, button, C, guide, label, markRestart, mix, readout, row, segmented, stepDots, stepText, wash } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { songbird } from "./songbird";

const ink = mix(C.ok, C.ink, 0.3);
const blue = mix(C.membrane, C.ink, 0.12);
const centre = { align: "center", halo: false, weight: 600, size: 13 } as const;
const frequencies = [392, 440, 523.25];
const phrase = (first: number) => [first, 1, 0, -1, 0];

export function mount(el: HTMLElement): void {
  const f = molecularFigure(el, 280, tr(
    "两只机械鸟。谱子上第一个音由各自记住的尾音决定。",
    "Two mechanical birds. Each starts on the last note it remembers.",
  ));
  const c = f.ctx, bird = songbird();
  const controls = row(f.host);
  let step = 0, pitch = 1;
  let playing = -1, start = 0;
  let audio: AudioContext | undefined;
  const first = () => step === 1 || step === 2 ? pitch : 0;
  const note = () => pitch === 1 ? tr("高音", "high") : tr("低音", "low");
  const advance = button(controls, "", () => update((step + 1) % 4), "btn-primary");
  advance.dataset.action = "advance";
  const listen = button(controls, tr("听甲，再听乙", "Hear A, then B"), sing);
  listen.hidden = !window.AudioContext;
  if (!listen.hidden) listen.dataset.action = "hear";
  const choices = segmented(row(f.host, "controls experiment-controls"), tr("只给甲听", "For A alone"), [
    { value: 1, label: tr("高音", "High") }, { value: -1, label: tr("低音", "Low") },
  ], 0, p => {
    pitch = p;
    update(1);
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(draw);
  update(0);
  // Only the reader plays the notes. Returning to the voice also stops
  // any duet still playing and restores the lecturer's low note.
  guide(el, i => {
    pitch = -1;
    update(i);
  });

  function update(i: number) {
    stop();
    step = i;
    if (step === 0 || step === 3) pitch = 1;
    advance.textContent = [
      tr("下一步", "Next step"), tr("下一步", "Next step"),
      tr("用乙补回甲", "Replace A from B"), tr("从头看", "Start over"),
    ][step];
    markRestart(advance, step === 3);
    choices.buttons.forEach((b, k) => {
      const selected = first() === (k === 0 ? 1 : -1);
      b.classList.toggle("on", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
    const words = [
      tr("把曲子和记住的尾音一起抄给两只鸟。它们都从平音起唱。给甲换个尾音试试。", "Copy the tune and the last note into both birds. Both start in the middle. Give A a new note."),
      tr(`只有甲听到了${note()}。同一条规矩，拿刚听见的音起头。下一句还会一样吗？`, `Only A heard the ${note()} note. Both start on the last note they heard. Will the tunes still match?`),
      tr(`甲从${note()}起，乙从平音起。要是甲坏了，只剩乙，照着乙再抄一份呢？`, `A starts ${note()}, B in the middle. If A breaks and all you have is B, what can you recover?`),
      tr("两只又唱齐了。乙从没听过你送给甲的那个音，抄多少遍也找不回来。", "They match again. No copy of B can tell you which note you gave A. B never heard it."),
    ];
    out.textContent = stepText(step + 1, 4) + " · " + words[step];
    listen.disabled = step === 1;
    f.redraw();
  }

  function draw() {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, 340, 280);
    const title = [tr("一份曲子", "One tune"), tr("只改甲的记忆", "Only A hears the change"),
      tr("第一声", "The first note"), tr("从乙再抄一份", "A fresh copy of B")][step];
    label(c, title, 170, 21, { ...centre, size: 15 });
    line(c, "M17 140H323", C.line, 1);
    for (const side of [0, 1]) {
      const y = 85 + 106 * side;
      const notes = phrase(side ? 0 : first());
      const colour = side ? ink : blue;
      const voice = side ? tr("乙", "B") : tr("甲", "A");
      const remembered = notes[0] === 0 ? tr("平音", "middle") : note();
      c.drawImage(bird, 5, y - 40, 94, 78);
      label(c, voice + " · " + remembered, 54, y + 41, { ...centre, color: colour });
      for (let j = -1; j <= 1; j++) {
        const yy = y + j * 17;
        line(c, `M107 ${yy}H322`, C.line, 1);
      }
      for (let j = 0; j < notes.length; j++) {
        const x = 127 + 44 * j, yy = y - notes[j] * 17;
        const active = playing === side * 5 + j;
        if (j === 0) {
          c.fillStyle = wash(colour, 0.09);
          c.fillRect(x - 16, y - 37, 32, 73);
          if (step === 1) {
            label(c, "?", x, y, { ...centre, size: 20, color: colour });
            continue;
          }
        }
        if (active) dot(c, x, yy, 13, wash(C.energy, 0.55));
        c.beginPath();
        c.ellipse(x, yy, 6.8, 4.9, -0.36, 0, 2 * Math.PI);
        c.fillStyle = !j || active ? colour : C.inkSoft;
        c.fill();
        line(c, `M${x + 6} ${yy}v-17`, c.fillStyle, 1.5);
      }
    }
    stepDots(c, step + 1, 4, 170, 262, ink);
  }

  function stop() {
    if (audio) void audio.close();
    audio = undefined;
    playing = -1;
    listen.textContent = tr("听甲，再听乙", "Hear A, then B");
  }

  function sing() {
    if (audio) {
      stop();
      f.redraw();
      return;
    }
    const ctx = audio = new AudioContext();
    listen.textContent = tr("停止", "Stop");
    start = ctx.currentTime;
    const notes = [...phrase(first()), ...phrase(0)];
    notes.forEach((p, i) => {
      const at = start + i * 0.23 + (i >= 5 ? 0.32 : 0);
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = frequencies[p + 1];
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.09, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.21);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.22);
      if (i === notes.length - 1) osc.onended = () => {
        if (audio !== ctx) return;
        stop();
        f.redraw();
      };
    });
  }
  // The audio clock keeps time even when the score scrolls out of view.
  animate(f.host, () => {
    if (!audio) return;
    const t = audio.currentTime - start;
    const i = t < 1.15 ? Math.floor(t / 0.23) : t < 1.47 ? -1 : Math.floor((t - 0.32) / 0.23);
    if (i === playing) return;
    playing = i;
    f.redraw();
  });
}
