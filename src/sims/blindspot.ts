// The blind-spot demo: close one eye and a dot (or a gap in a line) vanishes.
// The blind spot sits about 15° from where you look, so the dot works best
// when it is far from the cross: on narrow screens (phones) both move to the
// edges of a full-width figure.

import { C, guide, mix, row, segmented } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const box = document.createElement("div");
  box.className = "blindspot";
  el.prepend(box);
  const modes = [
    { value: "dot", label: tr("消失的圆点", "The vanishing dot") },
    { value: "line", label: tr("被补上的线", "The filled-in line") },
  ];
  const stageDiv = row(box, "blindspot-stage");
  const ctl = row(box);
  const hint = document.createElement("span");
  hint.style.flexBasis = "100%";
  ctl.append(hint);
  let mode = "dot";
  let narrow = box.clientWidth < 600;
  const control = segmented(ctl, "", modes, mode, (value) => {
    mode = value;
    draw();
  });
  function draw() {
    hint.textContent = narrow
      ? tr(
          "手机上：手机要凑到离眼睛二十厘米左右，差不多一拃，比平时近一半。字糊了不要紧，盯住十字就行。",
          "Hold your phone about 20 cm (8 inches) away, a hand span or half the usual distance. It’s fine if the words blur. Keep looking at the cross.",
        )
      : tr(
          "电脑上：从一臂远慢慢凑到离屏幕三四十厘米。",
          "Start at arm’s length from your computer screen. Slowly lean in to 30–40 cm (about a foot).",
        );
    const vertical = narrow && mode === "line";
    const height = vertical ? 460 : 180;
    const arm = narrow ? 26 : 18;
    let description: string;
    let target: string;
    if (mode === "dot") {
      description = tr("左边是黑十字，右边是红点。", "Black cross on the left, red dot on the right.");
      target = `<circle cx="${narrow ? 610 : 520}" cy="90" r="${narrow ? 21 : 15}" fill="${C.selfish}" stroke="${mix(C.selfish, C.ink, 0.58)}" stroke-width="2"/>`;
    } else if (vertical) {
      // A horizontal line's short right end would vanish too. Leave extra room
      // below the gap because the blind spot is often about 2° below fixation.
      description = tr("左边是黑十字，右边的蓝色竖线中间有个缺口。", "Black cross on the left. On the right, a vertical blue line with a gap in it.");
      target = `<path d="M610 14V192 M610 228V446" stroke="${C.membrane}" stroke-width="12"/>`;
    } else {
      description = tr("左边是黑十字，右边的蓝色横线中间有个缺口。", "Black cross on the left. On the right, a horizontal blue line with a gap in it.");
      target = `<path d="M300 90H502 M538 90H660" stroke="${C.membrane}" stroke-width="8"/>`;
    }
    stageDiv.innerHTML = `<svg viewBox="0 0 680 ${height}" role="img" aria-label="${description}">
      <rect width="680" height="${height}" fill="${C.card}"/>
      <path transform="translate(${narrow ? 34 : 68} ${vertical ? 180 : 90})" d="M-${arm} 0H${arm} M0 -${arm}V${arm}"
        stroke="${C.ink}" stroke-width="${narrow ? 7 : 5}" stroke-linecap="round"/>
      ${target}</svg>`;
    control.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(modes[i].value === mode)));
  }
  new ResizeObserver(() => {
    const n = box.clientWidth < 600;
    if (n === narrow) return;
    narrow = n;
    draw();
  }).observe(box);
  draw();
  guide(el, step => control.set(modes[step].value), control.buttons);
}
