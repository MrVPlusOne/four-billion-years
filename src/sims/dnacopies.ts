import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { arrow, button, C, easeInOut, guide, label, legend, markRestart, mix, readout, reducedMotion, row, segmented, stepText } from "./lib";
import { disc, line, plate } from "./illustration";
import { letterPlate } from "./ribosome-art";
import { molecularFigure } from "./molecular-drawing-kit";
import { bandStudy } from "./dnacopies-bands";
import { fitControls } from "./tissue-steps";

const old = "AGCTTG";
const pair: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
type Figure = ReturnType<typeof molecularFigure>;

export function mount(el: HTMLElement, data: DOMStringMap) {
  if (data.mode !== "experiment") return guess(el);
  // This second placement lives entirely inside the heavycopy reveal.
  const f = molecularFigure(el, 344, "");
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  const strands = strandDrawing(f);
  const bands = bandStudy(f);
  const steps = [
    tr("这段 DNA 的两条旧链都用重材料做成，接下来只能添轻材料。", "Both original strands are heavy, and every letter we add will be light."),
    tr("把两条旧链拉开，原先配在一起的字母就露出来了。", "Pull the strands apart to expose the letters that used to face each other."),
    tr("看两头，上面的 A 配上了 T，下面的 C 配上了 G。", "A picks up a T on the upper strand, while C picks up a G at the other end below."),
    tr("两份 DNA 都是一半重、一半轻，可光凭这一点，能断定旧链分开了吗？", "If both copies are half heavy, does that prove the strands came apart?"),
    tr("离心管里的盐水越往下越密，DNA 在和自己密度相同的那一层聚成带。", "The salt solution gets denser down the tube, so DNA forms a band where the densities match."),
    tr("添足一份轻料，试试把旧双链整个留下、分开，或打碎后和轻料一起均分。", "Add a full set of light material, then keep the old pair intact, split it or mix its pieces evenly into both copies."),
    tr("记录里只有一条居中的带，排除了整份留下，另外两种还分不出来。", "A single middle band rules out keeping the pair intact but fits both other models."),
    tr("再复制一轮，看居中那条带是留在原处，还是整条往上挪。", "After one more round, does the middle band stay put or move higher?"),
    tr("记录里那条带没动，上面又多了一条轻带，三种猜想里只有分链说得通。", "Only splitting the strands explains both the new light band and the one that stayed in the middle."),
  ];
  const key = [
    { label: tr("旧链 · 重", "Old · heavy"), color: f.ink, shape: "square" as const },
    { label: tr("新链 · 轻", "New · light"), color: f.blue },
  ];
  const out = narration(host);
  const story = row(host);
  let step = 0, round = 0, elapsed = 0, duration = 0;
  let stepping = false, mean = false, trace = false;
  const play = stepPlayer(story, false, on => {
    stepping = false;
    if (on && elapsed >= duration) show(step + 1);
  });
  const next = button(story, "", () => {
    play.set(false);
    stepping = true;
    show(step + 1);
  }, "btn-primary");
  next.dataset.action = "advance";
  function reset() {
    play.set(false);
    show(0);
  }
  button(story, tr("↺ 重来", "↺ Reset"), reset);
  const explore = row(host);
  explore.classList.add("experiment-controls");
  const rounds = segmented(explore, "", [
    { label: tr("第一轮", "Round 1"), value: 1 },
    { label: tr("第二轮", "Round 2"), value: 2 },
  ], 2, n => {
    round = n;
    trace = false;
    bands.start(n);
    compare();
  });
  const average = button(explore, "", () => {
    mean = !mean;
    trace = false;
    compare();
  }, "btn-primary");
  const follow = button(explore, tr("追踪居中带", "Trace middle band"), () => {
    trace = !trace;
    compare();
  });
  average.dataset.action = "mean";
  follow.dataset.action = "trace";
  const restart = button(explore, tr("↺ 从头看", "↺ Start over"), () => {
    reset();
    next.focus();
  });
  markRestart(restart, true);
  for (const ctl of [story, explore]) ctl.style.columnGap = "8px";
  fitControls(host);

  function narrate(sentence: string, description = sentence) {
    out.textContent = step === 8 ? sentence : stepText(step + 1, steps.length) + " · " + sentence;
    ctx.canvas.setAttribute("aria-label", description);
  }
  function compare() {
    rounds.buttons.forEach((b, i) => {
      b.classList.toggle("on", round === i + 1);
      b.setAttribute("aria-pressed", String(round === i + 1));
    });
    follow.disabled = mean;
    follow.setAttribute("aria-pressed", String(trace));
    follow.classList.toggle("on", trace);
    average.textContent = mean ? tr("看条带", "Show bands") : tr("只报平均", "Mean only");
    if (mean) {
      narrate(round === 1
        ? tr("重料没增加，DNA 却从一份变成两份，三管平均下来都是一半。", "With twice as much DNA and no more heavy material, all three averages are one half.")
        : tr("最初那份重料还在，如今 DNA 有四份，三管平均下来都是四分之一。", "With four times as much DNA and no more heavy material, all three averages are one quarter."));
    } else if (trace) {
      narrate(round === 1
        ? tr("无论旧链是完整的还是打碎的，只要每份都一半重，就都停在中间。", "Intact strands or scattered pieces, both give a middle band if every copy is half heavy.")
        : tr("框里的两份 DNA 各带着一条最初的重链，所以都停在中间。", "Each outlined copy carries one original heavy strand, so both stay in the middle."));
    } else narrate(steps[round === 1 ? 6 : 8]);
    f.redraw();
  }

  ctx.canvas.addEventListener("click", e => {
    if (step === 8 && !mean && bands.middleBand(e, round)) follow.click();
  });

  function show(i: number) {
    step = i;
    elapsed = 0;
    duration = reducedMotion() ? 0 : [0, 0.85, 0.65, 2, 0, 1.85, 0, 1.85, 0][i];
    round = i <= 4 ? 0 : i <= 6 ? 1 : 2;
    if (i >= 4) bands.start(round);
    mean = trace = false;
    const focused = story.contains(document.activeElement);
    story.style.display = i === 8 ? "none" : "";
    explore.style.display = i === 8 ? "" : "none";
    if (i === 8) {
      play.set(false);
      compare();
      if (focused) average.focus({ preventScroll: true });
      return;
    }
    next.textContent = i === 3 ? tr("看离心管", "Spin DNA")
      : i === 4 ? tr("复制一轮", "Copy once") : i === 6 ? tr("再复制一轮", "Copy again")
      : i === 5 || i === 7 ? tr("揭开记录", i === 5 ? "Uncover the record" : "Uncover the right-hand tube") : tr("下一步", "Next");
    const description = i === 4
      ? tr("三种预测和右侧的实验记录都只有一条靠下的重带。", "All three models and the record at right start with one heavy band low in the tube.")
      : i === 5
        ? tr("整份留下会有一重一轻两条带，两链分开和打散均分都只有一条居中带。", "Keeping the pair intact gives heavy and light bands. Splitting and mixing each give a single middle band.")
        : i === 7
          ? tr("整份留下仍是一重一轻，分链是居中和轻两条带，均分只有一条靠近轻端的带。", "Keeping the pair gives heavy and light bands, splitting gives middle and light bands, and mixing gives one band closer to the light end.")
          : steps[i];
    narrate(steps[i], description);
    f.redraw();
  }
  f.drawWith(() => {
    const t = duration ? Math.min(1, elapsed / duration) : 1;
    if (step < 4) {
      ctx.translate(0, 34);
      strands(step === 0 ? 0 : step === 3 ? 2 + 5 * t : step - 1 + t);
      legend(ctx, key, 54, 261, 280, 14);
      return;
    }
    if (mean) bands.averages(round);
    else bands.draw(round, step !== 5 && step !== 7, t, trace);
  });
  show(0);
  guide(el, (i, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      stepping = false;
      show(i);
    }
    if (i === 8) {
      // After the reveal, follow the originals, then compare the two means.
      trace = tick === 1;
      mean = tick >= 2;
      round = tick === 3 ? 1 : 2;
      bands.start(round);
      compare();
      return;
    }
    elapsed = duration * tick / 100;
    f.redraw();
  });
  play.animate(ctx.canvas, dt => {
    if (!stepping && !play.isPlaying()) return;
    if (elapsed < duration) {
      elapsed += dt;
      f.redraw();
      return;
    }
    stepping = false;
    if (play.isPlaying() && play.read(dt)) show(step + 1);
  }, () => stepping && elapsed < duration);
}

