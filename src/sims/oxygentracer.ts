import { tr } from "../i18n";
import { row, segmented, readout } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 175, tr("把水或二氧化碳的氧标上星号，观察绿叶放出的氧气。", "Label the oxygen in water or carbon dioxide and look for the star in oxygen gas."));
  let tagWater = true;
  const out = readout(f.host);
  segmented(row(f.host), tr("标记", "Label"), [
    { label: tr("水里的氧", "Oxygen in water"), value: true },
    { label: tr("二氧化碳里的氧", "Oxygen in CO₂"), value: false },
  ], true, (v) => { tagWater = v; describe(); f.redraw(); });
  function describe() {
    out.textContent = tagWater
      ? tr("水里的氧带星号，刚放出的氧气也带星号。", "Tag the oxygen in water and the freshly released oxygen gas carries the tag.")
      : tr("把星号放在二氧化碳上，刚放出的氧气就不带星号了。", "Move the tag to carbon dioxide. The newly released oxygen gas loses the tag.");
  }
  describe();
  f.drawWith(() => {
    f.text(tr("进入绿叶", "Into a leaf"), 54, 15);
    f.text(tr("气体逸出", "Gas released"), 281, 15);
    const atom = (x: number, y: number, tag: boolean) => {
      f.dot(x, y, 9, f.blue);
      if (tag) f.text("★", x, y, 11, "center", "white");
    };
    f.dot(38, 53, 5, f.ink); f.dot(61, 53, 5, f.ink); atom(50, 45, tagWater);
    f.text("H₂O", 50, 70);
    atom(34, 113, !tagWater); f.dot(50, 113, 7, f.ink); atom(66, 113, !tagWater);
    f.text("CO₂", 50, 136);
    f.line([[88, 49], [132, 71]], f.pale, 3); f.line([[88, 113], [132, 90]], f.pale, 3);
    f.line([[193, 81], [247, 62]], f.pale, 3);
    f.ctx.beginPath();
    f.ctx.moveTo(132, 110);
    f.ctx.quadraticCurveTo(102, 47, 201, 39);
    f.ctx.quadraticCurveTo(206, 110, 132, 110);
    f.ctx.fillStyle = f.green; f.ctx.fill();
    f.line([[126, 117], [150, 88], [189, 53]], "white", 2);
    atom(271, 57, tagWater); atom(289, 57, tagWater);
    f.text("O₂", 280, 82);
    f.text(tr("★ = 较重的氧原子", "★ = a heavier oxygen atom"), 170, 161, 12);
  });
}
