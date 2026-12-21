// A thought experiment about passing on a tune and passing on the
// ability to hear. The caller stays outside the breeding population.
import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { songbird } from "./songbird";
import { dot, fill, line, plate, type Pen } from "./illustration";
import { arrow, button, C, easeInOut, guide, label, markRestart, mix, readout, reducedMotion, row, segmented, stage, stepDots, stepText } from "./lib";

const blue = mix(C.membrane, C.ink, 0.26);
const green = mix(C.ok, C.ink, 0.32);
const red = mix(C.selfish, C.ink, 0.16);
const centre = { align: "center", weight: 600, halo: false } as const;
const places = 12;
type Rule = "beat" | "random" | "fixed";
type Flock = { ears: number; scores: number };
type Ticket = { listens: boolean; qualifies: boolean; slot: number };

const start = () => ({ ears: places / 2, scores: places / 2 });

function drawLots(parents: Flock, rule: Rule, random: () => number) {
  const tickets: Ticket[] = [];
  const eligible: Ticket[] = [];
  for (let i = 0; i < parents.ears * 2 + parents.scores * 3; i++) {
    const listens = i < parents.ears * 2;
    // A fixed song ends high. Each new singer gets its own toss only
    // when the test varies. Hearing the call guarantees a match.
    const qualifies = listens || rule !== "random" || random() < 0.5;
    const ticket = { listens, qualifies, slot: -1 };
    tickets.push(ticket);
    if (qualifies) eligible.push(ticket);
  }
  // Draw without replacement. There may be fewer singers than seats.
  const children = { ears: 0, scores: 0 };
  for (let i = 0; i < places && eligible.length; i++) {
    const j = Math.floor(random() * eligible.length);
    const winner = eligible[j];
    eligible[j] = eligible[eligible.length - 1];
    eligible.pop();
    winner.slot = i;
    if (winner.listens) children.ears++;
    else children.scores++;
  }
  return { parents, tickets, children };
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.68, 402, draw, 1.12);
  const bird = songbird(), birds = [bird, withReceiver(bird), bird];
  const still = reducedMotion();
  const controls = row(host);
  controls.style.columnGap = "6px";
  let step = 0, low = false, progress = 1, generation = 0, more = 0;
  let rule: Rule = "beat";
  let drawResult: ReturnType<typeof drawLots>;
  let otherPonds: Flock[];
  const pitch = button(controls, "", () => {
    low = !low;
    update(still ? 1 : 0);
  });
  const next = button(controls, "", () => {
    if (step === 4) {
      step = 0;
      low = false;
      rules.set("beat");
      return;
    }
    step++;
    // Keep the actual draw when readers go back to count the candidates.
    if (step === 3 && !generation) advance(1);
    else update();
  }, "btn-primary");
  const prev = button(controls, tr("上一步", "Back"), () => {
    step--;
    update();
  });
  const single = button(controls, tr("抽一代", "Draw 1"), () => advance(1), "btn-primary");
  const many = button(controls, tr("走 12 代", "Run 12"), () => advance(12));
  const reset = button(controls, tr("重置", "Reset"), restart);
  next.dataset.action = "advance";
  pitch.dataset.action = "pitch";
  single.dataset.action = "single";
  many.dataset.action = "many";
  const mode = row(host, "controls experiment-controls");
  const rules = segmented<Rule>(mode, "", [
    { value: "beat", label: tr("只要合拍", "Beat only") },
    { value: "random", label: tr("接唱·随机", "Vary the note") },
    { value: "fixed", label: tr("接唱·固定", "Same note") },
  ], rule, value => {
    rule = value;
    if (el.dataset.lectureStep === undefined) restart();
  });
  const out = readout(host);

  function resetPonds(random: () => number) {
    more = generation = 0;
    drawResult = drawLots(start(), rule, random);
    otherPonds = Array.from({ length: 20 }, start);
  }
  function restart() {
    resetPonds(Math.random);
    update();
  }
  function drawGeneration(random: () => number) {
    // The first main draw was made when its candidates appeared.
    if (generation) drawResult = drawLots(drawResult.children, rule, random);
    otherPonds = otherPonds.map(p => drawLots(p, rule, random).children);
    generation++;
  }
  function advance(count: number) {
    more = still ? 0 : count - 1;
    for (let i = 0; i < count - more; i++) drawGeneration(Math.random);
    update(still ? 1 : 0);
  }
  function update(fraction = still || (step !== 1 && step !== 2) ? 1 : 0) {
    const pond = step === 4;
    prev.style.display = !step || pond ? "none" : "";
    next.textContent = [tr("下一步", "Next step"), tr("看整池", "All families"), tr("抽第一代", "Draw 12"),
      tr("再看 20 池", "See 20 more ponds"), tr("从头", "Intro")][step];
    markRestart(next, pond);
    pitch.style.display = step === 0 ? "" : "none";
    pitch.textContent = low ? tr("末音改高", "Go high") : tr("末音改低", "Go low");
    for (const b of [single, many, reset]) b.style.display = pond ? "" : "none";
    mode.style.display = pond ? "" : "none";
    rules.buttons.forEach(b => b.setAttribute("aria-pressed", String(b.classList.contains("on"))));
    const words = [
      low ? tr("领唱改用低音收尾。带天线的鸟改从低音起唱，照谱的鸟还是从高音起。", "The caller ends low. The bird with an antenna starts low too. The other still starts high.")
        : tr("领唱用高音收尾，两只鸟都从高音接上。试着临时改个尾音，看谁的第一声跟着变。", "Compare the caller’s last note with the first note of each reply. Now try changing the last note."),
      tr("每种各看一家。每只鸟分到六份材料，照自己的样子造后代。带天线的每只花三份，省掉天线就只花两份。", "Start with one parent of each kind. Each gets six pieces to make copies of itself. A copy with an antenna costs three pieces. Without one it costs two."),
      tr("现在每种各有六家。会听的造出 12 只，照谱的造出 18 只。池里只有 12 个位子，谁能留下？", "Now take six families of each kind. The listeners make 12 chicks and the fixed singers make 18. There are only 12 places. Who stays?"),
      tr("这一轮只要合拍。30 只全合拍，都有资格抽签。抽中的 12 只留下来，下一轮就由它们造后代。", "For now, keeping time is enough. All 30 qualify. The 12 drawn at random stay to make the next generation."),
      describeDraw(),
    ];
    out.setAttribute("aria-live", more ? "off" : "polite");
    out.textContent = stepText(step + 1, words.length) + "　" + words[step];
    progress = fraction;
    draw();
  }
  function describeDraw() {
    const { ears, scores } = drawResult.children;
    if (!generation) {
      if (rule === "random") return tr("每只后代各抽一个尾音，高低各半。接错的打叉。会听的每家两只都能抽签，照谱的三只平均能进一只半。", "Give each chick its own high or low note at random. Cross out wrong answers. Both listeners qualify. Of three fixed singers, an average of 1.5 qualify.");
      if (rule === "fixed") return tr("仍要接对才有资格抽签。这回每次都考高音，照谱的三只就都能接上了。", "A match is still required. This time the caller always ends high. All three fixed singers can match it.");
      return tr("每种各六家。只要合拍，30 只后代就都能抽签。试试再抽一回。", "Six families of each kind. All 30 chicks keep time. Try drawing a fresh set of 12.");
    }
    if (generation === 1) return tr("下方每一列是另外一池。都从各六只起步，各抽各的。绿色越高，会听的越多。换规矩会从头抽。", "Each column below is a separate pond. All start with six of each and draw independently. More green means more listeners. Changing the rule resets the ponds.");
    const result = tr(`第 ${generation} 代，会听的 ${ears} 只，照谱的 ${scores} 只。`, `Generation ${generation} has ${ears} listeners and ${scores} fixed singers. `);
    if (ears + scores < places) return result + tr("合格的不足 12 只，空位留着。", "Fewer than 12 qualified. Empty places stay empty.");
    if (!ears) return result + tr("歌还能唱得整整齐齐。领唱换个尾音，这一池已经没有谁会跟了。", "They still sing in perfect time. Change the last note and none of them can follow.");
    return result + tr("下方的 20 池也各自抽到了这一代。换规矩会从各六只重新开始。", "The 20 ponds below have reached this generation too. A new rule starts them all with six of each.");
  }
  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    const title = [tr("谁在听？", "Who’s listening?"), tr("各看一家", "One family of each kind"),
      tr("一池 · 各六家", "One pond · six of each"), tr("抽出第一代", "The first draw"),
      tr(`对唱池 · 第 ${generation} 代`, `Song pond · generation ${generation}`)][step];
    label(c, title, w / 2, h * 0.057, { ...centre, size: 15 });
    const t = easeInOut(progress);
    if (step === 0) song(c, w, h, birds, low, t);
    else if (step === 1) material(c, w, h, birds, t);
    else if (step === 2) families(c, w, h, birds, t);
    else lottery(c, w, h, drawResult, generation, step === 4 ? otherPonds : [], t);
    if (step < 4) stepDots(c, step + 1, 5, w / 2, h - 14);
  }
  if (el.dataset.lectureStep === undefined) restart();
  // Each comparison restarts with the same six families on either side.
  // Replay every intervening pond in the same order as a manual draw.
  guide(el, (part, tick, previous, random) => {
    if (previous < 0) {
      step = Math.min(part, 4);
      rules.set(part === 5 ? "random" : part === 6 ? "fixed" : "beat");
      resetPonds(random);
    }
    const lowNote = part > 0 || tick > 0;
    const target = part >= 3 ? Math.ceil(tick / 100) : 0;
    const changed = previous < 0 || generation !== target || low !== lowNote;
    low = lowNote;
    while (generation < target) drawGeneration(random);
    const fraction = part < 3 ? (low ? tick / 100 : 1) : (tick % 100 || 100) / 100;
    if (changed) return update(fraction);
    progress = fraction;
    draw();
  }, Array(7).fill(2231));
  animateStep(controls, () => progress < 1, dt => {
    progress = Math.min(1, progress + dt / (more ? 0.35 : 0.78));
    draw();
    if (progress === 1 && more) advance(more);
  });
}

