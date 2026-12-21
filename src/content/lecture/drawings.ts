import { plate } from "../../book";
import { tr } from "../../i18n";

const ink = "#263d3b", rust = "#a84019", amber = "#d8a321", blue = "#29699c", green = "#307a52", pale = "#e0ecea";
const row = (n: number, item: (i: number) => string) => Array.from({ length: n }, (_, i) => item(i)).join("");
const line = (d: string, stroke = ink, width = 2, fill = "none") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, fill: string, stroke = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
const label = (x: number, y: number, text: string, color = ink, size = 22) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle">${text}</text>`;
const arrow = (d: string) => `<path d="${d}" fill="none" stroke="${rust}" stroke-width="3" marker-end="url(#tip)"/>`;
const focus = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${rust}" stroke-width="3"/>`;

// Small diagrams for the stretches between interactive figures. Keep the same
// objects in place when a spoken example changes just one thing.
export function drawing(name: string, mark: string): string {
  const image = plate(name);
  if (image) return `<img src="${image}" alt="">`;
  return `<svg class="sketch" viewBox="0 0 520 280" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${rust}"/></marker></defs>
    ${diagram(name, mark)}
  </svg>`;
}

function diagram(name: string, mark: string): string {
  const strand = (x: number, y: number, count: number, color: string) => row(count, i =>
    line(`M${x + i * 15} ${y}v25`, i % 3 ? color : ink, 11));
  const person = (x: number, y: number, active: boolean) =>
    dot(x, y, 10, active ? rust : pale) + line(`M${x - 16} ${y + 39}q0 -32 16 -24q16 -8 16 24Z`, ink, 1.6, active ? rust : pale);
  switch (name) {
    case "sea":
      return line("M12 87Q75 60 132 85T254 82T379 86T508 84V244Q260 267 12 243Z", blue, 2, "#dcebed")
        + line("M154 5L117 41H145L121 74L185 29H154L176 5", amber, 4)
        + line("M328 248L406 186L427 190L505 244", ink, 2, "#b4b7a5")
        + row(5, i => line(`M25 ${113 + i * 27}q47 -11 85 0t85 0t85 0t85 0`, "#adced6", 1.5))
        + row(28, i => dot(39 + (i * 137) % 429, 112 + i * 47 % 106, 3 + i % 4, [amber, blue, green][i % 3]))
        + (mark ? focus(176, 159, 22) : "");
    case "strand":
      return row(2, j => row(10, i => {
        const changed = j && (mark === "many" ? i % 3 === 1 : mark === "error" && i === 6);
        const x = 49 + i * 47, y = 90 + j * (mark ? 97 : 55 + (i * 49 % 79));
        return (i && (!j || mark) ? line(`M${x - 47} ${y}h47`, ink, 3) : "")
          + dot(x, y, 17, changed ? rust : [amber, pale, green, "#83bad3", pale][i % 5])
          + (changed ? focus(x, y, 24) : "");
      })) + (mark ? arrow("M260 117v39") : "");
    case "doubling":
      return row(5, i => {
        const n = 2 ** i, x = 48 + i * 105, dy = 230 / n;
        return row(n, j => {
          const y = 140 + (j - (n - 1) / 2) * dy;
          return (i ? line(`M${x - 105} ${y + (j % 2 ? -1 : 1) * dy / 2}L${x} ${y}`, "#a8b3a8") : "")
            + dot(x, y, Math.min(13, dy * .36), mark === "limit" && i === 4 ? "#f0e7da" : green);
        });
      }) + (mark === "limit" ? line("M411 16V264", rust, 5) : "");
    case "crowd":
      return row(36, i => {
        const x = 76 + (i % 9) * 46, y = 62 + Math.floor(i / 9) * 48;
        const a = i % 3 === 0 || (!!mark && i === 14) || (mark === "spread" && i % 4 !== 0);
        return dot(x, y, 19, a ? "#f4cead" : pale) + label(x, y + 6, a ? tr("甲", "A") : tr("乙", "B"), ink, 16)
          + (mark === "replace" && i === 14 ? focus(x, y, 24) : "");
      });
    case "selection":
      return row(3, i => {
        const y = 54 + i * 85, color = [blue, rust, green][i];
        const n = mark === "inherit" ? [2, 6, 3][i] : mark === "flip" ? [6, 2, 3][i] : 3;
        return dot(80, y, 22, color) + arrow(`M122 ${y}H211`)
          + row(n, j => dot(249 + j * 38, y, 14, color));
      });
    case "race":
      return strand(42, 60, 30, blue) + label(260, 40, tr("约 4,200 个字母", "About 4,200 letters"))
        + (mark === "short" ? arrow("M260 116v49") + strand(231, 194, 5, rust) + label(260, 255, "≈ 17%", rust)
          : row(4, i => line(`M${77 + i * 118} 143v65a19 19 0 0 0 38 0v-65`, ink, 3, pale)
            + line(`M${73 + i * 118} 143h46`, ink) + (i < 3 && mark ? arrow(`M${133 + i * 118} 179h39`) : "")));
    case "cup": {
      const bend = mark === "bend";
      return row(17, i => {
        const t = (i - 8) / 8, x = 260 + t * 146, y = 216 - (bend ? t * t * 114 : 0);
        return dot(x, y, 9, bend && i > 12 ? pale : amber);
      }) + row(4, i => line(`M${180 + i * 32} 30l${bend ? -47 : -74} ${bend ? 108 : 164}`, "#be8a24", 3))
        + (bend ? line("M101 97Q259 370 419 97", ink, 4) : line("M103 230H417", ink, 4));
    }
    case "hills": {
      const shallow = mark === "shallow" || mark === "drift";
      const ridge = `M12 224C59 224 63 112 127 112S188 ${shallow ? 149 : 222} 247 ${shallow ? 149 : 222}S309 46 383 46S449 224 508 224`;
      return line(ridge + "V246H12Z", "none", 0, "#d8e9dc") + line(ridge, green, 3)
        + (mark === "height" ? arrow("M383 215V59") : "")
        + (mark === "contest" ? dot(73, 144, 8, blue) + dot(121, 106, 8, rust) + arrow("M126 79q20 -18 39 9") : "")
        + (mark === "valley" ? focus(247, 212, 32) : "")
        + (mark === "leap" ? arrow("M127 98Q242 -26 357 43") : "")
        + (mark === "drift" ? row(9, i => dot(127 + i * 27, 100 + Math.sin(i * .45) * 41, 5, rust)) : "");
    }
    case "city":
      return row(24, i => {
        const x = 29 + i % 8 * 61, y = 27 + Math.floor(i / 8) * 90;
        if (i >= 8 && i < 16 || (i > 17 && i < 22)) return "";
        return line(`M${x} ${y}h41v42h-41Z`, "#738c80", 1.5, "#dce5d7");
      }) + (mark === "river" ? line("M260 13C182 73 330 106 254 177", "#7cbed7", 30) : "")
        + line("M12 132H155Q190 132 190 175Q190 219 236 219H278Q327 219 327 175Q327 132 369 132H508", ink, 12)
        + (mark === "shortcut" ? arrow("M144 132H366") : "");
    case "ratio":
      return row(2, j => row(18, i => dot(39 + i * 26, 86 + j * 110, 9, j && i ? "none" : rust, j && i ? "#bfb5a6" : ink)))
        + label(260, 54, tr("原来", "Before")) + label(260, 246, "1 / 18", rust, 29);
    case "shape":
      return row(2, j => {
        const x = 144 + j * 232;
        return dot(x, 140, 66, pale) + row(13, i => {
          const a = i * 2 * Math.PI / 13, dx = Math.sin(a), dy = Math.cos(a);
          return line(`M${x + dx * 65} ${140 + dy * 65}l${19 * dx} ${19 * dy}`, ink, 3)
            + dot(x + dx * 86, 140 + dy * 86, 8, j && mark && i % 3 === 0 ? rust : amber);
        });
      });
    case "inherit":
      return line("M143 87V132H377V87M260 132V190", ink, 3)
        + row(2, i => person(143 + 234 * i, 41, !!mark)) + person(260, 196, mark === "both")
        + (mark === "generations" ? row(5, i => dot(189 + i * 36, 132, 6, amber)) : "");
    case "cost":
      return line("M260 68L103 228H417Z", "#a8b3a8", 3)
        + label(260, 46, tr("速度", "Speed"), rust, 27) + label(103, 263, tr("成本", "Cost"), ink, 27)
        + label(417, 263, tr("准确度", "Accuracy"), blue, 27) + (mark ? label(260, 190, "?", rust, 49) : "");
    case "cycle":
      return arrow("M140 92Q258 -32 380 92") + arrow("M380 185Q260 306 140 185")
        + label(129, 144, tr("准确的拷贝", "Accurate copies"), mark === "plans" ? rust : ink, 24)
        + label(389, 144, tr("校对机器", "Proofreading"), mark === "machine" ? rust : ink, 24);
    case "island":
      return line("M22 150Q45 27 233 25T494 148Q467 266 249 252T22 150Z", "none", 0, "#d9e9ec")
        + line("M93 159Q136 85 234 79T427 125Q400 185 299 209T93 159Z", "#5c8862", 19)
        + line("M93 159Q136 85 234 79T427 125Q400 185 299 209T93 159Z", "#e7d9aa", 8)
        + (mark === "storm" ? line("M43 63C355 -17 450 218 235 211C54 204 110 53 260 80C423 112 352 217 213 145", blue, 5) : "")
        + (mark === "survivors" ? row(20, i => dot(184 + i % 10 * 16, 126 + Math.floor(i / 10) * 24, 6, i ? ink : rust)) : "");
    case "color":
      return row(7, i => line(`M${42 + i * 64} 64h53v152h-53Z`, ink, 1,
        mark ? ["#565656","#838383","#aaa","#737373","#444","#777","#555"][i] : [rust,"#d77837",amber,green,blue,"#7a79a7","#963c74"][i]));
    case "people":
      return row(mark ? 10 : 15, i => person(100 + (i % 5) * 80, 48 + Math.floor(i / 5) * 75, i === 1));
    case "jump":
      return strand(43, 67, 30, blue) + strand(105, 67, 4, rust) + strand(43, 191, 30, blue)
        + (mark ? arrow("M128 111Q184 175 345 176") + strand(347, 191, 4, rust) : "")
        + (mark !== "move" ? strand(105, 191, 4, rust) : "");
    case "kernel":
      return line("M170 62Q257 6 349 61Q389 135 294 241Q247 269 201 208Q142 136 170 62Z", "#89582c", 3, "#efd59a")
        + row(145, i => {
          const x = 260 + Math.cos(i * 2.4) * Math.sqrt(i) * 7, y = 130 + Math.sin(i * 2.4) * Math.sqrt(i) * 7.4;
          return dot(x, y, 5.8, (x - 221) ** 2 + (y - 109) ** 2 < 870 || (x - 286) ** 2 + (y - 169) ** 2 < 350 ? "#663747" : "#efd59a", "#bf9660");
        }) + (mark ? focus(221, 109, 34) : "");
    case "helpers":
      return dot(260, 140, 122, "#e5eedc", "#a1bca5")
        + row(12, i => dot(260 + Math.sin(i * Math.PI / 6) * 88, 140 + Math.cos(i * Math.PI / 6) * 88, 13, green))
        + (mark === "free" ? line("M246 126h28v28h-28Z", ink, 2, rust) : dot(260, 140, 17, green))
        + row(8, i => dot(260 + Math.sin(i * Math.PI / 4) * 47, 140 + Math.cos(i * Math.PI / 4) * 47, 5, amber));
    default: throw new Error("Missing lecture picture: " + name);
  }
}
