import { tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { ease, faded, ground, say } from "../kit";
import { dna, polymerase, roadblock } from "../molecules";
import { blue, entrance, helper, rust } from "./lunch-art";

export function verdict(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("verdict", zh, en);
  const stop = at("一个管堵", "one that blocks"), help = at("一个管扶", "and one that helps");
  const blind = at("它们谁也不知道", "Neither of them");
  c.drawImage(ground(), 0, 0, 960, 540);
  const pair = ease(t, m("verdict"), .7);
  const shut = ease(t, stop, .69), brace = ease(t, help, .72);
  // The strands come back once it is asked who first knew what sits on them.
  const away = ease(t, blind + .82, 1.18) * (1 - ease(t, m("cinema"), .9));
  const on = pair * (1 - away);
  faded(c, pair, () => {
    const y = 335 + 11 * on;
    const dock = brace * on;
    faded(c, on, () => {
      entrance(c, 266, 348);
      entrance(c, 779, 348);
    });
    faded(c, dock, () => polymerase(c, 779 + (1 - dock) * 51, 348 - 149 * (1 - dock), 218, { seq: "", t }));
    faded(c, on, () => {
      for (const x of [266, 712]) {
        dna(c, [[x - 190, 348], [x + 190, 348]], { seq: "TACGGACTACCGATAC", twist: 1, t: t * .17 });
      }
    });
    roadblock(c, 266, y - 47 * (1 - shut) + 5 * Math.sin(t) * away, 260, { t, open: .59 * (1 - shut) });
    say(c, tr("堵住", "Block"), 266, 68, { size: 34, weight: 700, color: rust, alpha: ease(t, stop) });
    helper(c, 697 - 110 * on, y - 24 + 4 * Math.cos(t), 235, t, 1, brace);
    say(c, tr("扶住", "Steady"), 674, 68, { size: 34, weight: 700, color: blue, alpha: ease(t, help) });
  });
}