function withReceiver(bird: HTMLCanvasElement) {
  return plate(120, 100, c => {
    c.drawImage(bird, 0, 0, 120, 100);
    line(c, "M79 24L52 14", green, 3.2);
    dot(c, 79, 24, 4.4, green);
    fill(c, "M51 2Q66 19 44 29Z", C.ok);
    line(c, "M51 2Q66 19 44 29ZM51 2L44 29M34 14L51 16", green, 2.2);
    dot(c, 34, 14, 3.4, green);
    line(c, "M24 7Q16 13 23 20M16 3Q4 12 14 24", green, 2.8);
  });
}

function song(c: Pen, w: number, h: number, birds: HTMLCanvasElement[], low: boolean, t: number) {
  const width = Math.min(w * 0.26, h * 0.285);
  const gap = (w - 20) / 3;
  const kinds = [tr("领唱", "Caller"), tr("会听", "Listens"), tr("照谱", "Fixed score")];
  const r = Math.min(gap * 0.056, 6);
  for (let i = 0; i < 3; i++) {
    const x = 10 + gap * (i + 0.5);
    const ink = [blue, green, red][i];
    label(c, kinds[i], x, h * 0.175, { ...centre, color: ink });
    c.save();
    c.translate(x, h * 0.35);
    if (i) c.scale(-1, 1);
    c.drawImage(birds[i], -width / 2, -width / 2.4, width, width / 1.2);
    c.restore();
    const base = h * 0.67;
    const span = gap * 0.76;
    for (let k = -2; k <= 2; k++) {
      const y = base + k * 1.9 * r;
      line(c, `M${x - span / 2} ${y}h${span}`, C.dead, 0.8);
    }
    // The last note of the call becomes the first note of the reply.
    // Only the listener hears it. The fixed score always starts high.
    const shift = i === 0 ? 1 : t;
    const pitch = i === 2 ? -1 : low ? -1 + 2 * shift : 1 - 2 * shift;
    const notes = i === 0 ? [0, -0.5, 0.5, pitch] : [pitch, -0.5, 0.5, 0];
    for (const [k, dy] of notes.entries()) {
      const nx = x + span * (k - 1.5) * 0.24;
      const ny = base + 2.8 * r * dy;
      const focus = k === (i === 0 ? 3 : 0);
      const colour = focus ? ink : C.inkSoft;
      dot(c, nx, ny, r * (focus ? 1.14 : 0.8), colour);
      line(c, `M${nx + r * 0.75} ${ny}v${-r * 3.3}`, colour, 1.4);
    }
    const what = i === 0 ? tr("收尾", "Ends") : tr("起唱", "Starts");
    const note = pitch > 0 ? tr("低", "low") : tr("高", "high");
    label(c, tr(`${note}音${what}`, `${what} ${note}`), x, h * 0.835, { ...centre, color: ink, size: 13 });
  }
}

