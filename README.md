# Wiz Code Karaoke Night — Song Finder & Playlist Builder

A standalone, zero-backend interactive HTML game branded for the **Wiz Code** team. Teammates answer 6 short, funny music-personality questions (~60 seconds), get matched with personalized **English & Hebrew** karaoke recommendations from a **287-song catalog**, pick their top 1–3 songs, and send them via Slack or WhatsApp so you can compile the final playlist in seconds.

## Quick Start (Share With Your Team)

1. Share **`dist/wiz-code-karaoke.html`** directly via Slack, WhatsApp, email, or any static file host.
2. Teammates open the single HTML file in any browser (mobile or desktop) — **no server, no login, works completely offline**.
3. Each teammate plays the 60-second quiz, picks 1–3 songs, and clicks **Copy Picks for Slack / Teams** or **Send Picks on WhatsApp**.
4. When you're ready to build the karaoke playlist:
   - Open `dist/wiz-code-karaoke.html` and click **🎛️ Host Playlist Builder** in the footer (or open with `?host=1`).
   - Paste everyone's replies into the box and click **⚡ Compile Playlist**.
   - Duplicate picks are automatically flagged as duet opportunities, and you can export the full lineup as **CSV** (with YouTube Karaoke search links) or plain text.

## Project Files

- `dist/wiz-code-karaoke.html` — Ready-to-share single standalone HTML file (HTML + CSS + JS + all 287 songs bundled).
- `data/songs.json` — Master JSON catalog of 287 songs with full metadata (`title`, `artist`, `transliteration`, `language`, `year`, `decade`, `genre`, `subgenre`, `bpm`, `tempo`, `energy`, `danceability`, `sing_along`, `drama`, `nostalgia`, `humor`, `vocal_difficulty`, `vocal_style`, `format`, `moods`, `pitch`, `youtube_karaoke_url`).
- `data/songs.csv` — Excel/Google Sheets–ready CSV export (UTF-8 with BOM for clean Hebrew display).
- `src/` — Clean editable source files (`index.html`, `styles.css`, `app.js`).
- `scripts/`:
  - `catalog_en.py` & `catalog_he.py` — Editable English & Hebrew song definitions.
  - `generate_catalog.py` — Generates `data/songs.json` and `data/songs.csv`.
  - `validate_catalog.py` — Validates uniqueness, metadata completeness, and catalog balance.
  - `build_standalone.py` — Rebuilds `dist/wiz-code-karaoke.html` from `src/` + `data/songs.json`.

## Adding or Editing Songs

1. Edit `scripts/catalog_en.py` or `scripts/catalog_he.py` (or directly edit `data/songs.json`).
2. Rebuild and validate:

```bash
python3 scripts/generate_catalog.py
python3 scripts/validate_catalog.py
python3 scripts/build_standalone.py
```
