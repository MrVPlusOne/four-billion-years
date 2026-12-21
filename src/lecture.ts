import { store } from "./storage";
import script from "./content/lecture/replicators.json";
import "./lecture.css";

const files = import.meta.glob<string>("./content/lecture/audio/*.mp3", { eager: true, import: "default" });
const bookmark = "lecture.replicators";

// A cue points to a paragraph by its opening words, a question by ?id,
// an interactive figure by @name, or a static illustration by CSS class.
// Repeated visits to an illustration are its successive spoken steps.
function cues(root: HTMLElement) {
  const paragraphs = [...root.querySelectorAll<HTMLElement>(".act p")];
  const steps = new Map<HTMLElement, number>();
  return script.map(([id, anchor]) => {
    const question = anchor.startsWith("?");
    const selector = question ? `[data-bet="${anchor.slice(1)}"] .bet-q`
      : anchor.startsWith("@") ? `[data-sim="${anchor.slice(1)}"]` : anchor;
    const target = selector.startsWith(".") || selector.startsWith("[")
      ? root.querySelector<HTMLElement>(selector)
      : paragraphs.find(p => p.textContent?.trim().startsWith(anchor));
    const url = files[`./content/lecture/audio/${id}.mp3`];
    if (!target || !url) throw new Error(`Missing narration target or recording for ${id}`);
    const step = steps.get(target) ?? 0;
    steps.set(target, step + 1);
    return { id, target, step, url, bet: question ? target.closest<HTMLElement>(".bet") : null };
  });
}

