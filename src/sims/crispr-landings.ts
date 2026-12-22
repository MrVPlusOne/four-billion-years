// The close-up answers "what counts as a match?". Here the only question is
// how many landings it takes to reach one, in a deliberately small world.
import { stepPlayer } from "./step-player";
import { seeded } from "./random";
import { tr } from "../i18n";
import { C, button, circle, easeInOut, label, markRestart, mix, readout, reducedMotion, row, segmented, slider, stage, stepText } from "./lib";
import { dot, fill, hatch, line, plate, type Pen } from "./illustration";
import { sampleSearches, SEARCHES, SITES, TARGET } from "./crispr-model";

const example = [6, 6];

/** A two-landing example followed by a batch and a read-only replay of any search. */
export function landingExperiment(el: HTMLElement, leave: (restart: boolean) => void) {
  const intro = [
    tr("把 DNA 上能落脚的地方画成 30 个圈，只有双圈那一处是目标。",
      "Here are 30 places to land on DNA. The double ring marks the only target."),
    tr("第一脚落空了，给这里记个 1，表示来过一次。",
      "A miss. Write a 1 here to keep track of the visit."),
    tr("又落在原处了，1 变成了 2，可它还是只去过一个地方。",
      "Back to the same spot! The 1 becomes a 2, but that’s still just one site visited."),
  ];
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 420, draw, 1.1);
  const still = reducedMotion();
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  // Only a few folds survive at this scale. Engrave them at display size.
  const protein = plate(40, 18, c => {
    const shell = new Path2D("M2 14Q-1 9 5 6Q7 1 15 3Q21 0 26 3Q33 0 36 6C43 11 37 19 30 16Q20 11 10 16Q5 18 2 14Z");
    fill(c, shell, mix(C.machine, C.water, 0.38));
    hatch(c, shell, new Path2D("M0 9Q9 14 20 9T40 9M0 12Q9 17 20 12T40 12M0 15Q9 20 20 15T40 15"));
    line(c, shell, C.ink, 1.3);
    line(c, "M6 8Q10 3 15 6M19 6Q23 3 27 6Q31 4 34 8", C.water, 1.1);
  });
  const visits = new Uint32Array(SITES);
  let batch = sampleSearches();
  let paths = batch.random;
  let demo = 0;
  let round = 0;
  let focus = 0;
  let replay = -1; // A separate cursor. The grid stays at the batch's round.
  let clock = 0;
  let drop = 1;
  let paused = false;
  let map: ReturnType<typeof landingMap>;

  const ctl = row(host);
  ctl.classList.add("experiment-controls");
  const play = stepPlayer(ctl, false, running => {
    paused = !running;
    if (!running) return;
    if (drop === 1) { clock = 0; advance(); }
  });
  const playKey = ctl.querySelector("button")!;
  const back = button(ctl, "", () => {
    play.set(false);
    if (replay >= 0) replay--;
    else if (demo > 0) demo--;
    else return exit(false);
    update();
  });
  const one = button(ctl, "", () => {
    play.set(false);
    advance();
  }, "btn-primary");
  const review = button(ctl, "", () => {
    play.set(false);
    if (replay < 0) {
      // Start with an unfinished search, or the last to finish. Any of
      // the 64 can then be chosen without revealing a future landing.
      const pending = paths.findIndex(path => path.length > round);
      const last = end();
      pick.set(1 + (pending < 0 ? paths.findIndex(path => path.length === last) : pending));
    } else {
      replay = -1;
      update();
    }
  });
  const fresh = button(ctl, tr("换一批", "New set"), () => {
    play.set(false);
    const unique = paths === batch.fresh;
    batch = sampleSearches();
    round = focus = 0;
    modes.set(unique);
  });
  one.dataset.action = "advance";
  review.dataset.action = "review";
  playKey.dataset.action = "play";
  const options = row(host);
  const modes = segmented(options, "", [
    { label: tr("可重复", "Can repeat"), value: false },
    { label: tr("假如从不重复", "What if no repeats?"), value: true },
  ], false, unique => {
    play.set(false);
    paths = unique ? batch.fresh : batch.random;
    update();
  });
  const pick = slider(options, {
    label: tr("回看哪一场", "Search"), min: 1, max: SEARCHES, step: 1, value: 1, fmt: String,
    onInput: n => {
      play.set(false);
      focus = n - 1;
      replay = 0;
      update();
    },
  });
  const restart = button(options, "", () => {
    if (replay < 0) return exit(true);
    play.set(false);
    replay = 0;
    update();
  });
  markRestart(restart, true);
  for (const r of [ctl, options]) {
    r.style.gap = "4px";
    for (const b of r.querySelectorAll("button")) {
      b.style.minHeight = "40px";
      b.style.padding = "6px 4px";
    }
  }
  pick.input.style.height = "40px";
  pick.input.style.width = "32vw";
  pick.input.style.maxWidth = "160px";
  options.querySelector<HTMLElement>(".slider-value")!.style.minWidth = "20px";

  function exit(reset: boolean) {
    play.set(false);
    host.style.display = "none";
    leave(reset);
  }

  function end() {
    return paths.reduce((n, path) => Math.max(n, path.length), 0);
  }

  function advance() {
    if (demo < intro.length) {
      demo++;
      if (demo >= intro.length - 1) play.set(false);
    } else if (replay >= 0) {
      replay++;
      if (replay >= Math.min(round, paths[focus].length)) play.set(false);
    } else {
      round++;
      if (round % SITES === 0 || round >= end()) play.set(false);
    }
    update(true);
  }

  function update(land = false) {
    const worked = demo < intro.length;
    const reviewing = replay >= 0;
    const finished = reviewing ? replay >= Math.min(round, paths[focus].length) : round >= end();
    const unique = paths === batch.fresh;
    const finalExample = demo === intro.length - 1;
    one.disabled = !worked && finished;
    playKey.disabled = finalExample || one.disabled;
    back.style.display = worked || reviewing ? "" : "none";
    back.disabled = replay === 0;
    back.textContent = reviewing ? tr("退一脚", "Back") : tr("上一步", "Back");
    one.textContent = finalExample ? tr("看 64 场", "Try 64 searches") : tr("落一脚", "One try");
    review.style.display = options.style.display = worked ? "none" : "";
    review.disabled = round === 0;
    review.textContent = reviewing ? tr("回全场", "Return") : tr("回看一场", "Replay one");
    fresh.style.display = worked || reviewing ? "none" : "";
    modes.element.style.display = reviewing ? "none" : "";
    modes.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === Number(unique))));
    pick.input.parentElement!.style.display = reviewing ? "" : "none";
    restart.textContent = reviewing ? tr("↺ 回起点", "↺ Rewind") : tr("↺ 从头看", "↺ Restart");
    paused = false;
    const moved = worked || reviewing || (round > 0 && round <= paths[focus].length);
    drop = !still && land && moved ? 0 : 1;
    draw();
  }

  function draw(moving = false) {
    const { ctx: c, w, h } = s;
    if (!map || map.w !== w || map.h !== h) map = landingMap(w, h);
    c.drawImage(map.paper, 0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    const worked = demo < intro.length;
    const path = worked ? example : paths[focus];
    const n = worked ? demo : Math.min(replay >= 0 ? replay : round, path.length);
    const hit = !worked && n === path.length;
    const latest = path[n - 1];
    visits.fill(0);
    let seen = 0;
    for (let i = 0; i < n; i++) {
      if (visits[path[i]] === 0) seen++;
      visits[path[i]]++;
    }

    const title = worked ? tr("示例 · 30 处落脚点", "Example · 30 sites")
      : replay >= 0 ? tr(`回看第 ${focus + 1} 场`, `Replay · Search ${focus + 1}`)
      : tr(`放大第 ${focus + 1} 场`, `Search ${focus + 1} up close`);
    const status = hit ? tr(`第 ${n} 脚找到`, `Found on try ${n}`)
      : tr("双圈是目标", "Double ring = target");
    heading(c, title, status, w, 19);
    for (let i = 0; i < SITES; i++) {
      if (!visits[i]) continue;
      mark(c, map.x(i), map.y(i), map.radius, visits[i], i === TARGET);
    }
    if (n) {
      const x = map.x(latest), y = map.y(latest);
      const lift = 1 - easeInOut(drop);
      c.globalAlpha = 1 - 0.7 * lift;
      c.drawImage(protein, x - 20, y - map.radius - 16 - lift * 12, 40, 18);
      c.globalAlpha = 1;
      c.save();
      c.translate(x, y + map.radius + 5);
      line(c, "M-4 4L0 0L4 4", C.ink, 2);
      c.restore();
    }
    const counts = [
      tr(`落了 ${n} 脚`, n === 1 ? "1 try" : `${n} tries`),
      tr(`去过 ${seen} 处`, seen === 1 ? "1 site" : `${seen} sites`),
      tr(`重复 ${n - seen} 脚`, n - seen === 1 ? "1 repeat" : `${n - seen} repeats`),
    ];
    for (let i = 0; i < 3; i++) {
      label(c, counts[i], w * (i + 0.5) / 3, h * 0.54, { size: 15, weight: 600, align: "center", halo: false });
    }
    let say: string;
    let summary = "";
    if (worked) {
      exampleKey(c, w, h, protein, demo);
      say = stepText(demo + 1, intro.length) + " · " + intro[demo];
    } else {
      const r = Math.min(round, end());
      const found = tally(c, w, h, paths, r, focus, paths === batch.fresh);
      summary = tr(`第 ${r} 轮，64 场里还有 ${SEARCHES - found} 场在找。`,
        `Round ${r}. ${SEARCHES - found} of 64 searches still going.`);
      say = narration(r, found, n, visits[latest], hit);
    }
    if (moving) return;
    const rule = paths === batch.fresh ? tr("假如从不重复", "What if no repeats?") : "";
    const alt = [title, status, ...counts, rule, summary].filter(Boolean).join(" · ");
    if (s.canvas.getAttribute("aria-label") !== alt) s.canvas.setAttribute("aria-label", alt);
    if (out.textContent !== say) out.textContent = say;
  }

  function narration(r: number, found: number, n: number, times: number, hit: boolean) {
    const singleStep = !play.isPlaying() && paths === batch.random && r > 0 && r < SITES && n === r && found < SEARCHES;
    if (replay >= 0 || singleStep) {
      if (!n) return tr(`全场停在第 ${r} 轮，单看第 ${focus + 1} 场刚才走过哪些地方。`,
        `The grid stays at round ${r} while you retrace search ${focus + 1}.`);
      if (hit) return tr(`第 ${n} 脚，落在双圈里，找到了。`, `Try ${n} lands on the target.`);
      return times > 1 ? tr(`第 ${n} 脚，这是它第 ${times} 次落在这里。`, `Try ${n}. Visit number ${times} to this spot.`)
        : tr(`第 ${n} 脚，第一次来这里。`, `Try ${n} checks a new site.`);
    }
    if (paths === batch.fresh) return tr("假如它记得去过哪里呢？把同一批搜索里重复的脚步都跳过去。",
      "What if it remembered every visit? Here’s the same set of searches with repeat visits skipped.");
    if (found === SEARCHES) return tr(`最后一场到第 ${r} 脚才找到，回看它都去了哪里。`,
      `The last search took ${r} tries. Replay it to see where it landed.`);
    if (hit && r < SITES && !play.isPlaying()) return tr(
      `第 ${focus + 1} 场停在第 ${n} 脚，还有 ${SEARCHES - found} 场接着找。`,
      `Search ${focus + 1} found the target on try ${n}. Still searching: ${SEARCHES - found}.`);
    if (r >= SITES && play.isPlaying()) return tr("空圈还在找，最后一个要到第几轮才打勾？",
      "The open circles are still searching. How many more rounds until the last tick?");
    if (r >= SITES) return tr(`${r} 轮过去了，还有 ${SEARCHES - found} 场没找到，回看一场，或接着走。`,
      `After ${r} rounds, ${SEARCHES - found} searches are still going. Replay one or keep going.`);
    return tr("下方每个圈是一场搜索，没找到的每轮落一脚，找到的打勾。30 轮够吗？",
      "Each circle below gets one try per round until it finds the target and earns a tick. Will 30 rounds be enough?");
  }

  play.animate(host, dt => {
    if (play.isPlaying() && demo < intro.length) {
      if (drop === 1 && play.read(dt)) return advance();
    } else if (play.isPlaying()) {
      clock += dt;
      const delay = replay >= 0 ? 0.5 : 0.18;
      if (clock >= delay) {
        clock -= delay;
        return advance();
      }
    }
    if (!paused && drop < 1) {
      drop = Math.min(1, drop + dt / (play.isPlaying() && replay < 0 && demo === intro.length ? 0.16 : 0.42));
      draw(true);
    }
  }, () => !paused && drop < 1);

  // Replaying a search changes only its cursor, leaving the batch at
  // the round where the lecturer opened the close-up.
  let lecture: ReturnType<typeof sampleSearches> | undefined;
  return {
    host,
    start() {
      demo = round = focus = 0;
      replay = -1;
      host.style.display = "";
      modes.set(false);
      one.focus({ preventScroll: true });
    },
    seek(part: number, tick: number, reset: boolean) {
      if (reset) {
        host.style.display = "";
        batch = lecture ??= sampleSearches(seeded(2020));
        clock = 0;
        demo = intro.length;
        round = part === 9 ? SITES : part >= 10 ? 157 : 0;
        focus = 0;
        replay = -1;
        modes.set(part === 8);
        if (part === 9 || part === 11) pick.set(1);
      }
      if (part === 10) return pick.set(tick);
      if (part === 6) demo = Math.ceil(tick / 100);
      else if (part >= 9) replay = tick;
      else round = tick;
      update();
      if (part === 6 && tick % 100) {
        drop = tick % 100 / 100;
        draw();
      }
    },
  };
}

