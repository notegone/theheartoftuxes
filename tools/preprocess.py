#!/usr/bin/env python3
"""Convert heartoftuxes.csv into app/public/data/posts.json."""

import csv
import hashlib
import json
import sys
from pathlib import Path
from typing import TypedDict

from wisdom import score_text

csv.field_size_limit(10**9)

REPO_ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = REPO_ROOT / "heartoftuxes.csv"
OUT_PATH = REPO_ROOT / "data" / "posts.json"


class Post(TypedDict):
    id: str
    url: str
    subreddit: str
    text: str
    score: int
    ups: int
    downs: int
    archived: str
    wisdom: int


def _to_int(value: str) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return 0


def parse_row(row: dict) -> Post:
    return {
        "id": row["name"],
        "url": "https://www.reddit.com/comments/" + row["name"],
        "subreddit": row["subreddit"],
        "text": row["post"],
        "score": _to_int(row.get("score")),
        "ups": _to_int(row.get("ups")),
        "downs": _to_int(row.get("downs")),
        "archived": row.get("archived") or "",
        "wisdom": score_text(row["post"]),
    }


def _content_key(row: dict) -> tuple:
    return (row["subreddit"], row.get("score") or "", row["post"])


def _anon_id(row: dict) -> str:
    digest = hashlib.sha1(repr(_content_key(row)).encode("utf-8")).hexdigest()
    return "anon-" + digest[:12]


def preprocess(csv_path: str) -> list[Post]:
    with open(csv_path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    # Content keys of rows that have real ids: id-less rows matching them are dropped.
    keyed_by_id_rows = {_content_key(r) for r in rows if r["name"].strip()}

    posts: list[Post] = []
    seen_ids: set[str] = set()
    seen_content: set[tuple] = set()
    for row in rows:
        name = row["name"].strip()
        key = _content_key(row)
        if name:
            if name in seen_ids:
                continue
            seen_ids.add(name)
            post = parse_row(row)
            post["id"] = name
        else:
            if key in keyed_by_id_rows or key in seen_content:
                continue
            seen_content.add(key)
            post = parse_row(row)
            post["id"] = _anon_id(row)
        seen_content.add(key)
        posts.append(post)
    return posts


def main() -> None:
    posts = preprocess(str(CSV_PATH))
    ids = {p["id"] for p in posts}
    assert len(ids) == len(posts), "duplicate ids found"
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(posts, f, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {len(posts)} posts to {OUT_PATH} (plaintext; run tools/encrypt-data.mjs to build the deploy bundle)")


if __name__ == "__main__":
    sys.exit(main())