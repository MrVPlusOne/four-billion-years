// Two movements to keep apart. The gold light follows the instructions.
// The blue guide links the square being copied to its destination.
import { tr } from "../../i18n";
import { BACK, COPY, STEP, marks } from "../../sims/byte-soup";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, H, cached, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { box } from "./trick-art";
import { study } from "./trick-storm";

const original = [5, COPY, STEP, 2, 4], changed = [5, COPY, STEP, BACK, 4];
const ink = mix(C.membrane, C.ink, .28), brass = mix(C.energy, C.ink, .42);
const pitch = 138, top = 185, bottom = 364;
const place = (i: number) => (i - 2) * pitch;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("souptrick", zh, en);
  // A clause boundary gives the *previous* word's end, before the pause.
  // The next two character offsets are on this word's clock in both languages.
  const beat = (zh: string, en: string) => 2 * a(zh.slice(1), en.slice(1)) - a(zh.slice(2), en.slice(2));
  return {
    start: a("一格一格", "you go along it"),
    tri: a("碰到三角", "A triangle"),
    copy: a("就抄一格", "copy one square"),
    circle: a("碰到圆圈", "A circle"),
    move: a("就挪一格", "move along one"),
    one: a("抄了一格", "It copies one square"),
    stop: a("就到头了", "that's the end"),
    square: a("有一格", "one square turns"),
    flip: a("变成了方框", "turns into a box"),
    box: a("方框的意思", "And a box means"),
    back: a("回到开头", "go back to the start"),
    repeat: a("再来一遍", "and do it again"),
    beats: [
      [beat("抄，挪，回。抄", "Copy, move, back. Copy"), beat("挪，回。抄", "move, back. Copy"),
        beat("回。抄，挪，回。一圈", "back. Copy, move, back. Around")],
      [beat("抄，挪，回。一圈", "Copy, move, back. Around"), beat("挪，回。一圈", "move, back. Around"),
        beat("回。一圈", "back. Around")],
    ],
    around: beat("一圈，又一圈", "Around and around"),
    self: a("它把自己", "until it has copied"),
    now: a("现在", "Now there are"),
    difference: a("差的，只是", "And the only difference"),
    screen: m("storm"),
  };
}
type Plan = ReturnType<typeof plan>;

// The strokes in a fast pass need a gentler acceleration than the long
// camera moves. Otherwise a single frame can take a mark half way across.
function glide(t: number, start: number, end: number) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.screen) soup(c, t, p);
  else study(c, t, m, () => soup(c, t, p));
}

function glyph(c: Pen, mark: number, x: number, y: number, scale = 6.1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  line(c, marks[mark], [COPY, STEP, BACK].includes(mark) ? ink : C.inkSoft, 1.28);
  if (mark === BACK) {
    line(c, "M.8 -2.6C3.9 -2.6 3.8 .9 1 .9H-2.7M-.7 -1.1L-2.7 .9L-.7 2.9", ink, 1.07);
  }
  c.restore();
}

