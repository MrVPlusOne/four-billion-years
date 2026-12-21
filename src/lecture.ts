import { store } from "./storage";
import { lang, tr } from "./i18n";
import { langSwitch, rosette } from "./book";
import zh from "./content/lecture/replicators.json";
import en from "./content/lecture/replicators-en.json";
import zhTimes from "./content/lecture/replicators-timing.json";
import enTimes from "./content/lecture/replicators-en-timing.json";
import { boards } from "./content/lecture/boards";
import { blackboard } from "./lecture-stage";
import "./lecture.css";

const files = import.meta.glob<string>("./content/lecture/audio/**/*.mp3", { eager: true, import: "default" });
const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
type State = "idle" | "playing" | "paused" | "waiting" | "done";

function cues(root: HTMLElement) {
  const paragraphs = [...root.querySelectorAll<HTMLElement>(".act p")];
  const english = lang() === "en";
  const times: Record<string, (number | number[])[]> = english ? enTimes : zhTimes;
  let end = 0;
  return (english ? en : zh).map(([id, anchor, text]) => {
    const question = anchor.startsWith("?");
    const selector = question ? `[data-bet="${anchor.slice(1)}"] .bet-q`
      : anchor.startsWith("@") ? `[data-sim="${anchor.slice(1)}"]` : anchor;
    const target = selector.startsWith(".") || selector.startsWith("[")
      ? root.querySelector<HTMLElement>(selector)
      : paragraphs.find(p => p.textContent?.trim().startsWith(anchor));
    const url = files[`./content/lecture/audio/${english ? "en/" : ""}${id}.mp3`];
    if (!target || !url || !times[id] || !boards[id]) throw new Error(`Missing lecture material for ${id}`);
    const [length, ...breaks] = times[id];
    const duration = Number(length);
    const start = end;
    end += duration;
    const cuts = [[0, 0], ...breaks as number[][]];
    const captions = cuts.map(([at, offset], i) => ({ at, line: text.slice(offset, cuts[i + 1]?.[1]).trim() }));
    const bet = question ? target.closest<HTMLElement>(".bet") : null;
    const section = target.closest(".act")?.querySelector(".act-label")?.textContent;
    return { id, target, url, bet, start, duration, end, captions, section };
  });
}

export type Clip = ReturnType<typeof cues>[number];

