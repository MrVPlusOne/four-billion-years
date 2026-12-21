import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { betAnswered, guide as teach, button, C, markRestart, readout, reducedMotion, row, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { comparison, components, energyArt, height } from "./electronenergy-art";
import { flashArt } from "./electronenergy-flashes";
import { flashes, machines, missPercent, places, transfer, waterSplitters, type Light } from "./electronenergy-model";

const guide = () => [
  tr("两处叶绿素各有自己的电子，先看第一处见光时会怎样。", "Each patch of chlorophyll has its own electrons. Watch the first patch catch the light."),
  tr("第一处借光送走一颗电子，拆水机器从水里给它补上一颗。", "Light lifts an electron out of the first site, and the water splitter replaces it."),
  tr("电子顺着台阶往下传，放出的能量帮橙色的质子过了膜。", "As the electron drops down the steps, some of its energy helps move a proton across the membrane."),
  tr("第二处借光送出自己的电子，供造糖用，刚才下楼的那颗补上空位。", "Light lifts the second site’s electron to help make sugar, and the one coming downhill takes its place."),
  tr("光合作用靠两次见光把电子送上坡，呼吸链里电子一路下坡。", "Light gives electrons two lifts in photosynthesis. In respiration they go downhill."),
];

const single = () => [
  tr("这台机器刚放完氧，按「闪一下」，看它补到第几颗电子才再放氧。", "This machine just released oxygen. Flash the light once for each electron it supplies."),
  tr("第一闪，叶绿素送走一颗电子，拆水机器给它补上一颗。", "Flash one. The splitter replaces the electron that chlorophyll just sent away."),
  tr("第二闪，又补了一颗，圆盘走了半圈。", "Flash two. Another electron supplied, halfway round the dial."),
  tr("第三闪，已经补了三颗电子，还没见氧气。", "Flash three. Three electrons supplied and still no oxygen."),
  tr("第四闪才见氧气，这一轮两分子水共交出四颗电子，放出四颗质子和一分子氧气。", "Flash four. Two water molecules yield four electrons, four protons and one O₂."),
];

type Mode = "guide" | "light" | "one" | "many";

/** Follow the two light reactions, then zoom in on the water-donating side. */
export function mount(el: HTMLElement) {
  const story = guide(), closeup = single();
  const f = molecularFigure(el, height, story[0]);
  const { ctx, host } = f;
  const canvas = ctx.canvas;
  canvas.style.background = C.paper;
  const art = components(), energy = energyArt(ctx, art);
  let lens: ReturnType<typeof flashArt> | undefined;
  const answered = betAnswered("breathwater", refresh);
  const still = reducedMotion();
  let mode: Mode = "guide", step = 0;
  let light: Light = "first", move = transfer(2, light), sent = 0;
  let dark = false, misses = false, batch = waterSplitters(false);
  let t = 1, elapsed = 0, paused = false;
  const ctl = row(host), choices = row(host), settings = row(host);
  const play = stepPlayer(ctl, false, on => {
    paused = !on && t < 1;
    if (on && t === 1) advance();
  });
  const player = ctl.querySelector<HTMLButtonElement>(".btn-play")!;
  const next = button(ctl, "", () => {
    play.set(false);
    if (finished()) restart();
    else advance();
  }, "btn-primary");
  const reset = button(ctl, tr("重来", "Reset"), restart);
  const back = button(ctl, "", () => {
    if (mode === "many") {
      mode = "one";
      restart();
    } else {
      mode = "guide";
      step = 4;
      stop();
    }
  });
  const zoom = button(ctl, tr("放大拆水", "Zoom in"), openLens);
  const group = button(ctl, tr(`看 ${machines} 台`, `See ${machines}`), () => {
    mode = "many";
    dark = misses = false;
    restart();
  }, "btn-primary");
  const beams = ["first", "second", "both"] as const;
  const names = [tr("只照第一处", "First only"), tr("只照第二处", "Second only"), tr("两处都照", "Both")];
  const lights = beams.map((v, i) => button(choices, names[i], () => {
    const stored = mode === "light" ? move.remaining : 2;
    if (mode !== "light") sent = 0;
    mode = "light"; light = v;
    play.set(false);
    startTransfer(stored);
    if (!still && !blocked()) play.set(true);
  }));
  const start = button(settings, tr("暗处起步", "Dark start"), () => { dark = !dark; restart(); });
  const miss = button(settings, tr(`漏拍 ${missPercent}%`, `${missPercent}% misses`), () => { misses = !misses; restart(); });
  next.dataset.action = "advance";
  zoom.dataset.action = "zoom";
  group.dataset.action = "group";
  choices.classList.add("experiment-controls");
  settings.classList.add("experiment-controls");
  start.dataset.action = "dark";
  miss.dataset.action = "misses";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  // readout() holds the tallest line count using integer CSS pixels.
  out.style.lineHeight = "26px";
  // Keep the narration beside its frame even in browsers without CSS :has().
  if (!CSS.supports("selector(:has(*))")) host.prepend(out);
  for (const r of [ctl, choices, settings]) {
    r.style.columnGap = "6px";
    for (const b of r.querySelectorAll("button")) {
      b.style.minHeight = "40px";
      b.style.paddingInline = "8px";
      if (r !== ctl) b.style.flexGrow = "1";
    }
  }

  function blocked() {
    return (light === "first" && move.remaining === places) || (light === "second" && move.remaining === 0);
  }

  function finished() {
    if (mode === "light") return blocked();
    return mode === "guide" ? step === 4 : batch.oxygen.length === (mode === "one" ? 4 : flashes);
  }

  function stop() {
    play.set(false);
    t = 1; paused = false;
    refresh();
  }

  function restart() {
    if (mode === "guide") step = 0;
    else if (mode === "light") {
      mode = "guide"; step = 4;
    } else batch = waterSplitters(mode === "many", dark && mode === "many", misses && mode === "many");
    stop();
  }

  function openLens() {
    if (!lens) lens = flashArt(ctx, art);
    mode = "one";
    restart();
  }

  function begin() {
    elapsed = 0;
    t = still ? 1 : 0;
    if (finished()) play.set(false);
    paused = false;
    refresh();
  }

  function startTransfer(stored: number) {
    move = transfer(stored, light);
    sent += move.out;
    begin();
  }

  function advance() {
    if (mode === "light") return startTransfer(move.remaining);
    if (mode === "guide") step++;
    else batch.flash();
    begin();
  }

  function message() {
    if (mode === "guide") return (step ? stepText(step, 4) + " · " : "") + story[step];
    if (mode === "light") {
      if (light === "first") return blocked()
        ? tr("四个位置都满了，第一处再见光也送不出电子，试试只照第二处。", "All four places are full. The first site is stuck. Try lighting just the second.")
        : tr("只照第一处，电子送到中间就停了。", "Only the first site gets light, so electrons collect in the middle.");
      if (light === "second") return blocked()
        ? tr("中间的电子用完了，第二处缺了补给，试试两处都照。", "The supply has run out. Try lighting both sites.")
        : tr("只照第二处，每送走一颗电子，中间就少一颗。", "Only the second site gets light. Each time it sends an electron on, it uses one from the middle.");
      return move.out
        ? tr("两处都见光，中间送走一颗就补进一颗，接力能一直传下去。", "With light at both sites, each electron taken from the middle is replaced. The relay keeps going.")
        : tr("中间空了，第一处先补进一颗，下一回第二处就能接上。", "The middle was empty. The first site supplies an electron for the next turn.");
    }
    const n = batch.oxygen.length;
    if (mode === "one") return closeup[n];
    if (!n) {
      if (misses) return tr(`假设每台每闪有 ${missPercent}% 的机会漏拍，彼此独立，看高峰会怎样。`, `Each machine now has an independent ${missPercent}% chance of missing each flash. What happens to the peaks?`);
      return dark
        ? tr("在暗处待过，许多机器已走了一步，这里让每台都从第一格起步。", "Many machines start one step ahead after time in the dark. Here we give them all that head start.")
        : tr(`让 ${machines} 台都从刚放完氧起步，连闪 ${flashes} 次，再换成「暗处起步」比一比。`, `Start all ${machines} just after releasing oxygen. Try ${flashes} flashes, then compare with a dark start.`);
    }
    const count = batch.oxygen[n - 1];
    const result = count
      ? tr(`第 ${n} 闪，${count} 台放氧。`, `Flash ${n} · ${count} released O₂. `)
      : tr(`第 ${n} 闪，没有放氧。`, `Flash ${n} · No O₂. `);
    if (misses) return result + (n === flashes
      ? tr("每台仍走四步，漏拍只是让它们错开、让高峰变矮的一种原因。", "Each still takes four steps. Misses are one way the machines can fall out of sync and the peaks can fade.")
      : tr("漏拍的机器停在原地，别的继续走。", "Machines that miss this flash stay put. The others advance."));
    const first = batch.oxygen.indexOf(machines) + 1;
    const second = batch.oxygen.indexOf(machines, first) + 1;
    if (dark && n === flashes) return tr("实验里，叶片也在第三闪放氧最多，后面的峰却越来越矮，试试让机器漏拍。", "Real leaves also peak on flash three, but later peaks fade. Try letting some machines miss a flash.");
    if (second) return result + (dark
      ? tr(`第一座峰提前到第 ${first} 闪，下一座在第 ${second} 闪，仍隔四闪。`, `The first peak came early, on flash ${first}. The next came on ${second}, still four apart.`)
      : tr(`头两座峰在第 ${first}、${second} 闪，隔了四闪，换个起点试试。`, `The peaks at ${first} and ${second} are four flashes apart. Try a dark start.`));
    return result + (first
      ? tr(`第一座峰在第 ${first} 闪，下一座呢？`, `First peak at flash ${first}. When is the next one?`)
      : tr(`每台都走到了第 ${batch.step[0]} 格。`, `Every dial is at step ${batch.step[0]}.`));
  }

  function toggle(b: HTMLButtonElement, on: boolean) {
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  }

  function refresh() {
    const comparing = mode === "guide" && step === 4;
    const main = comparing || mode === "light";
    const done = finished();
    const flash = mode === "one" || mode === "many";
    next.textContent = done ? tr("↺ 从头看", "↺ Restart") : flash ? tr("闪一下", "Flash") : tr("下一步", "Next");
    markRestart(next, done);
    player.style.display = done ? "none" : "";
    if (flash && !play.isPlaying()) player.textContent = tr("▶ 连闪", "▶ Play");
    reset.style.display = flash && !done ? "" : "none";
    zoom.style.display = main ? "" : "none";
    back.style.display = flash || (mode === "light" && !done) ? "" : "none";
    back.textContent = mode === "many" ? tr("看一台", "One") : tr("回到对照", "Compare");
    group.style.display = mode === "one" && done ? "" : "none";
    choices.style.display = main ? "" : "none";
    settings.style.display = mode === "many" ? "" : "none";
    lights.forEach((b, i) => toggle(b, mode === "light" && light === beams[i]));
    toggle(start, dark); toggle(miss, misses);
    if (!main) canvas.style.cursor = "";
    const text = message();
    if (out.textContent !== text) out.textContent = text;
    let alt = text;
    if (comparing && answered()) alt += tr("呼吸链末端，氧气接手电子，生成水。", "Oxygen takes the electrons at the end of the respiratory chain and water forms.");
    if (mode === "light") alt += tr(`中间有 ${move.remaining} 颗，已送出 ${sent} 颗。`, ` ${move.remaining} held, ${sent} sent on.`);
    if (mode === "many" && batch.oxygen.length) alt += tr("每闪放氧数依次为 ", " O₂ per flash: ") + batch.oxygen.join(", ");
    canvas.setAttribute("aria-label", alt);
    f.redraw();
  }

  function overSplitter(e: MouseEvent) {
    if (mode !== "light" && !(mode === "guide" && step === 4)) return false;
    const rect = canvas.getBoundingClientRect(), scale = rect.height / height;
    const x = (e.clientX - rect.left - rect.width / 2) / scale + 170;
    const y = (e.clientY - rect.top) / scale;
    return x >= 5 && x <= 118 && y >= 216 && y <= 320;
  }
  canvas.addEventListener("click", e => { if (overSplitter(e)) openLens(); });
  canvas.addEventListener("mousemove", e => { canvas.style.cursor = overSplitter(e) ? "zoom-in" : ""; });

  f.drawWith(() => {
    ctx.lineCap = ctx.lineJoin = "round";
    if (mode === "one") lens!.one(batch, t);
    else if (mode === "many") lens!.many(batch, misses, t);
    else if (mode === "light") energy.free(light, move, sent, t);
    else if (step === 4) comparison(ctx, art, answered(), t);
    else energy.guide(step, t, el.dataset.lectureStep !== undefined);
  });
  refresh();

  // The two light switches share the same four storage places. Carry their
  // contents across each change, even when the viewer lands in mid-experiment.
  teach(el, (part, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      elapsed = 0;
      if (part === 0) mode = "guide";
      else if (part === 1) {
        mode = "light";
        sent = 0;
        move = transfer(2, "first");
      } else {
        if (!lens) lens = flashArt(ctx, art);
        mode = part === 2 ? "one" : "many";
        dark = part >= 4;
        misses = part === 5;
        batch = waterSplitters(mode === "many", dark, misses);
      }
    }
    const count = Math.ceil(tick / 100);
    t = still ? 1 : 1 + tick / 100 - count;
    if (mode === "guide") step = count;
    else if (mode === "light") {
      for (let i = Math.max(0, Math.ceil(previous / 100)); i < count; i++) {
        light = i < 2 ? "first" : i < 6 ? "second" : "both";
        move = transfer(i ? move.remaining : 2, light);
        sent += move.out;
      }
    } else {
      while (batch.oxygen.length < count) batch.flash();
    }
    paused = t < 1;
    refresh();
  });
  play.animate(host, dt => {
    if (paused || (t === 1 && !play.isPlaying())) return;
    elapsed += dt;
    if (t < 1) {
      const duration = mode === "many" ? 0.38 : mode === "light" ? 1.16 : 0.85;
      t = Math.min(1, t + dt / duration);
      f.redraw();
    }
    if (!play.isPlaying()) return;
    if (mode === "guide" ? t === 1 && play.read(dt) : elapsed >= (mode === "many" ? 0.64 : 1.38)) advance();
  }, () => !paused && t < 1);
}
