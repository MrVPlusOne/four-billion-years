// Tiny authoring helpers for episode text. Episodes are written as HTML
// template strings; these helpers keep the special pieces short to write.

/** A word with a hover note. Use it at every occurrence of a hard word. */
export function t(word: string, note: string): string {
  return `<span class="term" tabindex="0" data-note="${attr(note)}">${word}</span>`;
}

export type Evidence = "确立" | "主流" | "有争议" | "假说" | "估计";

/** An evidence label: how sure science is about the claim just made. */
export function ev(kind: Evidence, note?: string): string {
  const cls = { 确立: "ev-solid", 主流: "ev-main", 有争议: "ev-debated", 假说: "ev-hypo", 估计: "ev-est" }[kind];
  return `<span class="ev ${cls}"${note ? ` data-note="${attr(note)}" tabindex="0"` : ""}>${kind}</span>`;
}

export interface BetOption {
  label: string;
  /** What the course says back when this option is picked. */
  reply: string;
}

/**
 * A playful bet before a reveal: pick an option, get a reply to that pick,
 * then the reveal opens. Nothing is scored.
 */
export function bet(id: string, question: string, options: BetOption[], reveal: string): string {
  const opts = options.map((o, i) => `<button type="button" class="bet-opt" data-i="${i}">${o.label}</button>`).join("");
  const replies = options.map((o, i) => `<div class="bet-reply" data-i="${i}" hidden>${o.reply}</div>`).join("");
  return `<div class="bet" data-bet="${id}">
    <div class="bet-q"><span class="bet-tag">押一个</span>${question}</div>
    <div class="bet-opts">${opts}</div>
    ${replies}
    <button type="button" class="bet-skip">不猜了，直接看</button>
    <div class="bet-reveal" hidden>${reveal}</div>
  </div>`;
}

/** An interactive figure, mounted when the page is shown. */
export function sim(name: string, caption: string, data: Record<string, string> = {}): string {
  const extra = Object.entries(data)
    .map(([k, v]) => ` data-${k}="${attr(v)}"`)
    .join("");
  return `<figure class="sim" data-sim="${name}"${extra}><figcaption>${caption}</figcaption></figure>`;
}

/** A side story, set apart from the main line (a discovery, a real experiment). */
export function story(title: string, body: string): string {
  return `<aside class="story"><div class="story-title">${title}</div>${body}</aside>`;
}

/** A remark about where an analogy from AI holds and where it breaks. */
export function bridge(body: string): string {
  return `<aside class="bridge"><div class="bridge-title">如果你做 AI</div>${body}</aside>`;
}

function attr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
