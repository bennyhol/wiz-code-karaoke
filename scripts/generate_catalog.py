#!/usr/bin/env python3
"""Generate data/songs.json and data/songs.csv from the curated EN + HE catalogs."""

import csv
import json
from pathlib import Path
from urllib.parse import quote_plus

from catalog_en import EN_SONGS
from catalog_he import HE_SONGS
from pitches_en_songs_he import EN_PITCHES_HE
from pitches_he_songs_he import HE_PITCHES_HE

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"


def get_decade(year: int) -> str:
    if year < 1970:
        return "60s"
    if year < 1980:
        return "70s"
    if year < 1990:
        return "80s"
    if year < 2000:
        return "90s"
    if year < 2010:
        return "2000s"
    if year < 2020:
        return "2010s"
    return "2020s"


def get_tempo(bpm: int) -> str:
    if bpm < 92:
        return "slow"
    if bpm <= 122:
        return "mid"
    return "upbeat"


def make_youtube_url(title: str, artist: str) -> str:
    q = quote_plus(f"{title} {artist} karaoke")
    return f"https://www.youtube.com/results?search_query={q}"


def build_songs() -> list[dict]:
    songs: list[dict] = []

    for idx, row in enumerate(EN_SONGS, start=1):
        (
            title, artist, year, genre, subgenre, bpm,
            energy, danceability, sing_along, drama, nostalgia, humor,
            vocal_difficulty, vocal_style, fmt, moods, pitch
        ) = row
        pitch_he = EN_PITCHES_HE.get(title)
        if not pitch_he:
            raise ValueError(f"Missing Hebrew pitch for EN song: {title}")
        songs.append({
            "id": f"en-{idx:03d}",
            "title": title,
            "artist": artist,
            "transliteration": "",
            "artist_en": artist,
            "language": "en",
            "year": year,
            "decade": get_decade(year),
            "genre": genre,
            "subgenre": subgenre,
            "bpm": bpm,
            "tempo": get_tempo(bpm),
            "energy": energy,
            "danceability": danceability,
            "sing_along": sing_along,
            "drama": drama,
            "nostalgia": nostalgia,
            "humor": humor,
            "vocal_difficulty": vocal_difficulty,
            "vocal_style": vocal_style,
            "format": fmt,
            "moods": moods,
            "pitch": pitch_he,
            "youtube_karaoke_url": make_youtube_url(title, artist),
        })

    for idx, row in enumerate(HE_SONGS, start=1):
        (
            title, artist, transliteration, artist_en, year, genre, subgenre, bpm,
            energy, danceability, sing_along, drama, nostalgia, humor,
            vocal_difficulty, vocal_style, fmt, moods, pitch
        ) = row
        pitch_he = HE_PITCHES_HE.get(title)
        if not pitch_he:
            raise ValueError(f"Missing Hebrew pitch for HE song: {title}")
        songs.append({
            "id": f"he-{idx:03d}",
            "title": title,
            "artist": artist,
            "transliteration": transliteration,
            "artist_en": artist_en,
            "language": "he",
            "year": year,
            "decade": get_decade(year),
            "genre": genre,
            "subgenre": subgenre,
            "bpm": bpm,
            "tempo": get_tempo(bpm),
            "energy": energy,
            "danceability": danceability,
            "sing_along": sing_along,
            "drama": drama,
            "nostalgia": nostalgia,
            "humor": humor,
            "vocal_difficulty": vocal_difficulty,
            "vocal_style": vocal_style,
            "format": fmt,
            "moods": moods,
            "pitch": pitch_he,
            "youtube_karaoke_url": make_youtube_url(title, artist),
        })

    return songs


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    songs = build_songs()

    json_path = DATA_DIR / "songs.json"
    with json_path.open("w", encoding="utf-8") as f:
        json.dump(songs, f, ensure_ascii=False, indent=2)

    csv_path = DATA_DIR / "songs.csv"
    fieldnames = [
        "id", "title", "artist", "transliteration", "artist_en", "language",
        "year", "decade", "genre", "subgenre", "bpm", "tempo",
        "energy", "danceability", "sing_along", "drama", "nostalgia", "humor",
        "vocal_difficulty", "vocal_style", "format", "moods", "pitch",
        "youtube_karaoke_url",
    ]
    # Use utf-8-sig so Excel opens Hebrew characters cleanly
    with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for s in songs:
            row = dict(s)
            row["moods"] = ", ".join(s["moods"])
            writer.writerow(row)

    en_count = sum(1 for s in songs if s["language"] == "en")
    he_count = sum(1 for s in songs if s["language"] == "he")
    print(f"Generated {len(songs)} songs ({en_count} EN + {he_count} HE)")
    print(f"  JSON: {json_path}")
    print(f"  CSV:  {csv_path}")


if __name__ == "__main__":
    main()