function material(c: Pen, w: number, h: number, birds: HTMLCanvasElement[], t: number) {
  const width = Math.min(w * 0.31, h * 0.22);
  for (const i of [0, 1]) {
    const x = w * (i ? 0.745 : 0.255), ink = i ? red : green;
    const family = i ? 3 : 2, cost = 6 / family;
    label(c, i ? tr("照谱", "Fixed score") : tr("会听", "Listens"), x, h * 0.154, { ...centre, color: ink });
    c.drawImage(birds[i + 1], x - width / 2, h * 0.29 - width / 2.4, width, width / 1.2);
    const gap = Math.min(w * 0.41 / family, h * 0.162);
    for (let j = 0; j < family; j++) {
      const nx = x + (j - (family - 1) / 2) * gap;
      const piece = Math.min(14, gap / (cost + 0.95));
      for (let k = 0; k < cost; k++) {
        const px = nx + (k - (cost - 1) / 2) * piece;
        dot(c, px, h * 0.46, piece * 0.4, C.energy);
        c.strokeStyle = C.inkSoft;
        c.lineWidth = 0.85;
        c.stroke();
      }
      arrow(c, nx, h * 0.5, nx, h * 0.59, ink, 1.3);
      const child = gap * 0.91;
      c.globalAlpha = t;
      c.drawImage(birds[i + 1], nx - child / 2, h * (0.57 + t * 0.13) - child / 2.4, child, child / 1.2);
      c.globalAlpha = 1;
    }
    label(c, `6 ÷ ${cost} = ${family}`, x, h * 0.84, { ...centre, color: ink, size: 16 });
  }
}