/** Draw the two strands and their rungs once, including around the bends. */
function landingMap(w: number, h: number) {
  const margin = Math.min(w * 0.1, 56);
  const spacing = (w - margin * 2) / 9;
  const radius = Math.min(12, spacing * 0.33);
  const x = (i: number) => margin + (i >= 10 && i < 20 ? 9 - i % 10 : i % 10) * spacing;
  const y = (i: number) => 64 + Math.floor(i / 10) * (h * 0.425 - 64) / 2;
  const paper = plate(w, h, c => {
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    c.fillStyle = C.paper;
    c.fillRect(0, h * 0.595, w, h);
    const rails = new Path2D(), rungs = new Path2D();
    const rx = margin - 15, ry = (y(10) - y(9)) / 2;
    const half = Math.PI / 2;
    for (const dy of [-4, 4]) {
      rails.moveTo(12, y(0) + dy);
      rails.lineTo(x(9), y(9) + dy);
      rails.ellipse(x(9), y(9) + ry, rx - dy, ry - dy, 0, -half, half);
      rails.lineTo(x(19), y(19) - dy);
      rails.ellipse(x(19), y(19) + ry, rx + dy, ry + dy, 0, -half, half, true);
      rails.lineTo(w - 12, y(20) + dy);
    }
    for (const i of [0, 10, 20]) {
      for (let j = margin + 3; j < w - margin; j += 5) {
        rungs.moveTo(j, y(i) - 4);
        rungs.lineTo(j, y(i) + 4);
      }
    }
    for (const i of [9, 19]) {
      const side = i === 9 ? 1 : -1;
      for (let k = 1; k < 16; k++) {
        const a = Math.PI * k / 16;
        for (const d of [-4, 4]) {
          const px = x(i) + side * (rx + d) * Math.sin(a);
          const py = y(i) + ry - (ry + d) * Math.cos(a);
          if (d < 0) rungs.moveTo(px, py);
          else rungs.lineTo(px, py);
        }
      }
    }
    line(c, rungs, C.machine, 0.8);
    line(c, rails, C.inkSoft, 1.2);
    for (let i = 0; i < SITES; i++) mark(c, x(i), y(i), radius, 0, i === TARGET);
  });
  return { w, h, x, y, radius, paper };
}

