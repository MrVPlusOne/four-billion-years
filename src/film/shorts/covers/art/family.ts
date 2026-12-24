// A mother kissing her child, after a CC0 photograph on PxHere (1349439). The planes of light
// were taken from it (kiss.webp, light and dark only) and are painted here in the film's own colours.
import { fill, grain, line, type Pen } from "../../../../sims/illustration";
import { cached, wash } from "../../../kit";
import { wet } from "../../art/light";
import trace from "./kiss";
import toneUrl from "./kiss.webp";

type Part = keyof typeof trace;
const parts = trace as Record<Part, { shape: string; ink?: string }>;

const inks: Record<Part, string[]> = {
  hair: ["#07070d", "#0f0d15", "#1c151d", "#3c2a2e", "#8a5a48"],
  mother: ["#381a1c", "#6a3429", "#965039", "#bd7850", "#dca072", "#f3c897"],
  child: ["#6a3229", "#8f4e39", "#b56e4d", "#d59266", "#eab383", "#fbd6a6"],
  cap: ["#2c1214", "#4a1e1a", "#7a3a28", "#9c5636", "#b87246"],
  collar: ["#3a1c16", "#6a3622", "#96552f", "#bd7a44"],
  jacket: ["#150a0c", "#241110", "#3a1a14", "#5a2c1e"],
  top: ["#12090b", "#220f10", "#381813", "#54281c"],
};

let tone: HTMLImageElement;
/** Fetch the light and dark. A cover is painted at once and cannot wait for it. */
export async function ready() {
  tone ??= Object.assign(new Image(), { src: toneUrl });
  await tone.decode();
}

/** The picture's light and dark as a wash running through a part's inks. */
const washes = (name: Part) => cached(`kiss-${name}`, () => {
  const sheet = document.createElement("canvas"), colors = document.createElement("canvas");
  [sheet.width, sheet.height, colors.width, colors.height] = [tone.naturalWidth, tone.naturalHeight, 256, 1];
  const p = sheet.getContext("2d")!, q = colors.getContext("2d")!, g = q.createLinearGradient(0, 0, 256, 0);
  inks[name].forEach((ink, i) => g.addColorStop(i / (inks[name].length - 1), ink));
  q.fillStyle = g;
  q.fillRect(0, 0, 256, 1);
  const map = q.getImageData(0, 0, 256, 1).data;
  p.filter = name === "mother" || name === "child" ? "contrast(1.12) brightness(.9)" : "none";
  p.drawImage(tone, 0, 0);
  const picture = p.getImageData(0, 0, sheet.width, sheet.height), d = picture.data;
  for (let i = 0; i < d.length; i += 4) {
    const at = 4 * d[i];
    [d[i], d[i + 1], d[i + 2]] = [map[at], map[at + 1], map[at + 2]];
  }
  p.putImageData(picture, 0, 0);
  return sheet;
});

/** The clothes of the two and what is hidden below the picture, where their mitochondria shine through. */
export const clothes = `${parts.top.shape}${parts.jacket.shape}M182 735L60 1500H1050L982 735Z`;

function part(c: Pen, name: Part) {
  const { shape, ink } = parts[name], outline = new Path2D(shape);
  c.save();
  c.clip(outline);
  c.drawImage(washes(name), 0, 0, 1200, 778);
  if (ink) {
    c.fillStyle = wash("#4a2020", name === "child" ? .2 : .26);
    c.fill(new Path2D(ink), "evenodd");
  }
  grain(c, outline, .2);
  c.restore();
}

/** Both of them, 1200 units wide, in the photograph's own places. `within` paints what is inside their clothes. */
export function kiss(c: Pen, within: () => void) {
  // The crown of her head, above the photograph's edge: the strands below it, turned over.
  fill(c, "M-80 0H160V778H-80Z", inks.hair[1]);
  const crown = new Path2D("M-80 60V-20C-30 -116 200 -132 288 -62Q322 -34 326 3H-80Z");
  fill(c, crown, inks.hair[1]);
  c.save();
  c.clip(crown);
  c.scale(1, -1);
  c.drawImage(washes("hair"), 0, -1, 1200, 778);
  c.scale(1, -1);
  wet(c, 330, -30, 150, 120, inks.hair[1], 1);
  wet(c, 330, -30, 90, 90, inks.hair[1], 1);
  wet(c, 120, -130, 330, 90, inks.hair[0], .9);
  wet(c, -50, 0, 150, 50, inks.hair[1], 1);
  c.restore();
  // And the top of the child's cap.
  const cap = new Path2D("M497 14V3C516 -62 620 -104 748 -100C862 -94 926 -54 940 3V14Z");
  fill(c, cap, "#b06c43");
  c.save();
  c.clip(cap);
  fill(c, "M470 14V-34Q540 -14 610 4V14Z", "#3a1716");
  fill(c, "M500 -62Q660 -26 960 -64V-26Q700 14 486 -26Z", "#3a1716");
  wet(c, 940, -50, 170, 120, "#5b2320", .6);
  wet(c, 730, -110, 280, 60, "#b06a40", .5);
  wet(c, 480, -30, 90, 90, "#8c3a2a", .4);
  grain(c, cap, .2);
  c.restore();
  const knot = new Path2D("M768 6C764 -22 790 -40 828 -38C872 -38 902 -22 900 6Z");
  fill(c, knot, "#3a1716");
  fill(c, "M130 700H985L1050 1500H60Z", "#241110");
  fill(c, "M370 430L470 400L560 470L600 470L866 290L884 440L700 570L500 530L370 550Z", "#3a1a14");
  part(c, "top");
  part(c, "jacket");
  within();
  // The cloth lies over it: its seams and folds stay in front of the light.
  c.save();
  c.globalAlpha *= .14;
  c.globalCompositeOperation = "multiply";
  part(c, "jacket");
  part(c, "top");
  c.restore();
  for (const name of ["collar", "child", "mother", "cap", "hair"] as const) part(c, name);
  // Her hair falls on below the photograph: the strands above it, turned over.
  const fall = new Path2D("M-80 770H166Q134 1000 150 1500H-80Z");
  fill(c, fall, inks.hair[1]);
  c.save();
  c.clip(fall);
  c.translate(0, 1552);
  c.scale(1, -1);
  c.drawImage(washes("hair"), 0, 0, 1200, 778);
  c.restore();
  wet(c, 640, 392, 74, 46, "#f0705a", .34);
  wet(c, 372, 440, 80, 56, "#e8694e", .28);
  // Lamplight from below, out of their own bodies.
  c.save();
  c.globalCompositeOperation = "overlay";
  wet(c, 500, 600, 460, 330, "#ff8a2c", .8);
  c.restore();
  line(c, "M944 8Q930 60 862 210", wash("#8fd0ea", .5), 4);
  line(c, "M872 440Q948 520 962 640Q990 700 984 778", wash("#8fd0ea", .45), 4);
}
