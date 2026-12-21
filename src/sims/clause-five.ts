import { storageKey } from "../storage";
import { tr } from "../i18n";

const key = storageKey("fifth-clause");
// A reader can still switch languages when the browser forbids storage.
let draft: string | undefined;

export function mount(el: HTMLElement): void {
  const field = document.createElement("textarea");
  field.rows = 2;
  field.spellcheck = false;
  field.autocomplete = "off";
  field.id = "fifth-clause";
  const prompt = document.createElement("label");
  prompt.htmlFor = field.id;
  prompt.textContent = tr("第五条", "The fifth line");
  const status = document.createElement("div");
  status.id = "clause-status";
  status.role = "status";
  field.setAttribute("aria-describedby", status.id);
  el.prepend(prompt, field, status);

  const local = tr("只保存在这个浏览器里，不上传。", "Saved in this browser only. Nothing you write is sent anywhere.");
  const temporary = tr("浏览器不允许保存。关掉或刷新这一页，字就会消失。", "Storage is unavailable. Closing or refreshing this page will clear your words.");
  try {
    // A language switch keeps the draft even if the last write failed.
    const saved = localStorage.getItem(key) ?? "";
    draft ??= saved;
    status.textContent = draft === saved ? local : temporary;
  } catch {
    status.textContent = temporary;
  }
  field.value = draft ?? "";
  field.addEventListener("input", () => {
    draft = field.value;
    try {
      if (draft) localStorage.setItem(key, draft);
      else localStorage.removeItem(key);
      status.textContent = local;
    } catch {
      status.textContent = temporary;
    }
  });
}
