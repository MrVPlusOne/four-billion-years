"""Lay an episode's lines on one clock: write the film's timeline and its voice track.

The script is a list of cues in viewing order. A line is trimmed to its speech,
its long pauses are shortened, and the next cue starts after a breath. A
question adds silence to think in. Everything else (pictures, captions,
chapters, music) reads the timeline this writes.

    python film/build.py replicators zh <recordings> <builds>
"""
import json
import os
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

from pause_alignment import align, clauses, silences, weight

RATE = 48000


@dataclass
class Pace:
    """How tightly the recordings are cut."""
    breath: float = .62
    """Silence between one line and the next, in seconds."""
    pause: float = .62
    """The longest silence kept inside a line."""
    tempo: float = 1.
    """Playback speed of the voice, pitch kept."""
    think: float = 4.
    """Seconds a question stays open."""
    answer: float = 1.6
    """Seconds the lit answer is seen before the voice explains it."""


def prepare(wav: Path, text: str, en: bool, pace: Pace, ffmpeg: str) -> tuple[np.ndarray, list[tuple[int, float]]]:
    """One line's trimmed speech at 48 kHz, with (character offset, second) knots."""
    total, quiet = silences(wav)
    first = quiet[0][1] if quiet and quiet[0][0] < .05 else 0.
    last = quiet[-1][0] if quiet and quiet[-1][1] > total - .05 else total
    # Keep a little air so that soft consonants survive the cut.
    begin, stop = max(0., first - .06), min(total, last + .12)
    cuts = [(a + pace.pause / 2, b - pace.pause / 2) for a, b in quiet if a >= first and b <= last and b - a > pace.pause]

    def clock(t: float) -> float:
        """Seconds into the edited line for a second of the original take."""
        lost = sum(min(b, max(a, t)) - a for a, b in cuts)
        return (min(stop, max(begin, t)) - begin - lost) / pace.tempo

    data, rate = sf.read(wav)
    keep, at = [], begin
    for a, b in [*cuts, (stop, stop)]:
        keep.append(data[int(at * rate):int(a * rate)].copy())
        at = b
    fade = int(.008 * rate)
    ramp = np.linspace(0, 1, fade)
    for part in keep:
        part[:fade] *= ramp
        part[-fade:] *= ramp[::-1]
    speech = np.concatenate(keep)
    chain = f"rubberband=tempo={pace.tempo}:formant=preserved:pitchq=quality," if pace.tempo != 1 else ""
    done = subprocess.run([ffmpeg, "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
                           "-af", f"{chain}aresample={RATE}:resampler=soxr", "-f", "f32le", "-"],
                          input=speech.astype("<f4").tobytes(), capture_output=True, check=True)
    out = np.frombuffer(done.stdout, "<f4")
    knots = [(k, clock(t)) for a, b, t0, t1 in align(wav, text, en) for k, t in ((a, t0), (b, t1))]
    return out, knots


BANDS = np.geomspace(110, 9000, 14)


def tone(x: np.ndarray) -> np.ndarray:
    """A line's level in each band of the voice, in decibels."""
    power = np.abs(np.fft.rfft(x)) ** 2 / len(x)
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    edges = np.geomspace(90, 11000, len(BANDS) + 1)
    return np.array([10 * np.log10(power[(f >= a) & (f < b)].mean() + 1e-12) for a, b in zip(edges, edges[1:])])


