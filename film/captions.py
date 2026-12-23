"""Write a film's subtitle file and chapter list from its timeline.

    python film/captions.py <build directory> <out.srt> <chapters.txt>

A subtitle holds one breath of speech, on one line in Mandarin and at most two
in English, and leaves with the words. Chapter names come from `chapter` in
the script, which never gives an answer away.
"""
import json
import re
import sys
from pathlib import Path

LIMIT = {"zh": 19, "en": 74}


def clock(t: float, comma: str = ",") -> str:
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02}{comma}{ms % 1000:03}"


def second(cue: dict, offset: int, closing: bool) -> float:
    """When the character at `offset` is spoken. A clause ends before the pause that follows it."""
    knots = cue["spoken"]
    pairs = list(zip(knots[::2], knots[1::2]))
    for (a, ta), (b, tb) in pairs:
        if a <= offset < b or (closing and a < offset <= b):
            return ta + (tb - ta) * (offset - a) / (b - a)
    return knots[-1][1]


def pieces(text: str, lang: str) -> list[tuple[int, int]]:
    """Cut a line into subtitles: whole sentences where they fit, else at commas, else between words."""
    limit, out = LIMIT[lang], []
    stops = [m.end() for m in re.finditer(r"[。？！]|(?<!\b[A-Z])[.?!](?= |$)", text)]
    for a, b in zip([0, *stops], stops):
        clauses = [a + m.end() for m in re.finditer(r"[，、,](?= |[^ ])", text[a:b])] + [b]
        start = a
        while start < b:
            fits = [c for c in clauses if c > start and len(text[start:c].strip()) <= limit]
            if fits:
                end = fits[-1]
            elif lang == "zh":
                nearest = min(c for c in clauses if c > start)
                end = nearest if nearest - start <= limit + 5 else start + (nearest - start + 1) // 2
            else:
                nearest = min(c for c in clauses if c > start)
                middle = start + (nearest - start) // 2
                end = min((i + 1 for i in range(start + 1, nearest) if text[i] == " "), key=lambda i: abs(i - middle))
            out.append((start, end))
            start = end
    # Join neighbours that are too short to read alone.
    joined: list[tuple[int, int]] = []
    for a, b in out:
        if joined and len(text[joined[-1][0]:b].strip()) <= limit and (b - a < limit * .3 or joined[-1][1] - joined[-1][0] < limit * .3):
            joined[-1] = (joined[-1][0], b)
        else:
            joined.append((a, b))
    return joined


def show(text: str, lang: str) -> str:
    text = text.strip()
    if lang == "zh":
        # Mandarin subtitles carry no full stops or commas at the end of a line.
        return re.sub(r"[，。、]$", "", text).replace("，", " ").replace("。", " ")
    if len(text) <= 42:
        return text
    middle = min((i for i, c in enumerate(text) if c == " "), key=lambda i: abs(i - len(text) / 2))
    return text[:middle] + "\n" + text[middle + 1:]


def write(folder: Path, srt: Path, chapters: Path) -> None:
    timeline = json.loads((folder / "timeline.json").read_text())
    lang, lines = timeline["lang"], []
    for cue in timeline["cues"]:
        if "text" not in cue:
            continue
        for a, b in pieces(cue["text"], lang):
            lines.append([second(cue, a, False) - .06, second(cue, b, True) + .18, show(cue["text"][a:b], lang)])
    for one, two in zip(lines, lines[1:]):
        # A line stays until the next when the gap is only a breath, and never overlaps it.
        if two[0] - one[1] < .45:
            one[1] = two[0] - .02
    srt.write_text("".join(f"{i}\n{clock(max(0, a))} --> {clock(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(lines, 1)))
    marks = [(c["start"], c["chapter"]) for c in timeline["cues"] if "chapter" in c]
    chapters.write_text("".join(f"{int(t) // 60:02}:{int(t) % 60:02} {name}\n" for t, name in [(0, marks[0][1])] + marks[1:]))
    print(f"{len(lines)} subtitles, {len(marks)} chapters")


if __name__ == "__main__":
    write(*(Path(p) for p in sys.argv[1:]))
