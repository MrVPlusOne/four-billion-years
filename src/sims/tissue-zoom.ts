// A close-up of the competing edges, then the same experiment on paired sheets.
import { tr } from "../i18n";
import { C, animate, button, label, markRestart, playButton, readout, row, stage, stagePoint } from "./lib";
import { dot } from "./illustration";
import { patchArt } from "./tissue-art";
import { fitControls, walkthrough } from "./tissue-steps";
import {
  batch, cells, indexAt, layout, LESION, moveStripe, PAIRS, PATCH_WEIGHT,
  rewind, ROUNDS, round, STRIPE_WEIGHT, type Layout,
} from "./tissue-patch";

export function mountPatch(host: HTMLElement, back: () => void) {
  const control = tr("远处", "Far");
  const rowNames = {
    far: tr("同位置", "Same"), ring: tr("围圈", "Ring"), gap: tr("缺口", "Gap"), custom: tr("自摆", "Yours"),
  };
  const s = stage(host, 0.57, 444, () => draw(), 1.02);
  const art = patchArt(s);
  const panel = row(host, "paired-sheets experiment-result");
  const out = readout(host);
  const intro = walkthrough(s, host, out, [
    tr("换一层假想的上皮，中央的早期病灶有 7 个深红细胞，远处有 30 个带斜纹的突变细胞。", "In this imaginary sheet, seven dark cells form an early lesion and 30 striped mutants sit some distance away."),
    tr("红斑里的细胞比普通细胞分裂得勤，这个后代把右边界往外推了一格。", "Dark cells divide more often than ordinary cells, and this daughter extends the patch one place to the right."),
    tr("回到开头，把同样的 30 个斜纹细胞挪到红斑周围。", "Go back to the start and move those same 30 striped cells up against the patch."),
    tr("斜纹细胞分裂得更勤，这次它的后代把同一条边往回推了一格。", "Striped cells divide even more often, and this time a striped daughter pushes the very same edge back."),
  ], art.lesson, tr("比 64 对", "64 pairs"), () => {
    showBatch(true);
    reset();
    panel.querySelector("button")!.focus({ preventScroll: true });
  });
  button(intro.controls, tr("一生", "Life"), () => {
    intro.pause();
    back();
  });
  const pairs = batch();
  let mode: Layout | "custom" = "ring";
  let template = layout(mode);
  let seed = Math.floor(Math.random() * 4294967296);
  let fast = true, view: "far" | "near" = "near", turn = 0, elapsed = 0;
  let cursor = -1;
  const stroke = new Set<number>();
  const legend = row(panel, "slider-label");
  legend.textContent = tr("每个记号是一片　● 还在　– 消失　右边是消失数", "One mark per sheet · ● present · – gone · total lost");
  const rows = (["far", "near"] as const).map(group => {
    const b = button(panel, "", () => {
      view = group;
      cursor = -1;
      draw();
    });
    b.dataset.action = group;
    b.style.cssText = "display:flex;align-items:center;gap:6px;width:100%;min-height:40px;margin-top:4px;padding:4px 8px";
    const name = document.createElement("span");
    name.style.cssText = "min-width:54px;text-align:left";
    const marks = document.createElement("canvas");
    marks.setAttribute("aria-hidden", "true");
    marks.style.cssText = "flex:1;min-width:0;height:28px";
    const count = document.createElement("strong");
    count.style.cssText = "min-width:57px;text-align:right;font-variant-numeric:tabular-nums";
    b.append(name, marks, count);
    return { group, b, name, marks, count };
  });
  const controls = row(host);
  controls.classList.add("experiment-controls");
  controls.style.columnGap = "6px";
  const play = playButton(controls, false, running => {
    if (!running) return;
    if (turn === ROUNDS) reset();
    advance();
  });
  controls.querySelector<HTMLElement>(".btn-play")!.dataset.action = "play";
  const next = button(controls, "", () => {
    play.set(false);
    if (turn < ROUNDS) return advance();
    seed = Math.floor(Math.random() * 4294967296);
    reset();
  }, "btn-primary");
  next.dataset.action = "advance";
  button(controls, tr("↺ 重排", "↺ Reset"), () => {
    play.set(false);
    reset();
  }).dataset.action = "reset";
  button(controls, tr("一生", "Life"), () => {
    play.set(false);
    back();
  });
  const layouts: Layout[] = ["far", "ring", "gap"];
  const captions = [tr("移远", "Far"), tr("围一圈", "Ring"), tr("留个口", "Gap")];
  const arrangements = layouts.map((key, i) =>
    button(controls, captions[i], () => {
      play.set(false);
      mode = key;
      template = layout(key);
      reset();
    }));
  arrangements.forEach(b => b.dataset.action = "layout");
  arrangements[2].dataset.layout = "gap";
  const speed = button(controls, "", () => {
    play.set(false);
    fast = !fast;
    reset();
  });
  speed.dataset.action = "slow";
  const note = row(host, "slider-label");
  note.style.marginTop = "8px";
  const evidence = row(host, "slider-label");
  evidence.style.marginTop = "8px";
  evidence.textContent = tr(
    "给人眼皮的正常皮肤测序，能看到突变细胞拼成的补丁。邻近的突变细胞能靠竞争挤掉一些早期病灶，这一点是在小鼠食管里观察到的。",
    "Sequencing revealed mutant patches in human eyelid skin. The evidence that neighbouring cells can crowd out early lesions comes from the mouse oesophagus.",
  );

  function showBatch(show: boolean) {
    panel.style.display = controls.style.display = note.style.display = show ? "" : "none";
  }

  function reset() {
    rewind(pairs, template, seed);
    turn = elapsed = 0;
    view = "near";
    cursor = -1;
    draw();
  }

  function advance() {
    round(pairs, fast);
    turn++;
    elapsed = 0;
    cursor = -1;
    if (turn === ROUNDS) play.set(false);
    draw();
  }

  function tally() {
    for (const { group, b, name, marks, count } of rows) {
      const selected = group === view;
      const title = group === "far" ? control : rowNames[mode];
      const width = Math.max(80, s.w - 145);
      if (marks.width !== Math.round(width * 2)) {
        marks.width = Math.round(width * 2);
        marks.height = 56;
      }
      const c = marks.getContext("2d")!;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, width, 28);
      c.fillStyle = C.inkSoft;
      let lost = 0;
      for (let i = 0; i < PAIRS; i++) {
        const x = (0.5 + i % 32) * width / 32, y = i < 32 ? 8 : 20;
        if (pairs[i][group].includes(LESION)) dot(c, x, y, Math.min(3.6, width / 80), C.selfish);
        else {
          c.fillStyle = C.inkSoft;
          c.fillRect(x - 2, y - 0.7, 4, 1.4);
          lost++;
        }
      }
      name.textContent = (selected ? "▸ " : "") + title;
      count.textContent = `${lost} / ${PAIRS}`;
      b.setAttribute("aria-pressed", String(selected));
      b.setAttribute("aria-label", tr(`看${title}组第一片，${PAIRS} 片中有 ${lost} 片的红斑消失`,
        `Show first sheet, ${title}. Patch lost on ${lost} of ${PAIRS} sheets.`));
    }
  }

  function guide() {
    if (!fast) return tr(
      "斜纹细胞现在跟普通细胞一样快，逐对看看红斑还在不在。",
      "Stripes now divide at the ordinary rate. Compare the fate of the patch in each pair.");
    if (turn === ROUNDS) return tr(
      "点两行来回看第一对切片，重排能重放同一批。",
      "Tap the rows to compare the first pair, or reset to replay this batch.");
    if (turn > 0) return tr(
      "红斑里一个换一个，大小不变，只有在边界上挤掉对方，才会多一格或少一格。",
      "One dark cell replacing another makes no difference. The patch gains or loses cells only at its edges.");
    return tr(
      "64 对切片，每对共用同一串分裂尝试，只挪动斜纹细胞。",
      "The two sheets in each of 64 pairs get the same division attempts. Only the stripes move at the start.");
  }

  const keys = tr("用方向键选格，按空格搬来一个斜纹细胞。", "Use arrow keys to move and Space to place a striped cell.");
  function drawSheet() {
    const { ctx: c, w, h, canvas } = s;
    const editable = turn === 0 && view === "near";
    const title = view === "far" ? control : rowNames[mode];
    const count = art.sheet(pairs[0][view], h - 30, cursor);
    label(c, tr(`第 ${turn} / ${ROUNDS} 轮`, `Round ${turn} / ${ROUNDS}`), 12, h - 16, { size: 14, weight: 600 });
    label(c, tr(`${title}组 · 第 1 片`, `${title} · first sheet`), w - 12, h - 16, { align: "right", size: 14 });
    canvas.style.touchAction = editable ? "none" : "pan-y";
    canvas.tabIndex = editable ? 0 : -1;
    canvas.setAttribute("aria-label", tr(`第 ${turn} 轮，${title}组第一片的红斑剩 ${count} 格。`,
      `Round ${turn}, ${title}, first sheet. Patch size: ${count}. `) + (editable ? keys : ""));
  }

  function draw() {
    if (intro.redraw()) return;
    drawSheet();
    tally();
    const message = guide();
    if (out.textContent !== message) out.textContent = message;
    next.textContent = turn === ROUNDS ? tr("换一批", "New batch") : tr("走一轮", "One round");
    markRestart(next, turn === ROUNDS);
    arrangements.forEach((b, i) => {
      const selected = layouts[i] === mode;
      b.classList.toggle("on", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
    speed.textContent = fast ? tr("撤掉优势", "Slow stripes") : tr("恢复优势", "Fast stripes");
    const rate = fast ? STRIPE_WEIGHT : 1;
    const how = turn === 0 && view === "near"
      ? tr("在绿格上划，把斜纹细胞挪过来，总数仍是 30。", "Draw on green cells to move the 30 striped cells. ")
      : tr("点一行看这组的第一片。", "Tap a row to see its first sheet. ");
    note.textContent = cursor >= 0 ? keys : how + tr(`假设普通细胞分裂的速度是 1，红斑是 ${PATCH_WEIGHT}，斜纹是 ${rate}。`,
      `Model rates: ordinary 1, patch ${PATCH_WEIGHT}, striped ${rate}.`);
  }

  let pointer = -1;
  function place(e: PointerEvent) {
    const [x, y] = stagePoint(s, e);
    const i = art.hit(x, y);
    if (!moveStripe(template, i, stroke)) return;
    mode = "custom";
    reset();
  }
  s.canvas.addEventListener("pointerdown", e => {
    if (s.canvas.tabIndex < 0 || pointer >= 0) return;
    pointer = e.pointerId;
    s.canvas.setPointerCapture(pointer);
    stroke.clear();
    place(e);
  });
  s.canvas.addEventListener("pointermove", e => {
    if (pointer === e.pointerId && s.canvas.tabIndex === 0) place(e);
  });
  s.canvas.addEventListener("lostpointercapture", () => {
    pointer = -1;
    stroke.clear();
  });
  s.canvas.addEventListener("keydown", e => {
    if (s.canvas.tabIndex < 0) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Enter"].includes(e.key)) return;
    e.preventDefault();
    if (cursor < 0) cursor = indexAt(-2, 0);
    const { q, r } = cells[cursor];
    if (e.key === " " || e.key === "Enter") {
      if (moveStripe(template, cursor, stroke)) {
        mode = "custom";
        rewind(pairs, template, seed);
      }
    } else {
      const i = indexAt(q + Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"),
        r + Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"));
      if (i >= 0) cursor = i;
    }
    draw();
  });
  s.canvas.addEventListener("blur", () => {
    stroke.clear();
    if (cursor < 0) return;
    cursor = -1;
    draw();
  });
  animate(s.canvas, dt => {
    if (play.isPlaying() && (elapsed += dt) >= 0.34) advance();
  });
  fitControls(host);
  function example(position: number) {
    showBatch(false);
    s.canvas.tabIndex = -1;
    s.canvas.style.touchAction = "pan-y";
    intro.seek(position);
  }
  return {
    start() {
      example(0);
      intro.controls.querySelector("button")!.focus({ preventScroll: true });
    },
    seek(part: number, tick: number, previous: number) {
      play.set(false);
      if (part === 3) return example(tick / 100);
      if (previous < 0) {
        intro.seek(null);
        showBatch(true);
        seed = 1996;
        mode = part === 5 ? "gap" : "ring";
        template = layout(mode);
        fast = part !== 6;
        rewind(pairs, template, seed);
        turn = elapsed = 0;
        cursor = -1;
      }
      view = part === 7 ? "far" : "near";
      while (turn < tick) {
        round(pairs, fast);
        turn++;
      }
      draw();
    },
  };
}