def pitch(x: np.ndarray) -> float:
    """The middle of a voice's pitch, in semitones."""
    n = RATE // 20
    frames = x[:len(x) // n * n].reshape(-1, n)
    loud = np.sqrt((frames ** 2).mean(1))
    frames = frames[loud > np.percentile(loud, 45)] * np.hanning(n)
    match = np.fft.irfft(np.abs(np.fft.rfft(frames, 2 * n)) ** 2)[:, RATE // 420:RATE // 130]
    return float(np.median(12 * np.log2(RATE / (match.argmax(1) + RATE // 420))))


def one_room(lines: list[np.ndarray], takes: list[str], ffmpeg: str) -> list[np.ndarray]:
    """Bring the takes together in pitch, brightness and level, so that the voice never seems to change.

    Lines cut from one take get the same tone. Their pitch is only drawn half way to the take's own,
    since much of what differs inside a take is how the line was meant.
    """
    names = sorted(set(takes))
    if len(names) < 2:
        return lines
    whole = {k: np.concatenate([x for x, t in zip(lines, takes) if t == k]) for k in names}
    pitches = {k: pitch(x) for k, x in whole.items()}
    tones = {k: tone(x) for k, x in whole.items()}
    middle, norm = np.median(list(pitches.values())), np.median(list(tones.values()), axis=0)
    out = []
    for x, k in zip(lines, takes):
        shift = np.clip(.85 * (middle - pitches[k]) + .5 * (pitches[k] - pitch(x)), -1.6, 1.6)
        if abs(shift) > .08:
            done = subprocess.run([ffmpeg, "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                                   "-af", f"rubberband=pitch={2 ** (shift / 12)}:formant=preserved:pitchq=quality", "-f", "f32le", "-"],
                                  input=x.astype("<f4").tobytes(), capture_output=True, check=True)
            x = np.frombuffer(done.stdout, "<f4")[:len(x)]
        level = float(np.mean(norm[2:9] - tones[k][2:9]))
        shape = np.clip(.8 * (norm - tones[k] - level), -5, 5)
        f = np.fft.rfftfreq(len(x), 1 / RATE)
        gain = np.interp(np.log(np.maximum(f, 1)), np.log(BANDS), shape) + level
        out.append(np.fft.irfft(np.fft.rfft(x) * 10 ** (gain / 20), len(x)).astype(np.float32))
    print("  takes brought together:", ", ".join(f"{middle - pitches[k]:+.1f}" for k in names), "semitones")
    return out


def common(said: str, script: str) -> tuple[int, int] | None:
    """Where the script has whole sentences in its middle that were never recorded: from, to."""
    a = next((i for i, (x, y) in enumerate(zip(said, script)) if x != y), len(said))
    b = next((i for i, (x, y) in enumerate(zip(said[::-1], script[::-1])) if x != y), len(said))
    a = said.rfind(". ", 0, a + 2) + 2
    if a < 2:
        return None
    return (a, a + len(script) - len(said)) if a and a + b >= len(said) and len(script) > len(said) else None


def leave_room(speech, knots, a: int, b: int, script: str, en: bool):
    """Open a silence where unrecorded sentences belong, long enough to read them on screen."""
    # The breath before them belongs to the silence: `last` ends the sentence in front.
    last = max(k for k, t in knots if k <= a)
    before = min(t for k, t in knots if k == last)
    seconds = weight(script[a:b], en) * (.176 if en else .2) + 1.2
    cut = int((before + .12) * RATE)
    speech = np.concatenate([speech[:cut], np.zeros(int(seconds * RATE), np.float32), speech[cut:]])
    after = [(k + b - a, t + seconds) for k, t in knots if t > before + 1e-6]
    return speech, [(k, t) for k, t in knots if t <= before + 1e-6] + [(a, before + .5), (b, before + seconds - .3)] + after, (before + .4, before + seconds - .1, script[a:b].strip())


def rest(speech, knots, at: int, seconds: float):
    """Stay silent for a moment longer after the sentence that ends at character `at`."""
    i = next((i for i, ((k, _), (n, _)) in enumerate(zip(knots, knots[1:])) if k >= at - 1 and knots[i + 1][1] > knots[i][1]), None)
    if i is None:  # The line ends here.
        return np.concatenate([speech, np.zeros(int(seconds * RATE), np.float32)]), knots
    middle = (knots[i][1] + knots[i + 1][1]) / 2
    cut = int(middle * RATE)
    speech = np.concatenate([speech[:cut], np.zeros(int(seconds * RATE), np.float32), speech[cut:]])
    return speech, [(k, t + seconds * (t > middle)) for k, t in knots]


def still(x: np.ndarray) -> np.ndarray:
    """Take out ticks of the tongue: a few milliseconds of high noise with quiet on both sides."""
    hop, near = RATE // 500, 30
    high = sosfilt(butter(4, 2500, "high", fs=RATE, output="sos"), x)
    count = len(x) // hop
    level, tick = (np.sqrt((y[:count * hop].reshape(-1, hop) ** 2).mean(1)) for y in (x, high))
    gain = np.ones(len(x))
    fade = .5 + .5 * np.cos(np.pi * np.linspace(-1, 1, 24 * hop))
    for i in range(near, count - near):
        beside = np.r_[tick[i - near:i - 4], tick[i + 5:i + near]]
        around = np.r_[level[i - near:i - 6], level[i + 7:i + near]]
        if tick[i] > .0007 and tick[i] > 5 * np.percentile(beside, 90) and np.percentile(around, 90) < .006:
            a = i * hop - 12 * hop
            gain[max(0, a):a + 24 * hop] = np.minimum(gain[max(0, a):a + 24 * hop], 1 - .97 * fade[max(0, -a):][:len(gain) - max(0, a)])
    return (x * gain).astype(np.float32)


def hush_breaths(x: np.ndarray) -> np.ndarray:
    """Turn down breaths drawn between phrases, and clicks of the mouth.

    A breath is noise without pitch, quieter than speech, next to a silence. A
    click is over in 40 ms, with a tenth of a second of silence on both sides.
    """
    n = RATE // 100
    frames = x[:len(x) // n * n].reshape(-1, n)
    level = 20 * np.log10(np.sqrt((frames ** 2).mean(1)) + 1e-7)
    speech = np.percentile(level, 75)
    wide = np.lib.stride_tricks.sliding_window_view(np.pad(x, (n, 2 * n)), 4 * n)[::n][:len(level)]
    wide = wide - wide.mean(1, keepdims=True)
    match = np.fft.irfft(np.abs(np.fft.rfft(wide, 8 * n)) ** 2)
    voiced = match[:, RATE // 420:RATE // 130].max(1) / (match[:, 0] + 1e-12) > .42
    silent = level < speech - 38
    breath = ~voiced & ~silent & (level < speech - 13)
    gain = np.ones(len(level))
    i = 0
    while i < len(level):
        if not breath[i]:
            i += 1
            continue
        j = i
        while j < len(level) and (breath[j] or silent[j] and j + 1 < len(level) and breath[j + 1]):
            j += 1
        if j - i >= 13 and (silent[max(0, i - 5):i].any() or silent[j:j + 5].any()):
            gain[i:j] = .13
        i = j
    edges = np.flatnonzero(np.diff(np.r_[1, silent, 1]))
    for i, j in edges.reshape(-1, 2):
        if j - i <= 4 and i >= 10 and silent[i - 10:i].all() and silent[j:j + 10].all() and j + 10 <= len(level):
            gain[max(0, i - 1):j + 1] = .03
    smooth = np.convolve(np.pad(gain, 2, mode="edge"), np.ones(5) / 5, "valid")
    return hush_clicks((x * np.interp(np.arange(len(x)), np.arange(len(level)) * n + n / 2, smooth)).astype(np.float32))


def hush_clicks(x: np.ndarray) -> np.ndarray:
    """Turn down the short ticks of lips and tongue that lie alone in a pause.

    They are heard above 2 kHz, where the pause around them is quiet: at most
    50 ms, much softer than speech as a whole, with little for 70 ms before and
    after. A consonant has its vowel there.
    """
    n = RATE // 200
    sharp = np.diff(x, 2, prepend=[0, 0])
    level, loud = (20 * np.log10(np.sqrt((s[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-7) for s in (sharp, x))
    quiet, soft = level < np.percentile(level, 80) - 30, np.percentile(loud, 75) - 12
    gain = np.ones(len(level))
    for i, j in np.flatnonzero(np.diff(np.r_[1, quiet, 1])).reshape(-1, 2):
        before, after = quiet[max(0, i - 14):i], quiet[j:j + 14]
        alone = len(before) and len(after) and (min(before.mean(), after.mean()) > .6 or before.mean() > .9 and after[:6].all())
        if alone and j - i <= 10 and loud[i:j].max() < soft:
            gain[max(0, i - 1):j + 1] = .05
    # A single tick in the soft start of a breath stands out from both its sides.
    for i in range(12, len(level) - 12):
        beside = max(level[i - 2], level[i - 1] - 6, level[i + 2], level[i + 1] - 6)
        if level[i] > beside + 12 and max(loud[i - 10:i].max(), loud[i + 1:i + 11].max()) < soft - 16 and loud[i] < soft:
            gain[i - 1:i + 2] = .1
    smooth = np.convolve(np.pad(gain, 1, mode="edge"), np.ones(3) / 3, "valid")
    return (x * np.interp(np.arange(len(x)), np.arange(len(level)) * n + n / 2, smooth)).astype(np.float32)


def estimate(text: str, en: bool) -> tuple[np.ndarray, list[tuple[int, float]]]:
    """Silence as long as the line will probably take, so that pictures can be made before it is recorded."""
    knots, now = [], .06
    for a, b in clauses(text, en):
        knots.append((a, now))
        now += weight(text[a:b], en) * (.176 if en else .2)
        knots.append((b, now))
        now += .4 if text[:b].rstrip()[-1] in ".?!。？！" else .18
    return np.zeros(int(now * RATE), np.float32), knots


def moment(text: str, knots, *phrase: str) -> float:
    """The second a line reaches a phrase, given in both languages."""
    offset = next((text.index(x) for x in phrase if x in text), text.rfind(". ") + 2)
    (a, ta), (b, tb) = next(p for p in zip(knots, knots[1:]) if p[0][0] <= offset < p[1][0])
    return ta + (tb - ta) * (offset - a) / (b - a)


def build(script: Path, lang: str, wavs: Path, out: Path, episode: int, pace: Pace, ffmpeg: str) -> dict:
    """Write timeline.json and voice.wav for a film's script.

    A cue in the script has an `id`, its line as `zh` and `en`, and perhaps a
    `kind`: a "question" also has the phrase that brings in its choices as
    `asked` and its short form as `ask`, and a "card" is silent for `seconds`.
    `after` is the silence that follows a line, instead of a breath, and `rest`
    lists sentences inside it, in both languages, that a longer silence follows. `act`
    marks the first line of a new part and `score` a line with music under it.
    `theme` plays the film's melody in the silence after a line, and `wind` names
    the phrases between which a storm is heard, each with seconds to add. `sounds`
    are recordings beside the lines, each by its name, the phrase it goes with (none: the
    end of the line) and seconds to add.
    """
    en = lang == "en"
    out.mkdir(parents=True, exist_ok=True)
    # Which take each line was cut from, and lines still recorded in an earlier wording.
    source, earlier = (json.loads(f.read_text()) if (f := wavs / name).exists() else {} for name in ("takes.json", "spoken.json"))
    cues, track, sounds, missing, now = [], [], [], [], 0.
    for spec in json.loads(script.read_text()):
        kind = spec.get("kind", "line")
        cue = {"id": spec["id"], "kind": kind, "start": round(now, 4)} | {k: spec[k] for k in ("act", "score", "hush", "theme") if k in spec}
        if "chapter" in spec:
            cue["chapter"] = spec["chapter"][en]
        if kind == "card":
            now += spec["seconds"]
        else:
            text, wav = earlier.get(spec["id"], spec[lang]), wavs / f"{spec['id']}.wav"
            if wav.exists():
                speech, knots = prepare(wav, text, en, pace, ffmpeg)
            else:
                missing.append(spec["id"])
                speech, knots = estimate(text, en)
            unspoken = None
            if text != spec[lang] and (join := common(text, spec[lang])):
                speech, knots, unspoken = leave_room(speech, knots, *join, spec[lang], en)
                text = spec[lang]
            for *words, seconds in spec.get("rest", []):
                if words[en] in text:
                    speech, knots = rest(speech, knots, text.index(words[en]) + len(words[en]), seconds)
            t0 = now + spec.get("before", 0.)
            track.append((t0, speech))
            now = t0 + len(speech) / RATE
            cue |= {"voice": [round(t0, 4), round(now, 4)], "text": text,
                    "spoken": [[k, round(t0 + t, 3)] for k, t in knots]}
            for name, zh, english, later in spec.get("sounds", []):
                sounds.append(((moment(text, cue["spoken"], zh, english) if zh else now) + later, wavs / f"{name}.wav"))
            if "steps" in spec:
                cue["steps"] = [round(moment(text, cue["spoken"], zh, english) + later, 3) for zh, english, later in spec["steps"]]
            if "wind" in spec:
                cue["wind"] = [round(moment(text, cue["spoken"], zh, english) + later, 3) for zh, english, later in spec["wind"]]
            if unspoken:
                cue["unspoken"] = [round(t0 + unspoken[0], 3), round(t0 + unspoken[1], 3), unspoken[2]]
            if text != spec[lang]:
                cue["script"] = spec[lang]
            if kind == "question":
                think = spec.get("think", pace.think)
                cue |= {"asked": round(moment(text, cue["spoken"], *spec["asked"]), 3), "ask": spec["ask"][en],
                        "think": [round(now + .2, 4), round(now + .2 + think, 4)]}
                cue |= {k: spec[k] for k in ("bet", "answer") if k in spec}
                if "options" in spec:
                    cue["options"] = [o[en] for o in spec["options"]]
                now += .2 + think + pace.answer
            else:
                now += spec.get("after", pace.breath)
        cue["end"] = round(now, 4)
        cues.append(cue)
    said = [i for i, (_, speech) in enumerate(track) if np.abs(speech).max() > 0]
    spoken = [c["id"] for c in cues if "voice" in c]
    for i, speech in zip(said, one_room([track[i][1] for i in said], [source.get(spoken[i], "") for i in said], ffmpeg)):
        track[i] = (track[i][0], speech)
    for i in said:
        track[i] = (track[i][0], still(hush_breaths(track[i][1])))
    voice = np.zeros(int(now * RATE) + 1, np.float32)
    for at, speech in track:
        i = int(at * RATE)
        voice[i:i + len(speech)] += speech[:len(voice) - i]
    for at, wav in sounds:
        sound, rate = sf.read(wav, dtype="float32")
        sound = still(resample_poly(sound, RATE, rate))
        i = int(at * RATE)
        voice[i:i + len(sound)] += sound[:len(voice) - i]
    sf.write(out / "voice.wav", voice, RATE, subtype="PCM_24")
    timeline = {"film": script.parent.name, "episode": episode, "lang": lang, "seconds": round(now, 4), "cues": cues}
    (out / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))
    print(f"{out.name}: {now / 60:.1f} minutes, {len(cues)} cues" + (f", {len(missing)} still to record" if missing else ""))
    return timeline


if __name__ == "__main__":
    EPISODES = {name: i + 1 for i, name in enumerate(
        ("replicators", "soup", "battery", "letters", "origami", "switches", "symbiosis", "shuffle", "development",
         "dimensions", "learning", "traitors", "tools", "duet"))} | {"shorts/edges": 2, "shorts/lights": 3, "shorts/eyes": 1}
    name, lang, recordings, builds = sys.argv[1:]
    build(Path(__file__).parents[1] / f"src/film/{name}/script.json", lang, Path(recordings) / f"{name}-{lang}",
          Path(builds) / f"{name}-{lang}", EPISODES[name],
          Pace(pause=.85 if lang == "en" else .7) if name.startswith("shorts/") else Pace(), os.environ.get("FFMPEG", "ffmpeg"))
