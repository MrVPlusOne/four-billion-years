import { store } from "./storage";
import { lang, tr } from "./i18n";
import { epName, langSwitch, rosette } from "./book";
import { filmLink } from "./films";
import type { Episode } from "./content/types";
import { figureSelector, type Lesson } from "./content/lecture/lesson";
import { questions } from "./content/lecture/questions";
import { blackboard } from "./lecture-stage";
import { clock, timeline } from "./lecture-timeline";
import "./lecture.css";

const files = import.meta.glob<string>("./content/lecture/audio/**/*.mp3", { eager: true, import: "default" });
// "waiting" stops for a bet. "turn" stops to let the viewer try a figure.
type State = "idle" | "playing" | "paused" | "waiting" | "feedback" | "turn" | "done";

function cues(root: HTMLElement, lesson: Lesson, episode: number) {
  const paragraphs = [...root.querySelectorAll<HTMLElement>(".act p")];
  const english = lang() === "en";
  const { script, times } = lesson.edition(english);
  let end = 0;
  return script.map(([id, anchor, text]) => {
    const question = anchor.startsWith("?");
    const selector = question ? `[data-bet="${anchor.slice(1)}"] .bet-q`
      : anchor.startsWith("@") ? figureSelector(anchor) : anchor;
    const target = ".#[".includes(selector[0])
      ? root.querySelector<HTMLElement>(selector)
      : paragraphs.find(p => p.textContent?.trim().startsWith(anchor));
    const url = files[`./content/lecture/audio/${lesson.folder}${english ? "en/" : ""}${id}.mp3`];
    if (!target || !url || !times[id] || !lesson.boards[id]) throw new Error(`Missing lecture material for ${id}`);
    const [length, ...breaks] = times[id];
    const duration = Number(length);
    const start = end;
    end += duration;
    const cuts = [[0, 0], ...breaks as number[][]];
    const captions = cuts.map(([at, offset], i) => ({ at, line: text.slice(offset, cuts[i + 1]?.[1]).trim() }));
    const bet = question ? target.closest<HTMLElement>(".bet") : null;
    const prompt = bet && questions[episode + "." + bet.dataset.bet];
    // Even a very short question gets its whole clip. Longer ones leave
    // at least five seconds to read the choices before the voice stops.
    const onset = prompt ? captions[prompt[english ? 2 : 1]].at : 0;
    const askAt = Math.min(onset, Math.max(0, duration - 5));
    const act = target.closest<HTMLElement>(".act");
    const heading = act?.querySelector("h2");
    const section = heading?.querySelector(".act-label")?.textContent;
    const chapter = heading?.textContent?.slice(section?.length ?? 0).trim();
    const topic = tr(...lesson.topics[id]);
    const turn = lesson.turns?.[id];
    // Where a hand-over stops this clip: partway through when `at` says so.
    const cut = turn?.at?.[english ? 1 : 0] ?? duration;
    return { id, target, url, bet, askAt, answer: prompt?.[0], start, duration, end, captions, act: heading ? act : null, section, chapter, topic, turn, cut };
  });
}

export type Clip = ReturnType<typeof cues>[number];
export interface LecturePlace {
  id: string;
  fraction: number;
  state: Exclude<State, "playing" | "feedback">;
}

