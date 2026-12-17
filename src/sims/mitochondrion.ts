import { tr } from "../i18n";
import { COL } from "./cell-kit";

/** Two enlargements locate the machinery on a fold of the inner membrane. */
export function mount(el: HTMLElement): void {
  const alt = tr(
    "细胞里有许多线粒体。放大一个，能看见外膜和向里折叠的内膜。再放大一段内膜，呼吸链和涡轮都嵌在上面。",
    "A cell contains many mitochondria. One is enlarged to show its outer membrane and folded inner membrane. A close-up of one fold shows the respiratory chain and turbine embedded side by side.",
  );
  el.insertAdjacentHTML("afterbegin", `<svg role="img" aria-label="${alt}" viewBox="0 0 360 258"
    style="display:block;width:100%;max-width:510px;margin:auto;border-radius:12px;background:var(--card);font:13px var(--sans);text-anchor:middle;fill:var(--ink-soft)">
    <defs>
      <g id="small-mito" stroke="${COL.bactEdge}" stroke-width="1.2">
        <rect x="-10" y="-4.6" width="20" height="9.2" rx="4.6" fill="${COL.bact}"/>
        <path d="M-5 -3v4m4 2v-4m4-2v4m4 1v-3" fill="none"/>
      </g>
      <pattern id="inner-lipids" width="8" height="16" patternUnits="userSpaceOnUse">
        <path d="M3 2v12M5 2v12" stroke="${COL.bactEdge}" stroke-opacity=".55" stroke-width="1.1"/>
        <circle cx="4" cy="3" r="2.7" fill="${COL.bactEdge}"/>
        <circle cx="4" cy="13" r="2.7" fill="${COL.bactEdge}"/>
      </pattern>
    </defs>
    <text x="64" y="19">${tr("细胞", "Cell")}</text>
    <text x="245" y="19">${tr("线粒体", "Mitochondrion")}</text>
    <path d="M97 54L193 31L180 117L97 80Z M206 102L16 182H344L265 102Z" fill="var(--water)"/>
    <path d="M14 75C14 42 43 25 68 30S117 45 114 76S90 124 62 123S12 106 14 75Z"
      fill="${COL.host}" stroke="${COL.hostEdge}" stroke-width="1.7"/>
    <circle cx="53" cy="75" r="20" fill="${COL.nucleus}" stroke="${COL.nucleusEdge}" stroke-width="1.5"/>
    <circle cx="48" cy="70" r="6" fill="${COL.nucleusEdge}" opacity=".6"/>
    <use href="#small-mito" transform="translate(32 49) rotate(-47) scale(.82)"/>
    <use href="#small-mito" transform="translate(69 43) rotate(12)"/>
    <use href="#small-mito" transform="translate(87 99) rotate(-48)"/>
    <use href="#small-mito" transform="translate(50 108) rotate(17) scale(.92)"/>
    <use href="#small-mito" transform="translate(92 67)"/>
    <circle cx="92" cy="67" r="14" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/>
    <path d="M151 77C151 44 175 30 207 31Q245 34 274 30C318 25 341 45 341 74
      S316 122 277 119Q248 116 204 120C172 123 151 106 151 77Z"
      fill="${COL.bact}" stroke="${COL.bactEdge}" stroke-width="1.6"/>
    <path d="M160 76Q161 47 184 43C195 41 174 88 187 88S192 43 201 42
      C212 41 194 98 213 98H257C277 98 258 42 270 42S276 82 287 82S286 38 299 41
      Q333 46 332 74Q332 96 316 102C304 106 321 65 309 65S304 108 292 109
      C281 110 290 95 281 95S278 110 265 110H204C175 114 159 103 160 76Z"
      fill="var(--paper)" stroke="${COL.bactEdge}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M97 54L193 31M97 80L180 117M206 102L16 182M265 102L344 182"
      stroke="var(--ink-soft)" stroke-opacity=".55" stroke-dasharray="3 3" fill="none"/>
    <rect x="205" y="90" width="61" height="15" rx="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/>
    <text x="216" y="143">${tr("内膜（放大）", "Inner membrane")}</text>
    <g fill="var(--accent)">
      <circle cx="85" cy="161" r="3"/><circle cx="131" cy="151" r="3"/><circle cx="143" cy="155" r="3"/>
      <circle cx="188" cy="157" r="3"/><circle cx="216" cy="168" r="3"/><circle cx="247" cy="159" r="3"/>
      <circle cx="276" cy="158" r="3"/><circle cx="115" cy="147" r="3"/>
    </g>
    <rect x="16" y="176" width="328" height="16" fill="url(#inner-lipids)" opacity=".55"/>
    <g fill="var(--blue)" stroke="var(--card)" stroke-width="1.5">
      <path d="M42 173Q42 168 47 168H72Q78 168 78 176V188H91Q96 188 96 193V205Q96 209 91 209H71Q64 209 64 200V198H48Q42 198 42 192Z"/>
      <rect x="104" y="163" width="30" height="39" rx="8"/>
      <rect x="153" y="169" width="25" height="30" rx="7"/>
      <circle cx="91" cy="183" r="5"/><circle cx="144" cy="171" r="5"/>
    </g>
    <g fill="var(--green)" stroke="var(--card)" stroke-width="1.3">
      <path d="M267 186H274V213H267Z" stroke="none"/>
      <rect x="252" y="170" width="37" height="27" rx="8"/>
      <ellipse cx="270.5" cy="171" rx="17" ry="5"/>
      <ellipse cx="270.5" cy="215" rx="19" ry="10"/>
      <ellipse cx="270.5" cy="215" rx="8" ry="11"/>
    </g>
    <path d="M42 214V219H178V214" stroke="var(--blue)" fill="none" stroke-width="1.4"/>
    <text x="110" y="243">${tr("呼吸链", "Respiratory chain")}</text>
    <text x="271" y="243">${tr("涡轮", "Turbine")}</text>
  </svg>`);
}
