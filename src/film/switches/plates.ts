// The painted plates of this film.
import { load } from "../painted";
import armUrl from "../../plates/switches/arm.webp";
import arriveUrl from "../../plates/switches/arrive.webp";
import catchingUrl from "../../plates/switches/catch.webp";
import caughtUrl from "../../plates/switches/caught.webp";
import cellLongUrl from "../../plates/switches/cell-long.webp";
import cellRoundUrl from "../../plates/switches/cell-round.webp";
import cinemaUrl from "../../plates/switches/cinema.webp";
import eightUrl from "../../plates/switches/eight.webp";
import framedUrl from "../../plates/switches/framed.webp";
import frogUrl from "../../plates/switches/frog.webp";
import heartUrl from "../../plates/switches/heart.webp";
import ideaUrl from "../../plates/switches/idea.webp";
import labUrl from "../../plates/switches/lab.webp";
import laterUrl from "../../plates/switches/later.webp";
import looksUrl from "../../plates/switches/looks.webp";
import mouseUrl from "../../plates/switches/mouse.webp";
import oldUrl from "../../plates/switches/old.webp";
import placentaUrl from "../../plates/switches/placenta.webp";
import reachUrl from "../../plates/switches/reach.webp";
import reportUrl from "../../plates/switches/report.webp";
import sheetUrl from "../../plates/switches/sheet.webp";
import sonUrl from "../../plates/switches/son.webp";
import totBodyUrl from "../../plates/switches/tot-body.webp";
import totLegUrl from "../../plates/switches/tot-leg.webp";
import waitingUrl from "../../plates/switches/waiting.webp";
import wakingUrl from "../../plates/switches/waking.webp";
import waveUrl from "../../plates/switches/wave.webp";
import woundedUrl from "../../plates/switches/wounded.webp";
import youngUrl from "../../plates/switches/young.webp";

export const [
  arm, arrive, catching, caught, cellLong, cellRound, cinema, eight, framed, frog, heart, idea, lab, later,
  looks, mouse, old, placenta, reach, report, sheet, son, totBody, totLeg, waiting, waking, wave, wounded, young,
] = await Promise.all([
  armUrl, arriveUrl, catchingUrl, caughtUrl, cellLongUrl, cellRoundUrl, cinemaUrl, eightUrl, framedUrl, frogUrl,
  heartUrl, ideaUrl, labUrl, laterUrl, looksUrl, mouseUrl, oldUrl, placentaUrl, reachUrl, reportUrl,
  sheetUrl, sonUrl, totBodyUrl, totLegUrl, waitingUrl, wakingUrl, waveUrl, woundedUrl, youngUrl,
].map(load));
