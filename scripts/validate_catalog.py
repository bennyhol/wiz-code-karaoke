#!/usr/bin/env python3
"""Validate data/songs.json completeness, uniqueness, schema, and balance."""

import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "songs.json"

REQUIRED_FIELDS = [
    "id", "title", "artist", "language", "year", "decade",
    "genre", "subgenre", "bpm", "tempo",
    "energy", "danceability", "sing_along", "drama", "nostalgia", "humor",
    "vocal_difficulty", "vocal_style", "format", "moods", "pitch", "youtube_karaoke_url",
]
VALID_DIFF = {"easy", "medium", "hard"}
VALID_STYLE = {"anthem", "melodic", "power_belt", "rap_talk", "groovy"}
VALID_FORMAT = {"solo", "duet", "group"}
VALID_TEMPO = {"slow", "mid", "upbeat"}


def main() -> int:
    songs = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    errors: list[str] = []

    if len(songs) < 250:
        errors.append(f"Expected >= 250 songs, got {len(songs)}")

    seen_ids = set()
    seen_pairs = set()

    for i, s in enumerate(songs):
        for f in REQUIRED_FIELDS:
            if f not in s or s[f] in (None, "", []):
                errors.append(f"Song #{i} ({s.get('id')}): missing or empty field '{f}'")

        if s["id"] in seen_ids:
            errors.append(f"Duplicate id: {s['id']}")
        seen_ids.add(s["id"])

        pair = (s["title"].strip().lower(), s["artist"].strip().lower())
        if pair in seen_pairs:
            errors.append(f"Duplicate song: {s['title']} - {s['artist']}")
        seen_pairs.add(pair)

        if s["language"] not in ("en", "he"):
            errors.append(f"{s['id']}: invalid language {s['language']}")
        if s["language"] == "he" and not s.get("transliteration"):
            errors.append(f"{s['id']}: Hebrew song missing transliteration")

        if not (1950 <= s["year"] <= 2026):
            errors.append(f"{s['id']}: suspicious year {s['year']}")
        if not (50 <= s["bpm"] <= 220):
            errors.append(f"{s['id']}: suspicious bpm {s['bpm']}")

        for score_field in ("energy", "danceability", "sing_along", "drama", "nostalgia", "humor"):
            val = s[score_field]
            if not isinstance(val, int) or not (1 <= val <= 5):
                errors.append(f"{s['id']}: {score_field}={val} out of 1..5")

        if s["vocal_difficulty"] not in VALID_DIFF:
            errors.append(f"{s['id']}: invalid difficulty {s['vocal_difficulty']}")
        if s["vocal_style"] not in VALID_STYLE:
            errors.append(f"{s['id']}: invalid vocal_style {s['vocal_style']}")
        if s["format"] not in VALID_FORMAT:
            errors.append(f"{s['id']}: invalid format {s['format']}")
        if s["tempo"] not in VALID_TEMPO:
            errors.append(f"{s['id']}: invalid tempo {s['tempo']}")
        if not s["youtube_karaoke_url"].startswith("https://www.youtube.com/"):
            errors.append(f"{s['id']}: invalid youtube URL")

    if errors:
        print(f"VALIDATION FAILED ({len(errors)} errors):")
        for e in errors[:25]:
            print(f"  - {e}")
        return 1

    langs = Counter(s["language"] for s in songs)
    genres = Counter(s["genre"] for s in songs)
    diffs = Counter(s["vocal_difficulty"] for s in songs)
    fmts = Counter(s["format"] for s in songs)
    decades = Counter(s["decade"] for s in songs)

    print(f"VALIDATION PASSED: {len(songs)} unique songs")
    print(f"  Languages:    {dict(langs)}")
    print(f"  Difficulties: {dict(diffs)}")
    print(f"  Formats:      {dict(fmts)}")
    print(f"  Decades:      {dict(sorted(decades.items()))}")
    print(f"  Genres ({len(genres)}):  {dict(genres.most_common())}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
