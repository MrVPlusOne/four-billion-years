import { tr } from "./i18n";
import type { Clip } from "./lecture";

export const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");

/** Preview the destination independently of the playing clip. Only a release
 * or keyboard confirmation seeks. Reading a hint must never open a bet. */
export function timeline(panel: HTMLElement, clips: Clip[], skipCount: (i: number) => number, jump: (i: number, offset: number) => void) {
  const rail = panel.querySelector<HTMLElement>(".rail-time")!;
  const track = rail.querySelector<HTMLElement>(".line-time")!;
  const progress = track.querySelector("i")!;
  const input = rail.querySelector("input")!;
  const time = panel.querySelector("time")!;
  const preview = rail.querySelector<HTMLElement>(".seek-preview")!;
  const heading = preview.querySelector("span")!;
  const topic = preview.querySelector("strong")!;
  const note = preview.querySelector("small")!;
  const total = clips[clips.length - 1].end;
  const runtime = clock(Math.round(total));
  const bets = clips.filter(c => c.bet);
  const fraction = (seconds: number) => 100 * seconds / total + "%";
  input.max = String(total);
  // A ring marks each place where the lecture hands a figure to the viewer.
  // Bets are drawn after it: a nearby question stays whole and on top.
  const turns = clips.filter(c => c.turn);
  for (const turn of turns) {
    track.insertAdjacentHTML("beforeend", `<b class="hands" style="left:${fraction(turn.start + turn.cut)}"></b>`);
  }
  for (const bet of bets) {
    track.insertAdjacentHTML("beforeend", `<b style="left:${fraction(bet.start)}"></b>`);
  }

  let playing = 0;
  let candidate: number | undefined;
  let pointer: number | undefined;
  let keyboard = false;

  function locate(seconds: number) {
    const i = clips.findIndex(c => seconds < c.end);
    return i < 0 ? clips.length - 1 : i;
  }

  function show(seconds: number) {
    candidate = seconds;
    const i = locate(seconds);
    const clip = clips[i];
    const count = skipCount(i);
    const kind = clip.bet ? tr("押注 ", "Bet ") + (bets.indexOf(clip) + 1) + " / " + bets.length
      : clip.turn ? tr("动手 ", "Your turn ") + (turns.indexOf(clip) + 1) + " / " + turns.length : clip.section;
    heading.textContent = [clock(seconds), kind, clip.chapter].filter(Boolean).join(" · ");
    topic.textContent = clip.topic;
    note.hidden = count === 0;
    note.textContent = count ? tr(`将跳过 ${count} 道未答题，回看时仍可答`,
      `Skip ${count} unanswered ${count === 1 ? "bet" : "bets"}. You can come back to answer.`) : "";
    preview.hidden = false;
    // Clamp the card, leaving the thin cursor at the exact instant under the finger.
    const x = rail.clientWidth * seconds / total;
    const maxLeft = panel.clientWidth - rail.getBoundingClientRect().left - preview.offsetWidth - 10;
    const left = Math.max(0, Math.min(maxLeft, x - preview.offsetWidth / 2));
    preview.style.left = left + "px";
    preview.style.setProperty("--probe", x - left + "px");
    if (keyboard || pointer !== undefined) {
      input.value = String(seconds);
      input.setAttribute("aria-valuetext", [heading.textContent, clip.topic, note.textContent].filter(Boolean).join(". "));
    }
  }

  function update(now: number) {
    playing = now;
    const elapsed = now === total ? runtime : clock(now);
    time.textContent = elapsed + " / " + runtime;
    progress.style.width = fraction(now);
    if (!keyboard && pointer === undefined) {
      input.value = String(now);
      input.setAttribute("aria-valuetext", elapsed + " · " + clips[locate(now)].topic);
    }
  }

  function clear() {
    pointer = candidate = undefined;
    keyboard = false;
    preview.hidden = true;
    update(playing);
  }

  function commit(seconds: number) {
    const i = locate(seconds);
    clear();
    jump(i, Math.max(0, Math.min(seconds - clips[i].start, clips[i].duration - .1)));
  }

  // Follow the painted track exactly, including both ends. Native range
  // thumbs inset their usable width differently across browsers.
  function probe(e: PointerEvent) {
    const rect = rail.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * total;
    // WebKit rounds pointer positions to CSS pixels. Allow that rounding
    // at a question marker without catching the clip that follows it.
    const marker = bets.find(c => t < c.end && Math.abs(c.start - t) <= total / rect.width);
    show(marker?.start ?? t);
  }
  rail.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    if (e.pointerType === "mouse") e.preventDefault();
    keyboard = false;
    pointer = e.pointerId;
    rail.setPointerCapture(pointer);
    probe(e);
  };
  rail.onpointermove = e => {
    if (e.pointerId === pointer || (e.pointerType !== "touch" && pointer === undefined && !keyboard)) probe(e);
  };
  rail.onpointerup = e => {
    if (e.pointerId !== pointer) return;
    probe(e);
    commit(candidate!);
  };
  rail.onpointercancel = e => { if (e.pointerId === pointer) clear(); };
  rail.onlostpointercapture = e => { if (e.pointerId === pointer) clear(); };
  rail.onpointerleave = () => { if (pointer === undefined && !keyboard) clear(); };

  input.onfocus = () => { keyboard = true; show(playing); };
  input.onblur = clear;
  input.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = locate(candidate ?? playing);
    const last = clips.length - 1;
    const keys: Record<string, number> = {
      ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1,
      PageUp: i + 5, PageDown: i - 5, Home: 0, End: last,
    };
    if (e.key in keys) {
      keyboard = true;
      show(clips[Math.min(last, Math.max(0, keys[e.key]))].start);
    } else if (e.key === "Enter" || e.key === " ") commit(candidate ?? playing);
    else if (e.key === "Escape") clear();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  // Native changes are also used by assistive technology.
  input.oninput = () => { keyboard = true; show(input.valueAsNumber); };
  input.onchange = () => commit(input.valueAsNumber);
  return { update, clear };
}