/** One media element stays unlocked across clips, including after a bet on mobile Safari. */
export function lecture(app: HTMLElement, stopSettling: () => void): () => void {
  const list = cues(app);
  const audio = new Audio();
  audio.preload = "none";
  const saved = store.get(bookmark, { id: "", seconds: 0 });
  let index = Math.max(0, list.findIndex(c => c.id === saved?.id));
  // A reveal can have been forgotten separately from the audio bookmark.
  const closed = list.findIndex(c => c.bet && !c.bet.classList.contains("revealed"));
  if (closed >= 0) index = Math.min(index, closed);
  let offset = saved?.id === list[index].id ? saved.seconds : 0;
  let state: "idle" | "playing" | "paused" | "waiting" | "done" = "idle";
  let request = 0;
  let lastSaved = 0;
  let current: HTMLElement | undefined;
  const player = document.createElement("aside");
  player.className = "lecture";
  player.setAttribute("aria-label", "第一集 AI 合成讲解");
  player.innerHTML = `<button type="button" class="listen"></button>
    <span role="status"></span>
    <button type="button" class="before" aria-label="上一段">上一段</button>
    <button type="button" class="after" aria-label="下一段">下一段</button>
    <button type="button" class="dismiss" aria-label="收起讲解">×</button>
    <button type="button" class="restart">从头听</button>`;
  const [toggle, previous, next, dismiss, restart] = player.querySelectorAll("button");
  const status = player.querySelector("span")!;
  const entry = app.querySelector(".book")!;
  (index || offset ? app : entry).append(player);

  function blocked() {
    const { bet } = list[index];
    return bet && !bet.classList.contains("revealed");
  }

  function paint(message?: string) {
    const idle = state === "idle";
    const waiting = state === "waiting";
    if (!idle && player.parentElement === entry) {
      app.append(player);
    }
    player.classList.toggle("compact", idle);
    player.classList.toggle("speaking", state === "playing");
    toggle.textContent = state === "playing" ? "Ⅱ 暂停" : waiting ? "↻ 再听题" : state === "done" ? "▶ 重听"
      : index || offset || (audio.currentTime && !audio.ended) ? "▶ 继续听" : "▶ 听讲解";
    status.textContent = message || (waiting ? "选一个或跳过" : state === "done" ? "本集讲完了"
      : idle ? "AI 合成" : `${index + 1} / ${list.length}`);
    restart.hidden = !idle || !(index || offset || (audio.currentTime && !audio.ended));
    previous.disabled = index === 0;
    next.disabled = state === "done" || !!blocked() || index === list.length - 1;
  }

  function save() {
    if (state === "idle" || state === "done") return;
    store.set(bookmark, { id: list[index].id, seconds: state === "waiting" ? 0 : offset || audio.currentTime });
  }

  function clear() {
    current?.classList.remove("speaking-now");
    if (current) delete current.dataset.lectureStep;
    current = undefined;
  }

  function follow() {
    const { target, bet, step } = list[index];
    stopSettling();
    document.querySelector(".resume")?.remove();
    const changed = current !== target || current.dataset.lectureStep !== String(step);
    clear();
    current = target;
    target.classList.add("speaking-now");
    target.dataset.lectureStep = String(step);
    if (changed) target.dispatchEvent(new Event("lecture-step"));
    const box = target.getBoundingClientRect();
    const top = app.querySelector(".topbar")!.getBoundingClientRect().height + 14;
    const space = player.getBoundingClientRect().top - top - 12;
    // A newly revealed figure can still be just its caption. Leave room
    // below it for the drawing that will mount as it enters the viewport.
    const height = bet ? bet.querySelector(".bet-opts")!.getBoundingClientRect().bottom - box.top + 50
      : target.dataset.sim && !target.querySelector(".controls") ? space : box.height;
    const y = box.top + scrollY - top - Math.max(0, (space - height) * 0.38);
    window.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function pause(message?: string) {
    request++;
    audio.pause();
    state = "paused";
    save();
    paint(message);
  }

  function play(at = index, resume = false) {
    const token = ++request;
    const clip = list[at];
    if (!resume || !audio.getAttribute("src") || audio.error || audio.ended) {
      if (!resume) offset = 0;
      index = at;
      audio.src = clip.url;
    }
    state = "playing";
    paint();
    // Call play directly in the tap handler, before any asynchronous work.
    audio.play().catch(err => {
      if (token !== request) return;
      pause(err.name === "NotAllowedError" ? "点按继续" : "载入失败，点按重试");
    });
    follow();
    save();
  }

  function ended() {
    if (state !== "playing" || !audio.ended) return;
    if (blocked()) {
      state = "waiting";
      save();
      paint();
    } else if (index + 1 < list.length) {
      play(index + 1);
    } else {
      clear();
      state = "done";
      index = 0;
      store.set(bookmark, { id: list[0].id, seconds: 0 });
      paint();
    }
  }

  function hide() {
    if (state === "playing") pause();
    clear();
    state = "idle";
    paint();
  }

  function answer(e: MouseEvent) {
    const button = (e.target as Element).closest("button");
    if (!button || !current) return;
    const { bet } = list[index];
    if (bet && button.closest(".bet") === bet && button.matches(".bet-opt,.bet-skip")) {
      if (state === "playing" || state === "waiting") play(index + 1);
      else paint();
    }
  }

  // Catch Next before the figure changes its label and step. The recording
  // controls the pace while listening, including when a reader steps ahead.
  function advanceFigure(e: MouseEvent) {
    if (state !== "playing" || !current) return;
    const button = (e.target as Element).closest("button");
    if (!button || !current.contains(button)) return;
    const sim = current.dataset.sim;
    const automatic = button.matches(".btn-play") && (sim === "eye" || sim === "maize" || sim === "nerve");
    if (!automatic && !button.dataset.guide) return;
    const step = automatic ? list[index].step + 1 : Number(button.dataset.guide);
    const at = list.findIndex(c => c.target === current && c.step === step);
    if (at < 0) return;
    e.stopPropagation();
    if (at !== index) play(at);
  }

  toggle.onclick = () => {
    if (state === "playing") return pause();
    if (state === "done" || state === "waiting") return play();
    play(index, true);
  };
  previous.onclick = () => play(index - 1);
  next.onclick = () => play(index + 1);
  dismiss.onclick = hide;
  restart.onclick = () => play(0);
  audio.onloadedmetadata = () => {
    if (offset > 0 && offset < audio.duration) audio.currentTime = offset;
    offset = 0;
  };
  audio.onended = ended;
  audio.ontimeupdate = () => {
    if (state === "playing" && performance.now() - lastSaved >= 2000) {
      save();
      lastSaved = performance.now();
    }
  };
  audio.onpause = () => {
    if (state === "playing" && audio.paused && !audio.ended) pause();
  };
  audio.onerror = () => {
    if (state === "playing") pause("载入失败，点按重试");
  };
  const leave = () => { if (state === "playing") pause(); };
  window.addEventListener("pagehide", leave);
  app.addEventListener("click", answer);
  app.addEventListener("click", advanceFigure, true);
  paint();
  return () => {
    hide();
    window.removeEventListener("pagehide", leave);
    app.removeEventListener("click", answer);
    app.removeEventListener("click", advanceFigure, true);
    audio.removeAttribute("src");
    audio.load();
    player.remove();
  };
}