function symbol(c: Pen, x: number, y: number, r: number, ear: boolean) {
  if (ear) dot(c, x, y, r, green);
  else {
    c.fillStyle = red;
    c.fillRect(x - r * 0.92, y - r * 0.92, 1.84 * r, 1.84 * r);
  }
}

// Each little branch joins a parent to its own offspring. The dots and
// squares carry the same meanings into the draw on the following page.
function families(c: Pen, w: number, h: number, birds: HTMLCanvasElement[], t: number) {
  const column = Math.min(w * 0.069, h * 0.12);
  const size = Math.min(column, 40);
  const r = Math.min(column * 0.226, h * 0.021);
  for (const i of [0, 1]) {
    const centreX = w * (i ? 0.745 : 0.255);
    const ink = i ? red : green;
    const count = i ? 3 : 2;
    label(c, i ? tr("■ 照谱", "■ Fixed score") : tr("● 会听", "● Listens"), centreX, h * 0.156, { ...centre, color: ink, size: 13 });
    for (let j = 0; j < 6; j++) {
      const x = centreX + (j - 2.5) * column;
      c.drawImage(birds[i + 1], x - size / 2, h * 0.28 - size / 2.4, size, size / 1.2);
      line(c, `M${x} ${h * 0.35}V${h * (0.35 + 0.09 * t)}`, ink, 1);
      for (let k = 0; k < count; k++) {
        const f = easeInOut(t * 1.5 - k * 0.25);
        c.globalAlpha = f;
        symbol(c, x, h * (0.37 + (0.1 + k * 0.077) * f), r, !i);
        c.globalAlpha = 1;
      }
    }
    label(c, `6 × ${count} = ${6 * count}`, centreX, h * 0.72, { ...centre, color: ink, size: 15 });
  }
  label(c, tr("30 只后代，12 个位置", "30 chicks for 12 places"), w / 2, h * 0.84, { ...centre, size: 14 });
}

