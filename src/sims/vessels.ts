import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, guide as teach, markRestart, readout, reducedMotion, row, segmented, stage, stagePoint, stepText } from "./lib";
import { vesselArt, type View } from "./vessels-art";
import { cellRadius, distanceTo, threshold, vesselBed, type Point, type Vessel } from "./vessels-model";

type Tool = "clip" | "probe" | "demand";

export function mount(el: HTMLElement) {
  const notes = [
    tr("圈里的细胞缺氧，放出一种叫 VEGF 的信号，越靠近它，信号越浓。",
      "The circled cell is short of oxygen and releases a signal called VEGF, strongest near the cell."),
    tr("左边的血管上，朝着细胞的受体接住了更多信号，新芽就从这儿冒出来。",
      "Receptors on the side facing the cell catch more VEGF, and a sprout emerges there."),
    tr("左边压力高，新芽也长到了细胞旁，可末端没接上，血穿不过去。",
      "Pressure is higher on the left, but the sprout beside the cell still has no way out."),
    tr("先把左边的压力降下来，直到两边的液柱一样高。",
      "Lower the pressure on the left until the two columns are level."),
    tr("接上出口了，可两头压力一样，血还是不往前流。",
      "The ends join, but with equal pressure at both ends the blood stays still."),
    tr("升高左边的压力，血就流过来了，氧气扩散到细胞，细胞便停发信号。",
      "Higher pressure on the left drives blood through, and the cell falls quiet as oxygen diffuses in."),
    tr("夹住远处的入口，细胞离管壁还是那么近，却又缺氧了。",
      "Clip the inlet farther back and the cell runs low again, just as close to the vessel as before."),
    tr("从上面接一条旁路，血就能绕过夹子，又给这颗细胞送来氧气。",
      "A bypass from above brings blood around the clip and oxygen back to the cell."),
  ];
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.82, 538, draw, 0.99);
  // The probe's numbers must stay with the map. Instructions can be
  // longer, so keep them out of the space reserved for measurements.
  const measurement = row(host, "readout experiment-result");
  measurement.setAttribute("aria-live", "polite");
  measurement.hidden = true;
  const art = vesselArt(s);
  const still = reducedMotion();
  let m = vesselBed();
  const view: View = { step: 0, elapsed: 3, time: 0, wide: false, zoom: 0, buds: [], growth: 0, probe: 0, selection: undefined };
  let advancing = false, growing = false, finished = false, carry = 0;
  let tool: Tool = "clip";
  const clipHint = tr("点一段血管夹住它，再点松开。", "Tap a vessel to clip it. Tap again to release it.");
  let hint = "", lastDescription = "";
  const controls = row(host);
  const play = stepPlayer(controls, false, on => {
    if (!on) { advancing = false; return; }
    if (!view.wide && view.elapsed >= 3) show(view.step === notes.length - 1 ? 0 : view.step + 1);
  });
  const back = button(controls, tr("上一步", "Back"), () => manual(view.step - 1));
  const next = button(controls, "", () => {
    if (view.wide) return manual(0);
    if (view.step < notes.length - 1) return manual(view.step + 1);
    explore(false);
  }, "btn-primary");
  const grow = button(controls, "", () => {
    if (still) {
      for (let j = 0; j < 24; j++) m.signalStep();
      view.buds = m.sprout();
      finishGrowth();
      settle();
    } else {
      growing = !growing;
      if (growing) play.set(true);
    }
    guide();
  });
  const reset = button(controls, tr("复原", "Reset"), () => explore(true));
  const tools = row(host);
  const modes = segmented<Tool>(tools, "", [
    { label: tr("夹放", "Clip"), value: "clip" },
    { label: tr("查氧", "Probe"), value: "probe" },
    { label: tr("多耗氧", "Use O₂"), value: "demand" },
  ], tool, mode => {
    tool = mode;
    view.selection = undefined;
    view.probe = -1;
    guide();
  });
  const bypass = button(tools, "", switchBypass);
  modes.buttons[1].dataset.action = "probe";
  next.dataset.action = "advance";
  grow.dataset.action = "grow";
  bypass.dataset.action = "bypass";
  tools.classList.add("experiment-controls");
  function switchBypass() {
    const wasUpper = m.upper.open;
    m.upper.open = !wasUpper && !m.lower.open;
    m.lower.open = wasUpper;
    m.upper.clipped = m.lower.clipped = false;
    view.selection = undefined;
    change();
    if (m.upper.open) return guide(tr("上方接通了，看看血能不能绕过夹子。", "The upper bypass is in. Can blood get around the clip?"));
    if (!m.lower.open) return guide(tr("旁路拆掉了，再按一次就接回上方。", "The bypass is out. Press again to reconnect it above."));
    guide(m.lower.q ? tr("下方有血流过，看看它能送到哪儿。", "Blood is flowing below. How far does the oxygen reach?")
      : tr("下方这条旁路两头压力一样，血过不去。", "Both ends of the lower bypass are at the same pressure. No blood flows through."));
  }
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  for (const b of host.querySelectorAll("button")) b.style.minHeight = "40px";
  controls.style.columnGap = tools.style.columnGap = "6px";
  controls.insertBefore(grow, next);
  controls.insertBefore(reset, next);
  s.canvas.style.touchAction = "manipulation";

  function manual(i: number) {
    play.set(false);
    if (!view.wide && i > view.step && view.elapsed < 3) complete();
    show(i);
    advancing = !still;
  }

  function show(i: number, jump = still || view.wide || i < view.step) {
    if (view.wide) {
      m = vesselBed();
      view.wide = false;
      view.selection = undefined;
      view.buds = [];
      view.zoom = 0;
    }
    view.step = i;
    view.elapsed = 0;
    growing = finished = false;
    for (const e of m.middle) e.open = i > 2;
    m.join.open = i > 4;
    m.middle[0].clipped = i >= 6;
    m.upper.open = false;
    m.flow(i === 3 || i === 4);
    if (jump) complete();
    guide();
  }

  function connect() {
    if (view.step === 2) for (const e of m.middle) e.open = true;
    if (view.step === 4) m.join.open = true;
    if (view.step === 7) m.upper.open = true;
    m.flow(view.step === 3 || view.step === 4);
  }

  function complete() {
    connect();
    view.elapsed = 3;
    settle();
  }

  function settle() {
    m.oxygen.step(320);
    art.invalidate();
  }

  function explore(fresh: boolean) {
    if (fresh) {
      m = vesselBed();
      for (const e of m.middle) e.open = true;
      m.join.open = true;
      m.middle[0].clipped = true;
    }
    if (fresh || view.elapsed < 3) complete();
    view.wide = true;
    view.zoom = still || fresh ? 1 : 0;
    view.selection = undefined;
    view.buds = [];
    view.growth = 0;
    for (let j = 0; j < 24; j++) m.signalStep();
    growing = finished = advancing = false;
    modes.set("clip");
    play.set(!still);
    guide(tr("夹子先别动，把旁路换到下面，还能给圈里的细胞送氧吗？",
      "Leave the clip in place. Can the lower bypass still supply the circled cell?"));
  }

  function guide(message = "") {
    const far = view.wide, last = view.step === notes.length - 1;
    back.style.display = far ? "none" : "";
    back.disabled = view.step === 0;
    grow.style.display = reset.style.display = tools.style.display = far ? "" : "none";
    next.textContent = far ? tr("从头看", "Restart") : last ? tr("自己试", "Explore") : tr("下一步", "Next");
    markRestart(next, far);
    if (still) controls.querySelector<HTMLElement>(".btn-play")!.style.display = far ? "none" : "";
    s.canvas.tabIndex = far ? 0 : -1;
    s.canvas.style.cursor = far ? "crosshair" : "";
    if (!far) {
      hint = stepText(view.step + 1, notes.length) + " · " + notes[view.step];
    } else {
      grow.textContent = still ? tr("长一步", "Sprout") : growing ? tr("停长", "Stop") : tr("长新芽", "Grow");
      bypass.textContent = tr("旁路", "Bypass") + (m.upper.open ? " ↑" : m.lower.open ? " ↓" : tr(" 无", " off"));
      hint = message || (tool === "probe" ? tr("点一颗细胞，看看它离管壁多远，氧气够不够。", "Pick a cell to check its distance from the wall and its oxygen level.")
        : tool === "demand" ? tr("点一处让这片细胞多耗氧，再点一次复原。", "Tap a patch to raise its oxygen use. Tap it again to undo.")
        : growing ? tr("新芽朝信号浓的地方长，两条枝碰到一起，就接成了新路。", "Sprouts follow stronger signals. Where branches meet, a new route opens.")
        : finished ? tr("长芽暂时停了，试试夹住别处，或让一片细胞多耗氧。", "Growth has paused. Try a clip elsewhere or raise oxygen use in a patch.")
        : clipHint);
    }
    draw();
  }

  function change() {
    m.flow();
    if ((!play.isPlaying() || still) && el.dataset.lectureStep === undefined) settle();
  }

  function finishGrowth() {
    if (!view.buds.length) {
      growing = false;
      finished = true;
      return;
    }
    m.edges.push(...view.buds);
    if (tool === "clip") hint = tr("新芽碰到别的血管就接上了，看看哪条路有血流过。", "When sprouts meet other vessels, they join. Which routes carry blood?");
    view.buds = [];
    view.growth = 0;
    m.flow();
  }

  function act(p: Vessel | Point) {
    view.selection = undefined;
    if ("path" in p) {
      p.clipped = !p.clipped;
      hint = clipHint;
      change();
      draw();
    } else if (tool === "probe") {
      view.probe = m.cells.indexOf(p);
      guide();
    } else {
      const i = m.cells.indexOf(p);
      const old = m.cells[m.demand];
      m.useMore(old && Math.hypot(old.x - p.x, old.y - p.y) < 8 ? -1 : i);
      if ((!play.isPlaying() || still) && el.dataset.lectureStep === undefined) settle();
      guide(m.demand === -1 ? "" : tr("虚线圈里用氧多了，看看新芽会从哪里冒出来。", "The dashed patch uses more oxygen. Where will sprouts appear?"));
    }
  }

  s.canvas.addEventListener("click", ev => {
    if (!view.wide) return;
    const p = art.point(...stagePoint(s, ev));
    // Keep the hit radius in screen pixels when the map fits a short viewport.
    const scale = s.w / s.canvas.getBoundingClientRect().width;
    let near: Point | Vessel | undefined;
    let best = 21 * scale / art.scale;
    for (const o of tool === "clip" ? m.edges : m.cells) {
      if ("path" in o && !o.open) continue;
      const d = "path" in o ? distanceTo(p, o) : Math.hypot(o.x - p.x, o.y - p.y);
      if (d < best) { near = o; best = d; }
    }
    if (near) act(near);
  });

  s.canvas.addEventListener("keydown", ev => {
    if (!view.wide) return;
    const list: (Vessel | Point)[] = tool === "clip" ? m.edges.filter(e => e.open) : m.cells;
    const selected = view.selection || list[0];
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      act(selected);
    } else if (ev.key.startsWith("Arrow")) {
      ev.preventDefault();
      const dir = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : -1;
      view.selection = list[(list.indexOf(selected) + dir + list.length) % list.length];
    } else return;
    view.selection = view.selection || selected;
    draw();
  });
  s.canvas.addEventListener("focus", () => {
    if (!view.wide) return;
    view.selection = tool === "clip" ? m.middle[0] : m.cells[0];
    draw();
  });
  s.canvas.addEventListener("blur", () => { view.selection = undefined; draw(); });

  function draw() {
    if (!view.wide || !play.isPlaying() || still) paint();
  }

  function paint() {
    const n = art.draw(m, view);
    const probing = view.wide && tool === "probe" && view.probe >= 0;
    if (out.textContent !== hint) out.textContent = hint;
    measurement.toggleAttribute("hidden", !probing);
    if (probing) {
      const p = m.cells[view.probe];
      let d = Infinity;
      for (const e of m.edges) if (e.open) d = Math.min(d, distanceTo(p, e) - e.r);
      const distance = (d / (2 * cellRadius)).toFixed(1);
      const level = (Math.floor(m.oxygen.c[m.sample[view.probe]] * 100) / 100).toFixed(2);
      const text = tr(`离管壁 ${distance} 个细胞宽，氧量 ${level}（相对值，图里以 ${threshold} 为界）。`,
        `Wall ${distance} cell widths away · relative O₂ ${level} (model cutoff ${threshold}).`);
      if (measurement.textContent !== text) measurement.textContent = text;
    }
    const status = m.oxygen.c[m.sample[0]] >= threshold ? tr("圈内够氧", "Circled cell has enough oxygen") : tr("圈内缺氧", "Circled cell is low on oxygen");
    const desc = view.wide ? status + tr(`，共 ${n} 颗够氧。用方向键选，回车操作。`,
      `. ${n} have enough oxygen. Arrows select, Enter acts.`) : status;
    if (lastDescription !== desc) s.canvas.setAttribute("aria-label", lastDescription = desc);
  }

  m.oxygen.step(160);
  guide();
  // Each close-up takes three model seconds. Keep the same tissue and
  // oxygen field through the pullback, both bypasses and the growth trial.
  teach(el, (_, at, previous) => {
    if (previous < 0) {
      play.set(false);
      m = vesselBed();
      m.oxygen.step(160);
      carry = view.time = view.zoom = view.growth = 0;
      view.buds = [];
      view.selection = undefined;
      view.wide = false;
      art.invalidate();
      show(0, false);
    }
    for (let i = Math.max(0, previous) + 1; i <= at; i++) {
      if (i < 1440 && i % 180 === 0) show(i / 180, false);
      if (i === 1440) {
        view.elapsed = 3;
        explore(false);
        play.set(false);
      }
      if (!view.wide) {
        const frame = i % 180;
        view.elapsed = frame / 60;
        if (frame === connectionTick()) connect();
        m.oxygen.step(2);
      } else {
        view.zoom = Math.min(1, (i - 1440) / 45);
        if (i === 1620 || i === 1800 || i === 1810) switchBypass();
        if (i === 1990) modes.set("demand");
        if (i === 2000) act(m.cells[0]);
        // Both probes are 0.9 cell widths from a wall in this tissue.
        // The second cell, above the dashed patch, has lower demand nearby.
        if (i === 2150) modes.set("probe");
        if (i === 2160) act(m.cells[0]);
        if (i === 2180) act(m.cells[38]);
        if (i === 2201) view.probe = -1;
        if (i > 2200) {
          if ((i - 2201) % 42 === 0) view.buds = m.sprout();
          view.growth = ((i - 2201) % 42 + 1) / 42;
          if (view.growth === 1) finishGrowth();
        }
        m.advance(1);
      }
      view.time = i / 60;
    }
    paint();
  });

  function connectionTick() {
    return view.step === 2 ? 57 : view.step === 4 ? 36 : view.step === 7 ? 45 : -1;
  }
  play.animate(host, dt => {
    if (!advancing && !play.isPlaying()) return;
    if (still && !view.wide) {
      if (view.step === notes.length - 1) play.set(false);
      else if (play.read(dt)) show(view.step + 1);
      return;
    }
    carry += dt * 60;
    if (carry < 1) return;
    const ticks = Math.floor(carry);
    carry -= ticks;
    if (!view.wide) {
      const end = connectionTick() / 60;
      if (view.elapsed < end && view.elapsed + ticks / 60 >= end) connect();
      view.elapsed += ticks / 60;
      if (view.elapsed >= 3) {
        advancing = false;
        if (view.step === notes.length - 1) play.set(false);
        else if (play.isPlaying()) show(view.step + 1);
      }
    } else {
      view.zoom = Math.min(1, view.zoom + ticks / 45);
      if (growing) {
        if (!view.buds.length) {
          view.buds = m.sprout();
          if (!view.buds.length) { finishGrowth(); guide(); }
        } else {
          view.growth += ticks / 42;
          if (view.growth >= 1) finishGrowth();
        }
      }
    }
    if (still) return;
    view.time += ticks / 60;
    if (view.wide) m.advance(ticks);
    else m.oxygen.step(2 * ticks);
    paint();
  }, () => advancing);
}
