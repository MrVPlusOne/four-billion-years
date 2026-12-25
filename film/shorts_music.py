"""The sound of a Short: music under its silences, and small sounds for what happens on screen.

Everything is synthesized with the films' own instruments (music.py) and follows the words.

    python film/shorts_music.py <build directory>      reads timeline.json and voice.wav, writes mix.wav

A recorded breath.wav beside them replaces the synthetic breath.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

from music import RATE, add, bell, echo, follow, hall, hz, low, piano


class Clock:
    """Asks a timeline when something is said."""

    def __init__(self, timeline: dict):
        self.cues = {c["id"]: c for c in timeline["cues"]}
        self.english = timeline["lang"] == "en"

    def __call__(self, cue: str, zh: str = "", english: str = "") -> float:
        """The second a line begins, or reaches a phrase of the language spoken."""
        c, phrase = self.cues[cue], english if self.english else zh
        return float(np.interp(c["text"].index(phrase), *zip(*c["spoken"]))) if phrase else c["start"]

    def end(self, cue: str) -> float:
        c = self.cues[cue]
        return c["voice"][1] if "voice" in c else c["end"]


def noise(seconds: float, lo: float, hi: float, seed: int) -> np.ndarray:
    x = np.random.default_rng(seed).standard_normal(int(seconds * RATE))
    return sosfilt(butter(2, [lo, hi], "bandpass", fs=RATE, output="sos"), x)


def breath(seconds: float = 1.5, seed: int = 3) -> np.ndarray:
    """Air drawn in close to the ear: throat and lips, uneven, falling off as the chest fills."""
    n = int(seconds * RATE)
    k, rng = np.linspace(0, 1, n), np.random.default_rng(seed)
    flutter = np.interp(np.arange(n), np.linspace(0, n, 22), 1 + .22 * rng.standard_normal(22))
    air = 1.1 * noise(seconds, 420, 760, seed) + .8 * noise(seconds, 1250, 1900, seed + 1) + .4 * noise(seconds, 2500, 4600, seed + 2) * (1 - .6 * k)
    shape = np.minimum(1, k / .22) ** 1.6 * np.where(k < .62, 1, np.maximum(0, 1 - (k - .62) / .38) ** 1.8)
    return air * shape * flutter * .15


def snap(note: float = 45) -> np.ndarray:
    """Something taut and wet pulls shut: a crack, then a small round thud."""
    t = np.arange(int(.7 * RATE)) / RATE
    thud = np.sin(2 * np.pi * np.cumsum(hz(note) * (1 + 2.6 * np.exp(-t * 60))) / RATE) * np.exp(-t * 13)
    crack = noise(.7, 700, 2600, 5) * np.exp(-t * 55) + .7 * noise(.7, 2600, 7000, 6) * np.exp(-t * 190)
    return .3 * thud * np.minimum(1, t / .002) + .8 * crack


def drip(pitch: float, seed: int) -> np.ndarray:
    """A bubble pinches in two: two wet blips close together, each a cavity ringing upward as it shuts."""
    rng, out = np.random.default_rng(seed), np.zeros(int(.4 * RATE))
    for at, tone, loud in [(0, pitch, 1), (rng.uniform(.05, .09), pitch * rng.uniform(1.25, 1.5), .7)]:
        t = np.arange(int(.16 * RATE)) / RATE
        ring = np.sin(2 * np.pi * np.cumsum(tone * (1 + 7 * t + .12 * np.sin(2 * np.pi * 38 * t))) / RATE)
        blip = (ring + .5 * low_pass(noise(.16, 250, 1400, seed + int(1e3 * at)), 1500)) * np.minimum(1, t / .004) * np.exp(-t * 30)
        i = int(at * RATE)
        out[i:i + len(blip)] += loud * blip
    return .5 * out


def draught(seconds: float) -> np.ndarray:
    """Water drawn inward, rising until something shuts."""
    k = np.linspace(0, 1, int(seconds * RATE))
    return low_pass(noise(seconds, 180, 900, 44), 1100) * k ** 2.5 * np.clip((1 - k) / .04, 0, 1)


def swell(notes: list[float], seconds: float, seed: int, away: float | None = None) -> np.ndarray:
    """Bowed strings: many players who start, drift and tremble each in their own way, with the rosin heard."""
    rng, n = np.random.default_rng(seed), int(seconds * RATE)
    t, out = np.arange(n) / RATE, np.zeros((n, 2))
    for note in notes:
        for _ in range(5):
            wander = np.interp(t, np.linspace(0, seconds, 9), rng.normal(0, .05, 9)) + rng.normal(0, .05)
            shake = .11 * np.sin(2 * np.pi * rng.uniform(4.6, 5.7) * t + rng.uniform(0, 7)) * np.clip((t - .5) / 1.2, 0, 1)
            phase = 2 * np.pi * np.cumsum(hz(note) * 2 ** ((wander + shake) / 12)) / RATE + rng.uniform(0, 7)
            bow = np.interp(t, np.linspace(0, seconds, int(seconds * 2.2) + 2), rng.uniform(.55, 1, int(seconds * 2.2) + 2))
            tone = sum(np.sin(h * phase + h) / h ** 1.35 for h in range(1, 10) if h * hz(note) < 5200)
            start, pan = rng.uniform(0, .45), rng.uniform(.12, .88)
            tone = tone * bow * np.clip((t - start) / rng.uniform(.8, 1.7), 0, 1) ** 1.3
            out[:, 0] += tone * (1 - pan)
            out[:, 1] += tone * pan
    # The wooden bodies favour some notes and swallow the top.
    body = lambda x: (sosfilt(butter(1, 1500, "lowpass", fs=RATE, output="sos"), x) + .55 * sosfilt(butter(2, [240, 420], "bandpass", fs=RATE, output="sos"), x)
                      + .35 * sosfilt(butter(2, [850, 1300], "bandpass", fs=RATE, output="sos"), x))
    out = np.stack([body(x) for x in out.T], 1)
    rosin = np.stack([noise(seconds, 1800, 5200, seed + s) for s in (50, 51)], 1)[:n]
    envelope = np.abs(out).mean(1)
    envelope = np.interp(np.arange(n), np.arange(0, n, 480), envelope[:len(envelope) // 480 * 480 + 1][::480] if n % 480 else envelope[::480])
    out += rosin * envelope[:, None] * .05
    return out * np.clip((seconds - t) / (away or min(3.2, seconds / 2)), 0, 1)[:, None] ** 1.4 * .016


def edges(m: Clock, bed: np.ndarray, front: np.ndarray, _air: np.ndarray) -> None:
    rng = np.random.default_rng(2)
    add(front, 0, low(26, 4.5), 1.5)
    add(bed, 0, swell([38, 57, 62, 64], m("look") + 3, 1))
    # The rim bristles, then finds its place.
    healed = m("heal", "看不见", "showing") + .06
    for i in range(46):
        at = .1 + rng.beta(1.6, 1.1) * (healed - .3)
        add(front, at, piano(rng.choice([62, 69, 74, 76, 81]), rng.uniform(.06, .16), .9), .8, rng.uniform(.2, .8))
    add(front, healed - .5, draught(.5), .5)
    add(front, healed - .03, drip(210, 8), 1.7)
    add(front, healed, snap(62), .25)
    for i, note in enumerate([62, 69]):
        add(front, healed + .12 + .1 * i, piano(note, .26), .7)
    # Backing away from the edge, and the whole frame closing.
    away, shut = m.end("look") + .3, m.end("look") + .92 * (m("inside") - .5 - m.end("look"))
    add(front, away, swell([26, 38, 50, 57, 64, 69], shut - away + 1.6, 3), 1.6)
    for i, note in enumerate([57, 62, 64, 69, 74, 76, 81]):
        add(front, away + (shut - away) * (i + .6) / 7.4, piano(note, .3 + .04 * i), .8, .35 + .05 * i)
    add(front, shut - .9, draught(.9), .8)
    add(front, shut - .04, drip(120, 9), 1.3)
    add(front, shut, low_pass(snap(41), 900), .9)
    add(front, shut + .02, piano(38, .5, 6), .5)
    add(front, shut + .05, piano(50, .5, 6), .9)
    inside = m("inside", "里面", "an inside")
    for i, note in enumerate([62, 69, 78]):
        add(front, inside + .14 * i, piano(note, .3), .8, .4 + .1 * i)
    # Open water: the help rings brightly, the takers beat underneath until nothing else is left.
    red, lost = m("outside", "红的", "Red takes it"), m.end("outside")
    add(bed, m("outside"), swell([38, 50, 57, 62], red - m("outside") + 3, 5))
    for at in np.arange(m("outside", "绿的会", "green makes"), lost - .6, .34):
        fade = np.clip((lost - .6 - at) / (lost - red), 0, 1) ** 1.6
        add(front, at + rng.normal(0, .03), bell(rng.choice([74, 78, 81, 86]), 1.2), .22 * fade, rng.uniform(.2, .8))
    for i, at in enumerate(np.arange(red, lost, .42)):
        add(front, at, low(27 + (i % 2), .8), .5 + .07 * i)
    add(bed, red, swell([27, 39, 46, 51, 54, 57], lost - red + 1.2, 6), 1.8)
    # Behind walls the ringing stays, and doubles with every division.
    home, faster = m("home"), m("home", "帮手多的", "The ones full of helpers")
    add(bed, home, swell([31, 55, 59, 62, 66], faster - home + 3, 7))
    cheat = m("home", "拖垮的", "it only ruins")
    add(front, cheat, low(27, 2), 1.)
    beats = [m("home", "一个分成", "and split, and split"), m("home", "两个分成", "and split again")]
    last = m.end("wins")
    beats += list(np.geomspace(.62, 4.2, 9) - .62 + beats[-1] + .8)
    for i, at in enumerate(beats):
        add(front, at, drip(250 * 2 ** ([0, 4, 7, 5, 10][i % 5] / 12), 60 + i), 2 * .8 ** i, .35 + .3 * (i % 2))
        for k in range(min(4, 1 + i // 2)):
            add(front, at + .07 * k, piano([62, 66, 69, 74, 78, 81][(i + k) % 6], .34), .7, .3 + .1 * k)
    add(bed, faster, swell([26, 38, 54, 57, 62, 66], m("you") - faster + 2.5, 8), 1.5)
    add(front, last - .3, piano(50, .5), .9)
    you = m("you")
    add(bed, you, swell([31, 47, 55, 59, 62, 66], m("series") - you + 2, 9), 1.5)
    closing(m("series"), 0, front)


def lights(m: Clock, bed: np.ndarray, front: np.ndarray, air: np.ndarray) -> None:
    rng = np.random.default_rng(4)
    add(front, 0, piano(41, .5, 6), 1.1)
    add(front, 0, low(29, 5), .8)
    add(bed, 0, swell([41, 60, 65, 67], m("mother") + 2, 1))
    for i in range(9):
        add(front, .05 + i * .24, piano([77, 72, 84, 79, 81, 89, 77, 84, 91][i], .16), .6, rng.uniform(.2, .8))
    drawn = m("battery", "你每吸一口气", "every breath")
    add(front, drawn - .2, air, .5)
    for i, note in enumerate([53, 60, 65, 69, 72, 77]):
        add(front, drawn + .5 + .13 * i, piano(note, .34), .7, .3 + .08 * i)
    pinch = m("mother", "旧的", "from old ones")
    add(front, pinch, piano(65, .4), .8, .4)
    add(front, pinch + .5, piano(69, .4), .8, .6)
    # Back through the night: one line that climbs down through the years, and the fullest music of the piece.
    away, there = m.end("mother") - .8, m("back")
    add(bed, m("mother", "所以", "So yours"), swell([34, 53, 58, 62, 65], away - m("mother", "所以", "So yours") + 3, 2), 1.3)
    span = there - away
    for i, chord in enumerate([[29, 53, 57, 60, 65], [36, 52, 55, 60, 67], [38, 53, 57, 62, 69], [34, 53, 58, 62, 70]]):
        add(front, away + span * i / 4, swell(chord, span / 4 + 2.6, 10 + i), 2.1)
        add(front, away + span * i / 4, low(chord[0], span / 4 + 1), 1.2)
    tune = [72, 77, 79, 81, 84, 81, 79, 77, 76, 77, 79, 72, 74, 72, 70, 69]
    for i, note in enumerate(tune):
        at = away + .15 + (span - .3) * i / len(tune) + rng.normal(0, .022)
        add(front, at, low_pass(piano(note, .36 - .009 * i), 2400), 1.15, .4 + .012 * i)
        add(front, at + .03, low_pass(piano(note - 12, .2), 1500), .5, .5)
    rest = m("back", "没有哪一代", "nobody ever")
    add(bed, there, swell([29, 53, 60, 65, 69], m("father") - there + 1.5, 15), 1.3)
    for i, note in enumerate([65, 72, 77, 81]):
        add(front, rest + .3 * i, piano(note, .36), .8)
    # His lamps go out, one soft falling note each, and the ground darkens under them.
    out, done = m("father", "可是", "And the egg"), m.end("father") + .7
    add(bed, m("father"), swell([38, 53, 57, 62], out - m("father") + 1.2, 16), 1.1)
    add(bed, out - .3, swell([34, 46, 53, 58, 61], done - out + 1.6, 21), 1.4)
    snuff = noise(.5, 300, 1500, 23) * np.exp(-np.arange(int(.5 * RATE)) / RATE * 16)
    for i, note in enumerate([77, 73, 70, 68, 65, 61, 58]):
        add(front, out + (done - out) * i / 6.4, snuff, .16, .3 + .06 * i)
        add(front, out + (done - out) * i / 6.4, bell(note, 2), .3 - .015 * i, .3 + .06 * i)
    # The cheat: a note a little sour, copied faster and faster.
    turn, spread = m("cheat", "就有那么一个", "one stops working"), m("spread")
    add(bed, m("cheat"), swell([34, 46, 53], turn - m("cheat") + 1.5, 24), .9)
    for at in turn + (spread - turn) * (1 - (1 - np.linspace(0, .97, 12)) ** 1.6):
        add(front, at, low(33.35, .9), .42)
    add(bed, turn, swell([37, 49, 56, 57], spread - turn + 2, 17), 1.7)
    # The village: a red lantern is carried to one door, then two, then four; every house it reaches answers lower.
    into, only, end = m("spread", "传到别人家", "into a new") - .05, m("spread", "可要是", "From mothers only"), m.end("spread")
    caught = only - .38
    for at in np.arange(m("spread", "也能传", "passed theirs on"), into - .1, .21):
        add(front, at, piano(49, .12, .5), .5, .4)
    add(bed, m("spread"), swell([37, 49, 56, 57, 63], only - m("spread") + .1, 18, .4), 1.6)
    for i, k in enumerate([0, .33, .36, .64, .65, .66, .68, .96]):
        at = into + (caught - into) * k
        add(front, at, low(33.35 - .5 * i, 1.4), .6)
        add(front, at, piano([61, 60, 57, 56, 55, 54, 51, 49][i], .4, 1.6), .7, .25 + .07 * i)
    # From mothers only: the lantern dies on the bridge. Lamps pass from mother to daughter behind the red windows,
    # and when those go dark the rest of the hill is still gold.
    stays, daughter, ruin, ends = m("spread", "女儿能", "it stays"), m("spread", "传来传去", "mother to daughter"), m("spread", "毁了", "ruins that"), m("spread", "它自己也就", "it ends there")
    for at in np.arange(only + .3, stays + .4, .21):
        add(front, at, piano(49, .12, .5), .5, .4)
    add(front, (only + stays) / 2 + .3, snuff, .2)
    add(bed, stays, swell([34, 46, 53, 58, 61], ends - stays + .8, 19), 1.1)
    for i, note in enumerate([61, 65]):
        add(front, daughter + .55 * i, bell(note, 1.8), .26, .35 + .2 * i)
    for i, note in enumerate([65, 61, 58, 53]):
        add(front, ruin + .2 + .3 * i, bell(note, 1.6), .22, .3)
    add(bed, ends, swell([34, 53, 58, 62, 65], end - ends + 3, 22), 1.7)
    for i, note in enumerate([70, 74, 77, 82]):
        add(front, ends + .35 + .24 * i, piano(note, .34), .85, .4 + .06 * i)
    add(front, m("breath") - 1., low_pass(air, 2900) * np.minimum(1, np.arange(len(air)) / (.35 * RATE)), .36)
    for i, note in enumerate([53, 60, 65, 69, 72, 77, 81]):
        add(front, m("breath", "一口气", "a breath") + .4 + .14 * i, piano(note, .33), .8, .3 + .06 * i)
    add(bed, m("breath"), swell([29, 53, 57, 60, 65, 72], m("series") - m("breath") + 2.5, 20), 1.6)
    closing(m("series"), 3, front)


def eyes(m: Clock, bed: np.ndarray, front: np.ndarray, _air: np.ndarray) -> None:
    rng = np.random.default_rng(6)
    add(front, 0, piano(38, .5, 6), 1.)
    for i, note in enumerate([62, 69, 74]):
        add(front, .1 + .5 * i, piano(note, .3), .8, .35 + .15 * i)
    add(bed, 0, swell([38, 57, 62, 65], m("light") + 1, 1))
    # Down through the pupil: air rushes by, then a wide low room.
    dive = m("hole") - (1.5 if m.english else .7)
    add(front, dive + .25, draught(2.2), .8)
    add(front, dive + 2.3, low(26, 3), .7)
    add(front, dive + 2.5, piano(50, .4, 5), .7)
    # Light falls, one note for each thing it meets, and brightens when it arrives.
    first, reached = m("light", "先碰到", "the first thing"), m("light", "感光", "The cells")
    add(bed, m("light"), swell([38, 53, 57, 64], m("wires") - m("light") + 2, 2), 1.1)
    for i, at in enumerate(np.linspace(m("light"), first, 5)):
        add(front, at, bell([93, 89, 86, 81, 77][i], 1.4), .2, .3 + .1 * i)
    for i in range(12):
        add(front, first + (reached - first) * i / 12 + rng.normal(0, .03), piano(rng.choice([57, 60, 62, 65]), .13), .6, rng.uniform(.25, .75))
    for i, note in enumerate([62, 69, 74, 77, 81]):
        add(front, reached + .5 + .11 * i, piano(note, .34), .85, .3 + .1 * i)
    # Signals patter toward the hole, faster, and at its edge there is nothing.
    out, blind, gap = m("wires"), m("wires", "看不见", "so that spot"), m("wires", "缺掉", "What's missing")
    add(bed, out, swell([34, 53, 58, 62], blind - out + .6, 3), 1.1)
    for i, at in enumerate(out + (blind - out) * (np.linspace(0, 1, 34) ** .8)):
        add(front, at, bell(rng.choice([74, 77, 81, 86, 89]), .7), .14, rng.uniform(.15, .85))
    add(front, blind - .2, low(26, 2.4), 1.2)
    # Wet colour runs into the gap.
    paint, whole = m("wires", "替你", "by your") - 1, m("wires", "替你", "by your") + .7
    add(bed, gap, swell([41, 57, 60, 65, 69], m("octopus") - gap + 1.6, 4), 1.2)
    for i, at in enumerate(np.linspace(paint, whole + .3, 9)):
        n = int(.34 * RATE)
        k = np.linspace(0, 1, n)
        add(front, at, noise(.34, 900, 4200, 70 + i)[:n] * np.sin(np.pi * k) ** 1.4, .12, .35 + .04 * i)
        add(front, at + .05, piano([65, 69, 72, 77, 76, 72, 77, 81, 84][i], .2), .6, .4 + .03 * i)
    # The octopus: deep water, a few bubbles; then light lands at once.
    sea, lit = m("octopus"), m("octopus", "它的眼睛", "Its eye") + 1.95
    add(bed, sea, swell([31, 50, 55, 58], lit - sea + 1, 5), 1.4)
    for i in range(5):
        add(front, sea + .2 + .55 * i + rng.uniform(0, .2), drip(rng.uniform(240, 420), 80 + i), .55, rng.uniform(.2, .8))
    add(front, lit - 1.1, draught(1.1), .5)
    for i, note in enumerate([55, 62, 67, 71, 74, 79, 83]):
        add(front, lit + .07 * i, piano(note, .36), .85, .2 + .1 * i)
    add(bed, lit, swell([31, 55, 59, 62, 67], m("why") - lit + 1.2, 7), 1.4)
    # Turning the whole layer: it groans, and what such an eye would see is a blur.
    turn, half, clear = m("why", "因为一改", "You'd have to"), m("why", "改到中途", "Stop halfway"), m("fish")
    add(bed, m("why"), swell([33, 52, 57, 60], turn - m("why") + 1.2, 8))
    add(bed, turn, swell([33, 45, 51, 57], half - turn + 1.5, 9), 1.5)
    add(front, turn, low(27, half - turn), 1.)
    seen = m("why", "可不管", "And every") - .35
    add(bed, half, swell([33, 45, 52, 57], seen - half + .8, 10, .5), 1.4)
    # The glass opens and everything is sharp; an animal swims by, and a smaller one comes in.
    add(front, seen, piano(38, .5, 5), 1.)
    add(front, seen + .02, piano(50, .4, 5), .7)
    add(bed, seen, swell([38, 50, 57, 62, 66], clear - seen + .8, 23, .6), 1.5)
    for i in range(5):
        add(front, seen + .9 + .42 * i + rng.uniform(0, .15), drip(rng.uniform(300, 520), 90 + i), .4, rng.uniform(.4, .9))
    # Clear water, and a small animal in it.
    old = m("fish", "五亿年前", "Five hundred")
    add(front, clear + .1, piano(62, .4, 4), .9)
    for i, note in enumerate([69, 74, 78]):
        add(front, clear + .35 + .22 * i, piano(note, .3), .8, .4 + .1 * i)
    add(bed, clear, swell([38, 57, 62, 66], old - clear + 2, 11), 1.2)
    add(bed, old, swell([35, 54, 59, 62, 66], m.end("fish") - old + 1.4, 12), 1.3)
    # One pupil inside the other: four dives, the harmony climbing with each, up to today.
    start, today = m.end("fish") + .12, m.end("fish") + 8.35
    dives = [start, start + 2.43, start + 4.63, start + 6.78]
    chords = [[31, 50, 55, 59, 62, 67], [33, 52, 57, 61, 64, 69], [35, 54, 59, 62, 66, 71], [31, 55, 59, 62, 67, 74]]
    for i, (at, chord) in enumerate(zip(dives, chords)):
        upto = dives[i + 1] if i < 3 else today
        add(front, at, swell(chord, upto - at + 2.2, 13 + i), 1.7 + .25 * i)
        add(front, at + .2, draught(1.35), .8)
        add(front, at + 1.55, low(chord[0] - 5 if chord[0] > 33 else chord[0], 2.2), 1.2)
        for j, note in enumerate(chord[2:] + [chord[-1] + 5, chord[-1] + 12]):
            add(front, at + .25 * j + .1, piano(note + 12 * (j % 2), .32 + .03 * i), .95, .25 + .09 * j)
    add(front, today - .05, swell([26, 38, 50, 57, 62, 66, 69, 74], m("last") - today + 2.6, 20), 2.3)
    add(front, today, piano(38, .6, 6), 1.2)
    for i, note in enumerate([62, 66, 69, 74, 78, 81]):
        add(front, today + .06 * i, piano(note, .42), .9, .25 + .1 * i)
    # She shuts her eyes. The sun comes up on her face, and she looks at us.
    shut, dark = m("last", "能闭上眼", "close its eyes"), m.end("last") + .1
    add(front, m("last"), swell([57, 62, 69], m("series") - m("last"), 21, 2.), .75)
    add(front, shut + .5, piano(50, .22, 4), .6)
    wake = dark + .35
    add(front, wake, swell([38, 57, 62, 66, 69, 74], m("series") - wake + 1.6, 22), 1.9)
    for i, note in enumerate([50, 57, 62, 66, 69, 74, 78]):
        add(front, wake + .12 + .12 * i, piano(note, .4), .95, .25 + .08 * i)
    # Once more into her eye, and out into the first sea.
    into = m("series") - .4
    add(front, into, draught(1.5), .35)
    add(front, into + 1.4, low(26, 3), .3)
    for i, note in enumerate([74, 81, 78, 86, 81]):
        add(front, into + 1.6 + .17 * i, bell(note, 1.6), .2, .3 + .1 * i)
    closing(into + 1.9, 0, front)


def closing(at: float, key: int, front: np.ndarray) -> None:
    """The films' theme in one breath over the sheet of episodes, then only its echo."""
    add(front, at - .3, swell([26 + key, 38 + key, 57 + key, 62 + key, 66 + key], 3.1, 30, 2.3), 1.3)
    for when, note in [(.1, 69), (.42, 74), (.74, 76), (1.15, 74)]:
        add(front, at + when, piano(note + key - 12, .42, 2.4), 1.)
        add(front, at + when, piano(note + key, .16, 2), .6)