function lottery(c: Pen, w: number, h: number, result: ReturnType<typeof drawLots>, generation: number, others: Flock[], t: number) {
  const { tickets, parents, children } = result;
  const dx = Math.min((w / 2 - 20) / 12, 17);
  const radius = Math.min(dx * 0.38, h * 0.018);
  const slot = (i: number) => 14 + (w - 28) * (i + 0.5) / places;
  const y = h * 0.596;
  for (const i of [0, 1]) {
    const x = w * (i ? 0.75 : 0.25);
    const ink = i ? red : green;
    const count = i ? parents.scores : parents.ears;
    const entries = tickets.filter(ticket => ticket.listens === !i && ticket.qualifies).length;
    label(c, i ? tr("■ 照谱", "■ Fixed score") : tr("● 会听", "● Listens"), x, h * 0.143, { ...centre, color: ink, size: 13 });
    label(c, `${count} × ${i ? 3 : 2} = ${count * (i ? 3 : 2)}`, x, h * 0.212, centre);
    label(c, tr(`${entries} 只入围`, `${entries} qualify`), x, h * 0.45, { ...centre, color: ink });
  }
  for (let i = 0; i < places; i++) {
    dot(c, slot(i), y, radius * 1.65, C.card);
    c.strokeStyle = C.dead;
    c.lineWidth = 1;
    c.stroke();
  }
  for (let k = 0; k < tickets.length; k++) {
    const { listens, qualifies, slot: seat } = tickets[k];
    const n = listens ? k : k - 2 * parents.ears;
    const x = w * (listens ? 0.25 : 0.75) + (n % 12 - 5.5) * dx;
    const top = h * (0.278 + 0.055 * Math.floor(n / 12));
    if (!qualifies) {
      line(c, `M${x - radius} ${top - radius}l${2 * radius} ${2 * radius}m0 ${-2 * radius}l${-2 * radius} ${2 * radius}`, C.dead, 1.3);
      continue;
    }
    const selected = generation && seat >= 0;
    c.globalAlpha = selected || !generation ? 1 : 1 - 0.78 * t;
    symbol(c, x, top, radius, listens);
    c.globalAlpha = 1;
    if (selected) symbol(c, x + (slot(seat) - x) * t, top + (y - top) * t, radius * (1 + t * 0.3), listens);
  }
  if (generation) {
    label(c, tr(`会听 ${children.ears}　·　照谱 ${children.scores}`, `${children.ears} listeners · ${children.scores} fixed`), w / 2, h * 0.675, centre);
  } else {
    label(c, tr("抽签分 12 个位置", "Draw for 12 places"), w / 2, h * 0.675, centre);
  }
  if (!others.length) {
    label(c, tr("这 12 只就是下一轮的亲鸟", "These 12 become the next parents"), w / 2, h * 0.805, centre);
    return;
  }
  label(c, tr("另 20 池 · 每列一池", "20 other ponds · one per column"), w / 2, h * 0.774, centre);
  const spacing = (w - 30) / others.length;
  const height = h * 0.013;
  others.forEach((flock, i) => {
    const x = 15 + (i + 0.5) * spacing;
    for (let j = 0; j < places; j++) {
      const ears = j < flock.ears;
      const width = Math.min(16, spacing * (ears ? 0.78 : 0.54));
      c.fillStyle = ears ? green : j < flock.ears + flock.scores ? red : C.line;
      c.fillRect(x - width / 2, h * 0.968 - (j + 1) * height, width, height - 0.8);
    }
  });
}
