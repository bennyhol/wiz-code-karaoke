#!/usr/bin/env python3
"""Lightweight zero-dependency HTTP + SQLite backend for Wiz Code Karaoke Night."""

import json
import os
import secrets
import sqlite3
import time
from collections import defaultdict
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
SONGS_PATH = DATA_DIR / "songs.json"
DB_PATH = DATA_DIR / "submissions.db"
HTML_PATH = ROOT / "dist" / "wiz-code-karaoke.html"

HOST = os.environ.get("KARAOKE_HOST", "127.0.0.1")
PORT = int(os.environ.get("KARAOKE_PORT", "8799"))
KEY_FILE = Path(os.environ.get("KARAOKE_KEY_FILE", Path.home() / ".config/wiz-karaoke/host.key"))

# Load valid song IDs once
SONGS = json.loads(SONGS_PATH.read_text(encoding="utf-8"))
SONGS_BY_ID = {s["id"]: s for s in SONGS}

# Simple per-IP rate limiter for POST /api/submissions
RATE_WINDOW_SEC = 60
RATE_MAX_POSTS = 25
_post_hits: dict[str, list[float]] = defaultdict(list)


def load_or_create_host_key() -> str:
    env_key = os.environ.get("KARAOKE_HOST_KEY", "").strip()
    if env_key:
        return env_key
    KEY_FILE.parent.mkdir(parents=True, exist_ok=True)
    if KEY_FILE.exists():
        val = KEY_FILE.read_text(encoding="utf-8").strip()
        if val:
            return val
    # Memorable yet strong-enough passcode for a team karaoke night
    val = f"wiz-{secrets.token_hex(4)}"
    KEY_FILE.write_text(val + "\n", encoding="utf-8")
    os.chmod(KEY_FILE, 0o600)
    return val


HOST_KEY = load_or_create_host_key()


def init_db() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS submissions (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                persona TEXT NOT NULL DEFAULT '',
                language TEXT NOT NULL DEFAULT 'both',
                song_ids TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def is_rate_limited(ip: str) -> bool:
    now = time.time()
    hits = [t for t in _post_hits[ip] if now - t < RATE_WINDOW_SEC]
    _post_hits[ip] = hits
    if len(hits) >= RATE_MAX_POSTS:
        return True
    hits.append(now)
    return False


def get_submissions() -> list[dict]:
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT id, name, persona, language, song_ids, created_at, updated_at "
            "FROM submissions ORDER BY updated_at DESC"
        ).fetchall()
    out = []
    for r in rows:
        ids = json.loads(r["song_ids"])
        out.append(
            {
                "id": r["id"],
                "name": r["name"],
                "persona": r["persona"],
                "language": r["language"],
                "song_ids": ids,
                "created_at": r["created_at"],
                "updated_at": r["updated_at"],
            }
        )
    return out