/** One unlocked media element drives the pictures, captions and question stops. */
export function lecture(app: HTMLElement, article: { stopSettling(): void; resume(): void; fromReader: boolean }, ep: Episode, lesson: Lesson,
  onMode: (mode: "listen" | "read") => void, handoff?: LecturePlace) {
  const list = cues(app, lesson, ep.number);
  const total = list[list.length - 1].end;
  const runtime = clock(Math.round(total));
  const key = "lecture." + lesson.key + (lang() === "en" ? ".en" : "");
  // The two recordings share cue identities, not absolute durations.
  const saved = handoff ? { id: handoff.id, seconds: 0 } : store.get(key, { id: "", seconds: 0 });
  const audio = new Audio();
  audio.preload = "none";
  let index = Math.max(0, list.findIndex(c => c.id === saved?.id));
  let offset = saved?.id === list[index].id ? saved.seconds : 0;
  let state: State = handoff?.state ?? "idle";
  if (handoff && list[index].id === handoff.id) offset = handoff.fraction * list[index].duration;
  if (state === "turn") offset = list[index].cut;
  let request = 0;
  let lastSaved = 0;
  // A start that waits: the silence before a new act (2.5 s at normal speed),
  // an act's name after a jump to it, or the beat after Back or Next, so that
  // quick taps load only the clip they end on. `rest` shows the act's name.
  const REST = 2500, VISIT = 1200, TAP = 300;
  let pending = 0;
  let rest = false;
  let unlocked = false;
  // A stop partway through a clip: its timer, and the clip whose stop is behind us.
  let halt = 0;
  let taken = -1;
  let showEarly = false;
  const panel = document.createElement("section");
  panel.className = "classroom";
  panel.dataset.episode = String(ep.number);
  panel.setAttribute("aria-label", epName(ep.number) + tr(" · 听讲解", " · Lecture"));
  panel.innerHTML = `<header>
      <a href="#/" class="course-home">${rosette}<span>${tr(epName(ep.number), String(ep.number)) + " · " + ep.title}</span></a>
      ${langSwitch("lecture-lang")}
      <button class="read">${tr("读精简版", "Quick read")}</button>
    </header>
    <div class="blackboard"></div>
    <footer>
      <div class="turn" aria-live="polite" hidden><div><strong>${tr("轮到你了", "Your turn")}</strong></div><p></p></div>
      <div class="observation"><button class="choices" hidden>${tr("提前看选项", "Show choices")}</button><button class="teacher"></button><button class="example"></button><button class="skip" hidden>${tr("跳过演示 →", "Skip the demo →")}</button></div>
      <label class="stops" hidden><input type="checkbox">${tr("到动手处停下等我", "Pause when it’s my turn")}</label>
      <div class="spoken"></div>
      <div class="elapsed">
        <button class="act-back" title="${tr("上一幕", "Previous act")}"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3.5 2.5v11"/><path d="M13 2.5 6 8l7 5.5z"/></svg><span>${tr("上一幕", "Previous act")}</span></button>
        <div class="rail-time"><div class="line-time"><i></i></div>
          <input type="range" min="0" step="0.1" aria-label="${tr("讲解进度，方向键预览，回车跳转", "Lecture position. Preview with arrows, Enter to jump.")}">
          <div class="seek-preview" hidden><span></span><strong></strong><small></small></div>
        </div>
        <button class="act-on" title="${tr("下一幕", "Next act")}"><span>${tr("下一幕", "Next act")}</span><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3.5 2.5v11"/><path d="M13 2.5 6 8l7 5.5z"/></svg></button>
        <time></time>
      </div>
      <div class="lecture">
        <button class="before">${tr("上一段", "Back")}</button>
        <button class="listen"></button>
        <button class="after">${tr("下一段", "Next")}</button>
        <button class="restart">${tr("从头听", "Start over")}</button>
        <span role="status"></span>
        <select aria-label="${tr("播放速度", "Playback speed")}" class="speed"></select>
        <button class="captions" aria-label="${tr("字幕", "Captions")}">${tr("字幕", "CC")}</button>
      </div>
    </footer>`;
  const find = <T extends HTMLElement = HTMLButtonElement>(s: string) => panel.querySelector<T>(s)!;
  const toggle = find(".listen"), previous = find(".before"), next = find(".after"), restart = find(".restart");
  const cc = find(".captions"), caption = find(".spoken"), status = find('[role="status"]');
  const speed = find<HTMLSelectElement>(".speed");
  const bets = list.filter(c => c.bet);
  // Each act by its first clip. On a wide screen they are listed beside the
  // board, as beside the article, with the place the lecture has reached.
  const acts = list.flatMap((clip, i) => clip.act && clip.act !== list[i - 1]?.act ? [i] : []);
  const actBack = find(".act-back"), actOn = find(".act-on");
  const rail = document.createElement("nav");
  rail.className = "tb-acts rail";
  rail.setAttribute("aria-label", tr("本集各幕", "Acts"));
  for (const i of acts) {
    const a = document.createElement("a");
    a.href = "#";
    a.innerHTML = "<span></span><em></em>";
    a.firstElementChild!.textContent = list[i].section ?? "";
    a.lastElementChild!.textContent = list[i].chapter ?? "";
    a.onclick = e => { e.preventDefault(); visit(i); };
    rail.append(a);
  }
  panel.append(rail);
  // After a hand-over the lecturer runs the same experiment. Each run ends
  // where its result is stated, so a viewer who has seen enough can go there.
  const runs = list.flatMap((clip, i) => {
    if (!clip.turn?.result) return [];
    const [id, zh = 0, en = 0] = clip.turn.result;
    const to = list.findIndex(c => c.id === id);
    const offset = Number(lang() === "en" ? en : zh);
    if (to < i || to === i && offset <= clip.cut) throw new Error(`Missing lecture result for ${clip.id}`);
    return [{ from: clip.start + clip.cut, to, offset }];
  });
  const task = find<HTMLElement>(".turn"), skip = find(".skip"), stops = find<HTMLElement>(".stops");
  const stopping = stops.querySelector("input")!;
  stopping.checked = store.get("lecture.turns", true);
  stopping.onchange = () => store.set("lecture.turns", stopping.checked);
  const scrubber = timeline(panel, list, i => unansweredBefore(i).length, (i, seconds) => jump(i, seconds));
  const entry = document.createElement("button");
  entry.className = "open-lecture";
  // Move the reader's wired menu between headers. Keep a single popover,
  // including its current episode, progress marks and older-browser fallback.
  const header = find<HTMLElement>("header");
  const contents = app.querySelector<HTMLButtonElement>(".masthead .contents")!;
  const menu = app.querySelector<HTMLElement>("#episodes")!;
  // A light-dismiss click also activates whatever was under the pointer.
  // Give it a neutral target outside the drawer, including over bets.
  const backdrop = document.createElement("div");
  backdrop.className = "menu-backdrop";
  // WebKit can retarget the synthetic click after it dismisses a popover.
  backdrop.addEventListener("touchstart", e => {
    e.preventDefault();
    contents.click();
  }, { passive: false });
  contents.before(entry);
  contents.addEventListener("click", () => {
    if (!panel.isConnected) return;
    pause();
    menu.style.setProperty("--bar", header.getBoundingClientRect().bottom + "px");
  });
  menu.addEventListener("click", e => {
    if (panel.isConnected && (e.target as Element).closest("[aria-current]")) e.preventDefault();
  });
  if (!("popover" in HTMLElement.prototype)) {
    panel.addEventListener("click", e => {
      if (!(e.target as Element).closest(".contents, #episodes")) menu.hidden = true;
    });
  }
  const early = find(".choices");
  early.onclick = event => {
    showEarly = true;
    present();
    if (!event.detail) find(".drawing .bet-opt").focus({ preventScroll: true });
  };
  const stage = blackboard(app, panel, ep, lesson, () => pause(), answer, present, position,
    () => state === "turn" ? proceed() : play(index));
  const reader = find(".read");
  const choices = document.createElement("div");
  choices.className = "lecture-choice";
  const hint = document.createElement("p");
  hint.className = "lecture-hint";
  hint.textContent = tr("跟着讲解，一步步看演示", "Listen for a step-by-step guide to the demos.");
  find(".scene").append(choices, hint);
  hint.insertAdjacentHTML("afterend", filmLink(ep.number));
  const rates = [0.8, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.75, 2];
  const preferred = store.get<number>("lecture.speed", 1);
  for (const rate of rates) speed.add(new Option(rate.toFixed(rate === 1.75 ? 2 : 1) + "×", String(rate)));
  speed.value = String(rates.includes(preferred) ? preferred : 1);
  function applySpeed() {
    audio.preservesPitch = true;
    audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value);
  }
  speed.onchange = () => {
    applySpeed();
    store.set("lecture.speed", Number(speed.value));
  };
  cc.setAttribute("aria-pressed", String(store.get("lecture.captions", false)));
  cc.onclick = () => {
    const on = cc.getAttribute("aria-pressed") !== "true";
    cc.setAttribute("aria-pressed", String(on));
    store.set("lecture.captions", on);
    present();
  };

  function unansweredBefore(at: number) {
    return bets.filter(q => q.start < list[at].start && !q.bet!.classList.contains("revealed"));
  }
  // Use the article's skip action so the destination's figures are unlocked.
  // A skipped bet can still be answered later, including in the other edition.
  function skipBefore(at: number) {
    for (const q of unansweredBefore(at)) q.bet!.querySelector<HTMLButtonElement>(".bet-skip")!.click();
  }
  function position() {
    if (state === "turn") return list[index].cut;
    if (state === "done" || state === "waiting") return list[index].duration;
    return Math.min(list[index].duration, offset || audio.currentTime || 0);
  }
  function present() {
    if (!panel.isConnected) return;
    const clip = list[index];
    const seconds = position();
    scrubber.update(clip.start + seconds);
    const sub = clip.captions.filter(c => c.at <= seconds).pop()!;
    const captioned = cc.getAttribute("aria-pressed") === "true" && (state === "playing" || state === "paused") && !rest;
    caption.textContent = captioned && !stage.exploring() ? sub.line : "";
    panel.dataset.state = state;
    panel.dataset.clip = clip.id;
    const lead = !rest && !showEarly && (state === "playing" || state === "paused") && seconds < clip.askAt;
    early.hidden = !lead;
    stage.show(clip, seconds, rest ? "resting" : state, lead ? list[index - 1] : undefined);
    const turn = state === "turn";
    task.hidden = !turn;
    if (turn) task.querySelector("p")!.textContent = clip.turn!.task[lang() === "en" ? 1 : 0];
    const now = clip.start + seconds;
    const run = state === "idle" || state === "done" ? undefined
      : runs.find(r => now >= r.from && now < list[r.to].start + r.offset - .3);
    skip.hidden = !run;
    skip.onclick = () => run && jump(run.to, run.offset);
    panel.classList.toggle("running", !!run);
    // Offer the choice before the lecture starts and at each stop.
    stops.hidden = !list.some(c => c.turn) || !(turn || state === "idle");
    if (turn) task.firstElementChild!.append(stops);
    else if (state === "idle") hint.after(stops);
  }
  function jump(to: number, seconds: number) {
    skipBefore(to);
    play(to, false, seconds);
  }
  function answer(skipped: boolean) {
    if (skipped) return proceed();
    // An early pick ends the question too. Use the same cancellable wait
    // as navigation so an old answer can never advance a later clip.
    request++;
    state = "feedback";
    audio.pause();
    clearTimeout(pending);
    pending = window.setTimeout(proceed, 1000);
    save();
    paint();
  }
  function paint(message = "") {
    const idle = state === "idle", done = state === "done", waiting = state === "waiting";
    const started = !done && (index > 0 || position() > 0);
    const listen = started ? tr("继续听", "Resume") : tr("听讲解", "Listen");
    entry.textContent = "▶  " + listen;
    toggle.textContent = state === "playing" ? tr("Ⅱ 暂停", "Ⅱ Pause") : waiting ? tr("↻ 再听题", "↻ Replay")
      : state === "feedback" ? tr("▶ 继续听", "▶ Continue")
      : done ? tr("↻ 再听一次", "↻ Replay") : "▶ " + listen;
    if (idle) {
      choices.append(toggle, reader);
    } else if (toggle.parentElement === choices) {
      previous.after(toggle);
      contents.before(reader);
    }
    status.textContent = message || (idle ? tr("AI 合成讲解", "AI narration") + " · " + runtime
      : rest ? tr("换幕，稍停片刻", "A pause between acts")
      : waiting ? tr("选一个或跳过", "Choose or skip") : done ? tr("本集讲完了", "End of episode") : "");
    restart.hidden = !idle || !started;
    // Back, Next and the act buttons never wait for a bet or a hand-over.
    previous.disabled = actBack.disabled = index === 0;
    next.disabled = done || index === list.length - 1;
    actOn.disabled = done || !acts.some(i => i > index);
    const here = acts.filter(i => i <= index).length - 1;
    [...rail.children].forEach((a, i) => {
      a.classList.toggle("past", i < here);
      if (i === here && !idle) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    present();
  }
  function save() {
    if (state === "idle") return;
    if (state === "feedback") return store.set(key, { id: list[index + 1].id, seconds: 0 });
    store.set(key, state === "done" ? { id: list[0].id, seconds: 0 }
      : { id: list[index].id, seconds: state === "waiting" || state === "turn" ? 0 : position() });
  }
  function open() {
    article.stopSettling();
    document.querySelector(".resume")?.remove();
    document.documentElement.classList.add("presenting");
    header.append(contents, menu, backdrop);
    app.append(panel);
    // With storage disabled a language switch keeps the place but loses skips.
    if (state !== "idle") skipBefore(index);
    paint();
    if (state !== "idle") toggle.focus({ preventScroll: true });
  }
  function pause(message = "") {
    if (state === "feedback") {
      // A menu or a background tab should stop automatic continuation,
      // without asking for the answer a second time.
      clearTimeout(pending);
      pending = 0;
      return;
    }
    if (state !== "playing") return;
    clearTimeout(halt);
    halt = 0;
    clearTimeout(pending);
    pending = 0;
    rest = false;
    request++;
    audio.pause();
    state = "paused";
    save();
    paint(message);
  }
  function read() {
    pause();
    scrubber.clear();
    stage.clear();
    menu.style.removeProperty("--bar");
    entry.after(contents, menu);
    panel.remove();
    document.documentElement.classList.remove("presenting");
    store.set("lecture.mode", "read");
    onMode("read");
    if (location.hash.endsWith("/lecture")) history.replaceState(null, "", `#/ep/${ep.number}`);
    if (state !== "idle") list[index].target.scrollIntoView({ block: "center" });
    else {
      // A figure above the bookmark may have loaded behind the opening choice.
      entry.focus({ preventScroll: true });
      article.resume();
    }
  }
  const failed = () => pause(tr("载入失败，点按重试", "Couldn’t load audio. Tap to retry."));
  function play(at = index, resume = false, atSecond = 0) {
    clearTimeout(halt);
    halt = 0;
    if (!resume) {
      taken = -1;
      showEarly = false;
    }
    clearTimeout(pending);
    pending = 0;
    rest = false;
    const token = ++request;
    if (!resume || !audio.getAttribute("src") || audio.error || audio.ended) {
      index = at;
      // Seeking into the last few MP3 frames can fail to decode. Leave enough
      // to play through the end so bets and invitations still get their stop.
      offset = Math.max(0, Math.min(resume ? offset : atSecond, list[index].duration - .5));
      audio.src = list[index].url;
    }
    applySpeed();
    state = "playing";
    // Call play inside the gesture, before awaiting any figure or metadata.
    audio.play().catch(err => {
      if (token !== request) return;
      if (err.name === "NotAllowedError") pause(tr("点按继续", "Tap to continue"));
      else failed();
    });
    stage.follow();
    paint();
    save();
  }
  // Go to the start of a clip and begin after a wait, with the act's name on
  // the board when `card` is set. The recording is requested only when the
  // wait ends, so a run of taps fetches one clip.
  function cue(at: number, wait: number, card: boolean) {
    skipBefore(at);
    // A browser may refuse a first play that does not come straight from a tap.
    if (!unlocked) return play(at);
    clearTimeout(pending);
    clearTimeout(halt);
    halt = 0;
    taken = -1;
    showEarly = false;
    request++;
    index = at;
    offset = 0;
    audio.src = list[at].url;
    state = "playing";
    rest = card;
    panel.style.setProperty("--rest", wait + "ms");
    pending = window.setTimeout(() => play(index, true), wait);
    stage.follow();
    paint();
    save();
  }
  // Move on from the end of a clip. A new act first shows its name in silence.
  function proceed() {
    // After a stop partway through a clip, the same recording carries on.
    if (state === "turn" && list[index].cut < list[index].duration) {
      taken = index;
      return play(index, true);
    }
    const next = list[index + 1];
    if (next.act && next.act !== list[index].act) return cue(index + 1, REST / Number(speed.value), true);
    // A lesson can ask for a short breath between clips.
    if (lesson.gap) return cue(index + 1, 1000 * lesson.gap / Number(speed.value), false);
    play(index + 1);
  }
  const visit = (at: number) => cue(at, VISIT, true);
  function togglePlay() {
    if (state === "playing") return pause();
    store.set("lecture.mode", "listen");
    if (state === "done") return play(0);
    if (state === "turn" || state === "feedback") return proceed();
    if (state === "idle") skipBefore(index);
    play(index, state !== "waiting");
  }
  entry.onclick = () => { open(); togglePlay(); };
  toggle.onclick = togglePlay;
  reader.onclick = read;
  previous.onclick = () => cue(index - 1, TAP, false);
  // While an act's name is showing, Next starts that act.
  next.onclick = () => rest ? play(index, true) : cue(index + 1, TAP, false);
  // Like a music player: back to the start of this act, or from there to the act before.
  actBack.onclick = () => {
    const at = acts.filter(i => i <= index).pop() ?? 0;
    visit(index > at || (!rest && position() > 3) ? at : acts[acts.indexOf(at) - 1] ?? 0);
  };
  actOn.onclick = () => visit(acts.find(i => i > index)!);
  restart.onclick = () => { store.set("lecture.mode", "listen"); play(0); };
  // A tap may be blocked by the browser or fail to load the recording.
  audio.onplaying = () => {
    unlocked = true;
    if (state === "playing" && !audio.paused && panel.isConnected) onMode("listen");
  };
  audio.onloadedmetadata = () => {
    applySpeed();
    if (offset > 0 && offset < audio.duration) audio.currentTime = offset;
    offset = 0;
  };
  audio.onended = () => {
    if (state !== "playing" || !audio.ended) return;
    if (list[index].bet) state = "waiting";
    else if (list[index].turn && stopping.checked && taken !== index) state = "turn";
    else if (index + 1 < list.length) return proceed();
    else {
      state = "done";
      store.set("done", [...new Set([...store.get<number[]>("done", []), ep.number])]);
    }
    save();
    paint();
    if (state === "turn") find(".teacher").focus({ preventScroll: true });
  };
  // Stop in the silence after an invitation that does not end its clip.
  function hand() {
    halt = 0;
    if (state !== "playing" || audio.paused) return;
    // A timer can fire early at other playback speeds. Wait out the rest.
    const left = (list[index].cut - audio.currentTime) / audio.playbackRate;
    if (left > .02) return void (halt = window.setTimeout(hand, 1000 * left));
    taken = index;
    audio.pause();
    state = "turn";
    save();
    paint();
    find(".teacher").focus({ preventScroll: true });
  }
  audio.ontimeupdate = () => {
    const clip = list[index];
    const left = (clip.cut - audio.currentTime) / audio.playbackRate;
    if (state === "playing" && clip.turn && clip.cut < clip.duration && stopping.checked && taken !== index && !halt && !audio.seeking) {
      // Only a playhead that reaches the stop takes it. One that starts beyond has passed it.
      if (left <= 0) taken = index;
      else if (left < 1) halt = window.setTimeout(hand, 1000 * left);
    }
    present();
    if (state === "playing" && performance.now() - lastSaved >= 2000) {
      save();
      lastSaved = performance.now();
    }
  };
  audio.onpause = () => { if (audio.paused && !audio.ended && !pending) pause(); };
  audio.onerror = failed;
  const leave = () => pause();
  const background = () => {
    if (document.hidden) leave();
    else if (!panel.isConnected) onMode("read");
  };
  const keyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !panel.isConnected) return;
    // Escape dismisses an open drawer before it can leave the lecture.
    if (!menu.getClientRects().length) return read();
    if (!("popover" in HTMLElement.prototype)) {
      menu.hidden = true;
      contents.focus();
    }
  };
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", background);
  document.addEventListener("keydown", keyDown);
  paint();
  if (handoff || location.hash.endsWith("/lecture") || (!article.fromReader && store.get<string>("lecture.mode", "listen") !== "read")) open();
  else if (!document.hidden) onMode("read");
  if (handoff && state === "idle") store.set(key, { id: list[index].id, seconds: offset });
  else if (handoff) save();
  return { dispose, place };

  function place(): LecturePlace | undefined {
    if (!panel.isConnected) return;
    if (state === "feedback") return { id: list[index + 1].id, fraction: 0, state: "paused" };
    const clip = list[index];
    return { id: clip.id, fraction: position() / clip.duration, state: state === "playing" ? "paused" : state };
  }
  function dispose() {
    pause();
    stage.clear();
    stage.dispose();
    panel.remove();
    document.documentElement.classList.remove("presenting");
    window.removeEventListener("pagehide", leave);
    document.removeEventListener("visibilitychange", background);
    document.removeEventListener("keydown", keyDown);
    audio.removeAttribute("src");
    audio.load();
  }
}