// Paper between two rows of feed holes. Its ragged fibres and washes
// travel with it, even as a single square turns over.
function ribbon(blue: boolean) {
  return cached(`trick-tape-${blue}`, () => plate(710, 166, c => {
    c.translate(355, 83);
    const rand = brushRandom(53), edge = blue ? ink : mix(C.ink, C.dead, .36);
    const paper = new Path2D();
    for (const s of [1, -1]) {
      for (let x = -345; x <= 345; x += 5) paper.lineTo(x * s, s * (-77 + 1.4 * rand()));
      for (let y = -76; y < 76; y += 4) paper.lineTo((345 - rand() * 3) * s, s * y);
    }
    paper.closePath();
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) {
      const x = (i - 7) * 46;
      paper.moveTo(x + 4, 64 * s);
      paper.arc(x, 64 * s, 4, 0, -Math.PI * 2, true);
    }
    c.save();
    c.clip(paper);
    fill(c, paper, blue ? mix(C.water, C.membrane, .16) : C.card);
    bloom(c, 280, -71, 304, 110, blue ? C.membrane : C.energy, .15, 82);
    bloom(c, -240, 79, 225, 120, blue ? C.membrane : C.energy, .15, 207);
    bloom(c, -66, 43, 275, 128, C.paper, .46, 3);
    grain(c, paper, .21);
    for (const s of [-1, 1]) {
      line(c, `M-345 ${s * 54}H345`, wash(edge, .45), 1.1);
      for (let j = 0; j < 150; j++) {
        const x = -345 + 690 * rand();
        line(c, `M${x} ${s * 75}l${rand() * 11} ${-s * rand() * 3}`, wash(edge, .34), .65);
      }
    }
    for (let i = 0; i < 4; i++) line(c, `M${place(i + .5)} -76v152`, wash(edge, .75), 1.9);
    c.restore();
    line(c, paper, edge, 1.45);
  }));
}

function strip(c: Pen, y: number, seq: number[], blue: number, light: number, flip = 0) {
  c.save();
  c.translate(0, y);
  c.drawImage(ribbon(false), -355, -62, 710, 124);
  faded(c, blue, () => c.drawImage(ribbon(true), -355, -62, 710, 124));
  seq.forEach((symbol, i) => {
    if (i !== 3) return glyph(c, symbol, place(i), 0);
    c.save();
    c.translate(place(i), 0);
    fill(c, box(-67, -55, 134, 110), wash(C.energy, .48 * light));
    const fold = Math.cos(flip * Math.PI);
    c.scale(Math.abs(fold), 1);
    glyph(c, fold > 0 ? symbol : BACK, 0, 0);
    c.restore();
  });
  c.restore();
}

// Leave the first copy in place while the program stops. Only the fourth
// square changes. The box sends the instruction pointer home, leaving the
// copying position one further along than it was on the previous pass.
function run(t: number, p: Plan) {
  if (t < p.back) {
    const at = through(t, [p.start, 0], [p.tri, 1], [p.circle, 1], [p.circle + .56, 2],
      [p.move + .56, 2], [p.one + .28, 3], [p.stop + .18, 4], [p.box, 4], [p.box + .56, 3]);
    return {
      at, turn: 0, pointer: glide(t, p.move, p.move + .68), flight: glide(t, p.copy, p.copy + 1.25),
      stop: during(t, p.stop, p.box + .28, .32), jump: 0,
    };
  }
  const [first, second] = p.beats;
  if (t < first[0]) {
    const jump = glide(t, p.back, p.repeat);
    return { at: 3 * (1 - jump) + glide(t, p.repeat, first[0]), turn: 0, pointer: 1, flight: 1, stop: 0, jump };
  }
  // The first return takes a full phrase. The two spoken cycles follow
  // the three beats each, then the last two squares fill in their turn.
  const turns = [first, second,
    [p.around, lerp(p.around, p.self, .37), lerp(p.around, p.self, .67)],
    [p.self, lerp(p.self, p.now, .36), lerp(p.self, p.now, .65)]];
  const turn = turns.filter(([start]) => t >= start).length;
  const [copy, move, back] = turns[turn - 1];
  const flight = glide(t, copy, lerp(copy, move, .78));
  const step = glide(t, move, lerp(move, back, .74));
  const circle = 1 + glide(t, lerp(copy, move, .68), move);
  if (turn === 4) {
    return { at: circle, turn, pointer: turn + step, flight, stop: 0, jump: 0 };
  }
  const next = turns[turn][0], home = lerp(back, next, .68);
  const jump = glide(t, back, home);
  const forward = circle + glide(t, lerp(move, back, .59), back);
  return { at: forward * (1 - jump) + glide(t, home, next), turn, pointer: turn + step, flight, stop: 0, jump };
}

