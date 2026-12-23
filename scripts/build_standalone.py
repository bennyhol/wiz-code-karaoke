#!/usr/bin/env python3
"""Bundle src/ + data/songs.json into a single zero-dependency standalone HTML file."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
DATA_PATH = ROOT / "data" / "songs.json"
DIST_DIR = ROOT / "dist"
OUT_PATH = DIST_DIR / "wiz-code-karaoke.html"
DOCS_DIR = ROOT / "docs"
DOCS_OUT_PATH = DOCS_DIR / "index.html"


def main() -> None:
    html = (SRC_DIR / "index.html").read_text(encoding="utf-8")
    css = (SRC_DIR / "styles.css").read_text(encoding="utf-8")
    js = (SRC_DIR / "app.js").read_text(encoding="utf-8")
    songs = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    # Escape </script> safely inside embedded JSON
    songs_json = json.dumps(songs, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    bundled = html.replace(
        "<!-- INLINE_CSS_PLACEHOLDER -->",
        f"<style>\n{css}\n</style>",
    ).replace(
        "<!-- INLINE_DATA_PLACEHOLDER -->",
        f"<script>window.KARAOKE_SONGS = {songs_json};</script>",
    ).replace(
        "<!-- INLINE_JS_PLACEHOLDER -->",
        f"<script>\n{js}\n</script>",
    )

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(bundled, encoding="utf-8")

    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    DOCS_OUT_PATH.write_text(bundled, encoding="utf-8")
    (DOCS_DIR / ".nojekyll").write_text("", encoding="utf-8")

    size_kb = OUT_PATH.stat().st_size / 1024
    print(f"Built standalone HTML: {OUT_PATH} & {DOCS_OUT_PATH} ({size_kb:.1f} KB, {len(songs)} songs embedded)")


if __name__ == "__main__":
    main()
