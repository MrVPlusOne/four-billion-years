"""Find when each clause of a spoken line starts and ends in its recording.

The clauses of the line (cut at every punctuation mark) are matched, in order,
to the silences in the take. A full stop nearly always has a pause and a comma
often has one, so the match looks for the assignment in which every stretch of
speech between two matched pauses lasts about as long as its syllables suggest.
Clauses without a pause of their own share their stretch by syllable count.
"""
import re
from pathlib import Path

import numpy as np
import soundfile as sf

Span = tuple[int, int, float, float]
"""A clause: character offsets of its start and end, seconds its speech starts and ends."""


def weight(words: str, en: bool) -> float:
    """Rough speaking time of some words, in syllables."""
    if not en:
        return len(re.sub(r"[，。？！、“” ]", "", words))
    return sum(max(1, len(re.findall("[aeiouy]+", w.lower().rstrip("e")))) + .28 for w in words.split())


def silences(wav: Path) -> tuple[float, list[tuple[float, float]]]:
    """The take's length and its quiet stretches of at least 90 ms."""
    data, rate = sf.read(wav)
    hop = int(rate / 100)
    power = np.max(np.abs(data[:len(data) // hop * hop].reshape(-1, hop)), axis=1)
    edges = np.diff(np.r_[0, (power < .011).astype(int), 0])
    runs: list[list[int]] = []
    for a, b in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
        # A click of a frame or two does not end a silence.
        if runs and a - runs[-1][1] <= 2:
            runs[-1][1] = b
        else:
            runs.append([a, b])
    return len(data) / rate, [(a / 100, b / 100) for a, b in runs if b - a >= 9]


def clauses(words: str, en: bool) -> list[tuple[int, int]]:
    """Character offsets of each clause, punctuation and the following space included."""
    cuts = [m.end() for m in re.finditer(r"[.?!,] " if en else r"[。！？，]", words)]
    cuts = [c for c in cuts if c < len(words)]
    return list(zip([0, *cuts], [*cuts, len(words)]))


def align(wav: Path, words: str, en: bool) -> list[Span]:
    """Match the clauses of `words` to the pauses of the take at `wav`."""
    total, quiet = silences(wav)
    start = quiet[0][1] if quiet and quiet[0][0] < .05 else 0.
    end = quiet[-1][0] if quiet and quiet[-1][1] > total - .05 else total
    gaps = [g for g in quiet if g[0] >= start and g[1] <= end]
    parts = clauses(words, en)
    n, m = len(parts), len(gaps)
    load = [weight(words[a:b], en) + .6 for a, b in parts]
    strong = [False] + [words[:a].rstrip()[-1] in ".?!。？！" for a, _ in parts[1:]]
    rate = (end - start - sum(b - a for a, b in gaps)) / sum(load)
    length = [b - a for a, b in gaps]
    # A boundary and the pause it is matched to; the ends of the line are fixed.
    after = lambda j: start if j < 0 else gaps[j][1]
    before = lambda j: end if j == m else gaps[j][0]
    best: dict[tuple[int, int], tuple[float, tuple[int, int] | None]] = {(0, -1): (0., None)}
    # A stretch normally spans a few clauses and pauses; a take with hardly any pauses needs more.
    reach = 7 if m >= n / 3 else n + m
    for i in range(1, n + 1):
        for j in ([m] if i == n else range(m)):
            options = []
            for i0 in range(max(0, i - reach), i):
                for j0 in range(max(-1, j - reach - 1), j):
                    if (i0, j0) not in best:
                        continue
                    said = before(j) - after(j0) - sum(length[j0 + 1:j])
                    expected = rate * sum(load[i0:i])
                    cost = ((said - expected) / (.22 + .13 * expected)) ** 2
                    cost += sum(5. if strong[k] else .6 for k in range(i0 + 1, i))
                    cost += sum(.8 + 10 * max(0., x - .12) for x in length[j0 + 1:j])
                    if i < n:
                        cost += -min(1.2, 2.5 * length[j]) if strong[i] else 2 * max(0., length[j] - .45)
                    options.append((best[i0, j0][0] + cost, (i0, j0)))
            if options:
                best[i, j] = min(options)
    path = [(n, m)]
    while best[path[-1]][1]:
        path.append(best[path[-1]][1])
    path.reverse()
    spans: list[Span] = []
    for (i0, j0), (i, j) in zip(path, path[1:]):
        inside = gaps[j0 + 1:j]
        said = before(j) - after(j0) - sum(b - a for a, b in inside)
        share = np.cumsum([0., *load[i0:i]]) / sum(load[i0:i])

        def clock(spoken: float, closing: bool) -> float:
            """Seconds into the take once `spoken` seconds of this stretch have been said."""
            t = after(j0) + spoken
            for a, b in inside:
                if t > a or (t == a and not closing):
                    t += b - a
            return t
        for k in range(i0, i):
            spans.append((*parts[k], clock(share[k - i0] * said, False), clock(share[k - i0 + 1] * said, True)))
    return spans


def unpaused(words: str, spans: list[Span]) -> list[str]:
    """Sentences that begin without a pause before them: where the match is least certain."""
    return [words[a:a + 24] for (a, _, t, _), (_, _, _, t1) in zip(spans[1:], spans)
            if words[:a].rstrip()[-1] in ".?!。？！" and t - t1 < .05]


def time_captions(wav: Path, groups: list[str], en: bool) -> list:
    """Place existing caption cuts against real clause pauses, interpolating only within clauses.

    Return the same [duration, [seconds, character], ...] structure consumed by
    the player. Keep the caller's grouping, including any hand-edited breaks.
    """
    words = (" " if en else "").join(groups)
    spans = align(wav, words, en)
    total = round(sf.info(wav).duration, 3)
    out = [total]
    offset = 0
    for group in groups[:-1]:
        offset += len(group) + int(en)
        i = next(i for i, (a, b, _, _) in enumerate(spans) if a <= offset < b)
        a, b, start, end = spans[i]
        if offset == a:
            at = max(spans[i - 1][3], start - .12)
        else:
            at = start + (end - start) * weight(words[a:offset], en) / weight(words[a:b], en)
        at = round(float(at), 2)
        if not (out[-1][0] if len(out) > 1 else 0) < at < total:
            raise ValueError(f"Caption out of order in {wav.name} at {offset}")
        out.append([at, offset])
    return out