function narration(host: HTMLElement) {
  const out = readout(host);
  // A whole number of pixels keeps readout's rounded minimum from resizing itself.
  out.style.lineHeight = "26px";
  out.setAttribute("aria-live", "polite");
  return out;
}

function guess(el: HTMLElement) {
  const f = molecularFigure(el, 218, "");
  f.ctx.canvas.style.background = C.paper;
  const draw = strandDrawing(f);
  const controls = row(f.host);
  controls.classList.add("experiment-controls");
  controls.style.columnGap = "8px";
  const out = narration(f.host);
  // A wrong letter leaves the gap unchanged. Only this line tells the
  // reader which partner the chosen letter actually needs.
  out.classList.add("experiment-result");
  let hidden = 2, solved = false;
  for (const letter of Object.keys(pair)) {
    button(controls, letter, () => {
      solved = letter === pair[old[hidden]];
      show(letter);
    }).dataset.action = letter;
  }
  button(controls, tr("换一格", "Another"), () => {
    hidden = (hidden + 1) % old.length;
    solved = false;
    show();
  }).dataset.action = "another";
  fitControls(f.host);
  f.drawWith(() => draw(0, solved ? -1 : hidden));
  function show(guess = "") {
    const clue = old[hidden];
    const prompt = tr(`上面是 ${clue}，下面该填哪个字母？`, `What pairs with the ${clue} above the gap?`);
    out.textContent = solved
      ? tr(`对了，${clue} 和 ${guess} 正好配成一对。`, `Yes, ${clue} pairs with ${guess}.`)
      : guess ? tr(`${guess} 配的是 ${pair[guess]}，再看看上面的 ${clue}。`, `${guess} goes with ${pair[guess]}. What goes with ${clue}?`) : prompt;
    f.ctx.canvas.setAttribute("aria-label", solved
      ? tr(`双链合在一起，${clue} 对着 ${guess}。`, `Paired DNA strands with ${clue} opposite ${guess}.`)
      : prompt);
    f.redraw();
  }
  show();
  guide(el, (column, filled) => {
    hidden = column;
    solved = !!filled;
    show(solved ? pair[old[hidden]] : "");
  });
}

