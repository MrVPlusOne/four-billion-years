// The painted plates of the mammoth's story. Every browser waits for them once, before its first frame.
import dropUrl from "../../plates/letters/drop.webp";
import darkUrl from "../../plates/letters/drop-dark.webp";
import hemoglobinUrl from "../../plates/letters/hemoglobin.webp";
import coldUrl from "../../plates/letters/leg-cold.webp";
import warmUrl from "../../plates/letters/leg-warm.webp";
import motherUrl from "../../plates/letters/mother.webp";
import steppeUrl from "../../plates/letters/steppe.webp";
import summerUrl from "../../plates/letters/ground-summer.webp";
import winterUrl from "../../plates/letters/ground-winter.webp";
import bodyUrl from "../../plates/letters/mammoth-body.webp";
import headUrl from "../../plates/letters/mammoth-head.webp";
import trunkUrl from "../../plates/letters/mammoth-trunk.webp";
import tuskUrl from "../../plates/letters/mammoth-tusk.webp";
import shoulderUrl from "../../plates/letters/mammoth-shoulder.webp";
import haunchUrl from "../../plates/letters/mammoth-haunch.webp";
import farForeFoot from "../../plates/letters/far-fore-foot.webp";
import farForeShank from "../../plates/letters/far-fore-shank.webp";
import farHindFoot from "../../plates/letters/far-hind-foot.webp";
import farHindShank from "../../plates/letters/far-hind-shank.webp";
import nearForeFoot from "../../plates/letters/near-fore-foot.webp";
import nearForeShank from "../../plates/letters/near-fore-shank.webp";
import nearHindFoot from "../../plates/letters/near-hind-foot.webp";
import nearHindShank from "../../plates/letters/near-hind-shank.webp";

const load = async (src: string) => {
  const picture = Object.assign(new Image(), { src });
  await picture.decode();
  return picture;
};
const all = (...urls: string[]) => Promise.all(urls.map(load));

export const [drop, dark, mother, steppe, summer, winter, body, head, hemoglobin, legCold, legWarm] = await all(dropUrl, darkUrl, motherUrl, steppeUrl, summerUrl, winterUrl, bodyUrl, headUrl, hemoglobinUrl, coldUrl, warmUrl);
/** The hanging trunk, the tusk in front of it, and the coat over the near shoulder and haunch. */
export const [trunk, tusk, shoulder, haunch] = await all(trunkUrl, tuskUrl, shoulderUrl, haunchUrl);
/** Shank and foot of each leg. */
export const legs = {
  farFore: await all(farForeShank, farForeFoot), farHind: await all(farHindShank, farHindFoot),
  nearFore: await all(nearForeShank, nearForeFoot), nearHind: await all(nearHindShank, nearHindFoot),
};