function mark(c: Pen, x: number, y: number, radius: number, count: number, target: boolean) {
  if (target) {
    dot(c, x, y, radius + 3, C.water);
    c.strokeStyle = C.ink;
    c.lineWidth = 1.8;
    c.stroke();
  }
  dot(c, x, y, radius, count ? target ? C.ok : C.membrane : C.card);
  c.strokeStyle = C.inkSoft;
  c.lineWidth = 1.2;
  c.stroke();
  if (count) label(c, String(count), x, y, { size: count > 9 ? 11 : 13, align: "center", halo: false, weight: 600, color: C.card });
  else if (target) dot(c, x, y, 3, C.ink);
}

function heading(c: Pen, left: string, right: string, w: number, y: number) {
  label(c, left, 13, y, { size: 14, weight: 600, halo: false });
  label(c, right, w - 13, y, { size: 13, weight: 600, align: "right", halo: false });
}

function exampleKey(c: Pen, w: number, h: number, protein: HTMLCanvasElement, n: number) {
  const x = Math.max(36, (w - 320) / 2);
  c.drawImage(protein, x - 20, h * 0.68 - 9, 40, 18);
  label(c, tr("带着向导的 Cas9", "Cas9 with its guide"), x + 32, h * 0.68, { size: 14, halo: false });
  mark(c, x, h * 0.8, 10, n, false);
  label(c, n ? tr("圈里记着它来过几次", "Visits to this spot") : tr("空圈表示还没来过", "An unvisited site"), x + 32, h * 0.8, { size: 14, halo: false });
  label(c, tr("这些记号你看得见，Cas9 看不见。", "You can see these marks. Cas9 can’t."), w / 2, h * 0.925,
    { size: 14, weight: 600, align: "center", halo: false });
}