/** One unlocked media element drives the pictures, captions and question stops. */
export function lecture(app: HTMLElement, stopSettling: () => void, fromReader: boolean): () => void {
  const list = cues(app);
  const total = list[list.length - 1].end;
  const runtime = clock(Math.round(total));
  const key = "lecture.replicators" + (lang() === "en" ? ".en" : "");
  const saved = store.get(key, { id: "", seconds: 0 });
  const audio = new Audio();
  audio.preload = "none";
  let index = reachable(Math.max(0, list.findIndex(c => c.id === saved?.id)));
  let offset = saved?.id === list[index].id ? saved.seconds : 0;
  let state: State = "idle";
  let request = 0;
  let lastSaved = 0;
  const panel = document.createElement("section");
  panel.className = "classroom";
  panel.setAttribute("aria-label", tr("第一集 · 听讲解", "Episode 1 · Lecture"));
  panel.innerHTML = `<header>
      <a href="#/" class="course-home">${rosette}${tr("第一集 · 复制者", "1 · Replicators")}</a>
      ${langSwitch("lecture-lang")}
      <button class="read">${tr("阅读原文", "Read the article")}</button>
    </header>
    <div class="blackboard"></div>
    <footer>
      <div class="spoken"></div>
      <div class="elapsed">
        <div class="rail-time"><div class="line-time"><i></i></div>
          <input type="range" min="0" max="${total}" step="0.1" aria-label="${tr("讲解进度", "Lecture position")}">
        </div>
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
  const speed = find<HTMLSelectElement>(".speed"), range = find<HTMLInputElement>(".rail-time input");
  const elapsed = find("time"), progress = find(".line-time i");
  const entry = document.createElement("button");
  entry.className = "open-lecture";
  app.querySelector(".masthead .contents")!.before(entry);
  const stage = blackboard(app, panel, () => pause(), () => play(index + 1), present);
  const reader = find(".read");
  const choices = document.createElement("div");
  choices.className = "lecture-choice";
  find(".scene").append(choices);
  let seeking = false;
  for (const clip of list) {
    if (clip.bet) find(".line-time").insertAdjacentHTML("beforeend", `<b style="left:${100 * clip.end / total}%"></b>`);
  }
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

  // A saved choice can disappear separately from a bookmark. Neither a
  // scrub nor a resume may jump over a question the reader hasn't seen.
  function reachable(at: number) {
    const closed = list.findIndex(c => c.bet && !c.bet.classList.contains("revealed"));
    return closed < 0 ? at : Math.min(at, closed);
  }
  function position() {
    if (state === "done" || state === "waiting") return list[index].duration;
    return Math.min(list[index].duration, offset || audio.currentTime || 0);
  }
  function present() {
    if (!panel.isConnected) return;
    const clip = list[index];
    const seconds = position();
    const now = clip.start + seconds;
    if (!seeking) range.value = String(now);
    elapsed.textContent = (state === "done" ? runtime : clock(now)) + " / " + runtime;
    range.setAttribute("aria-valuetext", elapsed.textContent);
    progress.style.width = 100 * now / total + "%";
    const sub = clip.captions.filter(c => c.at <= seconds).pop()!;
    const captioned = cc.getAttribute("aria-pressed") === "true" && (state === "playing" || state === "paused");
    caption.textContent = captioned && !stage.exploring() ? sub.line : "";
    panel.dataset.state = state;
    panel.dataset.clip = clip.id;
    stage.show(clip, seconds, state);
  }
  function paint(message = "") {
    const idle = state === "idle", done = state === "done", waiting = state === "waiting";
    const started = !done && (index > 0 || position() > 0);
    const listen = started ? tr("继续听", "Resume") : tr("听讲解", "Listen");
    entry.textContent = "▶  " + listen;
    toggle.textContent = state === "playing" ? tr("Ⅱ 暂停", "Ⅱ Pause") : waiting ? tr("↻ 再听题", "↻ Replay")
      : done ? tr("↻ 再听一次", "↻ Replay") : "▶ " + listen;
    if (idle) {
      choices.append(toggle, reader);
    } else if (toggle.parentElement === choices) {
      previous.after(toggle);
      find("header").append(reader);
    }
    status.textContent = message || (idle ? tr("AI 合成讲解", "AI narration") + " · " + runtime
      : waiting ? tr("选一个或跳过", "Choose or skip") : done ? tr("本集讲完了", "End of episode") : "");
    restart.hidden = !idle || !started;
    previous.disabled = index === 0;
    next.disabled = done || !!list[index].bet || index === list.length - 1;
    present();
  }
  function save() {
    if (state === "idle") return;
    store.set(key, state === "done" ? { id: list[0].id, seconds: 0 }
      : { id: list[index].id, seconds: state === "waiting" ? 0 : position() });
  }
  function open() {
    stopSettling();
    document.querySelector(".resume")?.remove();
    document.documentElement.classList.add("presenting");
    app.append(panel);
    paint();
    if (state !== "idle") toggle.focus({ preventScroll: true });
  }
  function pause(message = "") {
    if (state !== "playing") return;
    request++;
    audio.pause();
    state = "paused";
    save();
    paint(message);
  }
  function read() {
    pause();
    stage.clear();
    panel.remove();
    document.documentElement.classList.remove("presenting");
    store.set("lecture.mode", "read");
    if (location.hash.endsWith("/lecture")) history.replaceState(null, "", "#/ep/1");
    if (state !== "idle") list[index].target.scrollIntoView({ block: "center" });
    else entry.focus({ preventScroll: true });
  }
  const failed = () => pause(tr("载入失败，点按重试", "Couldn’t load audio. Tap to retry."));
  function play(at = index, resume = false, atSecond = 0) {
    const token = ++request;
    if (!resume || !audio.getAttribute("src") || audio.error || audio.ended) {
      if (!resume) offset = atSecond;
      index = at;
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
  function togglePlay() {
    if (state === "playing") return pause();
    store.set("lecture.mode", "listen");
    if (state === "done") return play(0);
    play(index, state !== "waiting");
  }
  entry.onclick = () => { open(); togglePlay(); };
  toggle.onclick = togglePlay;
  reader.onclick = read;
  previous.onclick = () => play(index - 1);
  next.onclick = () => play(index + 1);
  restart.onclick = () => { store.set("lecture.mode", "listen"); play(0); };
  range.oninput = () => { seeking = true; };
  range.onchange = () => {
    seeking = false;
    const wanted = list.findIndex(c => c.end > range.valueAsNumber);
    const to = wanted < 0 ? list.length - 1 : wanted;
    const at = reachable(to);
    const seconds = at === to ? Math.min(range.valueAsNumber - list[at].start, list[at].duration - .1) : 0;
    play(at, false, Math.max(0, seconds));
  };
  audio.onloadedmetadata = () => {
    applySpeed();
    if (offset > 0 && offset < audio.duration) audio.currentTime = offset;
    offset = 0;
  };
  audio.onended = () => {
    if (state !== "playing" || !audio.ended) return;
    if (list[index].bet) state = "waiting";
    else if (index + 1 < list.length) return play(index + 1);
    else {
      state = "done";
      store.set("done", [...new Set([...store.get<number[]>("done", []), 1])]);
    }
    save();
    paint();
  };
  audio.ontimeupdate = () => {
    present();
    if (state === "playing" && performance.now() - lastSaved >= 2000) {
      save();
      lastSaved = performance.now();
    }
  };
  audio.onpause = () => { if (audio.paused && !audio.ended) pause(); };
  audio.onerror = failed;
  const leave = () => pause();
  const background = () => { if (document.hidden) leave(); };
  const keyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && panel.isConnected) read();
  };
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", background);
  document.addEventListener("keydown", keyDown);
  paint();
  if (location.hash.endsWith("/lecture") || (!fromReader && store.get<string>("lecture.mode", "listen") !== "read")) open();
  return () => {
    pause();
    stage.clear();
    panel.remove();
    document.documentElement.classList.remove("presenting");
    window.removeEventListener("pagehide", leave);
    document.removeEventListener("visibilitychange", background);
    document.removeEventListener("keydown", keyDown);
    audio.removeAttribute("src");
    audio.load();
  };
}