def low_pass(x: np.ndarray, top: float) -> np.ndarray:
    return sosfilt(butter(2, top, "lowpass", fs=RATE, output="sos"), x)


def hush_breaths(voice: np.ndarray) -> np.ndarray:
    """Her own breaths between lines, heard close to the microphone, stepped back by about two thirds."""
    step = RATE // 100
    frames = lambda x: np.sqrt(np.mean(x[:len(x) // step * step].reshape(-1, step) ** 2, 1) + 1e-12)
    # A breath has air but no throat: hardly anything where vowels hum.
    hum, whole = frames(low_pass(low_pass(voice, 500), 500)), frames(voice)
    speech = np.percentile(whole, 90)
    airy = (hum < .02 * speech) & (whole < .12 * speech)
    edge = np.flatnonzero(np.diff(np.r_[0, airy, 0]))
    gain = np.ones(len(whole))
    for a, b in zip(edge[::2], edge[1::2]):
        if b - a > 14:
            gain[a + 3:b - 3] = .35
    gain = np.convolve(np.pad(gain, 4, "edge"), np.ones(9) / 9, "valid")
    return voice * np.interp(np.arange(len(voice)), np.arange(len(gain)) * step + step / 2, gain)


def mix(folder: Path) -> None:
    timeline = json.loads((folder / "timeline.json").read_text())
    voice, _ = sf.read(folder / "voice.wav")
    voice = sosfilt(butter(2, 75, "highpass", fs=RATE, output="sos"), voice)
    voice = hush_breaths(voice)
    bed, front = np.zeros((len(voice), 2)), np.zeros((len(voice), 2))
    recorded = folder / "breath.wav"
    air = sf.read(recorded)[0] if recorded.exists() else breath()
    {"edges": edges, "lights": lights, "eyes": eyes}[timeline["film"]](Clock(timeline), bed, front, air)
    bed = bed * .6 + hall(bed) * .8
    front = echo(front, .75, .14)
    front = front * .75 + hall(front) * .55
    loud = lambda x: np.sqrt(np.mean(x[np.abs(x) > .01 * np.abs(x).max()] ** 2))
    speech, here = loud(voice), follow(voice)[:, None]
    bed *= speech / loud(bed) * 10 ** (-17 / 20) * (1 - .45 * here)
    front *= speech / loud(front) * 10 ** (-7 / 20) * (1 - .62 * here)
    out = np.stack([voice, voice], 1) + bed + front
    fade = int(.9 * RATE)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    sf.write(folder / "mix.wav", out / max(1, np.abs(out).max() * 1.05), RATE, subtype="PCM_24")


if __name__ == "__main__":
    mix(Path(sys.argv[1]))