// Names ride on the two heads. The gold pennant reads an instruction,
// the blue bracket spans the source square and its empty partner.
function pointers(c: Pen, state: ReturnType<typeof run>, light: number, paused: number) {
  const { at, jump, stop, pointer } = state;
  const x = place(at), hop = Math.sin(jump * Math.PI);
  const slot = box(x - 60, top - 47, 120, 94, 6);
  faded(c, (1 - light) * (1 - hop) * (1 - stop), () => {
    fill(c, slot, wash(C.energy, .26));
    line(c, slot, brass, 4);
  });
  c.save();
  c.translate(x, 97 - 3 * hop);
  const pennant = "M-77 -19H77V18H16L0 31L-16 18H-77Z";
  fill(c, pennant, mix(C.energy, C.paper, .3 + .4 * stop));
  line(c, pennant, brass, 2.6);
  const label = { size: 24, weight: 690, halo: false };
  say(c, tr("正在做", "Now doing"), 0, 0, { ...label, alpha: 1 - ease(stop, 0, .5) });
  say(c, tr("到头了", "End"), 0, 0, { ...label, alpha: ease(stop, .5, .5) });
  c.restore();

  faded(c, (1 - paused) * (1 - ease(pointer, 4, .33)), () => {
    c.translate(place(Math.min(4, pointer)), 0);
    line(c, "M-61 226V239H61V226M-61 322V310H61V322", ink, 6);
    line(c, "M-60 239V310M60 239V310", wash(ink, .58), 3);
    fill(c, "M-14 310H14L0 321Z", ink);
    line(c, "M-55 421H55M0 421V435", ink, 6);
    fill(c, box(-88, 429, 176, 42, 21), ink);
    say(c, tr("正在抄", "Now copying"), 0, 450, { ...label, color: C.paper });
  });
}

function pair(c: Pen, t: number, p: Plan) {
  const state = run(t, p);
  const { turn, flight } = state;
  const flip = ease(t, p.flip, .69);
  const copies = turn + Number(flight === 1);
  const active = ease(t, p.now, .64), final = ease(t, p.difference, .6);
  const light = during(t, p.square, p.box + .5, .38);
  strip(c, top, original, active, light + final, flip);
  strip(c, bottom, changed.slice(0, copies), active, final);
  // The gold head reads the new box before the blue head copies again.
  const paused = during(t, p.stop - .32, p.beats[0][0] + .32, .32);
  faded(c, 1 - ease(state.pointer, 4, .93), () => pointers(c, state, light, paused));
  if (flight <= 0 || flight >= 1) return;
  const x = place(turn), y = lerp(top, bottom, flight);
  c.save();
  c.beginPath();
  c.rect(x - 59, top + 43, 118, bottom - top + 6);
  c.clip();
  const square = box(x - 55, y - 46, 110, 92, 4);
  fill(c, square, C.water);
  line(c, square, ink, 3);
  glyph(c, changed[turn], x, y);
  c.restore();
}

function soup(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, H);
  c.save();
  c.translate(548, 0);
  pair(c, t, p);
  c.restore();
  const labels = 1 - ease(t, p.screen, .44);
  faded(c, labels, () => {
    const tag = { size: 24, weight: 620, color: ink };
    say(c, tr("举个例子", "An example"), 52, 45, { ...tag, align: "left" });
    say(c, tr("这条纸带", "Our strip"), 181, top, { ...tag, align: "right" });
    say(c, tr("旁边那条", "Neighbor"), 181, bottom, { ...tag, align: "right" });
    const names = [tr("抄", "Copy"), tr("挪", "Move"), tr("回到开头", "Back to the start")];
    for (const [i, symbol] of [COPY, STEP, BACK].entries()) {
      const x = 264 + 162 * i;
      glyph(c, symbol, x, 45, 3.6);
      say(c, names[i], x + 32, 45, { size: 30, weight: 650, align: "left" });
    }
  });
}