function tally(c: Pen, w: number, h: number, paths: number[][], round: number, focus: number, unique: boolean) {
  const title = unique ? tr("64 场 · 假如不重复", "64 searches · No repeats?") : tr("64 场一起找", "64 searches");
  heading(c, title, tr(`第 ${round} 轮`, `Round ${round}`), w, h * 0.645);
  const pitch = Math.min((w - 20) / 16, 29);
  const radius = Math.min(pitch * 0.36, h * 0.019);
  let found = 0;
  for (let i = 0; i < SEARCHES; i++) {
    const x = w / 2 + (i % 16 - 7.5) * pitch;
    const y = h * (0.716 + 0.057 * Math.floor(i / 16));
    if (i === focus) {
      c.strokeStyle = C.ink;
      c.lineWidth = 1.5;
      const q = radius + 2.6;
      c.strokeRect(x - q, y - q, 2 * q, 2 * q);
    }
    if (paths[i].length > round) {
      circle(c, x, y, radius - 0.6);
      c.strokeStyle = C.machine;
      c.lineWidth = 1.2;
      c.stroke();
      continue;
    }
    found++;
    dot(c, x, y, radius, C.ok);
    c.strokeStyle = C.card;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x - radius * 0.5, y);
    c.lineTo(x - radius * 0.15, y + radius * 0.36);
    c.lineTo(x + radius * 0.5, y - radius * 0.39);
    c.stroke();
  }
  heading(c, tr(`已找到 ${found} 场`, `${found} found`), tr(`还在找 ${SEARCHES - found} 场`, `${SEARCHES - found} still looking`), w, h * 0.958);
  return found;
}
