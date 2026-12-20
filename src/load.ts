// Episodes and figures register themselves by file name, so adding one never
// touches this file. Episode files are `ep<N>.ts` (Chinese) and `ep<N>-en.ts`
// (English), each exporting one Episode; a figure `sims/<name>.ts` exporting
// `mount` is used in the text as sim("<name>", …).
//
// Each is loaded only when it is needed: the hosted site downloads the cover
// and the course map first, then one episode and its figures at a time, which
// matters for readers far from the server. The offline file has them all
// inline, so loading there is instant.

import { lang, type Lang } from "./i18n";
import { PLAN, type Episode } from "./content/types";

export interface Sim {
  mount: (el: HTMLElement, data: DOMStringMap) => void;
}

const EPISODE_FILES = import.meta.glob<Record<string, unknown>>("./content/ep*.ts");
const SIM_FILES = import.meta.glob<Partial<Sim>>("./sims/*.ts");

const episodeFile = (n: number, l: Lang) => EPISODE_FILES[`./content/ep${n}${l === "en" ? "-en" : ""}.ts`];

/** The episodes written so far in the reading language. */
export function available(l: Lang = lang()): Set<number> {
  return new Set(PLAN.map((p) => p.number).filter((n) => episodeFile(n, l)));
}

/** Episode `n` in the reading language. */
export async function loadEpisode(n: number): Promise<Episode> {
  const mod = await episodeFile(n, lang())();
  return Object.values(mod).find((v): v is Episode => typeof v === "object" && v !== null && "acts" in v)!;
}

const sims = new Map<string, Promise<Sim | undefined>>();

/** The figure called `name`, loaded once; undefined if there is no such figure. */
export function loadSim(name: string): Promise<Sim | undefined> {
  let s = sims.get(name);
  if (!s) {
    const file = SIM_FILES[`./sims/${name}.ts`];
    s = file ? file().then((m) => (m.mount ? (m as Sim) : undefined)) : Promise.resolve(undefined);
    // A failed download can be tried again later.
    s.catch(() => sims.delete(name));
    sims.set(name, s);
  }
  return s;
}