class KaraokeHandler(BaseHTTPRequestHandler):
    server_version = "WizCodeKaraoke/1.0"

    def log_message(self, fmt: str, *args) -> None:
        ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{ts}] {self.address_string()} - {fmt % args}", flush=True)

    def _cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Host-Key")
        self.send_header("Access-Control-Max-Age", "86400")

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _is_host_authorized(self, parsed) -> bool:
        # 1. Explicit host passcode via header or query param
        provided = (self.headers.get("X-Host-Key") or "").strip()
        if not provided:
            qs = parse_qs(parsed.query)
            provided = (qs.get("key") or [""])[0].strip()
        if provided and secrets.compare_digest(provided, HOST_KEY):
            return True

        # 2. Private tailnet / direct localhost requests (not proxied through Cloudflare tunnel)
        cf_ray = self.headers.get("CF-Ray") or self.headers.get("CF-Connecting-IP")
        host_hdr = (self.headers.get("Host") or "").lower()
        if not cf_ray and (
            host_hdr.startswith("127.0.0.1")
            or host_hdr.startswith("localhost")
            or ".ts.net" in host_hdr
        ):
            return True

        return False

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._cors_headers()
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path in ("/", "/index.html"):
            if not HTML_PATH.exists():
                self._send_json(500, {"error": "HTML bundle not found"})
                return
            data = HTML_PATH.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api-config.json":
            # Same-origin API when served directly by this server
            self._send_json(200, {"apiBase": ""})
            return

        if path == "/api/health":
            with sqlite3.connect(DB_PATH) as conn:
                count = conn.execute("SELECT COUNT(*) FROM submissions").fetchone()[0]
            self._send_json(200, {"ok": True, "submissions_count": count, "songs_count": len(SONGS)})
            return

        if path == "/api/submissions":
            if not self._is_host_authorized(parsed):
                self._send_json(401, {"error": "Host passcode required", "auth_required": True})
                return
            self._send_json(200, {"ok": True, "submissions": get_submissions()})
            return

        self._send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/submissions":
            self._send_json(404, {"error": "Not found"})
            return

        client_ip = (
            self.headers.get("CF-Connecting-IP")
            or self.headers.get("X-Forwarded-For", "").split(",")[0].strip()
            or self.client_address[0]
        )
        if is_rate_limited(client_ip):
            self._send_json(429, {"error": "Too many requests — please wait a moment"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"error": "Invalid Content-Length"})
            return

        if length <= 0 or length > 8192:
            self._send_json(400, {"error": "Payload too large or empty"})
            return

        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Invalid JSON"})
            return

        name = str(payload.get("name") or "").strip()[:50]
        persona = str(payload.get("persona") or "").strip()[:80]
        language = str(payload.get("language") or "both").strip()
        if language not in ("both", "en", "he"):
            language = "both"

        raw_ids = payload.get("song_ids")
        if not name:
            self._send_json(400, {"error": "Name is required"})
            return
        if not isinstance(raw_ids, list) or not (1 <= len(raw_ids) <= 3):
            self._send_json(400, {"error": "Please select 1 to 3 songs"})
            return

        # Deduplicate while preserving order & validate against catalog
        song_ids = []
        for sid in raw_ids:
            sid_str = str(sid).strip()
            if sid_str not in SONGS_BY_ID:
                self._send_json(400, {"error": f"Unknown song ID: {sid_str}"})
                return
            if sid_str not in song_ids:
                song_ids.append(sid_str)

        now_iso = datetime.now(timezone.utc).isoformat()
        sub_id = str(payload.get("id") or "").strip()[:40]
        if not sub_id or not all(c.isalnum() or c in "-_" for c in sub_id):
            sub_id = secrets.token_urlsafe(9)

        with sqlite3.connect(DB_PATH) as conn:
            existing = conn.execute("SELECT created_at FROM submissions WHERE id = ?", (sub_id,)).fetchone()
            if existing:
                conn.execute(
                    "UPDATE submissions SET name=?, persona=?, language=?, song_ids=?, updated_at=? WHERE id=?",
                    (name, persona, language, json.dumps(song_ids), now_iso, sub_id),
                )
            else:
                conn.execute(
                    "INSERT INTO submissions (id, name, persona, language, song_ids, created_at, updated_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (sub_id, name, persona, language, json.dumps(song_ids), now_iso, now_iso),
                )
            conn.commit()

        self._send_json(200, {"ok": True, "id": sub_id, "saved_at": now_iso})

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/submissions/"):
            self._send_json(404, {"error": "Not found"})
            return
        if not self._is_host_authorized(parsed):
            self._send_json(401, {"error": "Host passcode required", "auth_required": True})
            return

        sub_id = parsed.path.split("/api/submissions/", 1)[1].strip()
        if not sub_id:
            self._send_json(400, {"error": "Missing submission ID"})
            return

        with sqlite3.connect(DB_PATH) as conn:
            cur = conn.execute("DELETE FROM submissions WHERE id = ?", (sub_id,))
            conn.commit()
            deleted = cur.rowcount

        self._send_json(200, {"ok": True, "deleted": deleted})


def main() -> None:
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), KaraokeHandler)
    print(f"Wiz Code Karaoke API running at http://{HOST}:{PORT} (DB: {DB_PATH})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
