// One bacterium, doubling without limit. One clock tick is exactly one division.
import { C, guide, slider, stage, row, readout } from "./lib";
import { Landmark, ruler } from "./landmark-ruler";
import { tr } from "../i18n";

const CELL_KG = 1e-15;
const EARTH_KG = 6e24;
const MARKS: Landmark[] = [
  [CELL_KG, "一个细菌", "bacterium", "bacterium"],
  [1e-9, "一粒尘埃", "dust speck", "dust"],
  [2e-5, "一粒米", "rice grain", "rice"],
  [70, "一个人", "person", "person"],
  [1.5e5, "一头蓝鲸", "blue whale", "whale"],
  [4e11, "全人类", "all humans", "people"],
  [1.4e21, "全球海水", "oceans", "ocean"],
  [EARTH_KG, "地球", "Earth", "earth"],
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.34, 210, draw, 0.64);
  s.canvas.setAttribute("aria-label", tr("细菌的总质量从一个细菌开始，依次越过八个刻度。", "The colony’s mass crosses eight landmarks from a bacterium to Earth."));
  const ctl = row(host);
  const out = readout(host);
  let divisions = 0;
  const time = slider(ctl, {
    label: tr("时间", "Time"), min: 0, max: 144, step: 1, value: 0,
    fmt: (v) => tr(`${Math.floor(v / 3)} 小时 ${(v % 3) * 20} 分`, `${Math.floor(v / 3)}h ${(v % 3) * 20}m`),
    onInput: (v) => { divisions = v; draw(); },
  });

  function draw() {
    const mass = CELL_KG * 2 ** divisions;
    ruler(s, MARKS, -15, 29, Math.log10(mass), C.selfish);
    const [kg, zh, en] = MARKS.filter(([v]) => mass >= v).pop()!;
    const times = mass / kg;
    const ratio = times < 10 ? Number(times.toFixed(1)) : Math.round(times).toLocaleString("en");
    out.innerHTML = divisions === 0
      ? tr("起点只有 <b>1</b> 个细菌。拖动时间，看总重能赶上什么。", "Start with <b>one bacterium</b>. Move the clock to compare masses.")
      : tr(
        `分裂了 <b>${divisions}</b> 次，共 <b>2<sup>${divisions}</sup></b> 个细菌，约为${zh}质量的 <b class="hot">${ratio} 倍</b>。`,
        `<b>${divisions}</b> ${divisions === 1 ? "doubling" : "doublings"} · <b>2<sup>${divisions}</sup></b> bacteria · <b class="hot">${ratio}×</b> the mass of ${kg === EARTH_KG || en === "all humans" ? "" : en === "oceans" ? "the " : "a "}${en}.`,
      );
  }
  draw();
  guide(el, step => time.set(step === 0 ? 72 : 133));
}
