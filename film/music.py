"""Score a film: a theme for the title and the end, a few bars to open each part, music under the
great pictures, and a pulse for each question. Reasoning is left alone with the voice.

Everything is synthesized here from sine waves and noise, so the films can be
published anywhere. The score follows the film's own clock (timeline.json):
it plays under the lines marked `score` and around those marked `act`, and a
bell marks each answer. The voice always wins: the music sinks under it.

    python film/music.py <build directory>      reads timeline.json and voice.wav, writes mix.wav
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

RATE = 48000
KEY = dict(enumerate([0, -2, 3, 1, -3, 2, -1, 4, -4, 0, 3, -2, 1, 0], 1))
"""Each episode has the same music in its own key, in semitones."""
CHORDS = [[38, 57, 61, 64, 66], [35, 57, 62, 64, 66], [31, 55, 59, 62, 66], [33, 57, 59, 64, 69],
          [38, 54, 57, 62, 64], [40, 55, 59, 62, 66], [31, 57, 59, 62, 64], [33, 55, 61, 64, 66]]
"""Bass, then the notes above it, in D: slow and unresolved, so that it can go on under a voice."""
THEME = [(0., 69), (.75, 74), (1.5, 76), (2.25, 81), (3.4, 78)]
BAR = 7.2


def hz(note: float) -> float:
    return 440 * 2 ** ((note - 69) / 12)


def piano(note: float, force: float, seconds: float = 5.) -> np.ndarray:
    """A felt-damped piano string: stretched partials that die away faster the higher they are."""
    t = np.arange(int(seconds * RATE)) / RATE
    f, out = hz(note), np.zeros_like(t)
    for n in range(1, 11):
        partial = n * f * np.sqrt(1 + .0004 * n * n)
        if partial > 9000:
            break
        strength = np.exp(-(n - 1) * (.95 - .45 * force)) / n ** .35
        decay = (.55 + .22 * n) * (f / 330) ** .45
        out += strength * np.exp(-decay * t) * (np.sin(2 * np.pi * partial * t) + .5 * np.sin(2 * np.pi * partial * 1.0009 * t + n))
    # The wooden body of the instrument, and the felt landing on the string.
    out += .3 * np.exp(-3.2 * t) * np.sin(2 * np.pi * f / 2 * t)
    felt = np.random.default_rng(int(note * 7)).standard_normal(len(t)) * np.exp(-t * 130)
    out += .5 * lfilter([.12, -.12], [1, -1.7, .75], felt)
    return out * force * np.minimum(1, t / .006) * np.minimum(1, (seconds - t) / .4) * .3


def strings(notes: list[float], seconds: float, rng: np.random.Generator, away: float = 3.) -> np.ndarray:
    """A soft chord that swells in, and out over `away` seconds: several slightly mistuned players on every note, in stereo."""
    t = np.arange(int(seconds * RATE)) / RATE
    out = np.zeros((len(t), 2))
    for note in notes:
        for _ in range(4):
            f = hz(note + rng.normal(0, .045))
            pan, drift = rng.uniform(.15, .85), .5 + .5 * np.sin(2 * np.pi * rng.uniform(.05, .16) * t + rng.uniform(0, 7))
            voice = sum(np.sin(2 * np.pi * n * f * t + rng.uniform(0, 7)) / n ** 2.1 for n in range(1, 6))
            voice *= .45 + .55 * drift
            out[:, 0] += voice * (1 - pan)
            out[:, 1] += voice * pan
    swell = np.minimum(1, t / 2.6) * np.minimum(1, (seconds - t) / away)
    return out * (swell ** 1.5)[:, None] * .02


def low(note: float, seconds: float) -> np.ndarray:
    """A bowed bass that arrives slowly and holds the floor."""
    t = np.arange(int(seconds * RATE)) / RATE
    f = hz(note)
    tone = sum(np.sin(2 * np.pi * n * f * t + .3 * np.sin(2 * np.pi * 4.7 * t)) * a for n, a in [(1, 1), (2, .5), (3, .22), (4, .09)])
    return tone * np.minimum(1, t / .5) * np.minimum(1, (seconds - t) / 1.6) * .1


def echo(track: np.ndarray, beat: float, gain: float = .22) -> np.ndarray:
    """Two soft repeats that cross from side to side."""
    out = track.copy()
    for k in (1, 2):
        d = int(k * beat * RATE)
        dull = lfilter([.2], [1, -.8], track[:-d], axis=0)
        out[d:] += gain ** k * dull[:, ::-1 if k % 2 else 1]
    return out


def bell(note: float, seconds: float = 3.) -> np.ndarray:
    t = np.arange(int(seconds * RATE)) / RATE
    return sum(a * np.exp(-d * t) * np.sin(2 * np.pi * hz(note) * r * t) for r, a, d in [(1, 1, 1.6), (2, .3, 2.6), (3.9, .1, 7)]) * np.minimum(1, t / .012) * .2


def hall(x: np.ndarray, seconds: float = 3.2) -> np.ndarray:
    """A large, dark room."""
    rng = np.random.default_rng(8)
    t = np.arange(int(seconds * RATE)) / RATE
    wet = np.zeros_like(x)
    for side in range(2):
        noise = rng.standard_normal(len(t)) * np.exp(-6.2 * t / seconds)
        noise = lfilter([.22], [1, -.78], noise)
        noise[:int(.018 * RATE)] = 0
        wet[:, side] = fftconvolve(x[:, side], noise / np.sqrt((noise ** 2).sum()))[:len(x)]
    return wet


def wind(seconds: float) -> np.ndarray:
    """Wind over open snow: dull noise whose colour and strength wander in slow gusts, in stereo."""
    rng, n = np.random.default_rng(66), int(seconds * RATE)
    t, out = np.arange(n) / RATE, np.zeros((n, 2))
    for side in range(2):
        noise = rng.standard_normal(n)
        deep = lfilter([.02], [1, -.98], noise)
        whistle = lfilter([1, 0, -1], [1, -2 * .9985 * np.cos(2 * np.pi * 520 / RATE), .9985 ** 2], noise) * .008
        gust = .62 + .25 * np.sin(2 * np.pi * .13 * t + side) + .13 * np.sin(2 * np.pi * .31 * t + 2 * side)
        out[:, side] = 1.5 * deep * gust + whistle * gust ** 3
    return out * (np.minimum(1, t / 2) * np.minimum(1, (seconds - t) / 4))[:, None]


def footfall(rng: np.random.Generator) -> np.ndarray:
    """A heavy, soft foot coming down in deep snow: a low thud, then the snow giving way."""
    n = int(.9 * RATE)
    t = np.arange(n) / RATE
    thud = np.sin(2 * np.pi * (46 * t + 1.1 * (1 - np.exp(-t / .03)))) * np.exp(-t / .11) * np.minimum(1, t / .012)
    # No two are alike: how dull the snow is, how slowly it gives way, and how long it settles.
    dull, give, settle = rng.uniform(.86, .95), rng.uniform(.09, .2), rng.uniform(.1, .24)
    grit = lfilter([1 - dull], [1, -dull], rng.standard_normal(n)) * np.repeat(rng.uniform(.25, 1, n // 400 + 1), 400)[:n]
    return rng.uniform(.4, .7) * thud + 1.1 * grit * np.minimum(1, t / give) * np.exp(-np.maximum(0, t - give) / settle) * np.minimum(1, (n / RATE - t) / .1)


def add(track: np.ndarray, at: float, sound: np.ndarray, gain: float = 1., pan: float = .5) -> None:
    i = int(at * RATE)
    if i >= len(track) or i < 0:
        return
    if sound.ndim == 1:
        sound = np.stack([sound * (1 - pan), sound * pan], 1) * 1.4
    n = min(len(sound), len(track) - i)
    track[i:i + n] += gain * sound[:n]


def follow(voice: np.ndarray) -> np.ndarray:
    """How present the voice is, 0 to 1, quick to notice it and slow to let go."""
    hop = RATE // 100
    level = np.sqrt(np.mean(voice[:len(voice) // hop * hop].reshape(-1, hop) ** 2, 1))
    on = np.clip(level / .02, 0, 1)
    # Hear it coming, so that the music is already out of the way.
    on = np.r_[on[18:], np.zeros(18)]
    out, now = np.zeros_like(on), 0.
    for i, x in enumerate(on):
        now += (x - now) * (.09 if x > now else .011)
        out[i] = now
    return np.interp(np.arange(len(voice)), np.arange(len(out)) * hop, out)


def water(seconds: float, low_edge: float, high_edge: float, seed: int) -> np.ndarray:
    """Noise between two pitches, uneven like something wet."""
    n = int(seconds * RATE)
    rng = np.random.default_rng(seed)
    x = sosfilt(butter(2, [low_edge, high_edge], "bandpass", fs=RATE, output="sos"), rng.standard_normal(n))
    lumps = np.interp(np.arange(n), np.linspace(0, n, max(3, int(seconds * 38))), rng.uniform(.25, 1, max(3, int(seconds * 38))))
    return x / np.abs(x).max() * lumps


def shaken_jar(cue: dict, front: np.ndarray) -> None:
    """The one line that is heard as well as told: a jar is shaken, and a wall closes in it."""
    when = lambda phrase: float(np.interp(cue["text"].index(phrase), *zip(*cue["spoken"])))
    shake, wall = when(*[p for p in ("摇一摇", "Shake it") if p in cue["text"]]), when(*[p for p in ("一堵墙", "A wall") if p in cue["text"]])
    # Each turn of the wrist throws the water at the glass; what is left gurgles.
    for i, (at, force) in enumerate(STROKES):
        n = int(.34 * RATE)
        k = np.arange(n) / RATE
        slap = water(.34, 260, 1500, 20 + i) * np.minimum(1, k / .03) * np.exp(-k * 13) + .45 * water(.34, 1800, 6500, 40 + i) * np.minimum(1, k / .05) * np.exp(-k * 17)
        add(front, shake + at, slap, .5 * force, .4 + .2 * (i % 2))
        t = np.arange(int(.13 * RATE)) / RATE
        glug = np.sin(2 * np.pi * np.cumsum((250 + 60 * (i % 3)) * (1 + 5 * t)) / RATE) * np.minimum(1, t / .008) * np.exp(-t * 26)
        add(front, shake + at + .12, glug, .2 * force, .55)
    # Under water: the top goes, one low breath.
    dive = shake + STROKES[-1][0] + .1
    k = np.linspace(0, 1, int(1.5 * RATE))
    add(front, dive, water(1.5, 70, 420, 61) * np.sin(np.pi * k) ** 1.5, .55)
    for i in range(9):
        t = np.arange(int(.07 * RATE)) / RATE
        blip = np.sin(2 * np.pi * np.cumsum(520 * 2 ** (i * 5 % 7 / 7) * (1 + 6 * t)) / RATE) * np.minimum(1, t / .004) * np.exp(-t * 55)
        add(front, dive + .25 + .14 * i, blip, .07, .2 + .6 * (i * 3 % 5) / 4)
    # Notes gather one by one and the last of them shuts the ring.
    shut = wall - .62
    for i, note in enumerate([50, 57, 62, 64, 69, 74, 76]):
        add(front, shut - 2.2 * (1 - i / 7) ** .8, piano(note, .16 + .03 * i), .8, .3 + .06 * i)
    add(front, shut, low(38, 3.5), .9)
    for i, note in enumerate([62, 69, 74, 81]):
        add(front, shut + .03 * i, piano(note, .42, 6), .9, .35 + .1 * i)
        add(front, shut + .1 + .09 * i, bell(note + 12), .22, .7 - .13 * i)


STROKES = [(.23, .6), (.54, .9), (.8, 1), (1.11, .85), (1.4, .5), (1.7, .25)]
"""Turns of the wrist after the word, in seconds, and how hard."""


def score(timeline: dict, seconds: float) -> tuple[np.ndarray, np.ndarray]:
    """The bed, which sinks under the voice, and the featured moments, which play in silences."""
    rng = np.random.default_rng(31 + timeline["episode"])
    key, n = KEY[timeline["episode"]], int(seconds * RATE) + 1
    bed, front = np.zeros((n, 2)), np.zeros((n, 2))
    cues = timeline["cues"]
    cards = [(c["start"], c["end"]) for c in cues if c["kind"] == "card"]
    thinking = [c["think"] for c in cues if "think" in c]
    scored = [(c["start"] - 1, c["end"]) for c in cues if c.get("score")] + [(c["start"] - 2.2, c["start"] + 5) for c in cues if c.get("act")]
    scored += [(c["unspoken"][0] - 2, c["unspoken"][1] + 1) for c in cues if c.get("unspoken")]
    busy = lambda t, spans, before=0., after=0.: any(a - before <= t < b + after for a, b in spans)

    t, i = .2, 0
    while t < seconds - 3:
        if busy(t, scored, BAR - 1.5, -2) and not busy(t, cards, 4, -1.5):
            chord = [x + key for x in CHORDS[i % len(CHORDS)]]
            # The last chord of a passage takes its time to go, so that the voice is not suddenly alone.
            last = not busy(t + BAR, scored, BAR - 1.5, -2)
            add(bed, t, strings(chord[1:] if i % 2 else chord, BAR + (8 if last else 3.4), rng, 8.5 if last else 3.))
            if last:
                add(bed, t + BAR, piano(chord[-1], .3, 6), .8)
            scale = [x + o for x in chord[1:] for o in (0, 12)] + [chord[0] + 12]
            for beat in sorted(rng.choice(8, rng.integers(2, 5), replace=False)):
                at = t + beat * BAR / 8 + rng.normal(0, .015)
                if not busy(at, thinking, .3, .8):
                    add(bed, at, piano(rng.choice(scale), rng.uniform(.22, .5)), .8, rng.uniform(.3, .7))
        t += BAR
        i += 1

    # Where the viewer is left alone to try something: hardly there, but the film has not stopped.
    for c in cues:
        if c.get("hush") and c["end"] - c["voice"][1] > 4:
            begin, length = c["voice"][1] - .6, c["end"] - c["voice"][1] + 2.4
            add(bed, begin, strings([x + key for x in (38, 57, 62, 69)], length, rng, 3.5), .55)

    for c in cues:
        for k, at in enumerate(c.get("steps", [])):
            add(front, at - .03, footfall(rng), rng.uniform(.1, .17) if k else .07, .46 + .08 * (k % 2))
        if "wind" in c:
            begin, end = c["wind"]
            add(front, begin - 1.4, wind(end - begin + 4.9), .08)
        if c.get("theme"):
            # The melody of the title, an octave lower and slower, alone.
            begin = c["voice"][1] + 1.6
            add(front, begin - 1.2, strings([26 + key, 38 + key, 57 + key, 62 + key, 66 + key], c["end"] - begin + 4, rng, 4.), 1.7)
            for at, note in THEME:
                add(front, begin + 1.25 * at, piano(note - 12 + key, .5, 6), .95, .5)
                add(front, begin + 1.25 * at + .02, piano(note + key, .24, 6), .6, .6)

    for start, end in thinking:
        # Two soft notes a second, climbing a little, then the answer opens the chord.
        beat = .5
        count = int((end - start) / beat + .01)
        for k in range(count):
            add(front, start + k * beat + rng.normal(0, .008), piano([57, 64, 62, 64][k % 4] + key, rng.uniform(.27, .34) + .015 * k, 1.4), .62, .4 + .2 * (k % 2))
        add(front, start - .2, low(33 + key, end - start + .9), .8)
        # Out of the waiting chord and home.
        for k, note in enumerate([66, 74]):
            add(front, end + .09 * k, bell(note + key), .3, .42 + .16 * k)
        add(front, end, piano(50 + key, .42, 4), .55)

    for j, (start, end) in enumerate(cards):
        last = j == len(cards) - 1
        lead = start - .5
        add(front, lead, strings([26 + key, 38 + key, 57 + key, 62 + key, 66 + key, 69 + key], min(end - start + 2.2, 7.5), rng), 2.3)
        add(front, lead + .2, low(26 + key, 5.5), 1.5)
        theme = np.zeros_like(front[:int(9 * RATE)])
        for at, note in THEME:
            # A short card has room for the theme's first breath only.
            if at > end - start:
                break
            at += .75 + rng.normal(0, .012)
            add(theme, at, piano(note + key, rng.uniform(.5, .66)), 1.05, .5)
            add(theme, at + .02, piano(note - 12 + key, .36), .7, .4)
        for at, note in [(.75, 50), (2.25, 57), (3.4, 62), (4.15, 66)]:
            if at > end - start:
                break
            add(theme, at + .75, piano(note + key, .34), .7, .6)
        add(front, start - .4, echo(theme, .75))
        if last:
            add(front, start + 6, low(31 + key, 4.4), 1.3)
            add(front, start + 10, low(26 + key, 5), 1.4)
            add(front, start + 6, strings([31 + key, 55 + key, 59 + key, 62 + key, 66 + key], 5.5, rng), 1.9)
            for at, note in [(6.2, 74), (6.95, 71), (7.7, 69), (8.6, 66)]:
                add(front, start + at, piano(note + key, .55), .9, .5)
            add(front, start + 10., strings([26 + key, 38 + key, 57 + key, 61 + key, 66 + key], 6., rng), 1.9)
            add(front, start + 10.1, piano(62 + key, .5), .8)
            add(front, start + 10.1, piano(50 + key, .5), .8)
    for cue in cues:
        if cue["id"] == "jar":
            shaken_jar(cue, front)
    return bed, front


def mix(folder: Path) -> None:
    timeline = json.loads((folder / "timeline.json").read_text())
    voice, rate = sf.read(folder / "voice.wav")
    assert rate == RATE
    # The recordings have no low rumble worth keeping, and it muddies the bed.
    voice = lfilter([1, -1], [1, -.9925], voice)
    bed, front = score(timeline, len(voice) / RATE)
    bed, front = bed[:len(voice)], front[:len(voice)]
    bed = echo(bed, BAR / 8 * 1.5, .16)
    bed = lfilter([.24], [1, -.76], bed, axis=0) * 1.5 + bed * .12
    bed = bed * .6 + hall(bed) * .75
    front = front * .7 + hall(front) * .6
    loud = lambda x: np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-3] ** 2)) if x.ndim > 1 else np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
    speech = loud(voice)
    bed *= speech / loud(bed) * 10 ** (-15.5 / 20)
    front *= speech / loud(front) * 10 ** (-9 / 20)
    bed *= (1 - .62 * follow(voice))[:, None]
    out = np.stack([voice, voice], 1) + bed + front
    fade = int(1.6 * RATE)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    sf.write(folder / "mix.wav", out / max(1, np.abs(out).max() * 1.05), RATE, subtype="PCM_24")


if __name__ == "__main__":
    mix(Path(sys.argv[1]))