function strandDrawing(f: Figure) {
  const { ctx } = f;
  // A six-rung window on a longer helix opens into the straightened view.
  const helix = plate(320, 61, pen => {
    const back = mix(C.inkSoft, C.water, 0.58);
    for (let i = 0; i < 26; i++) {
      const x = 10 + i * 12, dy = 22 * Math.sin(2 * Math.PI * i / 10.5);
      line(pen, `M${x} ${30 - dy}V${30 + dy}`, C.machine, 1.32);
    }
    // End each half-turn at a crest. A continuous dark ribbon passes over
    // the near crossing. The short cuts stop there, leaving a clean overlap.
    for (const front of [false, true]) {
      for (let part = 0; part <= 5; part++) {
        const start = Math.max(0, part * 63 - 31.5), end = Math.min(300, part * 63 + 31.5);
        const dir = (part % 2 === 0) === front ? 1 : -1;
        const strand = new Path2D();
        for (let i = start; i < end; i++) strand.lineTo(10 + i, 30 + dir * 22 * Math.sin(i * Math.PI / 63));
        strand.lineTo(10 + end, 30 + dir * 22 * Math.sin(end * Math.PI / 63));
        if (front) {
          // Separate the two ribbons only at a crossing. Their crests join.
          pen.save();
          pen.beginPath(); pen.rect(0, 18, 320, 24); pen.clip();
          line(pen, strand, C.paper, 9.6);
          pen.restore();
        }
        line(pen, strand, front ? C.ink : C.machine, front ? 7.4 : 5.2);
        line(pen, strand, front ? C.inkSoft : back, front ? 5.6 : 3.6);
        pen.save(); pen.lineCap = "butt"; pen.setLineDash([0.83, 2.45]);
        line(pen, strand, C.paper + "9d", front ? 4.8 : 3.1);
        pen.restore();
      }
    }
  });
  const template = letterPlate(C.inkSoft, C.ink);
  const fresh = disc(C.membrane);
  const lane = plate(316, 85, c => {
    const frame = new Path2D();
    frame.roundRect(0, 0, 316, 85, 10);
    c.fillStyle = C.water; c.fill(frame);
    line(c, "M12 1H304M12 84H304", mix(C.membrane, C.water, 0.67), 0.9);
  });
  function base(x: number, y: number, letter: string, copy = false) {
    ctx.drawImage(copy ? fresh : template, x - 13.5, y - 13, 27, 26);
    label(ctx, letter, x, y, { size: 15, align: "center", weight: 600, color: C.card, halo: false });
  }
  const openings = new Float32Array(6);
  const titles = [tr("一份双链 DNA", "One DNA molecule"), tr("旧链分开", "Strands separate"),
    tr("新链分别延伸", "New strands grow"), tr("两份双链 DNA", "Two DNA copies")];
  return (progress: number, hidden = -1) => {
    const gap = easeInOut(progress);
    const copied = Math.max(0, progress - 1);
    const phase = progress === 7 ? 3 : progress > 1 ? 2 : progress > 0 ? 1 : 0;
    label(ctx, titles[phase], 14, 17, { weight: 600, size: 14 });
    if (progress < 1) {
      ctx.globalAlpha = 1 - easeInOut(progress * 2);
      ctx.drawImage(helix, 10, 30, 320, 61);
      ctx.strokeStyle = C.machine; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(134, 31, 72, 58, 7); ctx.stroke();
      ctx.setLineDash([2, 4]); f.line([[134, 89], [42, 122]], C.machine, 1); f.line([[206, 89], [298, 122]], C.machine, 1);
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < old.length; i++) openings[i] = easeInOut((progress - i * 0.06) / 0.7);
    const top = (i: number) => 140 - 83 * openings[i];
    const bottom = (i: number) => 184 + 28 * openings[i];
    const links = (x: number, y: number, end: number, letter: string) => {
      const count = "CG".includes(letter) ? 3 : 2;
      for (let j = 0; j < count; j++) {
        const u = x + (j - (count - 1) / 2) * 4;
        f.line([[u, y], [u, end]], C.machine, 1.4);
      }
    };
    if (gap === 1) {
      ctx.drawImage(lane, 12, 35, 316, 85);
      ctx.drawImage(lane, 12, 149, 316, 85);
    }
    for (let i = 0; i < old.length; i++) {
      ctx.globalAlpha = 1 - easeInOut(openings[i] * 3);
      if (ctx.globalAlpha) links(55 + 46 * i, top(i), bottom(i), old[i]);
    }
    ctx.globalAlpha = 1;
    for (let side = 0; side < 2; side++) {
      const dir = side ? -1 : 1, start = side ? 285 : 55;
      const rowY = side ? bottom : top;
      const copyY = side ? 172 : 97;
      const end = start + dir * 46 * Math.max(0, copied - 1);
      if (copied >= 1) f.line([[start, copyY], [end, copyY]], f.blue, 3);
      if (phase === 2) arrow(ctx, side ? 286 : 54, side ? 140 : 129, side ? 54 : 286, side ? 140 : 129, f.blue);
      ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = 3.5; ctx.strokeStyle = f.ink;
      ctx.beginPath();
      for (let i = 0; i < old.length; i++) ctx.lineTo(55 + 46 * i, rowY(i));
      ctx.stroke();
      for (let i = 0; i < old.length; i++) {
        const x = start + dir * 46 * i;
        const col = side ? 5 - i : i, y = rowY(col);
        const letter = side ? pair[old[col]] : old[col];
        const t = easeInOut((copied - i) / 0.82);
        if (t) {
          ctx.globalAlpha = t;
          links(x, y, copyY, letter);
          base(x, copyY + dir * 12 * (1 - t), pair[letter], true);
          ctx.globalAlpha = 1;
        }
        if (side && col === hidden) {
          f.box(x - 14, y - 14, 28, 28, C.paper, 5);
          ctx.beginPath();
          ctx.roundRect(x - 14, y - 14, 28, 28, 5);
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 2;
          ctx.stroke();
          label(ctx, "?", x, y, { size: 18, weight: 700, align: "center" });
        } else base(x, y, letter);
      }
    }
  };
}
