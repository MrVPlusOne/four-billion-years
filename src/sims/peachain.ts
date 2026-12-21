import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, C, guide, markRestart, readout, reducedMotion, row, slider, stage, stepText } from "./lib";
import { DRY, harvest, inherit, type Pea } from "./pea-coat-model";
import { drawHarvest, drawPair, peaX, peaY, pitch } from "./pea-coat-art";

const W = 340, H = 370;
const durations = [1.8, 2.8, 2.1, 3.6];

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const plate = row(host, "experiment-plate");
  const s = stage(plate, H / W, H * 1.35, resize, H / W);
  s.canvas.style.background = C.paper;
  const targets = row(plate, "");
  targets.style.cssText = "width:0;height:0;position:relative;transform-origin:top left";
  const tally = document.createElement("div");
  tally.className = "readout experiment-result";
  plate.after(tally);
  const controls = row(host), more = row(host);
  controls.style.gap = more.style.gap = "6px";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const pair = [inherit(true, false), inherit(false, false)];
  const still = reducedMotion();
  let step = 0, t = still ? 1 : 0, auto = true;
  let sync = false, batch = false, dirty = true, focused = false;
  let crop: Pea[][] = [], selected: Pea, saved = 1;
  let scale = 1, total = 0, double = 0, tallied = false;

  const play = stepPlayer(controls, true, running => {
    if (!running) return;
    auto = true;
    if (t === 1) enter(Math.min(3, step + 1));
  });
  const back = button(controls, tr("上一步", "Back"), () => {
    play.set(false);
    enter(step - 1, 1);
  });
  const next = button(controls, tr("下一步", "Next"), () => {
    singleStep(step + 1);
    if (step === 3) scrub.focus({ preventScroll: true });
  }, "btn-primary");

  const scrub = slider(controls, {
    label: tr("鲜豆", "Fresh"), min: 0, max: DRY, step: 1, value: 0, fmt: () => tr("晒干", "Dry"),
    onInput: value => {
      if (play.isPlaying()) play.set(false);
      t = value / DRY;
      dirty = true;
    },
  }).input;
  const slide = scrub.parentElement!;
  slide.style.flex = "1";
  scrub.style.cssText = "min-width:0;width:0;flex:1;height:40px";
  scrub.setAttribute("aria-label", tr("从鲜豆拖到晒干", "Drying progress from fresh to dry"));
  slide.lastElementChild!.setAttribute("style", "min-width:0;font-size:13px");

  const restart = button(more, tr("从头看", "Restart"), () => {
    sync = false;
    singleStep(0);
    next.focus({ preventScroll: true });
  });
  markRestart(restart, true);
  const match = button(more, "", () => {
    play.set(false);
    sync = !sync;
    update();
  });
  const many = button(more, "", () => {
    play.set(false);
    if (!batch) saved = t;
    if (batch || !crop.length) newCrop();
    batch = true;
    enter(3);
  });
  const returnToPair = button(more, tr("回到两颗豆", "Back to pair"), () => {
    play.set(false);
    batch = false;
    enter(3, saved);
    many.focus({ preventScroll: true });
  });
  more.prepend(returnToPair);
  next.dataset.action = "advance";
  match.dataset.action = "experiment";
  many.dataset.action = "many";
  returnToPair.dataset.action = "return";
  more.classList.add("experiment-controls");
  host.querySelectorAll<HTMLButtonElement>("button").forEach(b => {
    b.style.minHeight = "40px";
    b.style.flex = b.classList.contains("btn-play") ? "0 0 auto" : "1 1 auto";
    b.style.paddingInline = "7px";
  });

  function singleStep(i: number) {
    play.set(false);
    enter(i, still ? 1 : 0);
    if (!still) play.set(true);
    auto = false;
  }

  function enter(i: number, progress = 0) {
    step = i; t = progress;
    if (step === 3) scrub.value = String(Math.round(t * DRY));
    update();
  }

  function update() {
    const drying = step === 3;
    back.disabled = !step;
    back.style.display = next.style.display = drying ? "none" : "";
    slide.style.display = drying ? "" : "none";
    more.style.display = drying ? "" : "none";
    restart.style.display = match.style.display = batch ? "none" : "";
    returnToPair.style.display = targets.style.display = batch ? "" : "none";
    match.textContent = sync ? tr("恢复原样", "Undo sync") : tr("让皮同步缩", "Sync coat");
    many.textContent = batch ? tr("再结几荚", "New crop") : tr("多结几荚", "More pods");
    next.textContent = step === 2 ? tr("晒干", "Dry both") : tr("下一步", "Next");
    const sentence = [
      tr("豆子里的小苗叫胚，精子和卵细胞各给它带来一份拷贝。",
        "Each embryo gets one copy from the sperm and one from the egg, both from the same plant."),
      tr("右边少了这种酶，别的酶还能帮着做淀粉，留下的散糖却多了。",
        "Other enzymes still make starch on the right, but more sugar stays loose."),
      tr("糖散着，溶在水里的颗粒就多，右边的胚隔着细胞膜吸进的水也更多。",
        "Loose sugar means more dissolved particles, so more water crosses the cell membranes on the right."),
      sync ? tr("糖和水都没变，只让种皮跟胚一起缩，右边的褶子还在吗？",
        "With the same sugar and water, what if the coat shrinks as much as the embryo?")
        : tr("右边的胚失水缩得多，种皮缩得少，多出来的皮就挤出了褶子。",
          "On the right the embryo shrinks more than the seed coat as it dries, and the extra skin buckles."),
    ][step];
    tally.hidden = !batch;
    if (batch) cropNote();
    else out.textContent = stepText(step + 1, 4) + " · " + sentence;
    dirty = true;
  }

  function cropNote() {
    tallied = t === 1;
    tally.hidden = !tallied;
    tally.textContent = tr(`两份都坏 · ${double} / ${total} 颗`, `Both copies broken · ${double} of ${total} peas`);
    out.textContent = tallied
      ? tr("每颗豆有四分之一的机会拿到两份坏拷贝。点一颗看看。",
        "Each pea has a one-in-four chance of two broken copies. Pick one to check.")
      : tr("这株豌豆又用自己的花粉结了六荚，拖到右边一起晒干，点一颗看它的两份拷贝。",
        "Six pods from the same self-pollinating plant. Drag right to dry them all, then tap a pea to see its two copies.");
  }

  // Native radio buttons give a crop one tab stop and arrow-key selection.
  function newCrop(random = Math.random) {
    crop = harvest(random);
    selected = crop[0][0];
    const peas = crop.flat();
    total = peas.length;
    double = peas.filter(p => !p.sperm && !p.egg).length;
    targets.textContent = "";
    const copy = (good: boolean) => good ? tr("好", "working") : tr("坏", "broken");
    crop.forEach((pod, i) => pod.forEach((pea, j) => {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "pea-in-pod";
      input.checked = selected === pea;
      input.setAttribute("aria-label", tr(
        `第 ${i + 1} 荚第 ${j + 1} 颗，精子带来${copy(pea.sperm)}拷贝，卵细胞带来${copy(pea.egg)}拷贝，散糖 ${pea.inside.loose} 份`,
        `Pod ${i + 1}, pea ${j + 1}. Sperm copy ${copy(pea.sperm)}, egg copy ${copy(pea.egg)}, ${pea.inside.loose} parts of sugar left loose.`,
      ));
      input.style.cssText = `position:absolute;opacity:0;margin:0;cursor:pointer;width:${pitch}px;height:${pitch}px;left:${peaX(pod, j) - pitch / 2}px;top:${peaY(i) - pitch / 2}px`;
      input.onchange = () => { selected = pea; dirty = true; };
      input.onfocus = () => { focused = true; dirty = true; };
      input.onblur = () => { focused = false; dirty = true; };
      targets.appendChild(input);
    }));
  }

  function resize() {
    scale = Math.min(s.w / W, s.h / H);
    targets.style.transform = `translate(${(s.w - W * scale) / 2}px, ${-s.h}px) scale(${scale})`;
    dirty = true;
    if (el.dataset.lectureStep !== undefined) draw();
  }

  function draw() {
    dirty = false;
    const { ctx } = s, frame = step === 3 ? Math.round(t * DRY) : 0;
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.save();
    ctx.translate((s.w - W * scale) / 2, 0); ctx.scale(scale, scale);
    ctx.lineJoin = ctx.lineCap = "round";
    if (batch && tallied !== (t === 1)) cropNote();
    if (batch) drawHarvest(ctx, crop, selected, frame, focused);
    else drawPair(ctx, pair, step, t, frame, sync);
    ctx.restore();
  }

  resize(); update(); draw();
  guide(el, (part, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      focused = false;
      batch = part >= 5;
      sync = part === 4;
      if (batch) {
        saved = 1;
        newCrop(random);
      }
    }
    // The first 120 ticks dry the peas. A later tick selects one of the
    // original, keyboard-accessible radio targets, in pod order.
    enter(Math.min(part, 3), Math.min(1, tick / DRY));
    if (batch && tick > DRY) {
      const i = tick - DRY - 1;
      selected = crop.flat()[i];
      (targets.children[i] as HTMLInputElement).checked = true;
    }
    draw();
  }, [0, 0, 0, 0, 0, 1487, 7291]);
  play.animate(s.canvas, dt => {
    if (play.isPlaying()) {
      if (t < 1) {
        t = still ? 1 : Math.min(1, t + dt / durations[step]);
        if (step === 3) scrub.value = String(Math.round(t * DRY));
        dirty = true;
        if (t === 1 && (!auto || step === 3)) play.set(false);
      } else if (play.read(dt)) enter(step + 1);
    }
    if (dirty) draw();
  });
}
